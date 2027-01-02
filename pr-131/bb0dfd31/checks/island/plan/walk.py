"""Use the public controls from the fashion shop to the market and down to B1.

Run from the repo root. This checks the same inputs as the plan without
writing a game pose, advancing a clock or teleporting through a stair.
"""
import json
from math import atan2, hypot, pi
from pathlib import Path
import sys

island = Path(__file__).resolve().parent.parent
sys.path[:0] = [str(island), str(island / 'line2')]

from browser import choose_walk, GUIDE, USE, act, pose
from crossings import transitions
from foot import along, capture, done, gate, guide, look
from metro import ACTION, button
from visit_receipt import test_visit as visit


def check(v):
    p = v.page
    doc = (island.parents[1] / 'island-plan.html').read_text()
    plan = json.loads(doc.split('id="survey">', 1)[1].split('</script>', 1)[0])
    places = {q['id']: q for q in plan['entries']}
    m1, m2 = [next(s for s in plan['transit']['subway'] if s['code'] == code) for code in ('M1', 'M2')]
    depth = plan['clearance']['subwayY']

    def observe(tag, expected, target=None, height=0, tolerance=.005):
        row = capture(v, tag)
        where = row['pose']
        q = places[expected]
        x, z = target or q['point']
        assert q['name'] in row['where'], (expected, row)
        assert row['near'] == [q['owner']], row
        assert hypot(where['x']-x, where['z']-z) < tolerance, (row, x, z)
        assert abs(height - where['elevation']) < .002
        assert not where['room'] and not where['flying']

    gate(v, 'clothing-shop')
    p.set_default_timeout(180000)
    assert '服飾店' in p.locator('#location').inner_text()
    assert p.locator(USE).get_attribute('data-equipment') == 'marketWalk'
    choose_walk(p,'沿街去市場')
    p.wait_for_function("document.querySelector('#building-visit').innerText==='到入口取籃'")
    observe('02-market', 'market')
    v.weight('market')

    # Walk across the street without a second map visit. Width is still
    # measured at the original CSS viewport, with touch below 600 px.
    x, z = places['market']['point']
    dest_x, dest_z = places[m1['id']]['point']
    along(v, 'z', dest_z, atan2(x-dest_x, z-dest_z), tol=.28)
    look(p, -pi/2)
    p.wait_for_function("document.querySelector('#location').innerText.includes('市中心站')")
    observe('03-street', m1['id'], tolerance=.42)
    v.weight('metro')
    allowed = lambda y: depth-.005 <= y <= .005
    middle = (m1['stair'][0] + m1['end'][0]) / 2
    along(v, 'x', middle, -pi/2, height=allowed)
    stair = capture(v, '04-stair')
    assert depth*.67 < stair['pose']['elevation'] < depth*.33 and stair['near'] == ['metro']
    along(v, 'x', m1['boarding'][0], -pi/2, tol=.27, height=allowed)
    observe('05-platform', m1['id'], m1['boarding'], depth, .44)
    if p.locator(ACTION).inner_text() == '候車':
        button(p, '候車')
    p.wait_for_function("document.querySelector('#rail-live').innerText.includes('停靠')")
    button(p, '上車')
    assert p.locator('#world').get_attribute('aria-label').startswith('捷運')
    capture(v, '06-cabin')
    button(p, '發車')
    p.wait_for_function("document.querySelector('#rail-action').innerText==='下車'")
    button(p, '下車')
    observe('07-campus', m2['id'], m2['boarding'], depth)
    assert '往校園出口' in p.locator(GUIDE).inner_text()
    v.weight('ride')
    for i in (1, 2):
        guide(v, '08-exit-'+str(i))
    observe('09-surface', m2['id'])
    done(v)
    transitions(p.evaluate('crossings'))
    assert p.evaluate("crossings.filter(x=>x.id==='metro'&&x.phase==='ready').length===1")
    assert not any('island-plan.html' in f['url'] for t in v.data['traffic'] for f in t['files'])


if __name__ == '__main__':
    visit(check)
