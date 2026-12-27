"""Walk the two open ends of the transfer aisle. Exercise the street UI only."""
from foot import *
from browser import USE,check_arrival
from visit_receipt import test_visit
from moving_camera import motion
from math import atan2
import json,subprocess

def layout():
    return json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
      import {walks,devices,opening} from './city/architecture/port-plan.js';
      import {spaceCentre as site} from './city/architecture/sites.js';
      console.log(JSON.stringify({tour:walks[0],hall:site.hall,pad:site.pad,opening,
         origin:site.world(0,0),east:site.world(1,0),south:site.world(0,1)}));
    """]))

def check(v):
    p=v.page;site='spaceport'
    p.set_default_timeout(110000)
    v.weight('plaza')
    start(p)
    p.wait_for_function("crossings.some(e=>e.id==='physics'&&e.phase==='ready')||crossings.some(e=>e.phase==='scene'&&e.base>0)")
    settle(p);v.weight('street')
    press(p,'#city-map-toggle')
    press(p,'#city-map-content [data-place-id="spaceport"]')
    p.wait_for_function("crossings.some(e=>e.id==='spaceport'&&e.phase==='ready')&&document.querySelector('#street-load').hidden",timeout=105000)
    p.wait_for_function("!document.querySelector('#viewer[data-glide]')")
    door=capture(v,'01-gate')['pose']
    p.evaluate('islandMotion.watch()')
    v.weight('arrival')
    data=v.data['layout']=layout()
    X,Z=data['origin']
    w,e,n,s=data['hall']
    sx,sz=data['pad']
    assert data['east']==[X+1,Z] and data['south']==[X,Z+1]
    def aim(tag,x,z,h):
        q=pose(p);look(p,atan2(q['x']-X-x,q['z']-Z-z),h)
        return capture(v,tag)
    aim('upper',w,0,.571)
    aim('corner',w,-2.748,.329)
    look(p,door['yaw'],door['pitch'])
    before=pose(p)
    for _ in range(3):
        if p.locator('#building-view').is_visible():break
        press(p,'#city-place-toggle')
        settle(p)
    press(p,'#building-view')
    p.locator('#building-resume').wait_for()
    def overview(tag):
        settle(p)
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
        rect=p.locator('#world').bounding_box()
        assert rect and rect['width']>100 and rect['height']>100
        v.shot(tag)
        v.data['steps'].append(dict(tag=tag,rect=rect,view='overview'))
    overview('whole')
    press(p,'#building-roof')
    p.wait_for_function("document.querySelector('#walking-cue').innerText.includes('北')")
    overview('plan')
    press(p,'#building-resume')
    settle(p)
    assert pose(p)==before,(pose(p),before)
    # Press against the glass beside the door, then walk through the real opening.
    along(v,'z',Z-2.328,0,tol=.301)
    assert aim('side',w,0,.347)['near']==[site]
    look(p,-pi/2)
    q=walk(v,'x',X+w+.48,wall=True)
    assert .218<X+w-q['x']<.79 and q['z']<Z-data['opening'],q
    assert capture(v,'west-glass')['near']==[site]
    along(v,'x',door['x'],pi/2,tol=.299)
    along(v,'z',Z,pi,tol=.29)
    along(v,'x',X+w+1.242,-pi/2,tol=.292)
    aim('inside',e,0,.193)
    aim('crane',(w+e)/2,0,.896)
    v.weight('entry')
    # Follow the original seven stops and check each active control.
    actions=['missionBoard','crewSeal','crewWindow','studyThrust','recovery','studyFlight','studyBoard']
    for i,(stop,key) in enumerate(zip(data['tour']['stops'][:7],actions,strict=True),1):
        tag='stop-%02d'%i
        if i in (1,2,4,7):
            motion(v,'path-%02d'%i,lambda:guide(v,tag))
            r=v.data['steps'][-1]
        else:
            r=guide(v,tag)
        check_arrival(p,site,i)
        q=r['pose']
        assert not q['flying'] and not q['room'] and q['mode']=='walk' and not q['elevation']
        assert hypot(q['x']-stop[1],q['z']-stop[2])<.001 and 'spaceport' in r['near'],(stop,r)
        assert key==r['control'],(i,key,r)
        if i==1:aim('hall',w,0,.412)
        if i==2:aim('panels',e,s-1.566,.313)
        if i==3:
            aim('out',e,0,.239)
            v.weight('hall')
        if i==4:
            aim('reverse',e,0,.562)
            aim('cockpit',sx,sz,1.073)
        if i==5:
            aim('southeast',e,0,.358)
            aim('tower',sx,sz,.642)
        if i==6:
            aim('northeast',e,0,.389)
            aim('bridge',sx,sz,1.092)
            v.weight('yard')
        look(p,stop[3],stop[4])
    assert hypot(q['x']-door['x'],q['z']-door['z'])<.001
    # Return along the full centreline to the eastern pad, face its windows and walk back.
    along(v,'x',X+e+.961,-pi/2,tol=.318)
    aim('exit',sx,sz,.533)
    along(v,'z',Z+2.371,pi,tol=.287)
    look(p,pi/2)
    q=walk(v,'x',X+e-.693,wall=True)
    assert .22<q['x']-X-e<.784 and q['z']>Z+data['opening'],q
    capture(v,'east-glass')
    along(v,'z',Z,0,tol=.307)
    along(v,'x',X+e-1.484,pi/2,tol=.302)
    aim('heading-west',w,0,.159)
    along(v,'x',door['x'],pi/2,tol=.302)
    look(p,door['yaw'],door['pitch'])
    q=capture(v,'back')['pose']
    assert hypot(q['x']-door['x'],q['z']-door['z'])<.444
    done(v)
    # The visit log loads on the approach. The interactive modules
    # stay deferred until the visitor actually uses the equipment.
    modules=[item['url'] for row in v.data['traffic'] for item in row['files'] if '/flight/' in item['url']]
    assert all('/flight/mission-log.' in url for url in modules),modules

if __name__=='__main__':test_visit(check)
