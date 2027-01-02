"""Public pier visit. Follow the two-way deck, exercise four controls, stop at both rails."""
from foot import *
from moving_camera import motion
from browser import tour_order,check_arrival,USE
from visit_receipt import test_visit
from math import atan2
import json,subprocess

def route():
    return json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
    import {walks} from './city/architecture/harbour.js';
    import {harbour as h} from './city/architecture/sites.js';
    import {pierPlane} from './city/passenger-pier.js';
    import {benches,ferryPose} from './city/passenger-service.js';
    console.log(JSON.stringify({stops:walks[0].stops,via:walks[0].via,plane:pierPlane,benches,ferryPose,
      origin:h.world(0,0),south:h.world(0,1),east:h.world(1,0)}));
    """]))
def verify_heights(legs):
    samples=[t[:3] for leg in legs for t in leg['samples']]
    result=subprocess.check_output(['node','--input-type=module','-e',"""
      import {pierIn,pierHeight} from './city/passenger-pier.js';
      import {readFileSync} from 'node:fs';
      const data=JSON.parse(readFileSync(0));
      const errors=data.map(([x,z,y])=>Math.abs(y-(pierIn(x,z)?pierHeight(x,z):0)));
      console.log(JSON.stringify({samples:data.length,error:Math.max(...errors)}));
    """],input=json.dumps(samples).encode())
    msg=json.loads(result)
    assert msg['error']<.002,msg
    return msg

def check(v):
    p=v.page;site='passenger-pier'
    origin=gate(v,site)
    p.evaluate('islandMotion.watch()')
    plan=v.data['layout']=route()
    assert plan['origin']==[0,0] and plan['east']==[1,0] and plan['south']==[0,1]
    control={3:'ferryTicket',4:'ferryMap',5:'rudder',9:'deckLight'}
    def aim(tag,x,z,h):
        q=pose(p);look(p,atan2(q['x']-x,q['z']-z),h)
        return capture(v,tag)
    def toggle(tag):
        old=p.locator(USE).inner_text();act(p,'e')
        p.wait_for_function("""old=>{const b=document.querySelector('#building-use');return !b.hidden&&!b.disabled&&b.innerText!==old}""",arg=old)
        return capture(v,tag)
    aim('shelter',91.868,57.26,.256)
    look(p,origin['yaw'],origin['pitch'])
    for i in tour_order(site,len(plan['stops'])):
        s=plan['stops'][i-1]
        assert p.locator(GUIDE).inner_text()==s[0],(i,pose(p),p.locator(GUIDE).inner_text())
        tag='stop-%02d'%i
        if i in (1,2,7,8,9,10,11,12):
            motion(v,'walk-%02d'%i,lambda:guide(v,tag))
            row=v.data['steps'][-1]
        else:
            row=guide(v,tag)
        check_arrival(p,site,i)
        q=row['pose']
        assert not q['flying'] and not q['room'] and q['mode']=='walk'
        assert hypot(q['x']-s[1],q['z']-s[2])<.001 and abs(q['elevation']-(s[5] if len(s)>5 else 0))<.001,(s,q)
        if i in control:
            k=control[i]
            assert row['control']==k
            active=toggle(k+'-on')
            assert active['control']==k and active['text']!=row['text']
            if i==9:
                assert active['text']=='收起右舷綠燈、左舷紅燈' and not active['overflow']
                assert '右舷綠燈' in p.locator(USE).get_attribute('aria-label')
                aim('lit',118.144,57.281,.194)
                look(p,s[3],s[4])
            assert toggle(k+'-off')['text']==row['text']
        if i==1:
            aim('shore',92.261,58.199,.089)
            aim('awning',95.719,60.259,.421)
        if i==2:
            aim('arch',90.431,56.468,.476)
            aim('seats',94.384,61.697,-.249)
        if i==3:aim('desk',89.963,57.032,-.134)
        if i==4:
            aim('left-window',90.021,54.586,.107)
            aim('port-ring',89.956,54.70,-.51)
        if i==5:
            aim('right-window',95.311,54.579,.128)
            aim('starboard-ring',94.584,54.70,-.51)
        if i==6:
            x,z=plan['benches'][1]
            along(v,'x',x,-pi/2,1,tol=.289)
            look(p,pi,-.348)
            at=walk(v,'z',z+.832,wall=True)
            assert .318<z-at['z']<.53,at
            capture(v,'seat-edge')
            look(p,0)
            at=walk(v,'z',s[2],margin=.227)
            assert abs(at['z']-s[2])<.31
            aim('back',90.711,59.606,.216)
            v.weight('lounge')
        if i==7:aim('canopy',92.93,58.548,.091)
        if i==8:
            aim('bow',112.427,55.725,.024)
            aim('distant',117.211,55.769,.024)
            aim('approach',114.786,55.813,.108)
        if i==9:
            aim('vessel',117.145,55.76,-.043)
            look(p,0,.082)
            at=walk(v,'z',58.045,wall=True,height=lambda y:1.3<y<4.1)
            assert .517<s[2]-at['z']<=.701,at
            aim('starboard',113.617,55.73,-.021)
            aim('bow-gate',112.216,55.691,-.144)
            aim('wheelhouse',115.109,56.38,.321)
            look(p,pi)
            at=walk(v,'z',s[2],margin=.239,height=lambda y:1.3<y<4.1)
            assert abs(at['z']-s[2])<.289
        if i==10:
            aim('profile',117.211,55.716,.046)
            aim('upper',117.211,55.716,.342)
            look(p,-pi/2,-.266)
            at=walk(v,'x',120.45,wall=True,height=lambda y:2.7<y<6.4)
            assert 0<=plan['plane']['walkEnd']-at['x']<.241,at
            capture(v,'end')
            aim('aft',116.711,55.743,.016)
            aim('saloon',117.829,57.412,-.081)
            aim('landing',120.73,56.441,-.064)
            aim('bridge',119.431,56.147,.295)
            look(p,pi/2)
            at=walk(v,'x',s[1],margin=.232,height=lambda y:2.7<y<6.4)
            assert abs(at['x']-s[1])<.293
            v.weight('deck')
        if i==11:aim('return',94.242,60.35,.052)
        if i!=12:look(p,s[3],s[4])
    assert hypot(q['x']-origin['x'],q['z']-origin['z'])<.001
    v.data['heights']=verify_heights(v.data['legs'])
    done(v)

if __name__=='__main__':test_visit(check)
