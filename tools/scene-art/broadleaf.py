"""闊葉林：側面剖面，樹冠、樹幹和落葉層三層生活空間。"""
import random, sys
sys.path.insert(0, 'tools/scene-art')
from common import Profile, label, leader, scale_at, inset, svg, write
from forest import broadleaf_tree, pheasant, fog, shrub
random.seed(21)
W, H = 1344, 470
ground = Profile([(0, 360), (300, 350), (600, 356), (900, 340), (1200, 330), (1344, 326)])
b = []
a = b.append
a('<defs><linearGradient id="bl-sky" x2="0" y2="1"><stop stop-color="#dfe9e2"/><stop offset="1" stop-color="#eef0e4"/></linearGradient></defs>')
a(f'<rect width="{W}" height="{H}" fill="url(#bl-sky)"/>')
# far trees
for i, x in enumerate(range(20, 1344, 90)):
    a(broadleaf_tree(x, ground.gy(x) - 10, 170 + (i % 3) * 20, 120, seed=i, fills=('#9ab894', '#a7c29f', '#8fb088')))
a(fog(150, op=.5))
# near trees
for i, (x, h, w) in enumerate([(60, 280, 220), (250, 310, 230), (470, 330, 240), (660, 300, 230), (850, 320, 240), (1040, 300, 230), (1240, 320, 240)]):
    a(broadleaf_tree(x, ground.gy(x), h, w, seed=30 + i))
for x in (140, 360, 560, 760, 960, 1140, 1320):
    a(shrub(x, ground.gy(x) + 2, 70, 40))
a(fog(60, op=.35, seed=9))
# ground: litter layer over soil, shown as a section
a(f'<path d="{ground.fill(H)}" fill="#5c4634"/>')
lit = Profile([(x, y + 14) for x, y in ground.points])
a(f'<path d="{ground.path()} L1344 {lit.gy(1344)} ' + ' '.join(f'L{x} {y}' for x, y in reversed(lit.points)) + 'Z" fill="#a9783f"/>')
a('<g>' + ''.join(f'<ellipse cx="{x}" cy="{ground.gy(x) + random.randint(2, 11):.0f}" rx="6" ry="2.4" fill="{random.choice(("#c48a45", "#8f6232", "#b3823f"))}" transform="rotate({random.randint(-30, 30)} {x} {ground.gy(x) + 6:.0f})"/>' for x in range(0, 1344, 7)) + '</g>')
# earthworms in the soil under the litter
for x in (300, 620, 700):
    y = ground.gy(x) + 34
    a(f'<path d="M{x} {y} q10 -8 20 0 t20 0 t18 -2" stroke="#c98a8a" stroke-width="4" fill="none" stroke-linecap="round"/>')
# bird's-nest fern on the trunk of the second tree
fx = 470; fy = ground.gy(fx) - 170
fern = ''.join(f'<path d="M{fx} {fy} C{fx + dx * .4:.0f} {fy - 30} {fx + dx:.0f} {fy - 44} {fx + dx * 1.3:.0f} {fy - 40}" stroke="#6fae4a" stroke-width="7" fill="none" stroke-linecap="round"/>'
               for dx in (-46, -28, -10, 10, 28, 46))
a(f'<ellipse cx="{fx}" cy="{fy + 4}" rx="16" ry="8" fill="#7a5a3c"/>' + fern)
# swinhoe's pheasant turning over the litter
px = 1050; py = ground.gy(px) - 20
a(pheasant(px, py, 'swinhoe', 1.15))
a(f'<g fill="#a9783f">' + ''.join(f'<ellipse cx="{px - 44 + i * 6}" cy="{py + 16 - i % 2 * 6}" rx="4" ry="2"/>' for i in range(4)) + '</g>')
# magnified acorn in its cupule
ac = ('<rect x="1080" y="30" width="200" height="200" fill="#e8efe2"/>'
      '<path d="M1110 64 C1150 50 1200 60 1240 90" stroke="#6d5640" stroke-width="6" fill="none"/>'
      '<ellipse cx="1170" cy="112" rx="20" ry="28" fill="#a8743c" stroke="#7a522a" stroke-width="2"/>'
      '<path d="M1146 122 C1146 146 1194 146 1194 122 C1194 112 1146 112 1146 122Z" fill="#8a7a52" stroke="#5e5234" stroke-width="2"/>'
      + ''.join(f'<path d="M1150 {124 + i * 6} H1190" stroke="#5e5234" stroke-width="1.4"/>' for i in range(3))
      + '<path d="M1170 84 v-14" stroke="#6d5640" stroke-width="3"/>'
      + '<path d="M1200 78 c20 -20 50 -10 46 10 c-16 6 -36 4 -46 -10z" fill="#4f8a45"/>')
a(inset(1180, 100, 60, ac, '橡實坐在殼斗裡'))
# labels
a(label(700, 42, '樹冠：枝葉最密、陽光最多', w=206, color='#35562e'))
a(leader(fx - 30, fy - 30, 380, 220) + label(360, 204, '樹幹上的附生植物', w=150, color='#35562e'))
a(label(560, 436, '落葉層：落葉慢慢分解成土', w=214, color='#f1ebe0').replace('fill="#fffdf4" fill-opacity=".93"', 'fill="#3b2f22" fill-opacity=".7"'))
a(leader(px - 40, py + 16, 980, 420) + label(1020, 444, '在落葉裡翻找小動物', w=168, color='#3b2f22'))
a(label(160, 116, '霧氣帶來水分', w=116, color='#4a6272'))
desc = ('原創剖面示意，非比例。一片闊葉林，遠處的樹冠被霧氣半遮住；前景幾棵高大的闊葉樹有圓而密的樹冠。'
        '中間一棵樹的樹幹上長著一叢山蘇花那樣的附生蕨。地面有一層厚厚的落葉，剖面畫出落葉層下的土和蚯蚓；'
        '一隻藍腹鷴低頭在落葉裡翻找。右上的放大圖是一顆坐在杯狀殼斗裡的橡實。小動物放大畫出。')
write(sys.argv[1] if len(sys.argv) > 1 else 'assets/scenes/broadleaf.svg',
      svg((0, 0, W, H), '闊葉林的剖面示意', desc, b))
