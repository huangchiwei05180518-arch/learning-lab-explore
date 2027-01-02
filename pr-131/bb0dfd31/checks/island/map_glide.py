"""Compare the displayed camera and actual canvas across public map choices."""
import base64,json,math,os
from browser import settle,GUIDE,pose
from campus import press
from moving_camera import visit_receipt,MOTION
from crossings import transitions

# Keep the last painted eye as the starting point, including when the plaza
# was idle for a while. Include the outer page's CSS mask in the trace.
TRACE=MOTION.replace("if(!trace.active||canvas.id!=='world')return;", """
    if(canvas.id!=='world')return;
    trace.last=current;
    if(!trace.active)return;
""").replace("const row={ms:performance.now(),", """
    const row={ms:performance.now(),alpha:Number(getComputedStyle(canvas).opacity),fov:current.fov,
""").replace("next={x,y,z,yaw:this.rotation.y,pitch:this.rotation.x};", """
    const m=this.matrixWorld.elements;
    next={x,y,z,fov:this.fov,yaw:Math.atan2(m[8],m[10]),pitch:Math.asin(Math.max(-1,Math.min(1,-m[9])))};
""")
visit_receipt.INSTRUMENT=visit_receipt.INSTRUMENT.replace(MOTION,TRACE)

def check(v):
    p=v.page
    g=p.locator
    before=os.environ.get('GLIDE_OLD')=='yes'
    v.weight('plaza')
    p.evaluate('islandMotion.watch()')
    p.evaluate('islandMotion.begin()')
    press(p,'#scene-fullscreen')
    g('#scene-fullscreen[aria-pressed=true]').wait_for()
    p.wait_for_function('!!islandMotion.last')
    settle(p)
    p.evaluate("""()=>{
      const el=document.querySelector('#street-load'),canvas=document.querySelector('#world');
      const t=islandMotion;t.masks=[];
      const read=()=>{
        if(!t.active)return;
        const alpha=getComputedStyle(canvas).opacity;
        const text=el.hidden?'':el.innerText;
        const motion=document.querySelector('#viewer').hasAttribute('data-glide');
        const key=alpha+text+motion;
        if(t.masks.at(-1)?.key!==key)t.masks.push({key,ms:performance.now(),alpha,text,motion});
      };
      new MutationObserver(read).observe(el,{attributes:true,childList:true,subtree:true});
      new MutationObserver(read).observe(document.querySelector('#viewer'),{attributes:true,attributeFilter:['data-glide']});
    }""")
    v.shot('before')
    routes={'gym':'sports','civic':'police-station','port':'passenger-pier','air':'aviation-terminal',
            'mall':'shopping-centre','fire':'fire-station','grid':'power-hall','rail':'island-station',
            'library':'library','school':'school','spaceport':'spaceport'}
    def capture(tag,block):
        if block!='home':
            press(p,'#city-map-toggle')
            g('#city-map').wait_for()
        first=p.evaluate("""()=>{
            const t=islandMotion;
            t.masks=[];t.begin();return {...t.last,ms:performance.now()};
        }""")
        if block=='home':
            press(p,'#plaza')
            p.wait_for_function("document.querySelector('#location').innerText==='中央廣場'")
        else:
            press(p,'#city-map-content [data-place-id="'+routes[block]+'"]')
            p.wait_for_function("""id=>performance.getEntriesByName('island:residency').at(-1)
                .detail.some(r=>r.id===id&&r.lod==='near')""",arg=block,timeout=85000)
            g(GUIDE).wait_for()
        p.wait_for_function("""()=>document.querySelector('#street-load').hidden&&
           !document.querySelector('#viewer').hasAttribute('data-glide')""",timeout=83000)
        settle(p)
        data=p.evaluate("""()=>{const t=islandMotion;t.active=false;
          return {rows:t.samples,photos:t.photos,masks:t.masks,last:t.last};}""")
        folder=v.dest/tag
        folder.mkdir(parents=True,exist_ok=True)
        for i,frame in enumerate(data.pop('photos')):
            (folder/(str(i)+'.jpg')).write_bytes(base64.b64decode(frame))
        data['start']=first
        (folder/'path.json').write_text(json.dumps(data,ensure_ascii=False))
        rows=data['rows'];prev=first
        assert rows,tag
        gap=turn=relative=0
        for r in rows:
            dx=math.dist([prev[k] for k in 'xyz'],[r[k] for k in 'xyz'])
            angle=math.hypot(math.remainder(r['yaw']-prev['yaw'],math.tau),r['pitch']-prev['pitch'])
            gap=max(gap,dx);turn=max(turn,angle)
            relative=max(relative,dx/max(5,prev['y'],r['y']))
            prev=r
        pics=[a for a in rows if 'photo' in a]
        mark=dict(tag=tag,area=block,images=len(pics),frames=len(rows),gap=round(gap,4),spin=round(turn,4),
            relative=round(relative,4),seconds=round((rows[-1]['ms']-first['ms'])/1000,2),
            alpha=min([float(a['alpha']) for a in rows+data['masks']]),
            lowestMean=round(min(a['light'] for a in pics),2),range=round(min(a['range'] for a in pics),2),
            ui=g('#location').inner_text(),at=pose(p))
        v.data['steps'].append(mark)
        print(v.w,tag,mark['frames'],mark['alpha'],mark['gap'],mark['spin'],mark['relative'],mark['ui'],flush=True)
        v.shot(tag)
        v.weight(tag)
        assert mark['lowestMean']>4
        if not before:
            assert mark['alpha']==1 and mark['frames']>=10,mark
            assert turn<.53 and relative<.45,mark
    route=os.environ.get('GLIDE_STOPS','gym,home,civic,port,home').split(',')
    for i,block in enumerate(route):
        capture(str(i+1)+'-'+block,block)
    records=p.evaluate('crossings')
    transitions(records)
    assert [e['id'] for e in records if e['phase']=='ready']==[k for k in route if k!='home']
    assert not p.evaluate('assets.overlap')
    v.peak()

if __name__=='__main__':visit_receipt.test_visit(check)
