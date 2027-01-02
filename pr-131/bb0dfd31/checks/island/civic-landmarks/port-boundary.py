"""Use only forward/back and swipes to test both rails, the lookout and the ramp."""
from math import pi, hypot, atan2
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from browser import GUIDE,STREETS,pose,settle,visible_controls
from campus import press
from crossings import transitions
from footpath import rotate
from moving_camera import motion
from visit_receipt import test_visit
from window_route import enter

def check(v):
    p=v.page
    p.set_default_timeout(155000)
    v.weight('plaza')
    press(p,'#scene-fullscreen')
    p.locator('#scene-fullscreen[aria-pressed=true]').wait_for()
    p.evaluate('islandMotion.watch()')
    enter(p,STREETS['port'],'port')
    p.wait_for_function("!document.querySelector('#viewer[data-glide]')")
    start=pose(p)
    edge=p.evaluate("""async()=>(await import('./city/passenger-pier.js?v=city-passenger-service-1')).pierPlane""")
    board=edge['z']
    last=edge['walkEnd']
    half=edge['walkHalf']
    assert board==start['z']
    guide=p.locator(GUIDE).inner_text()
    v.weight('arrival')

    def capture(name):
        p.locator('#street-load').wait_for(state='hidden')
        settle(p)
        visible_controls(p)
        q=pose(p)
        v.data['steps'].append(dict(tag=name,pose=q,where=p.locator('#location').inner_text()))
        v.shot(name)
        print(v.w,name,round(q['x'],4),round(q['z'],4),round(q['elevation'],4),flush=True)
        return q

    def tap(forward=True):
        if v.touch:
            p.locator('[data-key='+('up' if forward else 'down')+']').tap()
        else:
            p.locator('#world').focus()
            p.keyboard.press('w' if forward else 's')
        settle(p)
        q=pose(p)
        assert not q['flying'] and not q['room']
        if q['x']>=edge['foot']:
            assert abs(q['z']-board)<=half and q['x']<=last,q
            assert q['elevation']>=0,q
        else:
            assert not q['elevation']
        return q

    def steer(name,x,z):
        def move():
            q=pose(p)
            rows=[]
            for _ in range(90):
                if hypot(q['x']-x,q['z']-z)<.299:break
                rotate(p,atan2(q['x']-x,q['z']-z))
                prev=q
                q=tap()
                assert hypot(q['x']-prev['x'],q['z']-prev['z'])>.01,(prev,q)
                rows.append(q)
            assert hypot(q['x']-x,q['z']-z)<.299,(x,z,q)
            v.data.setdefault('taps',[]).append(dict(tag=name,target=[x,z],positions=rows))
        motion(v,name,move)

    def push(name,yaw,axis,limit,direction):
        def move():
            rotate(p,yaw)
            rows=[pose(p)]
            for _ in range(10):
                rows.append(tap())
                assert (limit-rows[-1][axis])*direction>=0,rows[-1]
                if len(rows)>3 and rows[-1][axis]==rows[-2][axis]==rows[-3][axis]:break
            u=rows[-1][axis]
            assert abs(u-limit)<.18 and u==rows[-2][axis]==rows[-3][axis],rows
            capture(name)
            back=tap(False)
            assert (u-back[axis])*direction>.24,back
            v.data.setdefault('pushes',[]).append(dict(tag=name,axis=axis,boundary=limit,
                positions=rows,retreat=back))
        motion(v,name,move)

    capture('start')
    # Stay outside the former 96.12 hall edge and away from the old low
    # deck at z >= 59.3. A coarse tap along the centre line could land
    # under the old shelter and pass even if the new canopy were unguarded.
    steer('to-fold',edge['foot']-.41,board-1.44)
    canopy=capture('fold')
    assert 96.12<canopy['x']<edge['foot'] and canopy['z']<59.3 and not canopy['flying']
    assert p.locator('#city-flight-toggle').is_hidden()
    p.locator('#world').focus()
    p.keyboard.press('Space')
    p.keyboard.press('Space')
    settle(p)
    assert pose(p)==canopy
    steer('before-ramp',edge['foot']-.50,board)
    steer('up-ramp',edge['deck'],board)
    capture('ramp')
    steer('beside-ferry',111.545,board)
    push('ship-side',0,'z',board-half,-1)
    steer('to-lookout',last-.91,board)
    push('end-stop',-pi/2,'x',last,1)
    push('sea-side',pi,'z',board+half,1)
    v.weight('lookout')
    steer('return-on-deck',edge['deck'],board)
    steer('down-ramp',start['x'],board)
    motion(v,'face-water',lambda:rotate(p,start['yaw']))
    end=capture('back')
    assert hypot(end['x']-start['x'],end['z']-start['z'])<.30 and end['elevation']==0
    assert p.locator(GUIDE).inner_text()==guide
    v.weight('return')
    press(p,'#plaza')
    p.wait_for_function("""()=>!document.querySelector('#viewer[data-glide]') &&
        !performance.getEntriesByName('island:residency').at(-1).detail.some(r=>r.lod==='near')""")
    v.weight('home')
    assert p.evaluate('performance.getEntriesByType("navigation").length')==1
    assert not v.data['traffic'][-1]['encoded']
    assert not p.evaluate('assets.overlap||assets.maps')
    v.peak()
    transitions(p.evaluate('crossings'))
    print('PASS two rails, end stop and return by original ramp',v.w,v.data['peak']['total'])

if __name__=='__main__':
    test_visit(check)
