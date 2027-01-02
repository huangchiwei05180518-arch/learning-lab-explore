"""First-person lab entry from the plaza. No map, E or F until inside."""
from slit_choice import predict
from math import pi
from browser import pose,settle
from campus import press
from crossings import transitions
from open_aisles import travel
from visit_receipt import test_visit
from window_route import start,capture,face

def check(v):
    p=v.page
    v.weight('plaza')
    start(p)
    p.evaluate('islandMotion.watch()')
    first=pose(p)
    capture(v,'plaza')
    travel(v,'approach','z',5.15,first['yaw'])
    p.wait_for_function("""()=>performance.getEntriesByName('island:residency').at(-1).detail
        .some(r=>r.id==='physics'&&r.lod==='near')""",timeout=14000)
    door=capture(v,'street')
    assert door['near']==['physics'] and not pose(p)['room']
    v.weight('physics')
    into=travel(v,'enter','z',-1.21,first['yaw'])
    assert into['room']=='physics'
    face(p,0)
    capture(v,'bench')
    p.locator('#near-action').wait_for(timeout=5000)
    press(p,'#near-action')
    predict(p)
    press(p,'#lab-fire')
    p.wait_for_function("!document.querySelector('#lab-count').innerText.startsWith('0 ')")
    press(p,'#lab-fire')
    v.data['counts']=p.locator('#lab-count').inner_text()
    v.shot('hits')
    press(p,'#lab-exit')
    settle(p)
    v.weight('use')
    face(p,pi)
    capture(v,'inside')
    out=travel(v,'exit','z',1.42,pi)
    assert not out['room'] and abs(out['x']-into['x'])<.12
    capture(v,'outside')
    travel(v,'away','z',8.2,pi)
    assert 'physics' not in capture(v,'clear')['near']
    press(p,'#plaza')
    assert not capture(v,'home')['near']
    v.weight('home')
    events=p.evaluate('crossings')
    transitions(events)
    lifecycle=[(r['phase'],r['z']) for r in events if r['id']=='physics'
        and r['phase'] in ('request','ready','release')]
    assert [phase for phase,z in lifecycle]==['request','ready','release'],lifecycle
    assert lifecycle[1][1]>0 and 5.8<lifecycle[2][1]<6.5,lifecycle
    v.data['residency']=lifecycle
    assert p.evaluate("performance.getEntriesByType('navigation').length===1")
    v.peak()

if __name__=='__main__':test_visit(check)
