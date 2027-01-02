"""Take the public route to the kerb, then steer by hand, including two negative controls."""
from math import pi, hypot
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))

from browser import STREETS, pose, settle, visible_controls
from campus import press
from crossings import transitions
from footpath import follow, rotate
from moving_camera import motion
from visit_receipt import test_visit
from window_route import enter, next_stop

def check(v):
    p=v.page
    p.set_default_timeout(155000)
    v.weight('plaza')
    press(p,'#scene-fullscreen')
    p.locator('#scene-fullscreen[aria-pressed=true]').wait_for()
    p.evaluate('islandMotion.watch()')
    enter(p,STREETS['air'],'air')
    p.wait_for_function("!document.querySelector('#viewer[data-glide]')")
    start=pose(p)
    v.weight('street')
    for i in (1,2):
        motion(v,'to-kerb-'+str(i),lambda:next_stop(p,STREETS['air'],i))

    def capture(name,inside):
        p.locator('#street-load').wait_for(state='hidden')
        settle(p)
        rows=p.evaluate("""performance.getEntriesByName('island:residency').at(-1).detail
            .filter(r=>r.id.startsWith('air')).map(r=>r.id)""")
        assert ('air/inside' in rows)==inside,(name,rows)
        assert 'air' in rows
        visible_controls(p)
        v.shot(name)
        q=pose(p)
        v.data['steps'].append(dict(tag=name,pose=q,inside=inside))
        print(v.w,name,round(q['x'],4),round(q['z'],4),inside,flush=True)
        return q


    # The canopy sweeps over stop two. Keys must not lift a visitor through it.
    toggle='#city-flight-toggle'
    under=capture('under-eave',False)
    assert p.locator(toggle).is_hidden()
    p.locator('#world').focus()
    p.keyboard.press('Space')
    p.keyboard.press('Space')
    settle(p)
    assert pose(p)==under and p.locator(toggle).is_hidden()

    def tap(forward):
        if v.touch:
            p.locator('[data-key='+('up' if forward else 'down')+']').tap()
        else:
            p.locator('#world').focus()
            p.keyboard.press('w' if forward else 's')
        settle(p)
        return pose(p)

    def push(name,yaw,axis,edge,inside):
        def run():
            rotate(p,yaw)
            positions=[pose(p)]
            for _ in range(9):
                positions.append(tap(True))
                assert positions[-1][axis]<edge and not positions[-1]['flying']
                if len(positions)>3 and positions[-1][axis]==positions[-2][axis]==positions[-3][axis]:
                    break
            a=positions[-1][axis]
            assert edge-.18<a<edge and a==positions[-2][axis]==positions[-3][axis],positions
            capture(name,inside)
            tap(False)
            back=tap(False)
            assert back[axis]<a-.37
            v.data.setdefault('pushes',[]).append(dict(tag=name,axis=axis,boundary=edge,
                positions=positions,retreat=back))
        motion(v,name,run)

    def steer(name,waypoints):
        q=pose(p)
        path=[(q['x'],q['z']),*waypoints]
        motion(v,name,lambda:follow(v,'manual',name,path))

    # Stand in front of a red case on the cart, then take the real opening.
    push('cart',pi,'z',62.8,False)
    steer('through-door',[(-37.45,61.84),(-37.45,64.27)])
    capture('in-hall',True)
    v.weight('room')
    steer('past-water',[(-37.45,66.4),(-34.25,66.4)])
    push('apron-window',-pi/2,'x',-33.42,True)
    steer('out-again',[(-37.45,66.4),(-37.45,64.26),(-37.45,61.84)])
    capture('outside',False)
    steer('back-to-start',[(-31,61.84),(start['x'],start['z'])])
    motion(v,'face-terminal',lambda:rotate(p,start['yaw']))
    end=capture('back',False)
    assert hypot(end['x']-start['x'],end['z']-start['z'])<.3
    # On the uncovered pavement the same controls must still work.
    p.locator(toggle).wait_for()
    press(p,toggle)
    for _ in range(6):settle(p)
    above=capture('clear-sky',False)
    assert above['flying'] and above['lift']==5
    press(p,toggle)
    for _ in range(6):settle(p)
    assert capture('landed',False)==end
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
    print('PASS cart, door, water aisle, apron window and return',v.w,v.data['peak']['total'])

if __name__=='__main__':
    test_visit(check)
