"""Find an unmarked trail, read it and walk forward using only the public controls."""
from math import cos, hypot
from browser import pose, settle, visible_controls
from campus import press
from line2.foot import walk
from local_inset import select
from visit_receipt import test_visit


def check(v):
    p = v.page
    v.weight('plaza')
    toggle = '#city-place-toggle'
    panel = p.locator('#city-place-controls')
    for key in ('ecosystem-forest', 'mountain-band-rong', 'mountain-band-nan-oak',
                'mountain-band-mixed', 'mountain-band-tsuga', 'mountain-band-fir',
                'mountain-band-alpine', 'ecosystem-alpine'):
        select(p, key)
        origin = pose(p)
        label = '看植群' if key.startswith('mountain-') else '看棲地'
        assert p.locator(toggle).inner_text() == label
        visible_controls(p)
        row = dict(id=key, at=origin, where=p.locator('#location').inner_text(), label=label)
        v.data['steps'].append(row)
        v.shot(key)
        press(p, toggle)
        panel.wait_for()
        row['choices'] = panel.locator('button:visible').all_inner_texts()
        assert any('生態圖解' in s for s in row['choices'])
        assert p.locator(toggle).get_attribute('aria-expanded') == 'true'
        v.shot(key+'-choices')
        press(p, toggle)
        panel.wait_for(state='hidden')
        assert pose(p) == origin
        # Cross the old headwater seam. Do not set a position or move the camera.
        d = 4.5 if key == 'mountain-band-alpine' else 3
        pos = walk(v, 'z', origin['z'] - d*cos(origin['yaw']), margin=.15)
        row['distance'] = hypot(pos['x']-origin['x'], pos['z']-origin['z'])
        assert abs(row['distance'] - d) < .75, row
        v.shot(key+'-forward')
        press(p, '#return-to-entry')
        p.wait_for_function("!document.querySelector('#viewer[data-glide]')", timeout=50000)
        settle(p)
        row['back'] = pose(p)
        assert row['back'] == origin, row
        v.weight(key)
    select(p, 'ecosystem-broadleaf')
    assert p.locator(toggle).inner_text() == '觀察'
    assert p.locator('.city-world-pin').filter(has_text='赤腹松鼠').is_visible()
    visible_controls(p)
    press(p, '#plaza')
    p.wait_for_function("document.querySelector('#location').innerText==='中央廣場'")
    v.shot('home')
    v.weight('home')
    v.peak()


if __name__ == '__main__':
    test_visit(check)
