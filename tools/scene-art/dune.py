"""草坡與沙丘：左邊開闊草坡，右邊海岸沙丘，都畫出地面下的根和莖。"""
import random, sys
sys.path.insert(0, 'tools/scene-art')
from common import Profile, label, leader, scale_at, inset, svg, write
random.seed(11)
W, H = 1344, 470
grass = Profile([(0, 150), (160, 180), (320, 214), (470, 248), (560, 268)])
sand = Profile([(560, 268), (660, 250), (760, 236), (860, 246), (960, 270), (1060, 300), (1160, 322), (1250, 336), (1344, 344)])
b = []
a = b.append
a('<defs><linearGradient id="du-sky" x2="0" y2="1"><stop stop-color="#d6e6ea"/><stop offset="1" stop-color="#f1efe1"/></linearGradient>'
  '<marker id="du-ar" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10z" fill="#5a4a30"/></marker></defs>')
a(f'<rect width="{W}" height="{H}" fill="url(#du-sky)"/>')
a('<path d="M1060 300 C1160 306 1260 310 1344 312 V344 H1060Z" fill="#6fb0c0"/>')
a('<path d="M1100 312 q16 -6 32 0 t32 0 t32 0 t32 0 t32 0 t32 0 t32 0" fill="none" stroke="#eef7f7" stroke-width="2"/>')
# soils
a(f'<path d="{grass.fill(H)}" fill="#6b5a42"/><path d="{grass.path()}" fill="none" stroke="#6f8f4a" stroke-width="8"/>')
a(f'<path d="{sand.fill(H)}" fill="#d7c18e"/><path d="{sand.path()}" fill="none" stroke="#c4aa72" stroke-width="3"/>')
a('<g fill="#c4ab78">' + ''.join(f'<circle cx="{random.randint(570, 1340)}" cy="{random.randint(300, 460)}" r="1.6"/>' for _ in range(160)) + '</g>')
a('<path d="M560 268 L600 470" stroke="#8d7a58" stroke-width="2" stroke-dasharray="4 4"/>')
# miscanthus clumps with fibrous roots drawn in the soil
mis = ''
for x in (120, 260, 400):
    g = grass.gy(x)
    for dx in range(-24, 26, 6):
        h = 90 - abs(dx) * 1.2
        mis += f'<path d="M{x + dx * .3:.0f} {g} Q{x + dx * 1.2:.0f} {g - h * .6:.0f} {x + dx * 2.2:.0f} {g - h:.0f}" stroke="#7d9a56" stroke-width="2.4" fill="none"/>'
    for dx in (-14, 0, 16):
        mis += f'<path d="M{x + dx} {g - 80} q8 -20 22 -26 q-4 14 -22 26" fill="#e7dcc6" stroke="#c7b694" stroke-width="1"/>'
    for i in range(16):
        ang = -70 + i * 9
        L = 40 + random.randint(0, 24)
        ex = x + L * 0.6 * __import__('math').sin(__import__('math').radians(ang)); ey = g + L
        mis += f'<path d="M{x} {g + 2} Q{(x + ex) / 2 + random.randint(-6, 6):.0f} {g + L * .5:.0f} {ex:.0f} {ey:.0f}" stroke="#d9cfb4" stroke-width="1.4" fill="none"/>'
a(mis)
# skylark on the open grass
lx = 330; ly = grass.gy(lx)
a(f'<g><path d="M{lx - 16} {ly - 8} C{lx - 10} {ly - 20} {lx + 6} {ly - 22} {lx + 12} {ly - 14} C{lx + 14} {ly - 8} {lx + 8} {ly - 4} {lx} {ly - 4} C{lx - 8} {ly - 4} {lx - 14} {ly - 5} {lx - 16} {ly - 8}Z" fill="#9a7f5c"/>'
  f'<circle cx="{lx + 12}" cy="{ly - 18}" r="5.5" fill="#a8906a"/><path d="M{lx + 10} {ly - 24} l3 -5 l3 5z" fill="#8a7050"/><path d="M{lx + 17} {ly - 18} l5 1 l-5 1.5z" fill="#4a3d2c"/>'
  f'<circle cx="{lx + 13}" cy="{ly - 19}" r="1.2" fill="#111"/><path d="M{lx - 2} {ly - 4} l-1 5 M{lx + 4} {ly - 4} l1 5" stroke="#5a4a30" stroke-width="1.6"/>'
  + ''.join(f'<circle cx="{lx - 8 + i * 5}" cy="{ly - 12 + (i % 2) * 2}" r="1.1" fill="#5d4a32"/>' for i in range(4)) + '</g>')
# beach morning glory: stolon along the sand surface with roots at the nodes
vine = ''
xs = list(range(640, 1010, 46))
pts = [(x, sand.gy(x) - 2) for x in xs]
vine += '<path d="M' + ' L'.join(f'{x} {y:.0f}' for x, y in pts) + '" stroke="#7a5a3a" stroke-width="4" fill="none" stroke-linecap="round"/>'
for x, y in pts:
    vine += f'<path d="M{x} {y} q-3 24 2 46 M{x} {y} q6 18 12 30" stroke="#d9cfb4" stroke-width="1.8" fill="none"/>'
    vine += (f'<path d="M{x} {y - 2} c-14 -8 -16 -20 -8 -26 c4 4 6 6 8 4 c2 2 4 0 8 -4 c8 6 6 18 -8 26z" fill="#4f8d4a" stroke="#346b33" stroke-width="1"/>')
    vine += f'<circle cx="{x}" cy="{y}" r="3" fill="#6b4c30"/>'
vine += f'<path d="M800 {sand.gy(800) - 30} c-6 -14 4 -22 10 -14 c6 -8 16 0 10 14 c-4 8 -16 8 -20 0z" fill="#d777b5" stroke="#a45187"/>'
a(vine)
# a buried part of the stolon still growing under a thin layer of sand
a(f'<path d="M1010 {sand.gy(1010) + 14} C1030 {sand.gy(1030) + 16} 1050 {sand.gy(1050) + 12} 1064 {sand.gy(1064) - 2}" stroke="#7a5a3a" stroke-width="4" fill="none" stroke-dasharray="6 4"/>')
a(f'<path d="M1064 {sand.gy(1064) - 2} c-10 -8 -10 -18 -4 -22 c4 4 8 4 10 0 c6 6 4 16 -6 22z" fill="#5f9e55"/>')
# antlion pit in loose sand with the larva at the bottom (section)
px = 700; py = sand.gy(px)
a(f'<path d="M{px - 44} {py} L{px} {py + 36} L{px + 44} {py}Z" fill="#c9b27c"/>'
  f'<path d="M{px - 44} {py} L{px} {py + 36} L{px + 44} {py}" fill="none" stroke="#a88f5c" stroke-width="2"/>'
  f'<g transform="translate({px} {py + 40})"><ellipse rx="11" ry="7" fill="#7b6446"/><path d="M-8 -6 q-10 -10 -4 -16 M8 -6 q10 -10 4 -16" stroke="#4a3a28" stroke-width="2.6" fill="none" stroke-linecap="round"/></g>'
  f'<circle cx="{px + 30}" cy="{py + 8}" r="3" fill="#2b2b22"/><path d="M{px + 26} {py + 8} l-6 -6" stroke="#2b2b22" stroke-width="1.5"/>'
  f'<path d="M{px + 22} {py + 14} L{px + 10} {py + 26}" stroke="#5a4a30" stroke-width="2" marker-end="url(#du-ar)"/>')
# labels
a(label(260, 60, '草坡：細根抓住表土', w=166, color='#35562e'))
a(leader(260, grass.gy(260) + 40, 230, 330) + label(220, 350, '一大叢鬚根', w=104, color='#f4f0e4').replace('fill="#fffdf4" fill-opacity=".93"', 'fill="#3b2f22" fill-opacity=".75"'))
a(label(850, 160, '沙丘：鬆沙會被風吹動', w=180))
a(leader(870, sand.gy(870) + 6, 900, 370) + label(900, 390, '節上長根', w=86, color='#3b2f22'))
a(leader(1040, sand.gy(1040) + 14, 1100, 400) + label(1130, 420, '被沙埋住還能長', w=140, color='#3b2f22'))
a(leader(px, py + 44, 650, 430) + label(620, 448, '蟻獅等在坑底', w=122, color='#3b2f22'))
a(label(1300, 290, '海', w=40))
desc = ('原創剖面示意，非比例。左邊是開闊的草坡，芒草成叢生長，地面下畫出一大叢細細的鬚根；草間有一隻小雲雀。右邊是海岸沙丘：'
        '馬鞍藤的莖貼著沙面往外爬，節上長出根扎進沙裡，開著一朵紫紅色的花；最右邊一段莖被沙埋住，仍長出新葉。沙丘上有蟻獅的漏斗坑，剖面畫出躲在坑底的蟻獅和滑下來的小蟲。小動物放大畫出。')
write(sys.argv[1] if len(sys.argv) > 1 else 'assets/scenes/dune.svg',
      svg((0, 0, W, H), '草坡與沙丘的剖面示意', desc, b))
