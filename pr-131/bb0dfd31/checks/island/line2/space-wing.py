"""Walk behind mission control, visit the data-defined cabinets and leave through the door."""
from foot import *
from browser import check_arrival
from visit_receipt import test_visit
from moving_camera import motion
from math import atan2
import json,subprocess

def layout():
    return json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
      import {walks} from './city/architecture/port-plan.js';
      import {spaceCentre as s} from './city/architecture/sites.js';
      const [original,wing]=walks;
      console.log(JSON.stringify({stops:original.stops,via:original.via,entrances:s.entrances,
        extension:s.gallery,passage:wing?.stops.slice(original.stops.length),wingVia:wing?.via,
        origin:s.world(0,0),wall:s.hall[2]}));
    """]))

def check(v):
    p=v.page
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
    e=data.get('extension')
    x=X-(e['x'] if e else 2.382)
    def go(target):
        here=pose(p)
        look(p,atan2(here['x']-x,here['z']-target),.016)
        return walk(v,'z',target,margin=.194)
    def stop(label,tag):
        assert p.locator(GUIDE).inner_text()==label[0],(tag,pose(p),p.locator(GUIDE).inner_text())
        if tag in ('exhibit-01','passage'):
            motion(v,'path-'+tag,lambda:guide(v,tag))
            r=v.data['steps'][-1]
        else:
            r=guide(v,tag)
        q=r['pose']
        assert not q['room'] and not q['flying'] and q['elevation']==0 and q['mode']=='walk'
        assert hypot(q['x']-label[1],q['z']-label[2])<.002 and 'spaceport' in r['near'],r
        return r
    along(v,'x',x,-pi/2,tol=.292)
    look(p,0,.193);capture(v,'junction')
    v.weight('hall')
    wall=Z+data['wall']
    go(wall+1.727)
    look(p,0,.224);capture(v,'entry-sign')
    look(p,0,.061)
    if not e:
        hit=walk(v,'z',wall-.75,wall=True)
        assert .255<hit['z']-wall<.786,hit
        capture(v,'threshold')
        look(p,pi,.041);capture(v,'reverse')
        along(v,'z',Z,pi,tol=.315)
    else:
        q=go(Z-e['front']-.892)
        assert q['z']<Z-e['front']-.553,q
        look(p,0,.081);capture(v,'threshold')
        look(p,0,.739);capture(v,'ceiling')
        v.weight('collection')
        stops=data['passage']
        assert len(stops)==len(e['items'])+2
        for i,(label,t) in enumerate(zip(stops[:-2],e['items'],strict=True),1):
            r=stop(label,'exhibit-%02d'%i)
            assert t['work']['name'] in label[0] and r['cue']==t['work']['note'],r
            check_arrival(p,'spaceport',i)
            look(p,label[3],.29)
            capture(v,'label-%02d'%i)
            if i==len(e['items']):
                look(p,label[3],-.198)
                q=walk(v,'x',X-t['x'],wall=True)
                margin=q['x']-(X-t['base'][0])
                assert .114<margin<.639,q
                capture(v,'case-edge')
                along(v,'x',x+.651,-pi/2,tol=.285)
                look(p,-pi/2,.059)
                capture(v,'window')
        stop(stops[-2],'back-window')
        look(p,0,.11)
        q=walk(v,'z',Z-e['back']-.505,wall=True)
        assert .114<q['z']-Z+e['end']<.644,q
        capture(v,'rear-wall')
        look(p,pi,.021);capture(v,'reverse')
        look(p,pi,.641);capture(v,'roof-line')
        stop(stops[-1],'passage')
        assert p.locator(GUIDE).inner_text()==data['stops'][0][0]
        along(v,'z',Z,pi,tol=.314)
    look(p,pi/2,.069);capture(v,'lobby')
    along(v,'x',door['x'],pi/2,tol=.302)
    look(p,door['yaw'],door['pitch'])
    q=capture(v,'back')['pose']
    assert hypot(q['x']-door['x'],q['z']-door['z'])<.449
    done(v)

if __name__=='__main__':test_visit(check)
