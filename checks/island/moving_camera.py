"""Passive trace of camera and canvas during real walks, including turns.

Read the same THREE camera at the end of its update on both renderers.
This also follows vertical motion between floors, where the site saves the
last safe landing instead of persisting an unfinished lift ride.
"""
from math import dist
import base64
import json
import os
from browser import exercise,pose,settle
from campus import press
from crossings import transitions
import visit_receipt
from window_route import start,enter,next_stop,capture

MOTION="""{
  const trace=window.islandMotion={active:false,samples:[],photos:[]};
  const output=document.createElement('canvas');
  const ctx=output.getContext('2d',{willReadFrequently:true,alpha:false});
  const rotate=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
  let prior=null,before=null;
  trace.begin=()=>{
    prior=null;before=null;
    trace.samples=[];trace.photos=[];
    trace.active=true;
  };
  function record(canvas,current){
    if(!trace.active||canvas.id!=='world')return;
    const {x,y,z,yaw,pitch,fov}=current;
    const delta=before?Math.hypot(x-before.x,y-before.y,z-before.z):0;
    const turn=before?Math.hypot(rotate(yaw,before.yaw),pitch-before.pitch):0;
    if(before&&delta<.00001&&turn<.00001&&Math.abs(before.fov-fov)<.0001)return;
    const row={ms:performance.now(),x,y,z,yaw,pitch,fov,delta,turn};
    trace.samples.push(row);
    before=current;
    if(prior&&Math.hypot(x-prior.x,z-prior.z)<.98&&Math.abs(y-prior.y)<.39&&
      Math.hypot(rotate(yaw,prior.yaw),pitch-prior.pitch)<.401)return;
    prior=current;
    const scale=Math.min(376/canvas.height,456/canvas.width,1);
    output.width=Math.round(canvas.width*scale);
    output.height=Math.round(canvas.height*scale);
    ctx.drawImage(canvas,0,0,output.width,output.height);
    const data=ctx.getImageData(0,0,output.width,output.height).data;
    let low=765,high=0,total=0,n=0;
    for(let i=0;i<data.length;i+=64){
      const l=data[i]+data[i+1]+data[i+2];
      high=Math.max(high,l);low=Math.min(low,l);total+=l;n++;
    }
    row.light=total/n/3;row.range=(high-low)/3;
    row.photo=trace.photos.push(output.toDataURL('image/jpeg',.86).split(',')[1])-1;
  }
  trace.watch=async()=>{
    const {PerspectiveCamera}=await import('three');
    const base=PerspectiveCamera.prototype;
    const update=base.updateMatrixWorld;
    let next=null;
    // Do not touch the placement, route, renderer or clock. The camera
    // may update its matrix twice before paint. Sample only the final eye.
    base.updateMatrixWorld=function(...args){
      const result=update.apply(this,args);
      if(this.near===.08)trace.eye=this;
      if(trace.active&&this.near===.08){
        if(!next)queueMicrotask(()=>{
          const sample=next;
          next=null;
          record(document.querySelector('#world'),sample);
        });
        const {x,y,z}=this.position;
        next={x,y,z,yaw:this.rotation.y,pitch:this.rotation.x,fov:this.fov};
      }
      return result;
    };
  };
}"""
visit_receipt.INSTRUMENT+=MOTION

def motion(v,tag,action):
    p=v.page
    begin=pose(p)
    p.evaluate('islandMotion.begin()')
    action()
    settle(p)
    data=p.evaluate("""()=>{
       const t=islandMotion;t.active=false;
       return {samples:t.samples,photos:t.photos};
    }""")
    rows=data['samples']
    path=v.dest/tag
    path.mkdir(parents=True,exist_ok=True)
    for i,frame in enumerate(data['photos']):
        (path/(str(i)+'.jpg')).write_bytes(base64.b64decode(frame))
    end=pose(p)
    trace=dict(tag=tag,begin=begin,end=end,samples=rows)
    (path/'path.json').write_text(json.dumps(trace,ensure_ascii=False))
    assert rows,(tag,'no camera samples')
    photos=[s for s in rows if 'photo' in s]
    worst=min(s['range'] for s in photos)
    light=min(s['light'] for s in photos)
    gap=max(s['delta'] for s in rows)
    spin=max(s['turn'] for s in rows)
    print(v.w,tag,len(rows),len(photos),round(gap,3),round(spin,3),round(worst,1),round(light,1),flush=True)
    v.data.setdefault('motion',[]).append(dict(tag=tag,images=len(photos),
        frames=len(rows),smallestRange=worst,lowestMean=light,gap=gap,spin=spin))
    assert dist((rows[-1]['x'],rows[-1]['z']),(end['x'],end['z']))<.07,(tag,rows[-1],end)
    assert light>4,(tag,'black canvas',light)
    assert gap<=.56 and spin<.53,(tag,'camera discontinuity',gap,spin)
    if tag=='lift':
        levels=[round(s['y'],3) for s in rows]
        assert len(set(levels))>=5 and levels==sorted(levels),levels
        assert abs(levels[0]-1.76)<.04 and abs(levels[-1]-4.31)<.04,levels
    return trace

def check(v):
    p=v.page
    v.weight('plaza')
    start(p)
    p.evaluate('islandMotion.watch()')
    zones=os.getenv('ISLAND_WALKS','mall gym').split()
    for zone in zones:
        id='shopping-centre' if zone=='mall' else 'sports'
        enter(p,id,zone)
        capture(v,zone)
        v.weight(zone)
        for i in range(1,(9 if zone=='mall' else 14)+1):
            tag=zone+str(i)
            motion(v,tag,lambda:next_stop(p,id,i,timeout=180000))
            if i==1 or i in ([4,6,8,9] if zone=='mall' else [5,7,9,10,12,13,14]):
                capture(v,tag)
            if zone=='mall' and i==4:
                motion(v,'lift',lambda:exercise(p,'lift'))
                assert capture(v,'upper')['text']=='搭電梯下樓'
        v.weight(zone+'-inside')
    press(p,'#plaza')
    p.wait_for_function("document.querySelector('#location').innerText==='中央廣場'")
    assert not capture(v,'home')['near']
    v.weight('home')
    assert p.evaluate("performance.getEntriesByType('navigation').length===1")
    marks=p.evaluate('crossings')
    transitions(marks)
    if 'gym' in zones:
        stages=['interior-request','interior-ready','interior-release']
        events=[m for m in marks if m['id']=='gym/inside' and m['phase'] in stages]
        assert [m['phase'] for m in events]==stages,events
        request,ready,release=events
        # Normal network walk only. Delayed or interrupted entry is
        # exercised in court_door.py with separate expectations.
        assert request['x']>=ready['x']>-52,events
        assert release['x']>request['x'],events
    v.peak()

if __name__=='__main__':visit_receipt.test_visit(check)
