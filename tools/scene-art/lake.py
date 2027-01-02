"""湖泊與池塘：從岸邊到湖心的橫剖面。左邊是岸，右邊水較深。"""
import random, sys
sys.path.insert(0, 'tools/scene-art')
from common import Profile, label, leader, scale_at, inset, svg, write
random.seed(8)
W, H = 1344, 470
LOW, HIGHW = 230, 196   # water surface at lower and higher water level
bottom = Profile([(0, 150), (120, 176), (220, 214), (320, 252), (460, 292), (620, 326), (800, 356),
                  (1000, 380), (1200, 396), (1344, 402)])
b = []
a = b.append
a('<defs><linearGradient id="lk-sky" x2="0" y2="1"><stop stop-color="#d6e7e0"/><stop offset="1" stop-color="#eef2e4"/></linearGradient>'
  '<linearGradient id="lk-water" x2="0" y2="1"><stop stop-color="#7fbcc0"/><stop offset="1" stop-color="#2f6f78"/></linearGradient>'
  f'<clipPath id="lk-above"><path d="{bottom.above()}"/></clipPath></defs>')
a(f'<rect width="{W}" height="{H}" fill="url(#lk-sky)"/>')
a('<path d="M600 150 C760 120 940 126 1120 146 C1220 156 1300 162 1344 166 V240 H600Z" fill="#a9c1a0"/>')
# water (low level by default; higher level shown by class)
a(f'<g clip-path="url(#lk-above)"><rect class="lk-low" x="0" y="{LOW}" width="{W}" height="{H - LOW}" fill="url(#lk-water)"/>'
  f'<rect class="lk-high" x="0" y="{HIGHW}" width="{W}" height="{H - HIGHW}" fill="url(#lk-water)"/></g>')
a(f'<path class="lk-low" d="M0 {LOW}H{W}" stroke="#e8f4f4" stroke-width="2"/><path class="lk-high" d="M0 {HIGHW}H{W}" stroke="#e8f4f4" stroke-width="2"/>')
# mud bottom
a(f'<path d="{bottom.fill(H)}" fill="#6b5e49"/><path d="{bottom.path()}" fill="none" stroke="#8a7b60" stroke-width="3"/>')
a('<path d="M0 150 C60 146 100 150 130 160" fill="none" stroke="#7a9a5e" stroke-width="6" stroke-linecap="round"/>')
# cattails at the shallow shore (emergent)
cat = ''
for x in (262, 288, 314, 340, 364):
    g = bottom.gy(x); top = 96 + random.randint(-8, 8)
    cat += (f'<path d="M{x} {g + 8} C{x - 2} {g - 60} {x + 2} {top + 60} {x} {top}" stroke="#5f8a48" stroke-width="4" fill="none"/>'
            f'<path d="M{x + 6} {g + 6} C{x + 14} {g - 50} {x + 24} {top + 40} {x + 30} {top + 10}" stroke="#7aa35a" stroke-width="3" fill="none"/>'
            f'<rect x="{x - 5}" y="{top + 24}" width="10" height="32" rx="5" fill="#7a4f2c"/><path d="M{x} {top + 24} V{top + 4}" stroke="#a0855a" stroke-width="2"/>')
    cat += f'<path d="M{x - 18} {g + 12} L{x + 18} {g + 14}" stroke="#4d3f2c" stroke-width="4" stroke-linecap="round"/>'
a(cat)
# pond lily: long petiole from rootstock to leaf floating at the surface (follows the water level)
def lily(x, surf, cls):
    g = bottom.gy(x)
    return (f'<g class="{cls}"><path d="M{x} {g} C{x + 10} {g - 40} {x - 10} {surf + 40} {x + 4} {surf}" stroke="#6f8f4a" stroke-width="3" fill="none"/>'
            f'<ellipse cx="{x + 4}" cy="{surf - 1}" rx="26" ry="5" fill="#4f8a45"/><path d="M{x + 4} {surf - 1} l-6 -4" stroke="#2f5a2d" stroke-width="2"/>'
            f'<path d="M{x + 30} {g} C{x + 34} {g - 40} {x + 26} {surf + 30} {x + 32} {surf - 14}" stroke="#6f8f4a" stroke-width="2.4" fill="none"/>'
            f'<circle cx="{x + 32}" cy="{surf - 18}" r="7" fill="#f2cf3e" stroke="#b58e1e"/>'
            f'<ellipse cx="{x}" cy="{g + 4}" rx="16" ry="6" fill="#5d4a31"/></g>')
a(lily(610, LOW, 'lk-low') + lily(610, HIGHW, 'lk-high') + lily(690, LOW, 'lk-low') + lily(690, HIGHW, 'lk-high'))
# quillwort: tufts of fine leaves on the shallow bottom; at low water their tips reach above the surface
qw = ''
for x in (430, 462, 494):
    g = bottom.gy(x)
    for dx, h in ((-8, 48), (-4, 60), (0, 66), (4, 58), (8, 46)):
        qw += f'<path d="M{x} {g} Q{x + dx} {g - h * .6} {x + dx * 1.8} {g - h}" stroke="#4f9a58" stroke-width="2.6" fill="none" stroke-linecap="round"/>'
a(f'<g>{qw}</g>')
# dragonfly nymph on the bottom
nx, ny = 860, bottom.gy(860) - 8
a(f'<g><ellipse cx="{nx}" cy="{ny}" rx="24" ry="8" fill="#6d6a3c"/><ellipse cx="{nx + 24}" cy="{ny - 2}" rx="9" ry="8" fill="#6d6a3c"/>'
  f'<circle cx="{nx + 28}" cy="{ny - 6}" r="3" fill="#2a2b1c"/>'
  f'<path d="M{nx + 30} {ny + 2} l14 4 l-4 4" stroke="#4d4a2a" stroke-width="2.4" fill="none" stroke-linecap="round"/>'
  f'<g stroke="#4d4a2a" stroke-width="2" stroke-linecap="round"><path d="M{nx - 6} {ny + 6} l-10 8"/><path d="M{nx + 4} {ny + 6} l-2 10"/><path d="M{nx + 12} {ny + 6} l8 8"/></g></g>')
# duck floating at the surface
def duck(x, surf, cls):
    return (f'<g class="{cls}"><path d="M{x - 30} {surf} C{x - 30} {surf - 16} {x + 10} {surf - 20} {x + 26} {surf - 10} L{x + 24} {surf + 4} C{x + 4} {surf + 8} {x - 20} {surf + 8} {x - 30} {surf}Z" fill="#7a6650"/>'
            f'<path d="M{x + 14} {surf - 12} C{x + 14} {surf - 28} {x + 30} {surf - 32} {x + 34} {surf - 22} C{x + 34} {surf - 16} {x + 26} {surf - 12} {x + 20} {surf - 10}Z" fill="#8a7559"/>'
            f'<path d="M{x + 34} {surf - 24} l12 2 l-12 4z" fill="#222"/><path d="M{x + 43} {surf - 22.5} l3 .5 l-3 1.5z" fill="#e8c23a"/>'
            f'<path d="M{x + 18} {surf - 25} l14 -2" stroke="#3b2f24" stroke-width="2"/><circle cx="{x + 27}" cy="{surf - 25}" r="1.6" fill="#111"/></g>')
a(duck(1000, LOW, 'lk-low') + duck(1000, HIGHW, 'lk-high'))
# zone labels
a(label(312, 70, '挺水植物', w=86, color='#35562e'))
a(label(650, 160, '浮葉植物', w=86, color='#35562e'))
a(leader(462, bottom.gy(462) - 40, 470, 330) + label(470, 350, '沉水植物', w=86, color='#f4fbf7').replace('fill="#fffdf4" fill-opacity=".93"', 'fill="#1f4f5e" fill-opacity=".8"'))
a('<defs><marker id="lk-ar" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10z" fill="#1f4f5e"/></marker></defs>')
a(f'<path d="M1300 {HIGHW + 4} V{LOW - 4}" stroke="#1f4f5e" stroke-width="2.4" marker-start="url(#lk-ar)" marker-end="url(#lk-ar)"/><path d="M1270 {HIGHW}H1330" stroke="#1f4f5e" stroke-width="1.6" stroke-dasharray="5 4"/>')
a(label(1286, HIGHW - 10, '水位隨季節起伏', 'end', w=138))
a(label(980, 440, '底泥', w=52, color='#3b2f22'))
a(label(1150, 300, '越深，光越少', w=120, color='#f4fbf7').replace('fill="#fffdf4" fill-opacity=".93"', 'fill="#1f4f5e" fill-opacity=".7"'))
desc = ('原創示意，非比例。從左邊的岸到右邊較深的水：岸邊淺水長著香蒲，葉挺出水面；再往外是萍蓬草，長葉柄把葉片送到水面，黃花舉出水面；'
        '淺水底泥上有一叢叢細葉的臺灣水韭，整株在水下；較深的底泥上有一隻蜻蜓水蠆，水面上浮著一隻花嘴鴨。可以切換水位高低。')
style = ('.lk-high{display:none}svg[data-tide=high] .lk-high{display:inline}svg[data-tide=high] .lk-low{display:none}')
write(sys.argv[1] if len(sys.argv) > 1 else 'assets/scenes/lake.svg',
      svg((0, 0, W, H), '湖泊與池塘的橫剖面示意', desc, b, style))
