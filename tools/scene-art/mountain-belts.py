"""山地植群帶：一座山的側面，從山腳到山頂的森林一段段換樣子。
每一帶放在 <g data-belt="..."> 裡，頁面可以單獨突顯。"""
import math, random, sys
sys.path.insert(0, 'tools/scene-art')
from common import Profile, label, svg, write
from forest import broadleaf_tree, fir, cypress, maple, rhodo, juniper_mat, fog, shrub
random.seed(71)
W, H = 1344, 560
mtn = Profile([(0, 548), (160, 530), (320, 486), (470, 430), (600, 370), (720, 300), (830, 236), (930, 172), (1020, 118), (1090, 80), (1140, 62), (1190, 76), (1260, 120), (1344, 170)])
# belt tops (y), with a little waviness so the edges are not ruler lines
BELTS = [('lowland', 590, 436, '#cfe0b8'), ('montane', 436, 300, '#b8d0a8'), ('subalpine', 300, 140, '#a9c2b4'), ('alpine', 140, -20, '#d8d2bc')]
b = []
a = b.append
a('<defs><linearGradient id="mb-sky" x2="0" y2="1"><stop stop-color="#cfe0ea"/><stop offset="1" stop-color="#eef2ea"/></linearGradient>'
  f'<clipPath id="mb-mtn"><path d="{mtn.fill(H)}"/></clipPath>'
  '<marker id="mb-ar" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0 L10 5 L0 10z" fill="#3e5b6a"/></marker></defs>')
a(f'<rect width="{W}" height="{H}" fill="url(#mb-sky)"/>')


def wave(y, amp=10):
    return ' '.join(f'L{x} {y + amp * math.sin(x / 90):.0f}' for x in range(0, W + 1, 24))


body = []
for key, bottom, top, color in BELTS:
    d = f'M0 {bottom} ' + wave(bottom).replace('L0', 'L0', 1)[0:] + f' L{W} {top} ' + ' '.join(f'L{x} {top + 10 * math.sin(x / 90):.0f}' for x in range(W, -1, -24)) + 'Z'
    d = f'M0 {bottom + 10 * math.sin(0):.0f} ' + ' '.join(f'L{x} {bottom + 10 * math.sin(x / 90):.0f}' for x in range(0, W + 1, 24)) + ' ' + ' '.join(f'L{x} {top + 10 * math.sin(x / 90):.0f}' for x in range(W, -1, -24)) + 'Z'
    body.append((key, f'<path d="{d}" fill="{color}"/>'))
a('<g clip-path="url(#mb-mtn)">' + ''.join(f'<g data-belt="{k}">{p}</g>' for k, p in body) + '</g>')
a(f'<path d="{mtn.path()}" fill="none" stroke="#7d8a70" stroke-width="3"/>')


def on_slope(x0, x1, step):
    return [(x, mtn.gy(x)) for x in range(x0, x1, step)]


trees = {'lowland': '', 'montane': '', 'mixed': '', 'subalpine': '', 'alpine': ''}
for x, g in on_slope(20, 430, 52):
    trees['lowland'] += broadleaf_tree(x, g + 4, 70, 64, seed=x, fills=('#6ea653', '#7bb35d', '#5f984a'))
for x, g in on_slope(440, 720, 44):
    if 560 <= x <= 650:
        continue
    trees['montane'] += broadleaf_tree(x, g + 4, 62, 54, seed=x, fills=('#3f7a45', '#4c8a50', '#356c3c'))
# a patch of mixed forest inside the upper montane belt: cypress, maple and broadleaf together
for i, (x, g) in enumerate(on_slope(560, 660, 30)):
    trees['mixed'] += (cypress(x, g + 4, 64, 44) if i % 3 == 0 else maple(x, g + 4, 56, 44) if i % 3 == 1 else broadleaf_tree(x, g + 4, 58, 48, seed=x))
for x, g in on_slope(730, 1010, 26):
    h = 76 - max(0, x - 900) * .35
    trees['subalpine'] += fir(x, g + 4, h, tiers=5)
trees['alpine'] += juniper_mat(1020, 1080, mtn.gy) + rhodo(1100, mtn.gy(1100) + 2, .8) + juniper_mat(1200, 1260, mtn.gy) + rhodo(1290, mtn.gy(1290) + 2, .8)
a(fog(330, 380, 860, .5, seed=3))
a('<g data-belt="lowland">' + trees['lowland'] + '</g>')
a('<g data-belt="montane">' + trees['montane'] + '</g>')
a('<g data-belt="mixed">' + trees['mixed'] + '</g>')
a('<g data-belt="subalpine">' + trees['subalpine'] + '</g>')
a('<g data-belt="alpine">' + trees['alpine'] + '</g>')
# treeline and temperature arrow
a('<path d="M990 140 H1300" stroke="#3e5b6a" stroke-width="2" stroke-dasharray="6 5" fill="none" clip-path="url(#mb-mtn)"/>')
a(label(1180, 196, '林線以上樹長不高', w=150, color='#3e5b6a'))
a('<path d="M70 470 V120" stroke="#3e5b6a" stroke-width="3" marker-end="url(#mb-ar)"/>')
a(label(70, 96, '越高越冷', w=92, color='#3e5b6a'))
a(label(160, 300, '每升高 1,000 公尺', w=150, color='#3e5b6a') + label(160, 328, '平均約降 6.5°C', w=130, color='#3e5b6a'))
desc = ('原創示意，非比例。一座山的側面，由左下的山腳往右上升到山頂。山坡分成幾段顏色：最下面是較溫暖、樹冠圓而濃密的常綠闊葉林；'
        '往上是較涼、常有雲霧的山地闊葉林，其中一片林子混著紅檜、槭樹和闊葉樹；再往上是尖塔形的針葉林，越接近林線樹越矮；林線以上只有貼地的矮灌叢。'
        '左邊的箭頭表示越高越冷，標出平均每升高 1,000 公尺氣溫約降 6.5°C。')
write(sys.argv[1] if len(sys.argv) > 1 else 'assets/scenes/mountain-belts.svg',
      svg((0, 0, W, H), '山地植群帶的示意', desc, b))
