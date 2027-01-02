"""針葉林：尖塔形的冷杉林，林下密生矮竹，剖面畫出竹子的地下莖。"""
import random, sys
sys.path.insert(0, 'tools/scene-art')
from common import Profile, label, leader, scale_at, inset, svg, write
from forest import fir, upright_cone, bamboo, rhizome, pheasant, fog
random.seed(41)
W, H = 1344, 470
ground = Profile([(0, 352), (300, 342), (600, 336), (900, 330), (1200, 318), (1344, 312)])
b = []
a = b.append
a('<defs><linearGradient id="cf-sky" x2="0" y2="1"><stop stop-color="#d4e2ea"/><stop offset="1" stop-color="#edf0e8"/></linearGradient></defs>')
a(f'<rect width="{W}" height="{H}" fill="url(#cf-sky)"/>')
for i, x in enumerate(range(0, 1344, 46)):
    a(fir(x, ground.gy(x) - 16, 200 + (i % 4) * 16, '#a3b8b0', '#97aea5'))
a(fog(210, op=.5))
firs = [(70, 330), (210, 300), (350, 340), (500, 310), (650, 340), (820, 300), (980, 330), (1120, 300), (1270, 330)]
for x, h in firs:
    a(fir(x, ground.gy(x), h))
# upright cones on the top tiers of two firs
for x, h in ((350, 340), (980, 330)):
    top = ground.gy(x) - h * .98
    for dx, dy in ((-10, 40), (10, 44), (-16, 70), (14, 74)):
        a(upright_cone(x + dx, top + dy, 1.35))
# dense dwarf bamboo under the firs
a(bamboo(0, 990, ground.gy, 46) + bamboo(1150, 1344, ground.gy, 46, seed=5))
a(f'<path d="{ground.fill(H)}" fill="#4e3f33"/><path d="{ground.path()}" fill="none" stroke="#6b5a3e" stroke-width="6"/>')
# rhizome section under a patch of bamboo
a(rhizome(420, 860, ground.gy, 26))
# mikado pheasant at the edge of the bamboo
px = 1060; py = ground.gy(px) - 20
a(pheasant(px, py, 'mikado', 1.1, pecking=False))
# magnified upright cone with winged seeds
cn = ('<rect x="60" y="30" width="200" height="200" fill="#e6ece8"/>'
      '<path d="M120 170 C140 150 180 146 210 150" stroke="#4a3a2c" stroke-width="6" fill="none"/>'
      '<rect x="144" y="70" width="30" height="80" rx="15" fill="#6a4f7a" stroke="#4d3a5a" stroke-width="2"/>'
      + ''.join(f'<path d="M146 {82 + i * 12} h26" stroke="#4d3a5a" stroke-width="1.6"/>' for i in range(6))
      + '<g fill="#b59a6a" stroke="#7a6440"><path d="M196 96 c10 -4 20 0 22 8 c-8 2 -16 0 -22 -8z"/><circle cx="196" cy="96" r="3"/>'
      '<path d="M200 124 c10 -2 18 4 18 12 c-8 0 -16 -4 -18 -12z"/><circle cx="200" cy="124" r="3"/></g>')
a(inset(160, 110, 58, cn, '毬果朝上長，種子帶翅', color='#4d3a5a'))
a(label(760, 40, '尖塔形的樹冠，雪容易滑落', w=214, color='#24483a'))
a(leader(640, ground.gy(640) + 26, 640, 416) + label(640, 440, '竹子的地下莖橫著長', w=170, color='#f1ebe0').replace('fill="#fffdf4" fill-opacity=".93"', 'fill="#2e2620" fill-opacity=".75"'))
a(label(300, 300, '林下密生矮竹', w=122, color='#35562e'))
a(leader(px - 20, py + 10, 1060, 420) + label(1080, 444, '在竹叢邊覓食', w=122, color='#f1ebe0').replace('fill="#fffdf4" fill-opacity=".93"', 'fill="#2e2620" fill-opacity=".75"'))
desc = ('原創剖面示意，非比例。一片冷杉為主的針葉林，樹冠尖窄像高塔，遠處還有一排排淡色的針葉樹和雲霧。'
        '兩棵冷杉的樹冠上方長著朝上直立的紫色毬果；左上的放大圖畫出毬果和帶翅的種子。'
        '林下密密長著矮竹，中段剖面畫出竹子在土裡橫著長的地下莖，節上長根、冒出新芽。右邊竹叢邊有一隻帝雉。小動物放大畫出。')
write(sys.argv[1] if len(sys.argv) > 1 else 'assets/scenes/conifer.svg',
      svg((0, 0, W, H), '針葉林的剖面示意', desc, b))
