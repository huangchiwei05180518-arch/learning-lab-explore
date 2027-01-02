"""Follow the public shop pavement, both stalls and the rain court."""
import json,subprocess
from foot import *
from browser import choose_walk, USE,check_arrival,TOURS
from visit_receipt import test_visit
from moving_camera import motion
def layout():
    return json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
        import {walks} from './city/architecture/market.js';
        import {marketSite as s,skyDeck as sky} from './city/architecture/sites.js';
        const boards=sky.westSigns.map(({x,y,z,width,height})=>{
          const box=[];
          for(const dx of [-.083,.083])for(const a of [-.5,.5])for(const b of [-.5,.5]){
            const [u,v]=sky.world(x+dx,z+width*a);
            box.push([u,y+height*b,v]);
          }
          return box;
        });
        console.log(JSON.stringify({boards,stops:walks[0].stops,via:walks[0].via,entry:s.pose(s.entrances.market)}))
    """]))
def west_signs(v,boards):
    p=v.page
    press(p,'#city-map-toggle')
    press(p,'#city-map-content [data-place-id="observatory"]')
    p.wait_for_function("document.querySelector('#street-load').hidden&&!document.querySelector('#viewer[data-glide]')")
    p.wait_for_function("performance.getEntriesByName('island:residency').at(-1).detail.some(r=>r.id==='sky'&&r.lod==='near')")
    settle(p)
    capture(v,'west-signs')
    # Project the complete outer faces, including their other side, in
    # the actual camera. Do not reposition it to make the signs fit.
    frames=p.evaluate("""boards=>{
      const c=islandMotion.eye,root=document.querySelector('#viewer');
      const {width,height,left,top}=root.getBoundingClientRect();
      const controls=[...root.querySelectorAll('button,.sky-tag,#location,#island-fps,#walking-cue')]
        .filter(el=>el.offsetWidth&&el.offsetHeight&&getComputedStyle(el).visibility==='visible')
        .map(el=>el.getBoundingClientRect());
      return boards.map(pts=>{
        const points=pts.map(p=>c.position.clone().set(...p).project(c));
        const x=points.map(p=>(1+p.x)*width/2),y=points.map(p=>(1-p.y)*height/2);
        const l=Math.min(...x),r=Math.max(...x),a=Math.min(...y),b=Math.max(...y);
        return {x:[l,r],y:[a,b],margin:Math.min(l,width-r,a,height-b),fov:c.fov,
          visible:points.every(p=>p.z>=-1&&p.z<1),
          covered:controls.some(q=>Math.min(r+left-q.x,q.right-l-left,b+top-q.y,q.bottom-a-top)>0)};
      });
    }""",boards)
    v.data['boards']=frames
    assert len(frames)==2 and all(b['visible'] and not b['covered'] and b['margin']>5 for b in frames),frames
    v.weight('deck')
def check(v):
    p=v.page
    gate(v,'clothing-shop')
    assert p.locator(USE).get_attribute('data-equipment')=='marketWalk'
    look(p,-.917,.064);capture(v,'approach')
    p.evaluate('islandMotion.watch()')
    def street():
        choose_walk(p,'沿街去市場')
        p.wait_for_function("document.querySelector('#building-visit').innerText==='到入口取籃'",timeout=160000)
        p.wait_for_function("document.querySelector('#street-load').hidden")
    motion(v,'to-market',street)
    plan=v.data['layout']=layout()
    here=capture(v,'market')['pose']
    assert hypot(here['x']-plan['entry'][0],here['z']-plan['entry'][1])<.001
    look(p,0,.466);capture(v,'portal')
    look(p,.176,.682);capture(v,'crown')
    look(p,plan['entry'][2],plan['entry'][3])
    v.weight('outbound')
    block,count,controls=TOURS['market']
    assert count==len(plan['stops'])
    for i,stop in enumerate(plan['stops'],1):
        assert p.locator(GUIDE).inner_text()==stop[0],(stop,p.locator(GUIDE).inner_text())
        tag='stop-%02d'%i
        # Sample the entrance, rain court and return to the mall on each viewport.
        if i in (1,6,8):
            motion(v,'walk-%02d'%i,lambda:guide(v,tag))
            rec=v.data['steps'][-1]
        else:
            rec=guide(v,tag)
        check_arrival(p,'market',i)
        q=rec['pose']
        assert hypot(q['x']-stop[1],q['z']-stop[2])<.001 and q['mode']=='walk' and not q['flying'] and not q['room']
        if i in controls:
            key=controls[i]
            assert rec['control']==key
            for suffix in ['on','off']:
                label=p.locator(USE).inner_text()
                act(p,'e')
                p.wait_for_function("s=>document.querySelector('#building-use').innerText!==s",arg=label)
                state=capture(v,key+'-'+suffix)
            assert state['text']==rec['text']
        extra={
          1:[('hall',0,.118),('inside',-.047,.714)],
          2:[('roof',.435,1.053),('fork',.034,-.697)],
          3:[('green-vault',.902,.747)],
          4:[('fruit-vault',-1.306,.841)],
          5:[('court',0,.135)],
          6:[('rear',-3.102,.474)],
          7:[('return-vault',2.793,.795)],
          8:[('street',-.822,.126)]}.get(i,[])
        if extra:
            look(p,stop[3],.071)
            for tag,heading,pitch in extra:
                look(p,heading,pitch);capture(v,tag)
            look(p,extra[-1][1],.061);look(p,stop[3],.034);look(p,stop[3],stop[4])
    assert 6.5<q['x']<9.72 and p.url.endswith('?place=clothing-shop')
    v.weight('indoor')
    west_signs(v,plan['boards'])
    done(v)
if __name__=='__main__':test_visit(check)
