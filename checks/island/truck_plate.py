"""Follow the real firehouse approach and measure the truck signs in CSS pixels.
The probe projects the existing render meshes, without setting a camera or state.
"""
from browser import act, pose, settle
from campus import view, press
from window_route import enter, next_stop, capture
from crossings import transitions
from visit_receipt import test_visit

MEASURE = """async()=>{
 const T=await import('three'),original=T.Scene.prototype.onAfterRender;
 let resolve,deadline;
 const done=new Promise((r,fail)=>{
   resolve=r;
   deadline=setTimeout(()=>{
     T.Scene.prototype.onAfterRender=original;
     fail(Error('No fire engine in the refreshed view'));
   },15000);
 });
 T.Scene.prototype.onAfterRender=function(renderer,s,c){
   original.apply(this,arguments);
   if(renderer.domElement.id!=='world'||!c.isPerspectiveCamera)return;
   let vehicle;
   this.traverseVisible(m=>{
     if(m.name==='water'&&m.userData.architecture==='vehicle')vehicle=m;
   });
   if(!vehicle)return;
   T.Scene.prototype.onAfterRender=original;
   const box=e=>{
     const b=e.getBoundingClientRect();
     return [b.left,b.top,b.right,b.bottom];
   };
   const frame=box(renderer.domElement),[x,y,r,b]=frame;
   const buttons=[...document.querySelectorAll('#viewer button')].filter(e=>e.offsetWidth
      &&getComputedStyle(e).visibility!=='hidden').map(e=>[e.id||e.dataset.key||e.innerText,box(e)]);
   function extent(m,pts){
     const projected=pts.map(p=>{
       const v=p.clone().applyMatrix4(m.matrixWorld).project(c);
       return [x+(1+v.x)*(r-x)/2,y+(1-v.y)*(b-y)/2];
     });
     const u=projected.map(p=>p[0]),v=projected.map(p=>p[1]);
     const bounds=[Math.min(...u),Math.min(...v),Math.max(...u),Math.max(...v)];
     const [l,t,h,d]=bounds;
     const distances=buttons.map(([id,[a,b,x,y]])=>[id,Math.max(a-h,l-x,b-d,t-y)])
       .sort((a,b)=>a[1]-b[1]);
     const edge=Math.min(l-x,r-h,t-y,b-d);
     return {bounds,edge,closest:distances[0]};
   }
   const signs=[];
   let inlet=null;
   const parts=[];
   vehicle.traverseVisible(m=>{if(m.isMesh&&!m.material.transparent)parts.push(m)});
   // Each panel in the vehicle's batched sign texture is one indexed quad.
   // Exclude cab and rear branding, then use actual world matrices.
   for(const m of parts){
     if(m.userData.channel==='water'&&m.userData.architecture==='part'){
       // The active pipe overlay is a single mesh in truck coordinates.
       // Positive Z is the inlet half. The board sits above the gauges.
       const pos=m.geometry.attributes.position,pts=[];
       for(let i=0;i<pos.count;i++){
         if(pos.getZ(i)>0&&pos.getY(i)<1.6)pts.push(new T.Vector3().fromBufferAttribute(pos,i));
       }
       if(pts.length)inlet={points:pts.length,...extent(m,pts)};
     }
     if(m.userData.architecture!=='signs')continue;
     const a=m.geometry.attributes.position;
     for(let offset=0;offset<a.count;offset+=4){
       const pts=Array.from({length:4},(_,j)=>new T.Vector3().fromBufferAttribute(a,offset+j));
       const centre=new T.Box3().setFromPoints(pts).getCenter(new T.Vector3());
       if(centre.x<.9||centre.z>.5)continue;
       const name=m.userData.channel==='water'?'flow':centre.z<-.2?'hose':'pump';
       const rect=extent(m,pts);
       const ray=new T.Raycaster(),eye=c.getWorldPosition(new T.Vector3());
       // Street letters are on their own layer. Test the same layers that
       // the walking camera rendered. Check three heights and columns.
       ray.layers.mask=c.layers.mask;
       let visible=0;
       for(const f of [.06,.5,.94])for(const g of [.18,.5,.82]){
         const point=pts[0].clone().lerp(pts[1],f).lerp(pts[2].clone().lerp(pts[3],f),g);
         const vector=point.applyMatrix4(m.matrixWorld).sub(eye);
         ray.set(eye,vector.normalize());
         const first=ray.intersectObjects(parts,false)[0];
         if(first&&first.object===m&&Math.floor(first.faceIndex/2)===offset/4)visible++;
       }
       signs.push({name,centre:centre.toArray(),...rect,visible});
     }
   }
   clearTimeout(deadline);
   resolve({frame,buttons,signs,inlet,stamp:performance.now(),fov:c.fov,camera:c.position.toArray()});
 };
 // Ask the idle scene to repaint. No pose, HUD or time changes.
 window.dispatchEvent(new Event("island-display"));
 return done;
}"""


def check(v):
    p=v.page
    site='fire-station'
    v.weight('plaza')
    view(p)
    enter(p,site,'fire')
    view(p)
    assert capture(v,'arrival')['near']==['fire']
    v.weight('fire')
    for step,tag in enumerate(['desk','coat','cab','pump'],1):
        next_stop(p,site,step)
        note=capture(v,tag)
        if tag=='cab':
            assert note['control']=='studyDrive'
    assert note['control']=='water' and '幫浦' in note['cue']
    home=pose(p)

    def measure(tag):
        data=p.evaluate(MEASURE)
        v.data.setdefault('display',{})[tag]=data
        assert pose(p)==home
        print(v.w,tag,[(s['name'],[round(x,1)for x in s['bounds']],round(s['edge'],1),
             [s['closest'][0],round(s['closest'][1],1)],s['visible']) for s in data['signs']],flush=True)
        expected={'pump','hose'} if tag=='pump' else {'pump','hose','flow'}
        assert {s['name'] for s in data['signs']}==expected
        pipe=data['inlet']
        if tag=='pump':
            assert pipe is None,pipe
        else:
            print(v.w,tag,'inlet',pipe,flush=True)
            assert pipe and min(pipe['edge'],pipe['closest'][1])>=5,(tag,pipe)
        for sign in data['signs']:
            assert min(sign['edge'],sign['closest'][1])>=5,(tag,sign)
            assert sign['visible']==9,(tag,sign)

    measure('pump')
    act(p,'e')
    p.wait_for_function("document.querySelector('#building-use').innerText.includes('收起供水路線')")
    assert capture(v,'hose')['control']=='water'
    measure('hose')
    if v.w==320:
        press(p,'#scene-fullscreen')
        p.locator('#scene-fullscreen[aria-pressed=true]').wait_for()
        capture(v,'expanded')
        measure('expanded')
        press(p,'#scene-fullscreen')
        p.locator('#scene-fullscreen[aria-pressed=false]').wait_for()
        view(p)
        capture(v,'restored')
        measure('restored')
        before=v.data['display']['hose']['signs']
        after=v.data['display']['restored']['signs']
        for a,b in zip(before,after,strict=True):
            assert a['name']==b['name'] and all(abs(x-y)<1 for x,y in zip(a['bounds'],b['bounds']))
    act(p,'e')
    p.wait_for_function("document.querySelector('#building-use').innerText.includes('看供水路線')")
    settle(p)
    assert pose(p)==home
    for step,tag in enumerate(['shutter','hydrant'],5):
        next_stop(p,site,step)
        capture(v,tag)
    assert not any(r['transfer'] and '/play/'in r['url'] for r in v.weight('gear'))
    for name,block in [('police-station','civic'),('shopping-centre','mall'),(site,'fire')]:
        enter(p,name,block)
        view(p)
        assert capture(v,'next-'+block)['near']==[block]
        v.weight('next-'+block)
    press(p,'#plaza')
    p.wait_for_function("""()=>document.querySelector('#location').innerText==='中央廣場'
       && !document.querySelector('#viewer[data-glide]')
       && !performance.getEntriesByName('island:residency').at(-1).detail.some(r=>r.lod==='near')""",timeout=90000)
    back=capture(v,'home')
    assert not back['near'] and back['where']=='中央廣場'
    v.weight('home')
    transitions(p.evaluate('crossings'))
    v.peak()
    assert p.evaluate("performance.getEntriesByType('navigation').length===1")


if __name__=='__main__':test_visit(check)
