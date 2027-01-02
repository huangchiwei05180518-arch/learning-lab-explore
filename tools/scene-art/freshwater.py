"""溪流：沿著水流方向的縱剖面。左邊淺瀨，中間深潭，右邊又是淺瀨。"""
import random, sys
sys.path.insert(0, 'tools/scene-art')
from common import Profile, label, leader, scale_at, inset, svg, write
random.seed(5)
W, H = 1344, 470
bed = Profile([(0, 262), (140, 292), (300, 326), (460, 346), (560, 356), (620, 400), (720, 430),
               (860, 432), (960, 400), (1020, 350), (1120, 372), (1240, 392), (1344, 410)])
surface = Profile([(0, 212), (140, 234), (300, 262), (460, 284), (560, 300), (620, 304), (1000, 304),
                   (1040, 318), (1120, 340), (1240, 360), (1344, 378)])
b = []
a = b.append
a('<defs><linearGradient id="fw-sky" x2="0" y2="1"><stop stop-color="#d7e6dc"/><stop offset="1" stop-color="#eef2e4"/></linearGradient>'
  '<linearGradient id="fw-water" x2="0" y2="1"><stop stop-color="#8ccbd2"/><stop offset="1" stop-color="#3f8598"/></linearGradient>'
  '<linearGradient id="fw-pool" x2="0" y2="1"><stop stop-color="#5aa2b2"/><stop offset="1" stop-color="#1f5468"/></linearGradient>'
  '<marker id="fw-arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10z" fill="#1f4f5e"/></marker></defs>')
a(f'<rect width="{W}" height="{H}" fill="url(#fw-sky)"/>')
# far bank and forest
a('<path d="M0 150 C160 120 320 130 520 150 C720 170 900 168 1100 190 C1200 200 1280 206 1344 214 V330 H0Z" fill="#9db894"/>')
a('<g fill="#6f9470">' + ''.join(f'<ellipse cx="{x}" cy="{y}" rx="{r}" ry="{r * .7:.0f}"/>' for x, y, r in
  [(560, 146, 40), (640, 150, 34), (760, 160, 44), (880, 168, 36), (990, 178, 42), (1110, 190, 34), (1220, 198, 40)]) + '</g>')
# alder tree on the near-left bank
a('<path d="M120 196 C122 150 118 110 126 60" stroke="#6b5a48" stroke-width="12" fill="none" stroke-linecap="round"/>'
  '<path d="M124 110 C150 96 170 92 190 90 M122 130 C100 116 84 110 70 108" stroke="#6b5a48" stroke-width="6" fill="none" stroke-linecap="round"/>'
  '<g fill="#5f8a5a"><ellipse cx="128" cy="62" rx="70" ry="42"/><ellipse cx="78" cy="96" rx="40" ry="26"/><ellipse cx="186" cy="88" rx="42" ry="26"/></g>'
  '<g fill="#78a470">' + ''.join(f'<ellipse cx="{x}" cy="{y}" rx="9" ry="5" transform="rotate({r} {x} {y})"/>' for x, y, r in
  [(100, 52, -20), (140, 40, 15), (170, 70, -25), (70, 90, 10), (190, 96, -10), (120, 80, 20)]) + '</g>')
a('<path d="M0 196 C60 190 140 192 220 204 L240 240 L0 240Z" fill="#7f7557"/>')
# water body: fill between surface and bed
water_d = surface.path() + f' L{W} {H} L0 {H}Z'
a(f'<clipPath id="fw-clip"><path d="{water_d}"/></clipPath>')
a(f'<g clip-path="url(#fw-clip)"><rect width="{W}" height="{H}" fill="url(#fw-water)"/><rect x="590" y="300" width="440" height="170" fill="url(#fw-pool)" opacity=".85"/></g>')
# bed
a(f'<path d="{bed.fill(H)}" fill="#6e6250"/>')
a(f'<path d="{bed.path()}" fill="none" stroke="#8d806a" stroke-width="3"/>')
# stones on the riffle bed
stones = ''
for x in list(range(20, 560, 46)) + list(range(1060, 1344, 52)):
    x2 = x + random.randint(-8, 8); y = bed.gy(x2); r = random.randint(14, 22)
    stones += f'<ellipse cx="{x2}" cy="{y - r * .45:.0f}" rx="{r}" ry="{r * .62:.0f}" fill="#a39c87" stroke="#6d6655" stroke-width="2"/>'
for x in (650, 700, 800, 880, 930):
    y = bed.gy(x); r = random.randint(12, 18)
    stones += f'<ellipse cx="{x}" cy="{y - r * .4:.0f}" rx="{r}" ry="{r * .55:.0f}" fill="#8c8674" stroke="#5f5a4b" stroke-width="2"/>'
a(stones)
# riffle white water and bubbles
rip = ''
for x in range(10, 560, 40):
    y = surface.gy(x)
    rip += f'<path d="M{x} {y + 3} q10 -6 20 0 t20 0" fill="none" stroke="#f4fbfb" stroke-width="3" stroke-linecap="round"/>'
for x in range(1050, 1344, 40):
    y = surface.gy(x)
    rip += f'<path d="M{x} {y + 3} q10 -6 20 0 t20 0" fill="none" stroke="#f4fbfb" stroke-width="3" stroke-linecap="round"/>'
bub = ''.join(f'<circle cx="{x}" cy="{surface.gy(x) + random.randint(10, 40)}" r="{random.choice((2, 2.5, 3))}" fill="none" stroke="#eaf7f7" stroke-width="1.4"/>' for x in range(30, 540, 22))
a(rip + bub)
# flow arrows
a(f'<path d="M700 330 L800 330" stroke="#1f4f5e" stroke-width="2" stroke-dasharray="5 4" marker-end="url(#fw-arrow)"/>')
# caddis cases on stones
cad = ''
for x in (112, 204, 388):
    y = bed.gy(x) - 16
    cad += f'<g transform="rotate(-12 {x} {y})"><rect x="{x - 9}" y="{y - 4}" width="18" height="8" rx="4" fill="#b59a6a" stroke="#6d5a3c"/><circle cx="{x + 10}" cy="{y}" r="2.6" fill="#3b2f22"/></g>'
a(cad)
# dipper underwater, wings half open, gripping a stone
dx, dy = 300, bed.gy(300) - 30
a(f'<g><path d="M{dx - 26} {dy} C{dx - 18} {dy - 14} {dx + 6} {dy - 16} {dx + 18} {dy - 8} C{dx + 26} {dy - 4} {dx + 24} {dy + 8} {dx + 10} {dy + 10} C{dx - 4} {dy + 12} {dx - 18} {dy + 8} {dx - 26} {dy}Z" fill="#4a3e34"/>'
  f'<path d="M{dx - 6} {dy - 8} C{dx - 20} {dy - 26} {dx - 40} {dy - 24} {dx - 44} {dy - 16} C{dx - 30} {dy - 14} {dx - 18} {dy - 6} {dx - 6} {dy - 2}Z" fill="#5b4d40"/>'
  f'<circle cx="{dx + 20}" cy="{dy - 6}" r="8" fill="#4a3e34"/><path d="M{dx + 27} {dy - 6} l8 1 l-8 2z" fill="#2b231d"/><circle cx="{dx + 22}" cy="{dy - 8}" r="1.6" fill="#f0efe6"/>'
  f'<path d="M{dx} {dy + 10} l-4 14 M{dx + 8} {dy + 10} l2 14" stroke="#2b231d" stroke-width="2.4" stroke-linecap="round"/>'
  + ''.join(f'<circle cx="{dx + 28 + i * 6}" cy="{dy - 20 - i * 10}" r="{2 + i * .4}" fill="none" stroke="#eaf7f7" stroke-width="1.4"/>' for i in range(3)) + '</g>')
# salmon in the pool, facing upstream (left)
sx, sy = 820, 372
a(f'<g><path d="M{sx - 46} {sy} C{sx - 30} {sy - 16} {sx + 20} {sy - 18} {sx + 44} {sy - 4} L{sx + 64} {sy - 16} L{sx + 60} {sy + 2} L{sx + 64} {sy + 18} L{sx + 44} {sy + 6} C{sx + 20} {sy + 18} {sx - 30} {sy + 16} {sx - 46} {sy}Z" fill="#8e9e8a" stroke="#4d5c4e" stroke-width="1.6"/>'
  f'<path d="M{sx - 36} {sy + 2} C{sx - 10} {sy + 10} {sx + 20} {sy + 10} {sx + 40} {sy + 2}" stroke="#d99b9b" stroke-width="3" fill="none" opacity=".8"/>'
  + ''.join(f'<ellipse cx="{sx - 20 + i * 14}" cy="{sy - 6}" rx="4" ry="6" fill="#52604f" opacity=".7"/>' for i in range(5))
  + f'<circle cx="{sx - 34}" cy="{sy - 3}" r="2.4" fill="#1f2320"/><path d="M{sx} {sy - 16} l8 -10 l6 10z" fill="#7c8c78"/></g>')
# labels
a(label(280, 196, '淺瀨：水淺、流急', w=150))
a(label(810, 292, '深潭：水深、流緩', w=150, color='#f4fbfb').replace('fill="#fffdf4" fill-opacity=".93"', 'fill="#1f4f5e" fill-opacity=".75"'))
a(label(1200, 340, '淺瀨', w=52))
a(label(560, 250, '水往下游流 →', w=122))
a(leader(80, 118, 50, 150) + label(44, 168, '赤楊', w=52, color='#35562e'))
a(leader(150, bed.gy(150) + 8, 170, 430) + label(190, 448, '石縫：水生昆蟲附著、躲急流', w=230, color='#3b2f22'))
a(label(470, 400, '水花把空氣打進水裡', w=168))
# caddis larva inset
cin = ('<rect x="1080" y="60" width="160" height="150" fill="#9fcbd3"/><ellipse cx="1160" cy="200" rx="90" ry="40" fill="#a39c87"/>'
       '<g transform="rotate(-10 1160 120)"><rect x="1110" y="104" width="80" height="30" rx="14" fill="#c2a877" stroke="#6d5a3c" stroke-width="2"/>'
       + ''.join(f'<circle cx="{1118 + (i % 8) * 9}" cy="{110 + (i // 8) * 9}" r="3.4" fill="#d8c596" stroke="#8a7550"/>' for i in range(24))
       + '<ellipse cx="1198" cy="118" rx="10" ry="8" fill="#5a4630"/><g stroke="#3b2f22" stroke-width="2.4" stroke-linecap="round"><path d="M1194 126 l-4 12"/><path d="M1200 126 l2 12"/><path d="M1206 124 l8 10"/></g></g>')
a(inset(1160, 120, 60, cin, '石蠶蛾幼蟲：砂粒做成的護管'))
desc = ('原創示意，非比例。沿著水流方向的縱剖面：左邊是淺瀨，水淺、流急、水花多，溪床鋪著石頭；中間的深潭水深、流緩，顏色較暗；右邊又是一段淺瀨。'
        '左岸長著一棵赤楊。淺瀨的石頭上有石蠶蛾幼蟲的護管，右上角的放大圖畫出砂粒黏成的護管和露出的頭與足。一隻河烏潛在淺瀨的水底，深潭裡有一條鮭魚面向上游。')
write(sys.argv[1] if len(sys.argv) > 1 else 'assets/scenes/freshwater.svg',
      svg((0, 0, W, H), '溪流的縱剖面示意', desc, b))
