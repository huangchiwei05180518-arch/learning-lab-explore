"""Both greenhouse aisles, original workstations and the parked carrier."""
from foot import *
from browser import check_arrival,USE
from visit_receipt import test_visit
from math import atan2
import json,subprocess

def route():
    return json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
      import {walks} from './city/architecture/farm.js';
      import {farm as site} from './city/architecture/sites.js';
      import {plants,cartPose} from './city/architecture/farm-plan.js';
      const {stops,via}=walks[0];
      console.log(JSON.stringify({stops,via,beds:site.beds,plants,trellis:site.trellis,cartPose,
        origin:site.world(0,0),east:site.world(1,0),south:site.world(0,1)}));
    """]))

def check(v):
    p=v.page;site='garden';origin=gate(v,site)
    plan=v.data['layout']=route()
    X,Z=plan['origin']
    assert plan['east']==[X+1,Z] and plan['south']==[X,Z+1] and len(plan['plants'])==15
    control={3:'seedling',4:'drip',5:'studyLeaf',6:'studyInsects',7:'harvest',8:'drip',
             9:'rinse',10:'studyWash',11:'pack',12:'cartLight'}
    def aim(tag,x,z,h):
        q=pose(p);look(p,atan2(q['x']-x-X,q['z']-z-Z),h)
        return capture(v,tag)
    def toggle(tag):
        old=p.locator(USE).inner_text();act(p,'e')
        p.wait_for_function("""old=>{const b=document.querySelector('#building-use');return !b.hidden&&!b.disabled&&b.innerText!==old}""",arg=old)
        return capture(v,tag)
    aim('canopy',0,1,.357)
    look(p,origin['yaw'],origin['pitch'])
    for i,s in enumerate(plan['stops'],1):
        assert p.locator(GUIDE).inner_text()==s[0],(i,pose(p),p.locator(GUIDE).inner_text())
        row=guide(v,'stop-%02d'%i)
        check_arrival(p,site,i)
        q=row['pose']
        assert not q['flying'] and not q['room'] and q['mode']=='walk' and not q['elevation']
        assert hypot(q['x']-s[1],q['z']-s[2])<.001 and 'farm' in row['near'],(s,q)
        if i in control:
            k=control[i]
            assert row['control']==k,(i,k,row)
            if not k.startswith('study'):
                old=k+str(i)
                active=toggle(old+'-on')
                assert active['control']==k and active['text']!=row['text']
                if i==12:
                    aim('headlights',5.131,.603,-.413)
                    look(p,s[3],s[4])
                assert toggle(old+'-off')['text']==row['text']
        if i==1:
            aim('left',-1.932,.431,.312)
            aim('span',1.104,2.658,.266)
        if i==2:
            aim('portal',-1.731,2.57,.555)
            along(v,'z',Z+.601,0)
            aim('left-inside',-1.867,-.457,.971)
            aim('tomatoes',-.25,.998,-.379)
            look(p,-pi/2,-.134)
            q=walk(v,'x',X-.192,wall=True)
            assert .951<X-q['x']<1.317,q
            capture(v,'middle-bed')
            along(v,'x',s[1],pi/2,tol=.285)
            along(v,'z',s[2],pi,tol=.282)
            aim('arch-return',-.933,-.05,.287)
            v.weight('rows')
        if i==3:aim('propagation',-3.202,-4.512,-.162)
        if i==4:aim('north',.204,.513,.327)
        if i==6:aim('crown',-2.748,-.121,1.042)
        if i==7:aim('fruit',-.373,1,-.269)
        if i==8:
            aim('right-inside',2.522,-1.179,.543)
            along(v,'z',Z-1.309,0)
            aim('across',-1.284,.412,.21)
            look(p,-pi/2,-.161)
            q=walk(v,'x',X+2.903,wall=True)
            assert 1.961<q['x']-X<2.253,q
            capture(v,'right-bed')
            along(v,'x',s[1],pi/2,tol=.287)
            along(v,'z',s[2],pi,tol=.288)
            v.weight('crops')
        if i==11:aim('from-pack',1.47,.336,.221)
        if i==12:
            aim('cab',5.131,0,-.237)
            aim('east',2.442,.257,.211)
            look(p,0,-.297)
            q=walk(v,'z',Z+.066,wall=True)
            assert .596<q['z']-Z<1.073,q
            capture(v,'cart-stop')
            along(v,'z',s[2],pi,tol=.29)
            v.weight('carrier')
        if i!=13:look(p,s[3],s[4])
    assert hypot(q['x']-origin['x'],q['z']-origin['z'])<.001
    done(v)

if __name__=='__main__':test_visit(check)
