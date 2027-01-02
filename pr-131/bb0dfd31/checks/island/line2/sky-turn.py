"""Visit the public observation deck. No test controls or camera teleports."""
from foot import *
from browser import USE,check_arrival
from visit_receipt import test_visit
from moving_camera import motion
from observatory import stage,BEARING,LEAVE,street
from math import atan2
import json,subprocess

def layout():
    return json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
      import {walks} from './city/architecture/sky-studio.js';
      import {skyDeck as site} from './city/architecture/sites.js';
      import {telescope,posts} from './city/architecture/sky-plan.js';
      console.log(JSON.stringify({tour:walks[0],scope:telescope.position,posts,
        origin:site.world(0,0),east:site.world(1,0),south:site.world(0,1)}));
    """]))

def check(v):
    p=v.page;site='observatory'
    p.set_default_timeout(115000)
    v.weight('plaza')
    start(p)
    p.wait_for_function("crossings.some(e=>e.id==='physics'&&e.phase==='ready')||crossings.some(e=>e.phase==='scene'&&e.base>0)")
    settle(p)
    v.weight('street')
    p.evaluate('islandMotion.watch()')
    def still(tag,view):
        # In a study the street HUD is hidden. Save the active canvas
        # and record its dimensions separately from the walk controls.
        rect=p.locator('.city-space-ground > canvas' if view=='sky' else '#world').bounding_box()
        assert rect and rect['width']>100 and rect['height']>100,rect
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
        v.shot(tag)
        v.data['steps'].append(dict(tag=tag,view=view,rect=rect))
    press(p,'#city-map-toggle')
    press(p,'#city-map-content [data-place-id="observatory"]')
    p.wait_for_function("crossings.some(e=>e.id==='sky'&&e.phase==='ready')&&document.querySelector('#street-load').hidden",timeout=105000)
    p.wait_for_function("!document.querySelector('#viewer[data-glide]')")
    door=capture(v,'01-gate')['pose']
    v.weight('arrival')
    data=v.data['layout']=layout()
    X,Z=data['origin']
    sx,sz=data['scope']
    assert data['east']==[X+1,Z] and data['south']==[X,Z+1]
    def aim(tag,x,z,h):
        q=pose(p);look(p,atan2(q['x']-X-x,q['z']-Z-z),h)
        return capture(v,tag)
    def switch(row,tag):
        act(p,'e')
        p.wait_for_function("""label=>{const b=document.querySelector('#building-use');
           return !b.hidden&&b.innerText!==label}""",arg=row['text'])
        return capture(v,tag)
    aim('gate-up',sx,sz,.207)
    aim('dial',*data['posts'][0],.394)
    look(p,door['yaw'],door['pitch'])
    before=pose(p)
    assert (before['x'],before['z'])==(door['x'],door['z'])
    press(p,'#city-place-toggle')
    press(p,'#building-view')
    p.locator('#building-resume').wait_for()
    settle(p);still('whole','overview')
    press(p,'#building-roof')
    p.wait_for_function("document.querySelector('#walking-cue').innerText.includes('上方是北')")
    settle(p);still('plan','plan')
    press(p,'#building-resume')
    settle(p)
    assert pose(p)==before,(pose(p),before)
    kinds=['skyLight','studyNorth','studySouth','skyAxis','skyAxis','studySky','studySky']
    for i,(s,key) in enumerate(zip(data['tour']['stops'],kinds,strict=True),1):
        tag='stop-%02d'%i
        if i in (1,2,3,6,7):
            motion(v,'path-%02d'%i,lambda:guide(v,tag))
            snap=v.data['steps'][-1]
        else:
            snap=guide(v,tag)
        check_arrival(p,site,i)
        q=snap['pose']
        assert not q['flying'] and not q['room'] and q['mode']=='walk' and not q['elevation']
        assert hypot(q['x']-s[1],q['z']-s[2])<.001 and snap['near']==['sky'],(s,snap)
        assert key==snap['control'],(i,key,snap)
        if i in (1,4,5):
            if i in (4,5):
                assert p.locator('.sky-tags').is_hidden()
                assert p.locator('#nearby-map').is_visible()
            active=switch(snap,'toggle-%d'%i)
            if i in (4,5):
                assert p.locator('.sky-tags').is_hidden()
                assert p.locator('#nearby-map').is_visible()
                v.data.setdefault('labelsClear',[]).append(i)
            assert active['control']==key
            if i==1:
                assert '白光' in active['text']
                assert switch(active,'white')['text']==snap['text']
                aim('terrace',sx,sz,.318)
                aim('shelter',-2.904,-2.601,.55)
            if i==4:
                assert '收起光軸' in active['text']
                aim('north-slit',sx,sz,.828)
            if i==5:
                assert '標出光軸' in active['text']
                aim('flank',sx,sz,.742)
                look(p,pi/2,-.227)
                b=walk(v,'x',X+sx,wall=True)
                assert .701<b['x']-X-sx<.97,b
                capture(v,'pedestal')
                along(v,'x',s[1],-pi/2,tol=.291)
        if i==2:
            aim('south-west',sx,sz,.416)
            aim('zenith',0,0,1.062)
            # On a 320 px screen, a combined downwards and left drag
            # starts over the minimap. Level first on the bare canvas.
            if v.w==320:look(p,0,.412)
            aim('clock-back',*data['posts'][0],.412)
        if i==3:
            aim('north-west',sx,sz,.369)
        if i==6:
            aim('ocular',sx,sz,.072)
            aim('slot',sx,sz,.858)
        if i==7:aim('back',sx,sz,.171)
        look(p,s[3],s[4])
        if i in (2,3,6,7):
            where=pose(p)
            act(p,'e')
            p.wait_for_function("document.querySelector('#sky-polaris')?.innerText.includes('°')",timeout=145000)
            stage(p)
            bearing=p.locator(BEARING).inner_text()
            if i in (2,3):assert bearing.startswith('北 0°' if i==2 else '南 180°'),bearing
            if i==6:assert '赤道' in p.locator('#sky-coords').inner_text()
            v.data.setdefault('observations',[]).append(dict(station=i,bearing=bearing))
            still('study-%d'%i,'sky')
            if i==2:
                v.weight('eye')
                press(p,'#sky-in')
                p.wait_for_function("performance.getEntriesByType('resource').some(e=>e.name.includes('hyg-v41-faint.bin'))")
                settle(p);still('zoom','sky')
                v.weight('zoom')
                amounts=[t for t in v.data['traffic'] if t['phase'] in ('arrival','eye','zoom')]
                assert sum(t['encoded'] for t in amounts)<=96*1024,[(t['phase'],t['encoded']) for t in amounts]
                assert sum(t['decoded'] for t in amounts)<=320*1024
            press(p,LEAVE)
            street(p)
            assert pose(p)==where
            assert capture(v,'return-%d'%i)['control']==key
        if i==5:v.weight('axis')
    assert hypot(q['x']-door['x'],q['z']-door['z'])<.001
    done(v)
if __name__=='__main__':test_visit(check)
