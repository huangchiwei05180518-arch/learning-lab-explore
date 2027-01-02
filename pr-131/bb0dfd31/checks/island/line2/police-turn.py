"""Check public entry, duty room, patrol bay and the independent service walk."""
import json,subprocess
from foot import *
from browser import TOURS,check_arrival,USE
from visit_receipt import test_visit
import moving_camera  # Install passive camera observation for this walk.
def read_board(v,tag):
    frame=v.page.evaluate("""()=>{
        const c=islandMotion.eye, v=document.querySelector('#viewer');
        const {width,height,left,top}=v.getBoundingClientRect();
        const covers=[...v.querySelectorAll('button, .sky-tag, #location, #island-fps, #walking-cue')]
          .filter(e=>e.offsetWidth&&e.offsetHeight&&getComputedStyle(e).visibility==='visible')
          .map(e=>{const {x,y,right:r,bottom:b}=e.getBoundingClientRect();
              return {key:e.id||e.className,x,y,r,b}});
        return {width,height,left,top,covers,fov:c.fov,projection:c.projectionMatrix.toArray(),
                inverse:c.matrixWorldInverse.toArray()};
    }""")
    v.data.setdefault('readouts',{})[tag]=frame

def plan():
    return json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
        import {walks} from './city/architecture/civic.js';
        import {civic} from './city/architecture/sites.js';
        const walk=walks.find(t=>t.id==='police-station');
        console.log(JSON.stringify({stops:walk.stops,via:walk.via,display:civic.gallery||null}));
    """]))
def toggle(v,tag):
    p=v.page
    last=p.locator(USE).inner_text()
    act(p,'e')
    p.wait_for_function("""a=>{const b=document.querySelector('#building-use');
      return !b.hidden&&b.innerText!==a}""",arg=last)
    return capture(v,tag)
def check(v):
    p=v.page
    site='police-station'
    initial=gate(v,site)
    p.evaluate('islandMotion.watch()')
    layout=plan();v.data['layout']=layout
    block,count,controls=TOURS[site]
    look(p,.178,.527);capture(v,'02-eave')
    look(p,initial['yaw'],initial['pitch'])
    assert len(layout['stops'])>=count
    for i,stop in enumerate(layout['stops'],1):
        button=p.locator(GUIDE).inner_text()
        assert button==('進警察局取號' if i==1 else stop[0]),(button,stop)
        snap=guide(v,'stop-%02d'%i)
        check_arrival(p,site,i)
        if i in [5,8,13]:read_board(v,snap['tag'])
        q=snap['pose']
        assert block in snap['near'] and not q['flying'],snap
        assert hypot(q['x']-stop[1],q['z']-stop[2])<.001
        assert abs(q['elevation']-(stop[5] if len(stop)>5 else 0))<.001
        if i==13:
            # At the short phone width the inset used to cover the end
            # of the vehicle sign. The compact map must remain usable.
            inset=p.locator('#nearby-map')
            assert inset.is_visible() and inset.get_attribute('aria-expanded')=='false'
            assert (inset.get_attribute('data-counter') is not None)==v.touch
            press(p,'#nearby-map')
            p.locator('#nearby-map[aria-expanded=true]').wait_for()
            settle(p)
            v.shot('car-map')
            press(p,'#nearby-map')
            p.locator('#nearby-map[aria-expanded=false]').wait_for()
            settle(p)
            assert pose(p)==q
            read_board(v,'car-return')
            snap['mapRestored']=True
            v.shot('car-return')
        if i in controls:
            key=controls[i]
            assert snap['control']==key,snap
            if key!='studyTraffic':
                toggle(v,key+'-on')
                if i in [5,8]:read_board(v,key+'-on')
                if key=='communityLight':
                    look(p,.736,.244);capture(v,'lights')
                    look(p,stop[3],stop[4])
                assert toggle(v,key+'-off')['text']==snap['text']
        extra={
          '進門取號':[('entry-view',-2.198,.029)],
          '看等候區':[('window-a',-2.252,.046)],
          '到詢問台':[('window-b',-2.611,.011)],
          '走進社區服務室':[('office',1.462,.085)],
          '從側門到車旁':[('west',1.146,.032)],
          '看社區服務車':[('corner',-.637,.317)],
          '從正門回街':[('bay',1.252,.104),('arch',.276,.529)]
        }.get(stop[0],[])
        for tag,a,b in extra:
            look(p,a,b);capture(v,tag)
            if tag=='west':read_board(v,tag)
        if extra:
            if stop[0]=='從正門回街':
                look(p,extra[-1][1],.02)
            look(p,stop[3],stop[4])
    v.weight('indoor')
    q=pose(p)
    assert q['z']>40 and q['elevation']==0
    look(p,.383,.212);capture(v,'99-home')
    done(v)
    subprocess.run(['node','checks/island/police-boards.mjs','--stdin'],input=json.dumps(v.data['readouts']),text=True,check=True)
if __name__=='__main__':test_visit(check)
