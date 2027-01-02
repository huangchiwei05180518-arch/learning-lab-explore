"""岩岸潮間帶：側面剖面。左邊是岩岸高處，右邊是海。"""
import random, sys
sys.path.insert(0, 'tools/scene-art')
from common import Profile, label, leader, scale_at, inset, svg, write
random.seed(3)
W, H = 1344, 470
HIGH, LOW = 150, 330
rock = Profile([(0, 70), (120, 80), (220, 118), (330, 150), (430, 176), (520, 200), (600, 236),
                (640, 262), (700, 272), (760, 262), (800, 240), (880, 262), (980, 300), (1080, 336),
                (1180, 380), (1344, 430)])
b = []
a = b.append
a('<defs><linearGradient id="co-sky" x2="0" y2="1"><stop stop-color="#cfe3e4"/><stop offset="1" stop-color="#eef2e6"/></linearGradient>'
  '<linearGradient id="co-sea" x2="0" y2="1"><stop stop-color="#6fb3c6"/><stop offset="1" stop-color="#34708c"/></linearGradient>'
  '<linearGradient id="co-rock" x2="0" y2="1"><stop stop-color="#8d8c80"/><stop offset=".5" stop-color="#6c6d64"/><stop offset="1" stop-color="#4c4e49"/></linearGradient>'
  f'<clipPath id="co-above"><path d="{rock.above()}"/></clipPath></defs>')
a(f'<rect width="{W}" height="{H}" fill="url(#co-sky)"/>')
# sea behind the rock, below low tide
a(f'<g clip-path="url(#co-above)"><rect x="0" y="{LOW}" width="{W}" height="{H - LOW}" fill="url(#co-sea)"/></g>')
a(f'<path d="M1000 {LOW} q20 -8 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" fill="none" stroke="#e8f4f4" stroke-width="2.5"/>')
# rock body
a(f'<path d="{rock.fill(H)}" fill="url(#co-rock)"/>')
a(f'<path d="{rock.path()}" fill="none" stroke="#a8a697" stroke-width="3"/>')
# rock cracks
a('<g stroke="#54564f" stroke-width="2" fill="none" opacity=".7"><path d="M160 140 l40 70 l-10 60"/><path d="M420 240 l30 60 l-20 70"/><path d="M900 330 l-30 50 l20 60"/><path d="M1120 420 l-20 30"/></g>')
# zonation bands along the surface
def band(x0, x1, color, width=10):
    pts = [(x, rock.gy(x)) for x in range(x0, x1 + 1, 10)]
    d = 'M' + ' L'.join(f'{x} {y + width / 2:.1f}' for x, y in pts)
    return f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{width}" stroke-linecap="round" opacity=".85"/>'
a(band(0, 300, '#2f302c', 8))            # dark lichen band in the splash zone, above high tide
# tide pool: depression between x 620 and 800 holds water at low tide
pool_level = 246
a(f'<g clip-path="url(#co-above)"><rect x="604" y="{pool_level}" width="200" height="40" fill="#5fa8b6"/></g>')
a(f'<path d="M606 {pool_level} H800" stroke="#e8f4f4" stroke-width="2"/>')
# barnacles: dense small cones between high tide and mid level
barn = ''
for x in range(300, 590, 9):
    y = rock.gy(x)
    if HIGH - 4 <= y <= 236:
        for dy in (0, -9):
            xx = x + random.randint(-2, 2) + (4 if dy else 0)
            yy = rock.gy(xx) + 1 + dy * .2
            barn += f'<path d="M{xx - 5} {yy} L{xx - 2.5} {yy - 8} L{xx + 2.5} {yy - 8} L{xx + 5} {yy}Z" fill="#e7e1cf" stroke="#8c8572" stroke-width="1"/><path d="M{xx - 1.5} {yy - 8} h3" stroke="#5b5547" stroke-width="1.4"/>'
a(f'<g>{barn}</g>')
# limpets on the wet rock just outside the pool and lower down
lim = ''
for x in (830, 862, 905, 948):
    y = rock.gy(x)
    lim += f'<path d="M{x - 15} {y + 1} Q{x} {y - 21} {x + 15} {y + 1}Z" fill="#c9a97d" stroke="#7d6446" stroke-width="1.4"/><path d="M{x - 6} {y - 1} L{x} {y - 9} M{x + 6} {y - 1} L{x} {y - 9}" stroke="#8d7352" stroke-width="1"/>'
a(''.join(scale_at(x, rock.gy(x), 1.5, '') for x in ()) + f'<g>{lim}</g>')
# ulva: thin green sheets in the pool and on the low rock
ulva = ''
for x, y, s in [(660, 268, 1), (700, 272, 1.2), (742, 266, .9), (1010, 318, 1), (1050, 330, 1.1)]:
    ulva += scale_at(x, y, s, f'<path d="M{x} {y} C{x - 16} {y - 6} {x - 14} {y - 22} {x - 2} {y - 24} C{x + 4} {y - 16} {x + 16} {y - 18} {x + 14} {y - 6} C{x + 10} {y} {x + 4} {y + 1} {x} {y}Z" fill="#7fc26a" stroke="#4f8d45" stroke-width="1.2"/>')
a(f'<g>{ulva}</g>')

# magnified details in the open sky
bar_in = ('<rect x="760" y="120" width="200" height="100" fill="#7c7c72"/>'
  '<path d="M800 124 L812 86 L832 86 L844 124Z" fill="#ece6d4" stroke="#8c8572" stroke-width="2"/><path d="M816 86 l6 -4 l6 4" fill="none" stroke="#5b5547" stroke-width="2"/>'
  '<path d="M870 124 L882 84 L902 84 L914 124Z" fill="#ece6d4" stroke="#8c8572" stroke-width="2"/>'
  '<g fill="none" stroke="#c9a06a" stroke-width="2.4" stroke-linecap="round"><path d="M892 84 C880 64 870 58 862 60"/><path d="M892 84 C886 60 884 50 880 44"/><path d="M892 84 C894 58 898 48 904 42"/><path d="M892 84 C904 62 912 58 922 58"/></g>'
  '<rect x="760" y="40" width="200" height="50" fill="#a9d2dc" opacity=".55"/>')
a(inset(860, 96, 62, bar_in, '藤壺：浸水時伸出蔓足'))
lim_in = ('<rect x="1050" y="150" width="200" height="90" fill="#7c7c72"/>'
  '<path d="M1100 152 Q1150 80 1200 152Z" fill="#c9a97d" stroke="#7d6446" stroke-width="2.4"/>'
  '<path d="M1110 152 Q1150 136 1190 152Z" fill="#e0c2a0"/>'
  '<g stroke="#8d7352" stroke-width="1.6"><path d="M1120 146 L1150 96"/><path d="M1180 146 L1150 96"/><path d="M1150 150 L1150 96"/></g>'
  '<g stroke="#4f5a45" stroke-width="2" stroke-linecap="round"><path d="M1205 156 l10 0"/><path d="M1220 156 l10 0"/><path d="M1235 156 l8 0"/></g>')
a(inset(1150, 124, 62, lim_in, '笠螺：足像吸盤貼住岩面'))
# tide lines
a(f'<g fill="none" stroke="#1f4f5e" stroke-width="2" stroke-dasharray="8 6"><path d="M0 {HIGH}H{W}"/><path d="M0 {LOW}H{W}"/></g>')
a(label(1336, HIGH - 8, '漲潮線', 'end'))
a(label(1336, LOW - 8, '退潮線', 'end'))
a(label(1336, 400, '海 →', 'end', w=54))
a(leader(120, 92, 110, 112) + label(104, 130, '浪花區：只被浪花打到', w=172, color='#3b3a30'))
a(leader(1040, 318, 1090, 280) + label(1120, 272, '石蓴', w=52, color='#35562e'))
a(label(320, 330, '越往上，露出水面的時間越長', w=230, color='#f1efe4') .replace('fill="#fffdf4" fill-opacity=".93"', 'fill="#3e403b" fill-opacity=".7"'))
a(f'<path d="M210 312 V196" stroke="#f1efe4" stroke-width="2" marker-end="url(#co-arrow)"/>')
a('<defs><marker id="co-arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10z" fill="#f1efe4"/></marker></defs>')
desc = ('原創示意，非比例。左邊的岩岸較高，往右降到海裡；兩條虛線是漲潮線和退潮線。'
        '漲潮線以上只被浪花打到，岩面有一條深色帶。漲潮線下方的岩面密布藤壺；中段的凹處是潮池，退潮後仍留著海水，池裡有石蓴；'
        '潮池右邊的濕岩上有笠螺，接近退潮線的岩面也長著石蓴。小動物放大畫出。')
write(sys.argv[1] if len(sys.argv) > 1 else 'assets/scenes/coast.svg',
      svg((0, 0, W, H), '岩岸潮間帶的側面剖面示意', desc, b))
