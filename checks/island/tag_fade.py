"""Roof labels and three more streets: fade behind things, return in the open.

    python checks/island/tag_fade.py --width 1280 390 --out /tmp/island-tag-fade --part tag
    python checks/island/tag_fade.py --width 1280 390 --out /tmp/island-tag-fade --part boards

`tag` turns and walks with the ordinary controls. `boards` follows the guide
and reads painted pixels. Boxes are measured from the corner of the canvas.
Leave out --part to run both.
"""
import sys
from math import atan2, pi
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent/'line2'))
from browser import follow, pose, settle
from foot import look, walk
from local_inset import select
from sign_fade import ink
from visit_receipt import test_visit

PARTS = ['tag', 'boards']
if '--part' in sys.argv:
    at = sys.argv.index('--part')
    PARTS = [sys.argv[at+1]]
    del sys.argv[at:at+2]
CLEAR, FADED = True, False
STOPS = {
    1280: {
        'garden': {
            3: [('01 育苗盤 in front', (476, 94, 712, 142), CLEAR), ('02 滴灌 under 回廣場', (1036, 82, 1078, 116), FADED)],
            4: [('02 滴灌 in front', (509, 83, 682, 129), CLEAR), ('01 育苗盤 under the buttons', (206, 100, 246, 134), FADED)]},
        'market': {
            1: [('提籃借還 in front', (456, 116, 703, 176), CLEAR)],
            3: [('提籃借還 across the left edge', (10, 218, 70, 270), FADED), ('青菜攤', (495, 24, 736, 96), CLEAR)]},
        'observatory': {
            1: [('中央廣場 behind a post and the title', (334, 54, 378, 98), FADED), ('觀測紀錄', (398, 201, 573, 241), CLEAR)]},
    },
    390: {
        'market': {
            3: [('挑菜 under the action', (106, 371, 134, 385), FADED), ('青菜攤', (135, 107, 246, 142), CLEAR)],
            4: [('收貨點 across the left edge', (5, 231, 34, 247), FADED)],
            5: [('收貨點 from the cart', (154, 149, 212, 167), CLEAR)]},
        'observatory': {
            1: [('中央廣場 across the left edge', (55, 115, 80, 138), FADED), ('觀測紀錄', (92, 187, 160, 203), CLEAR)]},
    },
}
TAG = """id=>{
  const e=document.querySelector('.sky-tag[data-id="'+id+'"]');
  return e.hidden||e.parentElement.hidden||e.dataset.bearing?0:+getComputedStyle(e).opacity;
}"""


def tag(v):
    """A street tree crosses the line to the hospital. Then a blind wall."""
    p = v.page
    select(p, 'school')
    here = pose(p)
    x, z = p.evaluate("""async()=>{
      const d=(await import('./city/landmarks.js')).buildingById.get('hospital');return [d.x,d.z];}""")
    look(p, atan2(here['x']-x, here['z']-z), .06)
    seen = []

    def note(label):
        p.wait_for_timeout(200)
        seen.append((label, p.evaluate(TAG, 'hospital')))
        print(v.w, 'hospital', label, seen[-1][1], round(pose(p)['x'], 2), flush=True)
        v.shot(f'tag-{len(seen)}-{label}')
    walk(v, 'x', -11.6, margin=.3)
    note('behind-the-tree')
    walk(v, 'x', -15.2, margin=.3)
    note('past-the-tree')
    walk(v, 'x', -11.6, direction=-1, margin=.3)
    note('back-again')
    walk(v, 'x', -15.2, margin=.3)
    note('past-it-again')
    v.data['steps'].append(dict(tag='hospital', seen=seen))
    wrong = [s for s, shown in zip(seen, (False, True, False, True)) if not (s[1] > .8 if shown else s[1] < .15)]

    # Two metres from the back wall of the library, its name and two more
    # used to float on the plaster.
    select(p, 'observatory')
    look(p, pose(p)['yaw']+3*pi/4, .02)
    p.wait_for_timeout(200)
    for name in ('library', 'school', 'hospital'):
        value = p.evaluate(TAG, name)
        print(v.w, 'wall', name, value, flush=True)
        if value > .15:
            wrong.append(('wall', name, value))
    v.shot('tag-5-wall')
    return wrong


def boards(v):
    p = v.page
    wrong = []
    for place, stops in STOPS[v.w].items():
        select(p, place)
        for i in range(1, max(stops)+1):
            follow(p)
            if i not in stops:
                continue
            settle(p)
            p.wait_for_timeout(500)
            shot = f'{place}-{i:02d}'
            v.shot(shot)
            # follow() may scroll the page on a phone.
            b = p.locator('#world').bounding_box()
            for name, (l, t, r, d), readable in stops[i]:
                share = ink(v.dest/(shot+'.png'), tuple(round(n) for n in (l+b['x'], t+b['y'], r+b['x'], d+b['y'])))
                ok = share > .08 if readable else share < .015
                v.data['steps'].append(dict(place=place, stop=i, board=name, readable=readable, ink=round(share, 4), ok=ok))
                print(v.w, shot, 'ok  ' if ok else 'FAIL', name, 'readable' if readable else 'faded', round(share, 3), flush=True)
                if not ok:
                    wrong.append((shot, name, share))
    return wrong


def check(v):
    v.weight('plaza')
    wrong = [w for part in PARTS for w in globals()[part](v)]
    assert not wrong, wrong


if __name__ == '__main__':
    test_visit(check)
