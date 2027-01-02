"""Cover both open-air legs using touch gestures / keys, including every turn."""
import json,subprocess
from math import atan2,hypot,pi
from pathlib import Path
from line2.foot import look,walk
from campus import press
from browser import pose
from window_route import start
from field_walk import at
from plaza_memory import visit
from visit_receipt import test_visit

# Read the plan, not a second table of coordinates. Do not inject state or
# call the engine, teleport via links, or use the map for outdoor legs.
source="""
import {exteriorLeg} from './city/island-trail.js';
import {outsideDoor} from './city/places.js';
const {x,z}=outsideDoor('physics');
console.log(JSON.stringify([[[x,z]],exteriorLeg('physics','museum').path,exteriorLeg('museum','power-hall').path]));
"""
PLAN=json.loads(subprocess.check_output(['node','--input-type=module','-e',source],
                                        cwd=Path(__file__).resolve().parents[2]))
BENDS=['過美術館往東','沿廣場往西','轉往學校西側','沿步道往南','路口往東轉']

def advance(v,x,z):
    p=v.page
    for margin in [.16,.1]:
        q=pose(p)
        dx,dz=q['x']-x,q['z']-z
        if hypot(dx,dz)<.22:break
        look(p,atan2(dx,dz),-.03)
        long=abs(dx)>abs(dz)
        q=walk(v,'x' if long else 'z',x if long else z,margin=margin)
        if hypot(x-q['x'],z-q['z'])<.53:break
    err=hypot(x-q['x'],z-q['z'])
    assert err<.63,(q,x,z,err)

def street(v,take,n):
    p=v.page
    points=PLAN[n-1]
    if n==1:
        start(p)
        at(p)
        take('first-step')
    for i,(x,z,*_) in enumerate(points):
        a=pose(p)
        dx,dz=a['x']-x,a['z']-z
        d=hypot(dx,dz)
        if n==3 and i==3:
            advance(v,x+13*dx/d,z+13*dz/d)
            at(p)
            p.locator('.lesson-trail:visible').wait_for(timeout=6000)
            take('school-side')
        if i+1<len(points):
            look(p,atan2(dx,dz),-.03)
            if d>5.8:advance(v,x+3.9*dx/d,z+3.9*dz/d)
            at(p)
            p.locator('.lesson-trail:visible').wait_for(timeout=6000)
            data=take(f'leg-{n}-{i}-bend')
            data['signs']=p.locator('.trail-pin:visible').all_inner_texts()
            for el in p.locator('.trail-pin:visible,.lesson-trail:visible').all():
                assert el.evaluate("""node=>{
                  const b=node.getBoundingClientRect();
                  return b.x>=-1&&b.y>=-1&&b.right<=innerWidth+1&&b.bottom<=innerHeight+1&&node.scrollWidth<=node.clientWidth+1;
                }"""),data
            data['next']=[x,z]
        advance(v,x,z)
        snap=take(f'leg-{n}-{i}')
        snap['next']=[x,z]
        snap['way']=p.locator('#walking-cue:visible').all_inner_texts()
        if n==3 and i in (1,2):
            assert snap['way'] and '電力教學站' in snap['way'][0] and '實驗樓' not in snap['way'][0],snap
        if n==3 and i==3:v.weight('west')
    look(p,pi if n==3 else 0,.07)
    at(p)
    front=take(f'door-{n}')
    if n!=3:
        assert '門口外' in front['where'],front
        press(p,'#near-action')
        p.locator('#return-to-entry').wait_for()
        p.wait_for_function("!document.getElementById('near-action').hidden&&!document.getElementById('near-action').innerText.startsWith('進入')")

def check(v):
    visit(v,street)
    detected=[r['trail'] for r in v.data['steps'] if r['tag'].endswith('-bend')]
    assert len(detected)==len(BENDS)
    for trace,cue in zip(detected,BENDS):
        assert trace and cue in trace[0],(trace,cue)
    middle=next(r['trail'] for r in v.data['steps'] if r['tag']=='school-side')
    assert middle and not any(cue in middle[0] for cue in BENDS),middle

if __name__=='__main__':
    test_visit(check)
