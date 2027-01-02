"""林線以上：左邊森林到了林線變矮變稀，往右是矮竹和灌叢覆蓋的開闊坡面。"""
import random, sys
sys.path.insert(0, 'tools/scene-art')
from common import Profile, label, leader, scale_at, inset, svg, write
from forest import fir, bamboo, rhizome, rhodo, small_bird, fog
random.seed(51)
W, H = 1344, 470
ground = Profile([(0, 410), (200, 380), (420, 330), (640, 280), (860, 236), (1080, 196), (1344, 150)])
b = []
a = b.append
a('<defs><linearGradient id="gr-sky" x2="0" y2="1"><stop stop-color="#bcd6e8"/><stop offset="1" stop-color="#eef2ea"/></linearGradient>'
  '<marker id="gr-ar" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10z" fill="#4a6272"/></marker></defs>')
a(f'<rect width="{W}" height="{H}" fill="url(#gr-sky)"/>')
a('<path d="M700 160 L900 60 L1040 110 L1200 30 L1344 90 V160Z" fill="#c8d3da"/>')
# forest at the left, getting shorter and sparser toward the treeline
for x, h in [(20, 300), (70, 270), (120, 240), (170, 200), (230, 160), (290, 120), (350, 86), (420, 60)]:
    a(fir(x, ground.gy(x), h))
a(f'<path d="M450 {ground.gy(450) - 90} V{ground.gy(450) + 10}" stroke="#4a6272" stroke-width="2" stroke-dasharray="5 5"/>')
# bamboo carpet over the open slope
a(bamboo(440, 1344, ground.gy, 34, seed=8))
a(f'<path d="{ground.fill(H)}" fill="#6b5a44"/><path d="{ground.path()}" fill="none" stroke="#7c9a4c" stroke-width="6"/>')
a(rhizome(620, 900, ground.gy, 24))
# rhododendron shrubs scattered on the slope
for x, s in ((540, 1.1), (1000, 1.3), (1180, 1.0)):
    a(rhodo(x, ground.gy(x) + 2, s))
# goldwing laughingthrush at the shrub edge
bx = 940; by = ground.gy(bx) - 16
face = '<path d="M-17 -12 q6 -4 12 0" stroke="#f4f4f0" stroke-width="2" fill="none"/><path d="M2 -6 q8 -2 12 6" stroke="#d9a63a" stroke-width="5" fill="none"/>'
a(small_bird(bx, by, '#7d7560', '#9a8e72', 1.5, face))
# wind arrows
for y in (120, 170):
    a(f'<path d="M560 {y} C640 {y - 10} 720 {y + 10} 800 {y}" stroke="#4a6272" stroke-width="2.2" fill="none" marker-end="url(#gr-ar)"/>')
# magnified rhododendron leaf
rl = ('<g transform="translate(1180 340) scale(.72) translate(-1180 -330)"><rect x="1000" y="150" width="360" height="360" fill="#eef1e6"/><rect x="1080" y="230" width="200" height="200" fill="#eef1e6"/>'
      '<path d="M1110 330 C1140 300 1210 300 1250 330 C1210 360 1140 360 1110 330Z" fill="#2f5534" stroke="#1f3a24" stroke-width="2"/>'
      '<path d="M1110 330 H1250" stroke="#6f9a68" stroke-width="2"/>'
      '<path d="M1124 336 C1160 362 1210 362 1244 338 C1210 350 1160 350 1124 336Z" fill="#b8865a"/></g>')
a(inset(1180, 340, 56, rl, '厚硬的葉，背面有絨毛', color='#2f5534'))
a(label(210, 40, '越往上，樹越矮越稀', w=168, color='#24483a'))
a(label(450, ground.gy(450) - 102, '林線', w=52, color='#4a6272'))
a(label(680, 100, '寒風直接吹上坡面', w=156, color='#4a6272'))
a(leader(760, ground.gy(760) + 26, 760, 400) + label(760, 424, '矮竹的地下莖', w=122, color='#f1ebe0').replace('fill="#fffdf4" fill-opacity=".93"', 'fill="#2e2620" fill-opacity=".75"'))
a(leader(bx, by + 18, 940, 360) + label(940, 382, '在灌叢邊的地面覓食', w=168, color='#f1ebe0').replace('fill="#fffdf4" fill-opacity=".93"', 'fill="#2e2620" fill-opacity=".75"'))
desc = ('原創剖面示意，非比例。左下是針葉林，沿坡往上樹越來越矮、越來越稀，到一條虛線標出的林線為止。'
        '林線以上是開闊的坡面，地面鋪滿矮竹，剖面畫出竹子橫著長的地下莖；坡上散著開白花的杜鵑灌叢，寒風沿坡吹上來。'
        '灌叢邊有一隻翅膀帶金黃色的鳥在地上覓食。右下的放大圖是一片厚硬、背面有褐色絨毛的杜鵑葉。小動物放大畫出。')
write(sys.argv[1] if len(sys.argv) > 1 else 'assets/scenes/grass.svg',
      svg((0, 0, W, H), '林線以上坡面的剖面示意', desc, b))
