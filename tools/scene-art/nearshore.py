"""近岸淺海珊瑚礁：側面剖面。左邊是岸，往右是清澈的淺海和礁。"""
import random, math, sys
sys.path.insert(0, 'tools/scene-art')
from common import Profile, label, leader, scale_at, inset, svg, write
random.seed(5)
W, H = 1344, 470
SEA = 96
floor = Profile([(0, 60), (110, 74), (170, 96), (230, 250), (270, 330), (300, 352), (420, 360), (560, 340), (700, 318),
                 (820, 330), (900, 372), (1000, 392), (1120, 380), (1240, 420), (1344, 440)])
b = []
a = b.append
a('<defs><linearGradient id="ns-sky" x2="0" y2="1"><stop stop-color="#d3e7ee"/><stop offset="1" stop-color="#eef4ef"/></linearGradient>'
  '<linearGradient id="ns-sea" x2="0" y2="1"><stop stop-color="#7cc9d6"/><stop offset=".6" stop-color="#3f9bb3"/><stop offset="1" stop-color="#2c7593"/></linearGradient>'
  f'<clipPath id="ns-water"><path d="{floor.above(SEA)}"/></clipPath></defs>')
a(f'<rect width="{W}" height="{H}" fill="url(#ns-sky)"/>')
a(f'<g clip-path="url(#ns-water)"><rect y="{SEA}" width="{W}" height="{H - SEA}" fill="url(#ns-sea)"/>'
  + ''.join(f'<path d="M{x} {SEA} L{x - 60} {H} L{x - 20} {H} L{x + 24} {SEA}Z" fill="#ffffff" opacity=".09"/>' for x in (380, 620, 860, 1100))
  + '</g>')
a(f'<path d="M172 {SEA} ' + ' '.join(f'q15 -6 30 0' for _ in range(40)) + '" fill="none" stroke="#eaf6f6" stroke-width="2.5"/>')
# sandy bottom and the reef rock
a(f'<path d="{floor.fill(H)}" fill="#d9c79a"/>')
reef = Profile([(360, 372), (420, 330), (520, 300), (640, 284), (760, 290), (840, 318), (900, 380)])
a(f'<path d="{reef.fill(H)}" fill="#c8b48a"/><path d="{reef.path()}" fill="none" stroke="#a99670" stroke-width="2"/>')
# layers inside the reef: old skeletons piled up
for i, y in enumerate((330, 360, 390, 420)):
    a(f'<path d="M{400 + i * 14} {y + 10} C520 {y - 14} 760 {y - 20} {880 - i * 10} {y + 14}" fill="none" stroke="#b09c72" stroke-width="2" stroke-dasharray="10 6"/>')
a('<g fill="#efe6cc" stroke="#b09c72" stroke-width="1">' + ''.join(
    f'<path d="M{x} {y} l6 -8 l6 8 l-3 4 h-6z"/>' for x, y in [(470, 350), (560, 372), (650, 352), (740, 380), (620, 410), (520, 420), (790, 350)]) + '</g>')
# a crevice in the reef where the urchin hides by day
cx, cy = 826, 342
a(f'<path d="M{cx - 44} {cy - 6} C{cx - 30} {cy - 30} {cx + 20} {cy - 34} {cx + 40} {cy - 2} C{cx + 30} {cy + 22} {cx - 30} {cy + 22} {cx - 44} {cy - 6}Z" fill="#4c5a5a"/>')
urch = f'<circle cx="{cx}" cy="{cy}" r="12" fill="#2a2430"/>'
for k in range(16):
    t = math.radians(k * 22.5 + 8)
    L = 30 if math.sin(t) < .2 else 14
    urch += f'<path d="M{cx} {cy} L{cx + L * math.cos(t):.1f} {cy - L * math.sin(t):.1f}" stroke="#231d2a" stroke-width="2"/>'
a(urch)
# branching and mound corals on top of the reef
def branch(x, y, s=1, color='#e08f72'):
    d = ''
    def rec(x0, y0, ang, L, depth):
        nonlocal d
        x1 = x0 + L * math.cos(math.radians(ang)); y1 = y0 - L * math.sin(math.radians(ang))
        d += f'<path d="M{x0:.1f} {y0:.1f} L{x1:.1f} {y1:.1f}" stroke="{color}" stroke-width="{2 + depth * 1.6:.1f}" stroke-linecap="round"/>'
        if depth:
            rec(x1, y1, ang + 24, L * .72, depth - 1); rec(x1, y1, ang - 22, L * .72, depth - 1)
    rec(x, y, 90, 26 * s, 3)
    return f'<g>{d}</g>'
def mound(x, y, r, color='#c9b35d'):
    return (f'<path d="M{x - r} {y} C{x - r} {y - r * 1.2} {x + r} {y - r * 1.2} {x + r} {y}Z" fill="{color}" stroke="#8d7b38" stroke-width="1.4"/>'
            + ''.join(f'<path d="M{x - r * .7 + i * r * .35:.0f} {y - 4} q{r * .17:.0f} -{r * .5:.0f} {r * .35:.0f} 0" fill="none" stroke="#a48f45" stroke-width="1.2"/>' for i in range(5)))
for x in (450, 560, 700, 760):
    a(branch(x, reef.gy(x), 1.1 if x != 560 else 1.3))
a(mound(500, reef.gy(500), 26) + mound(630, reef.gy(630), 30, '#b7a45e') + mound(410, reef.gy(410) + 4, 16, '#d2a1b4'))
# seagrass tufts on the sand
for x in (280, 310, 960, 1000, 1180):
    y = floor.gy(x)
    a(''.join(f'<path d="M{x + i * 5} {y} q{4 - i * 2} -20 {6 - i * 3} -34" stroke="#5f9a57" stroke-width="2.2" fill="none"/>' for i in range(4)))
# a school of sergeant fish above the reef
def fish(x, y, s=1):
    return scale_at(x, y, s, f'<g><path d="M{x - 14} {y} C{x - 6} {y - 10} {x + 8} {y - 10} {x + 14} {y} C{x + 8} {y + 10} {x - 6} {y + 10} {x - 14} {y}Z" fill="#e8e2a8"/>'
                              f'<path d="M{x - 14} {y} l-9 -7 v14z" fill="#d9d08a"/>'
                              + ''.join(f'<path d="M{x - 6 + i * 6} {y - 8} v16" stroke="#2a2a2a" stroke-width="2.2"/>' for i in range(4))
                              + f'<circle cx="{x + 9}" cy="{y - 2}" r="1.6" fill="#111"/></g>')
for (x, y) in [(960, 188), (1000, 204), (1040, 182), (990, 236), (1050, 226), (1090, 206), (930, 222), (1020, 256)]:
    a(fish(x, y, 1.3))
# zooplankton specks the fish eat
a('<g fill="#eef7f4" opacity=".8">' + ''.join(f'<circle cx="{random.randint(880, 1250)}" cy="{random.randint(140, 300)}" r="1.5"/>' for _ in range(40)) + '</g>')
# magnified polyp with symbiotic algae
pol = ('<g transform="translate(80 -92)"><rect x="150" y="160" width="200" height="200" fill="#8ccbd6"/>'
       '<path d="M200 330 H300 V360 H200Z" fill="#efe6cc"/><path d="M216 330 v-10 h68 v10" fill="#e6dcbc" stroke="#b09c72"/>'
       '<path d="M226 320 C222 280 278 280 274 320Z" fill="#e8a58f" stroke="#b96c55" stroke-width="1.6"/>'
       + ''.join(f'<path d="M250 284 q{dx * .4:.0f} -20 {dx:.0f} -36" stroke="#e8a58f" stroke-width="5" stroke-linecap="round" fill="none"/>' for dx in (-44, -26, -8, 10, 28, 44))
       + '<g fill="#8a7a2a">' + ''.join(f'<circle cx="{236 + (i % 5) * 7}" cy="{304 + (i // 5) * 7}" r="2.2"/>' for i in range(10)) + '</g></g>')
a(inset(330, 196, 58, pol.replace('\n',''), '珊瑚蟲和體內的共生藻', color='#7a3f2e'))
# labels
a(label(700, 136, '光照得進清澈的淺水', w=172, color='#ffffff').replace('fill="#fffdf4" fill-opacity=".93"', 'fill="#1f5f74" fill-opacity=".7"'))
a(leader(600, 380, 560, 440) + label(560, 458, '舊骨骼一層層堆成礁', w=172, color='#5a4a30'))
a(leader(cx + 20, cy + 14, 880, 440) + label(960, 458, '白天躲在礁縫', w=124, color='#3b2f22'))
a(label(1080, 150, '礁上方成群的小魚', w=158, color='#1f4f5e'))
a(label(70, 40, '岸', w=40))
desc = ('原創剖面示意，非比例。左邊是岸，往右是清澈的淺海，陽光斜斜照進水裡。海底中段是一座礁：上面長著枝狀和團塊狀的珊瑚，'
        '礁體裡畫出一層層堆積的舊骨骼；礁右側的縫隙裡躲著一隻長棘海膽。礁上方有一群身上帶黑色條紋的小魚，四周漂著細小的浮游生物。'
        '左上的放大圖畫出一隻珊瑚蟲坐在骨骼杯上，體內有許多共生藻。小動物放大畫出。')
write(sys.argv[1] if len(sys.argv) > 1 else 'assets/scenes/nearshore.svg',
      svg((0, 0, W, H), '近岸淺海珊瑚礁的剖面示意', desc, b))
