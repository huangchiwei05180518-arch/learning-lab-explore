"""Compare two real street viewpoints per address, after a walk from its entrance.

DISTANCE_SET names a group in street-views.json. The third ordinate of
each aim is its height. Targets in the two paths are walked in order.
No restored position, tour jump, flying or camera override is used.
"""
from foot import *
from math import atan2,dist
from pathlib import Path
from visit_receipt import test_visit
import json,os

def walk_to(v,axis,end):
    now=pose(v.page)
    if abs(now[axis]-end)<.31:return
    forward=(pi/2 if now[axis]>end else -pi/2) if axis=='x' else (0 if now[axis]>end else pi)
    along(v,axis,end,forward,tol=.325,height=now['elevation'],room=now['room'])

def check(v):
    p=v.page
    plan=json.loads(Path(__file__).with_name('street-views.json').read_text())
    group=v.data['group']=os.getenv('DISTANCE_SET','plaza')
    addresses=v.data['plan']=plan[group]
    p.set_default_timeout(135000)
    v.weight('plaza')
    start(p)
    p.wait_for_function("crossings.some(e=>e.phase==='scene'&&e.base>0)")
    settle(p);v.weight('street')
    for key,aim,approach,side in addresses:
        place='spaceport' if key=='rocket' else key
        press(p,'#city-map-toggle')
        press(p,'#city-map-content [data-place-id="'+place+'"]')
        p.wait_for_function("document.querySelector('#city-map').hidden||!document.querySelector('#city-map').getClientRects().length")
        p.wait_for_function("document.querySelector('#street-load').hidden")
        settle(p)
        if place in ('physics','museum','art-gallery'):
            assert pose(p)['room']==place
            back=p.locator('#return-to-entry')
            back.wait_for()
            assert back.inner_text()=='出館'
            press(p,'#return-to-entry')
            p.wait_for_function("document.querySelector('#return-to-entry').hidden||!document.querySelector('#return-to-entry').getClientRects().length")
            settle(p)
        entry=capture(v,key+'-entry')['pose']
        print(v.w,key,'entrance',entry,flush=True)
        assert entry['mode']=='walk' and not entry['flying']
        if place!='cinema':assert not entry['room']
        v.weight(key+'-gate')
        first=len(v.data.get('legs',[]))
        positions=[]
        for label,path in [('approach',approach),('side',side)]:
            for axis,target in path:walk_to(v,axis,target)
            q=pose(p)
            r=hypot(q['x']-aim[0],q['z']-aim[1])
            pitch=atan2(aim[2]-q['elevation']-1.67,r)
            look(p,atan2(q['x']-aim[0],q['z']-aim[1]),pitch)
            snap=capture(v,key+'-'+label)
            dest=snap['pose']
            assert dest['mode']=='walk' and not dest['flying'] and dest['room']==entry['room']
            assert abs(dest['x']-q['x'])<.001 and abs(dest['z']-q['z'])<.001
            snap.update(target=aim,metres=round(r,3))
            snap['residency']=p.evaluate("performance.getEntriesByName('island:residency').at(-1).detail.map(a=>[a.id,a.lod])")
            positions.append((q['x'],q['z']))
            print(v.w,key,label,positions[-1],round(r,3),'m',flush=True)
        assert dist(*positions)>1
        assert len(v.data.get('legs',[]))>=first+2
        v.weight(key+'-path')
    done(v)

if __name__=='__main__':test_visit(check)
