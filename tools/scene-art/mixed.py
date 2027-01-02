"""針闊葉混生林：同一片林子裡有針葉樹和闊葉樹。"""
import random, sys
sys.path.insert(0, 'tools/scene-art')
from common import Profile, label, leader, scale_at, inset, svg, write
from forest import broadleaf_tree, fir, cypress, maple, pheasant, fog, shrub
random.seed(31)
W, H = 1344, 470
ground = Profile([(0, 372), (260, 360), (560, 350), (860, 344), (1160, 336), (1344, 330)])
b = []
a = b.append
a('<defs><linearGradient id="mx-sky" x2="0" y2="1"><stop stop-color="#dce6e6"/><stop offset="1" stop-color="#eef0e6"/></linearGradient></defs>')
a(f'<rect width="{W}" height="{H}" fill="url(#mx-sky)"/>')
for i, x in enumerate(range(10, 1344, 70)):
    g = ground.gy(x) - 14
    if i % 2:
        a(fir(x, g, 190, '#9fb6a6', '#93ab9a'))
    else:
        a(broadleaf_tree(x, g, 170, 110, seed=i, fills=('#a9c0a0', '#b3c8aa', '#9eb797')))
a(fog(170, op=.55))
trees = [('cy', 110, 340, 190), ('bl', 300, 280, 200), ('mp', 480, 250, 180), ('fir', 640, 330, 0),
         ('bl', 800, 290, 210), ('cy', 980, 330, 190), ('mp', 1150, 240, 170), ('fir', 1290, 320, 0)]
for kind, x, h, w in trees:
    g = ground.gy(x)
    a({'cy': lambda: cypress(x, g, h, w), 'bl': lambda: broadleaf_tree(x, g, h, w, seed=x),
       'mp': lambda: maple(x, g, h, w), 'fir': lambda: fir(x, g, h)}[kind]())
for x in (200, 560, 900, 1240):
    a(shrub(x, ground.gy(x) + 2, 64, 34))
a(f'<path d="{ground.fill(H)}" fill="#5c4a38"/><path d="{ground.path()}" fill="none" stroke="#8f6e44" stroke-width="10"/>')
# fallen maple leaves on the ground
a(''.join(f'<path d="M{x} {ground.gy(x) - 3:.0f} l4 -5 l4 5 l-4 3z" fill="{random.choice(("#d9743d", "#c9573a", "#e0a23a"))}"/>' for x in range(420, 1250, 23)))
# mikado pheasant on the forest floor
px = 720; py = ground.gy(px) - 20
a(pheasant(px, py, 'mikado', 1.1))
# magnified scale leaves and a maple leaf
sc = ('<rect x="1060" y="30" width="200" height="180" fill="#e8efe2"/>'
      '<path d="M1090 120 C1120 110 1140 100 1170 96" stroke="#5d7f4e" stroke-width="10" stroke-linecap="round" fill="none"/>'
      + ''.join(f'<path d="M{1098 + i * 12} {118 - i * 3.6:.0f} l6 -8 l6 8 l-6 6z" fill="#86a86c" stroke="#4f7240" stroke-width="1"/>' for i in range(6))
      + '<path d="M1130 106 C1140 80 1150 70 1160 62" stroke="#5d7f4e" stroke-width="7" stroke-linecap="round" fill="none"/>')
a(inset(1130, 96, 56, sc, '紅檜：小鱗片貼在小枝上'))
mp = ('<rect x="180" y="30" width="200" height="180" fill="#f1ece2"/>'
      '<path d="M260 150 L260 120 M260 120 L232 96 L244 92 L236 74 L252 80 L260 60 L268 80 L284 74 L276 92 L288 96 L260 120Z" fill="#d1603a" stroke="#9c3f24" stroke-width="2"/>'
      '<path d="M260 120 L240 84 M260 120 L280 84 M260 120 V66" stroke="#9c3f24" stroke-width="1.4"/>')
a(inset(260, 100, 50, mp, '槭樹：寬葉秋冬變色', color='#8c3a22'))
a(label(640, 40, '針葉樹和闊葉樹混在一起', w=200, color='#35562e'))
a(label(640, 200, '雲霧常停在林間', w=136, color='#4a6272'))
a(leader(px - 30, py + 14, 640, 430) + label(620, 452, '在林下地面覓食', w=140, color='#f1ebe0').replace('fill="#fffdf4" fill-opacity=".93"', 'fill="#3b2f22" fill-opacity=".7"'))
desc = ('原創剖面示意，非比例。一片針闊葉混生林：尖塔形的針葉樹、樹冠寬大的紅檜、圓樹冠的闊葉樹和葉子轉紅的槭樹交錯生長，遠處林間停著雲霧。'
        '林下地面散落紅黃的落葉，一隻帝雉在地上覓食。左上的放大圖是槭樹的掌狀葉，右上的是紅檜貼在小枝上的鱗片狀葉。小動物放大畫出。')
write(sys.argv[1] if len(sys.argv) > 1 else 'assets/scenes/mixed.svg',
      svg((0, 0, W, H), '針闊葉混生林的剖面示意', desc, b))
