"""From the mall door, step onto the public shuttle stop and turn back.
The low-detail rosette, shop window and sign must stay on the same facade.
"""
from browser import pose
from campus import press
from crossings import transitions
from fire_walk import level
from gallery_sill import step
from moving_camera import motion
from visit_receipt import test_visit
from window_route import capture,enter


def walk(v):
    p=v.page
    v.weight('plaza')
    press(p,'#scene-fullscreen')
    p.locator('#scene-fullscreen[aria-pressed=true]').wait_for()
    p.evaluate('islandMotion.watch()')
    enter(p,'shopping-centre','mall')
    level(v)
    assert capture(v,'near')['near']==['mall']
    original=pose(p)
    v.weight('mall')
    for tag,id,back in [('curb','shuttle',True),('door','mall',False)]:
        def change():
            for _ in range(4):
                step(v,back)
                if (pose(p)['z']>42.18)==back:break
            p.wait_for_function("""id=>performance.getEntriesByName('island:residency').at(-1).detail
                .some(r=>r.id===id&&r.lod==='near')""",arg=id)
        motion(v,tag,change)
        assert capture(v,tag)['near']==[id]
        v.weight(tag)
        here=pose(p)
        assert abs(here['x']-original['x'])<.02 and abs(here['yaw']-original['yaw'])<.01
    assert abs(here['z']-original['z'])<.52
    press(p,'#plaza')
    p.wait_for_function("document.querySelector('#location').innerText==='中央廣場' && !document.querySelector('#viewer[data-glide]')",timeout=80000)
    assert not capture(v,'home')['near']
    v.weight('home')
    v.peak()
    events=p.evaluate('crossings')
    transitions(events)
    assert [e['id'] for e in events if e['phase']=='ready']==['mall','shuttle','mall']
    assert not p.evaluate('assets.overlap')


if __name__=='__main__':test_visit(walk)
