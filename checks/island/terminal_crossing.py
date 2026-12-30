"""Walk straight towards the terminal. Compare with the guided turn in door_motion.

A visitor only walking along the kerb must not pay for the hall. On the
ordinary connection used by this check, the board should be ready by the
sill. terminal_door.py separately holds and aborts the response.
"""
import json
import math
import subprocess

from browser import pose
from campus import press
from door_motion import WATCH
from line2.foot import along, look
from moving_camera import motion, visit_receipt
from window_route import enter, capture


def check(v):
    # Read the same street, door and envelope as the level. This is the
    # north/south crossing, not a new player waypoint or a write to the map.
    centre, front, sill, kerb = json.loads(subprocess.check_output([
        'node', '--input-type=module', '-e', """
        import {airfield as a} from './city/architecture/sites.js';
        const x=(a.door[0]+a.door[1])/2;
        if(a.heading!==0)throw Error('Reorient the street walk for the new site');
        console.log(JSON.stringify([a.world(x,a.front)[0],a.world(x,a.front)[1],
            a.world(x,a.envelope[2])[1],a.entrances['aviation-terminal'][1]]));
    """]))
    p = v.page
    p.set_default_timeout(90000)
    v.weight('plaza')
    press(p, '#scene-fullscreen')
    p.locator('#scene-fullscreen[aria-pressed=true]').wait_for()
    enter(p, 'aviation-terminal', 'air')
    p.wait_for_function("!document.querySelector('#viewer[data-glide]')")
    capture(v, 'outside')
    v.weight('street')
    p.evaluate('islandMotion.watch()')
    p.evaluate(WATCH)

    along(v, 'x', centre, math.pi / 2, tol=.315)
    look(p, math.pi)
    capture(v, 'start')
    v.weight('passby')
    assert not p.evaluate("crossings.some(r=>r.id==='air/inside')")
    assert abs(pose(p)['z'] - kerb) < .35

    path = motion(v, 'crossing', lambda: along(v, 'z', front + 1.106, math.pi, tol=.315))
    p.wait_for_function("crossings.some(r=>r.phase==='interior-ready')")
    assert capture(v, 'inside')['interior']
    v.weight('interior')
    look(p, 0)
    motion(v, 'back', lambda: along(v, 'z', kerb, 0, tol=.319))
    assert not capture(v, 'back-at-kerb')['interior']
    v.weight('exit')
    press(p, '#plaza')
    p.wait_for_function("""()=>document.querySelector('#location').innerText==='中央廣場'
        && !document.querySelector('#viewer[data-glide]')
        && !performance.getEntriesByName('island:residency').at(-1).detail
          .some(r=>r.lod==='near'||r.id==='air/inside')""")
    capture(v, 'home')
    v.weight('return')
    v.peak()

    seq = p.evaluate("""crossings.filter(r=>r.id==='air/inside'&&
        ['interior-request','interior-ready','interior-release'].includes(r.phase))""")
    assert [e['phase'] for e in seq] == ['interior-request','interior-ready','interior-release']
    start, ready, released = seq
    first = next(r for r in path['samples'] if r['z'] >= sill)
    result = v.data['test'] = dict(cx=centre, door=front, sill=sill, request=start, ready=ready,
        release=released, cross=first, lead=sill-ready['z'], leadMs=round(first['ms']-ready['ms'], 1),
        banners=p.evaluate('doorBanners'))
    print(v.w, 'lead metres', round(result['lead'], 3), 'lead ms', result['leadMs'])
    assert kerb < start['z'] < front and ready['z'] < sill and result['leadMs'] > 0, result
    assert not any('正在載入航廈內部' in r['text'] for r in result['banners'])
    assert kerb < released['z'] < sill and released['local'] == start['local']
    assert not p.evaluate('assets.overlap||assets.maps')
    assert p.evaluate("performance.getEntriesByType('navigation').length===1")
    assert [s['encoded'] > 0 for s in v.data['traffic']] == [True, True, False, True, False, False]


if __name__ == '__main__':
    visit_receipt.test_visit(check)
