"""稜線與碎石坡：山頂附近裸露的岩石，植物矮矮地貼著石頭長。"""
import random, sys
sys.path.insert(0, 'tools/scene-art')
from common import Profile, label, leader, scale_at, inset, svg, write
from forest import juniper_mat, rhodo, small_bird
random.seed(61)
W, H = 1344, 470
ground = Profile([(0, 400), (180, 330), (360, 250), (520, 190), (640, 150), (720, 140), (820, 160), (960, 210), (1120, 280), (1344, 360)])
b = []
a = b.append
a('<defs><linearGradient id="rg-sky" x2="0" y2="1"><stop stop-color="#a9c8e0"/><stop offset="1" stop-color="#e9f0f0"/></linearGradient>'
  '<marker id="rg-ar" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10z" fill="#4a6272"/></marker></defs>')
a(f'<rect width="{W}" height="{H}" fill="url(#rg-sky)"/>')
a(f'<path d="{ground.fill(H)}" fill="#7d7b74"/><path d="{ground.path()}" fill="none" stroke="#9c9a90" stroke-width="3"/>')
# rock blocks and scree
a('<g stroke="#5e5c56" stroke-width="2" fill="none">' + ''.join(
    f'<path d="M{x} {ground.gy(x) + 6:.0f} l{random.randint(-20, 20)} {random.randint(30, 80)}"/>' for x in range(40, 1340, 70)) + '</g>')
a('<g fill="#a09d92" stroke="#6e6c64">' + ''.join(
    f'<path d="M{x} {ground.gy(x) + 1:.0f} l6 -7 l8 1 l4 6z"/>' for x in range(980, 1340, 22)) + '</g>')
# a crack holding a little soil, with a rhododendron growing in it
cx = 450
a(f'<path d="M{cx - 14} {ground.gy(cx - 14):.0f} L{cx} {ground.gy(cx) + 70:.0f} L{cx + 14} {ground.gy(cx + 14):.0f}Z" fill="#4f3f30"/>')
a(rhodo(cx, ground.gy(cx) + 2, 1.0))
a(f'<path d="M{cx} {ground.gy(cx)} q-6 30 0 64 M{cx} {ground.gy(cx)} q8 24 4 50" stroke="#d9cfb4" stroke-width="1.6" fill="none"/>')
# juniper mats pressed flat on the ridge
a(juniper_mat(560, 700, ground.gy) + juniper_mat(780, 900, ground.gy))
# wind over the crest
for y in (70, 104):
    a(f'<path d="M420 {y} C560 {y - 14} 760 {y - 14} 940 {y + 8}" stroke="#4a6272" stroke-width="2.4" fill="none" marker-end="url(#rg-ar)"/>')
# alpine accentor on the rocks
bx = 1060; by = ground.gy(bx) - 14
face = '<g fill="#f4f4f0">' + ''.join(f'<circle cx="{-11 + i * 2}" cy="{-3 + (i % 2) * 2}" r="1"/>' for i in range(4)) + '</g>'
a(f'<path d="M{bx + 30} {ground.gy(bx + 30) + 2:.0f} l18 -16 l24 2 l8 16z" fill="#8f8c82" stroke="#5e5c56"/>')
a(small_bird(bx, by, '#6f6254', '#a9583a', 1.5, face))
# magnified juniper branch
jn = ('<g transform="translate(160 150) scale(1.25) translate(-160 -178)"><rect x="60" y="40" width="200" height="200" fill="#eef1ea"/>'
      '<path d="M90 190 C130 170 180 170 230 176" stroke="#6b4d36" stroke-width="8" fill="none" stroke-linecap="round"/>'
      + ''.join(f'<path d="M{110 + i * 18} {178 - (i % 2) * 2} l-10 -14 M{110 + i * 18} {178 - (i % 2) * 2} l0 -18 M{110 + i * 18} {178 - (i % 2) * 2} l10 -14" stroke="#4d6f5a" stroke-width="3.4" stroke-linecap="round"/>' for i in range(7))
      + '<path d="M80 204 H250" stroke="#7d7b74" stroke-width="14"/></g>')
a(inset(160, 150, 58, jn, '枝條沿著地面伸', color='#3f5f4c'))
a(label(680, 40, '稜線上風最強', w=122, color='#4a6272'))
a(leader(590, ground.gy(590) - 8, 500, 158) + label(430, 158, '矮而密的針葉樹', w=140, color='#3f5f4c'))
a(leader(cx, ground.gy(cx) + 40, 380, 400) + label(380, 424, '岩縫裡只有一點點土', w=168, color='#f1ebe0').replace('fill="#fffdf4" fill-opacity=".93"', 'fill="#2e2620" fill-opacity=".75"'))
a(leader(bx, by + 16, 1100, 420) + label(1120, 444, '在岩石間跳著覓食', w=152, color='#f1ebe0').replace('fill="#fffdf4" fill-opacity=".93"', 'fill="#2e2620" fill-opacity=".75"'))
desc = ('原創剖面示意，非比例。山頂附近的稜線，兩側是裸露的岩石和碎石坡，強風從稜線上方吹過。'
        '稜線上長著枝條貼地伸展、矮而密的針葉樹，左上的放大圖畫出枝條沿著地面伸的樣子。左坡一道岩縫裡積了一點土，長著一叢杜鵑，剖面畫出它伸進縫裡的根。'
        '右坡碎石間有一隻胸側紅褐色的小鳥。小動物放大畫出。')
write(sys.argv[1] if len(sys.argv) > 1 else 'assets/scenes/ridge.svg',
      svg((0, 0, W, H), '稜線與碎石坡的剖面示意', desc, b))
