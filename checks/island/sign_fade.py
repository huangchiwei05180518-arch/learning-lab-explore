"""Five places where a board used to show half a word around the firehouse.

    python checks/island/sign_fade.py --width 1280 390 --out /tmp/island-sign-fade

Reads the painted pixels of the canvas, not the state behind them. A box that
holds lettering has ink on the enamel; faded lettering leaves one flat colour.
Boxes are in page pixels at the guide's own stops and avoid every control.
"""
from PIL import Image

from browser import GUIDE, follow, settle
from local_inset import select
from visit_receipt import test_visit

CLEAR, FADED = True, False
BOARDS = {
    1280: {
        0: [('警察局 across the left edge', (52, 292, 106, 322), FADED),
            ('消防局 119', (776, 306, 850, 326), CLEAR)],
        1: [('03 出車 behind the officer and a screen', (580, 292, 614, 310), FADED),
            ('01 接報 on the same board', (556, 229, 640, 252), CLEAR),
            ('01 接報 on the desk', (520, 440, 760, 490), CLEAR)],
        2: [('03 出車 from the racks', (778, 272, 884, 299), CLEAR),
            ('02 著裝', (555, 72, 700, 108), CLEAR)],
        3: [('回局清消 behind the tender', (1040, 168, 1200, 184), FADED),
            ('水箱車 on its door', (520, 440, 630, 485), CLEAR)],
        7: [('雲梯車·高處救援 under the buttons', (150, 40, 290, 56), FADED),
            ('水箱車·供水滅火 under 回廣場', (960, 70, 1122, 104), FADED),
            ('救護車·緊急救護', (470, 42, 810, 84), CLEAR)],
    },
    390: {
        0: [('消防局 119', (262, 463, 314, 476), CLEAR)],
        1: [('03 出車 behind the officer and a screen', (160, 433, 181, 443), FADED),
            ('01 接報 on the same board', (146, 393, 192, 408), CLEAR)],
        3: [('水箱車 on its door', (122, 552, 190, 580), CLEAR)],
        7: [('雲梯車·高處救援 across the left edge', (17, 447, 70, 460), FADED),
            ('水箱車·供水滅火 across the right edge', (308, 452, 372, 464), FADED),
            ('救護車·緊急救護', (138, 444, 252, 461), CLEAR)],
    },
}


def ink(path, box):
    """Share of pixels that stand out from the enamel of the plate."""
    image = Image.open(path).convert('RGB').crop(box)
    data = image.tobytes()
    pixels = [data[i:i+3] for i in range(0, len(data), 3)]
    paper = [sorted(p[i] for p in pixels)[len(pixels)//2] for i in range(3)]
    return sum(max(abs(a-b) for a, b in zip(p, paper)) > 52 for p in pixels)/len(pixels)


def check(v):
    p = v.page
    wrong = []
    v.weight('plaza')
    select(p, 'fire-station')
    for i in range(max(BOARDS[v.w])+1):
        if i:
            follow(p)
        if i not in BOARDS[v.w]:
            continue
        settle(p)
        p.wait_for_timeout(500)
        tag = '%02d' % i
        v.shot(tag)
        for name, box, readable in BOARDS[v.w][i]:
            share = ink(v.dest/(tag+'.png'), box)
            ok = share > .08 if readable else share < .015
            v.data['steps'].append(dict(stop=i, board=name, readable=readable, ink=round(share, 4), ok=ok))
            print(v.w, tag, 'ok  ' if ok else 'FAIL', name, 'readable' if readable else 'faded', round(share, 3), flush=True)
            if not ok:
                wrong.append((i, name, share))
    # 回 is a box within a box. At the far end of the bridge it reads as a
    # missing glyph, and the turn arrow is missing from most Chinese fonts.
    text = p.evaluate("""async()=>{
      const {drillPlan}=await import('./city/architecture/drill-plan.js');
      const {exit,turnBack}=drillPlan().gallery;return exit+turnBack;}""")
    if set(text) & set('回↶'):
        wrong.append(('bridge', text))
    print(v.w, 'bridge', text)
    assert not wrong, wrong


if __name__ == '__main__':
    test_visit(check)
