"""Compare two real street viewpoints per address, after a walk from its entrance.

DISTANCE_SET names a group in street-views.json. The third ordinate of
each aim is its height. Targets in the two paths are walked in order.
No restored position, flying or camera override is used. The cinema
route uses the mall's own stair guide to visit the upper lobby.
"""
from foot import *
from guided_trace import guided_leg
from math import atan2,dist
from pathlib import Path
from visit_receipt import test_visit
import json,os

def walk_to(v,axis,end):
    now=pose(v.page)
    if abs(now[axis]-end)<.31:return
    forward=(pi/2 if now[axis]>end else -pi/2) if axis=='x' else (0 if now[axis]>end else pi)
    along(v,axis,end,forward,tol=.325,height=now['elevation'],room=now['room'])

def upper_floor(v,aim):
    """Take the signed stair route from the ground-floor map pin, then return."""
    p=v.page
    for i in range(1,8):
        q=guided_leg(v,'cinema-stop-'+str(i))
        r=q['pose']
        samples=v.data['legs'][-1]['samples']
        assert all(-.001<=s[2]<=2.551 for s in samples)
        if i in (1,7):
            assert any(.2<s[2]<2.35 for s in samples),i
        else:
            assert all(abs(s[2]-2.55)<.001 for s in samples)
        assert abs(r['elevation']-(0 if i==7 else 2.55))<.001
        assert not r['flying'] and r['mode']=='walk' and q['near']==['mall']
        if i==1:
            assert q['control']=='startSale'
            v.weight('cinema-up')
        if i in (3,4):
            x,z,h=aim
            d=hypot(r['x']-x,r['z']-z)
            look(p,atan2(r['x']-x,r['z']-z),atan2(h-r['elevation']-1.67,d))
            s=capture(v,'cinema-'+('side' if i==3 else 'approach'))
            s.update(target=aim,metres=round(d,3))
            s['residency']=p.evaluate("performance.getEntriesByName('island:residency').at(-1).detail.map(a=>[a.id,a.lod])")
            look(p,r['yaw'],r['pitch'])
        if i==6:capture(v,'cinema-screen')
    v.weight('cinema-return')

def check(v):
    p=v.page
    plan=json.loads(Path(__file__).with_name('street-views.json').read_text())
    group=v.data['group']=os.getenv('DISTANCE_SET','plaza')
    addresses=v.data['plan']=plan[group]
    p.set_default_timeout(135000)
    if group in ('shelters','shield','subway'):
        from street_camera import start_projection,current_projection
        start_projection(p)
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
        if place=='cinema':
            assert entry['elevation']==0
            upper_floor(v,aim)
            continue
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
            if group in ('shelters','shield','subway'):snap['screen']=current_projection(p)
            positions.append((q['x'],q['z']))
            print(v.w,key,label,positions[-1],round(r,3),'m',flush=True)
        assert dist(*positions)>1
        assert len(v.data.get('legs',[]))>=first+2
        v.weight(key+'-path')
    done(v)

if __name__=='__main__':test_visit(check)
