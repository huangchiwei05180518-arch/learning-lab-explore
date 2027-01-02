"""深海：從有光的海面往下到沒有光的深海底，右下角是熱泉。"""
import random, math, sys
sys.path.insert(0, 'tools/scene-art')
from common import Profile, label, leader, scale_at, inset, svg, write
random.seed(9)
W, H = 1344, 470
SEA = 40
bottom = Profile([(0, 440), (300, 436), (600, 444), (860, 430), (980, 412), (1080, 420), (1200, 436), (1344, 440)])
b = []
a = b.append
a('<defs><linearGradient id="oc-sea" x2="0" y2="1"><stop stop-color="#6cc0d4"/><stop offset=".22" stop-color="#2d7ea0"/>'
  '<stop offset=".45" stop-color="#143e63"/><stop offset=".7" stop-color="#0b1d36"/><stop offset="1" stop-color="#070f1e"/></linearGradient>'
  '<radialGradient id="oc-lure"><stop stop-color="#f6ffb0"/><stop offset=".4" stop-color="#c9f27a" stop-opacity=".6"/><stop offset="1" stop-color="#c9f27a" stop-opacity="0"/></radialGradient>'
  '<marker id="oc-ar" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10z" fill="#cfd9e0"/></marker></defs>')
a(f'<rect width="{W}" height="{SEA}" fill="#dcebef"/><rect y="{SEA}" width="{W}" height="{H - SEA}" fill="url(#oc-sea)"/>')
a(f'<path d="M0 {SEA} ' + ' '.join('q16 -6 32 0' for _ in range(43)) + '" fill="none" stroke="#eef8f8" stroke-width="2.5"/>')
# sunlight fading
a(''.join(f'<path d="M{x} {SEA} L{x - 40} 170 L{x + 10} 170 L{x + 30} {SEA}Z" fill="#ffffff" opacity=".12"/>' for x in (120, 360, 600, 840)))
# diatoms near the surface
def diatom(x, y, s=1, kind=0):
    if kind == 0:
        g = f'<ellipse cx="{x}" cy="{y}" rx="9" ry="3.6" fill="#c9b96a" stroke="#7d6e2c"/>'
    else:
        g = f'<circle cx="{x}" cy="{y}" r="5" fill="#c9b96a" stroke="#7d6e2c"/><circle cx="{x}" cy="{y}" r="2" fill="#7d6e2c"/>'
    return scale_at(x, y, s, g)
a(''.join(diatom(random.randint(40, 900), random.randint(56, 130), 1, random.randint(0, 1)) for _ in range(48)))
# marine snow drifting down
a('<g fill="#e8eef0">' + ''.join(f'<circle cx="{random.randint(20, 1330)}" cy="{random.randint(150, 430)}" r="{random.choice((1.2, 1.6, 2.2))}" opacity="{random.choice((.5, .7, .9))}"/>' for _ in range(170)) + '</g>')
for x in (180, 470):
    a(f'<path d="M{x} 170 V300" stroke="#cfd9e0" stroke-width="2" stroke-dasharray="3 6" marker-end="url(#oc-ar)"/>')
# deep sea floor
a(f'<path d="{bottom.fill(H)}" fill="#2a2a30"/><path d="{bottom.path()}" fill="none" stroke="#4a4a52" stroke-width="2"/>')
# anglerfish in the dark water
fx, fy = 600, 312
a(f'<circle cx="{fx + 62}" cy="{fy - 42}" r="22" fill="url(#oc-lure)"/>'
  f'<path d="M{fx + 18} {fy - 20} C{fx + 30} {fy - 60} {fx + 56} {fy - 58} {fx + 62} {fy - 42}" stroke="#4a3a40" stroke-width="2.2" fill="none"/>'
  f'<circle cx="{fx + 62}" cy="{fy - 42}" r="4" fill="#f2ff9c"/>'
  f'<path d="M{fx - 40} {fy} C{fx - 40} {fy - 34} {fx + 20} {fy - 38} {fx + 38} {fy - 8} L{fx + 40} {fy + 6} C{fx + 20} {fy + 30} {fx - 30} {fy + 30} {fx - 40} {fy}Z" fill="#3e3038" stroke="#5c4852" stroke-width="1.4"/>'
  f'<path d="M{fx - 40} {fy} l-22 -16 v32z" fill="#3e3038"/>'
  f'<path d="M{fx + 38} {fy - 6} L{fx + 8} {fy + 2} L{fx + 40} {fy + 8}" fill="#15101a"/>'
  + ''.join(f'<path d="M{fx + 14 + i * 6} {fy - 2 + i * .8:.1f} l2 5 l2 -5" fill="#eee" />' for i in range(4))
  + f'<circle cx="{fx + 14}" cy="{fy - 14}" r="3" fill="#cfd9e0"/>')
# small prey fish drawn toward the lure
a(f'<path d="M{fx + 100} {fy - 44} c6 -5 16 -5 20 0 c-4 5 -14 5 -20 0z M{fx + 120} {fy - 44} l7 -5 v10z" fill="#8aa0b0"/>')
# hydrothermal vent chimney with tubeworms
vx = 1060; vy = bottom.gy(vx)
a(f'<path d="M{vx - 40} {vy + 4} L{vx - 18} {vy - 120} L{vx + 14} {vy - 120} L{vx + 40} {vy + 4}Z" fill="#4b3c34" stroke="#6b5646" stroke-width="2"/>'
  f'<path d="M{vx - 18} {vy - 120} C{vx - 40} {vy - 170} {vx + 20} {vy - 190} {vx - 6} {vy - 250} C{vx + 30} {vy - 200} {vx + 40} {vy - 160} {vx + 14} {vy - 120}Z" fill="#1c1c22" opacity=".85"/>'
  f'<path d="M{vx - 8} {vy - 122} q-14 -20 -2 -40 q-10 -20 6 -40" stroke="#3a3a44" stroke-width="10" fill="none" opacity=".7"/>')
tw = ''
for i, x in enumerate(range(vx - 130, vx - 44, 12)):
    h = 46 + (i % 3) * 12
    y = bottom.gy(x)
    tw += f'<path d="M{x} {y} V{y - h}" stroke="#eceae0" stroke-width="6" stroke-linecap="round"/>'
    tw += f'<path d="M{x - 5} {y - h} q5 -14 10 0z" fill="#d9483e"/>'
for i, x in enumerate(range(vx + 52, vx + 130, 12)):
    h = 40 + (i % 3) * 14
    y = bottom.gy(x)
    tw += f'<path d="M{x} {y} V{y - h}" stroke="#eceae0" stroke-width="6" stroke-linecap="round"/>'
    tw += f'<path d="M{x - 5} {y - h} q5 -14 10 0z" fill="#d9483e"/>'
a(tw)
# magnified diatom and tubeworm details
dia = ('<rect x="1100" y="40" width="160" height="160" fill="#9fd4e0"/>'
       '<ellipse cx="1150" cy="104" rx="34" ry="13" fill="#e3d58f" stroke="#7d6e2c" stroke-width="2"/>'
       + ''.join(f'<path d="M{1122 + i * 7} 94 v20" stroke="#a9974a" stroke-width="1.4"/>' for i in range(9))
       + '<circle cx="1208" cy="132" r="18" fill="#e3d58f" stroke="#7d6e2c" stroke-width="2"/>'
       + ''.join(f'<path d="M1208 132 l{18 * math.cos(math.radians(k * 30)):.1f} {18 * math.sin(math.radians(k * 30)):.1f}" stroke="#a9974a" stroke-width="1.2"/>' for k in range(12)))
a(inset(1180, 108, 52, dia, '矽藻：有玻璃般的外殼', color='#5a4a1e'))
# labels
a(label(300, 150, '有光的上層：矽藻行光合作用', w=224, color='#1f4f5e'))
a(label(330, 236, '有機碎屑像雪一樣往下沉', w=198, color='#f0f4f6').replace('fill="#fffdf4" fill-opacity=".93"', 'fill="#0e2a44" fill-opacity=".8"'))
a(label(250, 386, '越往下越暗，深處沒有陽光', w=214, color='#f0f4f6').replace('fill="#fffdf4" fill-opacity=".93"', 'fill="#0e2a44" fill-opacity=".8"'))
a(leader(fx + 62, fy - 64, 760, 190) + label(800, 180, '頭前的發光誘餌', w=140, color='#f0f4f6').replace('fill="#fffdf4" fill-opacity=".93"', 'fill="#0e2a44" fill-opacity=".8"'))
a(leader(vx + 10, vy - 230, vx + 60, 250) + label(vx + 110, 244, '熱泉冒出含硫化物的熱水', w=206, color='#f0f4f6').replace('fill="#fffdf4" fill-opacity=".93"', 'fill="#0e2a44" fill-opacity=".8"'))
a(leader(vx - 90, bottom.gy(vx - 90) - 60, 880, 350) + label(840, 370, '管蟲靠體內細菌', w=140, color='#f0f4f6').replace('fill="#fffdf4" fill-opacity=".93"', 'fill="#0e2a44" fill-opacity=".8"'))
a(label(60, 462, '深海底', w=70, color='#f0f4f6').replace('fill="#fffdf4" fill-opacity=".93"', 'fill="#2a2a30" fill-opacity="0"'))
desc = ('原創剖面示意，非比例，深度大幅壓縮。最上層的海水有陽光照進來，漂著許多細小的矽藻；右上的放大圖畫出矽藻玻璃般的外殼。'
        '往下海水越來越暗，白色的有機碎屑像雪一樣慢慢沉落。黑暗的深水裡有一隻深海鮟鱇魚，頭前垂著一個發光的誘餌，一條小魚被吸引過來。'
        '右下的深海底有一座熱泉煙囪，冒出黑色的熱水，旁邊長著成叢白管紅頭的管蟲。小動物放大畫出。')
write(sys.argv[1] if len(sys.argv) > 1 else 'assets/scenes/ocean.svg',
      svg((0, 0, W, H), '從海面到深海底的剖面示意', desc, b))
