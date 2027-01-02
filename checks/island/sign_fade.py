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
        1: [('今日勤務 on the duty board', (566, 199, 611, 210), CLEAR),
            ('雲梯車 above the screen', (568, 272, 600, 279), CLEAR),
            ('值班臺 on the desk', (601, 432, 686, 458), CLEAR)],
        2: [('雲梯車 from the racks', (793, 245, 835, 259), CLEAR),
            ('裝備櫃', (600, 108, 656, 127), CLEAR)],
        3: [('清消槽 behind the tender', (1040, 168, 1200, 184), FADED),
            ('水箱車 on its door', (520, 440, 630, 485), CLEAR)],
        7: [('雲梯車 under the buttons', (146, 41, 204, 56), FADED),
            ('水箱車 under 回廣場', (1034, 74, 1126, 100), FADED),
            ('救護車', (598, 46, 680, 80), CLEAR)],
    },
    390: {
        0: [('消防局 119', (262, 463, 314, 476), CLEAR)],
        1: [('雲梯車 above the screen', (154, 420, 171, 426), CLEAR),
            ('今日勤務 on the same board', (150, 376, 177, 382), CLEAR),
            ('值班臺 on the desk', (174, 510, 220, 522), CLEAR)],
        3: [('水箱車 on its door', (122, 552, 190, 580), CLEAR)],
        7: [('雲梯車 across the left edge', (17, 447, 48, 460), FADED),
            # Short enough to be whole at the right edge.
            ('水箱車 inside the right edge', (338, 454, 370, 463), CLEAR),
            ('救護車', (178, 447, 212, 461), CLEAR)],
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
