import random, sys
random.seed(7)
W,H=1344,800
HIGH,LOW=372,470
import re
src=open('ecosystem-estuary-shorebirds.html',encoding='utf8').read()
svg240=re.findall(r'<svg viewBox="0 0 240 130".*?</svg>',src)
spoon=[t for t in svg240 if '黑面琵鷺' in t][0]
spoon=re.sub(r'^<svg[^>]*><rect width="240" height="130" rx="10" fill="#eef5e8"/>','',spoon)
spoon=spoon[:spoon.index('<path d="M188 104')]
ground="M0 398 C150 400 400 406 560 420 C640 428 700 440 728 448 C742 462 776 468 792 454 C820 448 900 454 962 468 C1010 480 1060 500 1120 520 C1200 545 1280 558 1344 562"
def gy(x):
    # approximate ground y by sampling piecewise
    pts=[(0,398),(150,400),(400,406),(560,420),(640,428),(700,440),(728,448),(760,465),(792,454),(900,455),(962,468),(1010,480),(1060,500),(1120,520),(1200,545),(1344,562)]
    for (x0,y0),(x1,y1) in zip(pts,pts[1:]):
        if x0<=x<=x1: return y0+(y1-y0)*(x-x0)/(x1-x0)
    return pts[-1][1]
o=[]
a=o.append
a(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 150 {W} 470" role="img" aria-labelledby="estuary-art-title estuary-art-desc">')
a('<style>.es-high-only{display:none}svg[data-tide=high] .es-high-only{display:inline}svg[data-tide=high] .es-low-only{display:none}</style>')
a('<title id="estuary-art-title">河口泥灘的側面剖面示意</title>')
a('<desc id="estuary-art-desc">原創示意，非比例。左邊是流進來的河水，右邊是海。兩條虛線標出漲潮線和退潮線，中間的泥灘在退潮時露出。上段泥灘長著紅樹林：左邊的海茄苳周圍有一根根從泥裡伸出的呼吸根，右邊的水筆仔枝上垂著筆狀的胎生苗，樹下泥裡插著剛長出葉子的幼苗。中段泥灘有招潮蟹和洞口，潮溝旁的濕泥上有彈塗魚，開闊泥面上有東方環頸鴴，右邊退潮後的淺水裡站著黑面琵鷺。小動物放大畫出。</desc>')
a('''<defs>
<linearGradient id="es-sky" x2="0" y2="1"><stop stop-color="#cfe3df"/><stop offset="1" stop-color="#eef2e2"/></linearGradient>
<linearGradient id="es-water" x2="1"><stop stop-color="#8fae96"/><stop offset=".45" stop-color="#7fb5b4"/><stop offset="1" stop-color="#5b9fb7"/></linearGradient>
<linearGradient id="es-mud" x2="0" y2="1"><stop stop-color="#8a7257"/><stop offset=".25" stop-color="#6e5a44"/><stop offset="1" stop-color="#4f4133"/></linearGradient>
<linearGradient id="es-sea" x2="0" y2="1"><stop stop-color="#6fb1c2"/><stop offset="1" stop-color="#3f7f97"/></linearGradient>
<clipPath id="es-above"><path d="M0 0H1344V562 C1280 558 1200 545 1120 520 C1060 500 1010 480 962 468 C900 454 820 448 792 454 C776 468 742 462 728 448 C700 440 640 428 560 420 C400 406 150 400 0 398Z"/></clipPath>
</defs>''')
# sky and background
a(f'<rect width="{W}" height="{H}" fill="url(#es-sky)"/>')
a('<path d="M0 250 C120 210 240 230 340 262 C420 250 470 268 520 290 L520 330 L0 330Z" fill="#a9c1a2"/>')
a('<path d="M0 285 C90 272 180 282 260 300 C330 296 400 306 470 318 L470 340 L0 340Z" fill="#8eaa88"/>')
# background water plane: river (left) to sea (right)
a('<path d="M0 318 C200 316 420 322 620 330 L1344 330 L1344 372 L0 372Z" fill="url(#es-water)"/>')
a('<g fill="none" stroke="#e7f1ee" stroke-width="2" stroke-linecap="round" opacity=".8"><path d="M40 336 q18 -5 36 0"/><path d="M150 346 q18 -5 36 0"/><path d="M1020 344 q22 -6 44 0"/><path d="M1180 356 q22 -6 44 0"/></g>')
# low tide water behind mud
a('<g clip-path="url(#es-above)">')
a(f'<rect x="0" y="{LOW}" width="{W}" height="{H-LOW}" fill="url(#es-sea)"/>')
a('</g>')
# mud
a(f'<path d="{ground} L1344 800 L0 800Z" fill="url(#es-mud)"/>')
a(f'<path d="{ground}" fill="none" stroke="#a48c6a" stroke-width="3"/>')
# strata
a('<g fill="none" stroke="#5c4b3a" stroke-width="2" opacity=".55"><path d="M0 470 C300 476 600 492 900 520 C1060 540 1200 580 1344 600"/><path d="M0 560 C300 566 650 590 1000 620 C1150 634 1250 650 1344 660"/></g>')
# creek water (tidal creek keeps shallow water)
a('<path d="M734 452 C748 463 772 466 788 456 Z" fill="#7fb9c3"/>')
# underground cable root of Avicennia
a('<g fill="none" stroke="#3d3124" stroke-width="4" stroke-linecap="round"><path d="M236 404 C210 420 160 428 120 430"/><path d="M240 404 C270 422 320 430 360 432"/></g>')
# pneumatophores
pegs=[]
for x in list(range(118,222,12))+list(range(256,364,12)):
    x2=x+random.randint(-3,3); g=gy(x2); h=random.randint(14,24)
    pegs.append(f'<path d="M{x2} {g+22} V{g-h}" />')
a('<g stroke="#c5b088" stroke-width="4" stroke-linecap="round">'+''.join(pegs)+'</g>')
a('<g stroke="#6f5c42" stroke-width="1.2" opacity=".6">'+''.join(p.replace('<path','<path') for p in [])+'</g>')
# Avicennia tree (海茄苳)
a('<g>')
a('<path d="M230 404 C232 360 228 330 236 296 M236 330 C250 316 268 306 284 300 M234 344 C218 330 204 322 190 318" fill="none" stroke="#5a4634" stroke-width="9" stroke-linecap="round"/>')
a('<g fill="#7f9a7a"><ellipse cx="236" cy="270" rx="92" ry="46"/><ellipse cx="180" cy="296" rx="50" ry="30"/><ellipse cx="294" cy="290" rx="52" ry="30"/></g>')
a('<g fill="#98b08f">'+''.join(f'<ellipse cx="{cx}" cy="{cy}" rx="9" ry="4.5" transform="rotate({r} {cx} {cy})"/>' for cx,cy,r in [(200,258,-20),(236,244,10),(270,262,-30),(176,288,20),(300,282,-15),(246,286,25),(214,276,-5)])+'</g>')
a('</g>')
# Kandelia trees (水筆仔)
def kandelia(cx, base, s=1.0):
    top=base-int(190*s)
    t=[]
    t.append(f'<path d="M{cx} {base} C{cx-2} {base-60} {cx+3} {base-110} {cx} {top+60}" fill="none" stroke="#5e4331" stroke-width="{10*s:.1f}" stroke-linecap="round"/>')
    t.append(f'<path d="M{cx-14} {base} C{cx-8} {base-10} {cx-4} {base-14} {cx} {base-22} M{cx+14} {base} C{cx+8} {base-10} {cx+4} {base-14} {cx} {base-22}" fill="none" stroke="#5e4331" stroke-width="{5*s:.1f}" stroke-linecap="round"/>')
    t.append(f'<path d="M{cx} {top+80} C{cx-30} {top+60} {cx-52} {top+56} {cx-70} {top+58} M{cx} {top+74} C{cx+26} {top+56} {cx+48} {top+52} {cx+66} {top+56}" fill="none" stroke="#5e4331" stroke-width="{5*s:.1f}" stroke-linecap="round"/>')
    t.append(f'<g fill="#4f7f55"><ellipse cx="{cx}" cy="{top+30}" rx="{84*s:.0f}" ry="{40*s:.0f}"/><ellipse cx="{cx-56*s:.0f}" cy="{top+52}" rx="{40*s:.0f}" ry="{24*s:.0f}"/><ellipse cx="{cx+56*s:.0f}" cy="{top+50}" rx="{40*s:.0f}" ry="{24*s:.0f}"/></g>')
    leaves=''.join(f'<ellipse cx="{cx+dx}" cy="{top+dy}" rx="10" ry="5" transform="rotate({r} {cx+dx} {top+dy})"/>' for dx,dy,r in [(-50,20,-25),(-20,8,15),(14,14,-20),(46,24,20),(-64,48,10),(60,44,-10),(0,40,5)])
    t.append(f'<g fill="#6f9e6e">{leaves}</g>')
    # hanging propagules
    props=''
    for dx,dy,L in [(-58,68,44),(-34,62,52),(28,60,48),(54,64,40),(-6,66,56)]:
        x=cx+dx; y=top+dy
        props+=f'<path d="M{x-2.6} {y+2} L{x+2.6} {y+2} L{x+1.2} {y+L} L{x} {y+L+4} L{x-1.2} {y+L}Z" fill="#5f8a3e"/><path d="M{x} {y+L-8} L{x} {y+L+3}" stroke="#3f6a2a" stroke-width="2" stroke-linecap="round"/><path d="M{x-4} {y+2} q4 -8 8 0z" fill="#8a6a3a"/><circle cx="{x}" cy="{y-3}" r="3.2" fill="#7a5a34"/>'
    t.append(f'<g>{props}</g>')
    return ''.join(t)
a(kandelia(438,gy(438)))
a(kandelia(540,gy(540),.85))
# planted propagules (seedlings) in mud
seed=''
for x in [392,486,592]:
    g=gy(x)
    seed+=f'<path d="M{x} {g+10} L{x} {g-30}" stroke="#5f8a3e" stroke-width="4.5" stroke-linecap="round"/><path d="M{x} {g-30} c-10 -6 -14 -12 -14 -16 c6 0 12 4 14 12z M{x} {g-30} c10 -6 14 -12 14 -16 c-6 0 -12 4 -14 12z" fill="#7fae5f"/>'
a(f'<g>{seed}</g>')
# fiddler crab burrows + pellets
b=''
for x,dy in [(612,0),(650,2),(690,4),(626,10)]:
    g=gy(x)+dy
    b+=f'<ellipse cx="{x}" cy="{g+2}" rx="7" ry="3" fill="#2f251c"/>'
pel=''.join(f'<circle cx="{x}" cy="{gy(x)+1}" r="2" fill="#a48c6a"/>' for x in [600,604,640,644,660,676,680,700])
a(b+pel)
bur=''
for x,d,c in [(612,70,-18),(650,86,14),(690,64,-10)]:
    g=gy(x)
    bur+=f'<path d="M{x} {g+2} C{x+c} {g+d*.4} {x-c} {g+d*.7} {x+c*.6} {g+d}" />'
a('<g fill="none" stroke="#2f251c" stroke-width="7" stroke-linecap="round" opacity=".85">'+bur+'</g>')
g1,g2=gy(836),gy(872)
a(f'<g fill="none" stroke="#2f251c" stroke-width="9" stroke-linecap="round" opacity=".85"><path d="M836 {g1+2} C838 {g1+40} 850 {g1+60} 856 {g1+96}"/><path d="M872 {g2+2} C868 {g2+34} 860 {g2+56} 856 {g2+94}"/></g>')
a(f'<path d="M851 {g1+70} C853 {g1+84} 858 {g1+94} 856 {g1+98}" stroke="#4e8e9b" stroke-width="5" fill="none" stroke-linecap="round"/>')
# animals resting in burrows at high tide
a(f'<g class="es-high-only"><ellipse cx="{650+9}" cy="{gy(650)+84}" rx="9" ry="6" fill="#8c5b3e"/><ellipse cx="856" cy="{g1+92}" rx="11" ry="5" fill="#8f8a62"/></g>')
def crab(x, flip=1):
    g=gy(x)
    y=g-8
    s=flip
    legs=''.join(f'<path d="M{x-s*4} {y+2} l{-s*10} {6+i*2}" /><path d="M{x+s*4} {y+2} l{s*9} {6+i*2}"/>' for i in range(3))
    return (f'<g stroke="#4a3426" stroke-width="2" stroke-linecap="round" fill="none">{legs}</g>'
            f'<ellipse cx="{x}" cy="{y}" rx="10" ry="6.5" fill="#8c5b3e"/>'
            f'<path d="M{x+s*8} {y-2} q{s*8} -10 {s*18} -8 q{s*4} 4 0 10 q{-s*8} 2 {-s*16} 2z" fill="#f0e0c4" stroke="#b57b4a" stroke-width="1.5"/>'
            f'<path d="M{x-s*8} {y} l{-s*5} -3" stroke="#b57b4a" stroke-width="3" stroke-linecap="round"/>'
            f'<g stroke="#2b2119" stroke-width="1.8"><path d="M{x-3} {y-6} v-5"/><path d="M{x+3} {y-6} v-5"/></g>'
            f'<circle cx="{x-3}" cy="{y-11}" r="1.8" fill="#2b2119"/><circle cx="{x+3}" cy="{y-11}" r="1.8" fill="#2b2119"/>')
a('<g class="es-low-only">'+f'<g transform="translate(630 {gy(630)}) scale(1.5) translate(-630 {-gy(630)})">'+crab(630,1)+'</g>'+f'<g transform="translate(680 {gy(680)}) scale(1.5) translate(-680 {-gy(680)})">'+crab(680,-1)+'</g></g>')
# mudskipper on mud by creek
def mudskipper(x):
    g=gy(x); y=g-7
    return (f'<g class="es-low-only"><path d="M{x-20} {y} C{x-10} {y-9} {x+10} {y-10} {x+18} {y-4} C{x+22} {y} {x+18} {y+5} {x+10} {y+6} C{x} {y+7} {x-12} {y+5} {x-20} {y} Z" fill="#8f8a62" stroke="#5e5a3c" stroke-width="1.5"/>'
            f'<path d="M{x-20} {y} l-9 -6 l2 12z" fill="#7d7752"/>'
            f'<path d="M{x-8} {y-8} q6 -8 14 -2" fill="#a29a6a" stroke="#5e5a3c" stroke-width="1"/>'
            f'<path d="M{x+4} {y+4} q4 6 10 7" fill="none" stroke="#5e5a3c" stroke-width="3" stroke-linecap="round"/>'
            f'<circle cx="{x+13}" cy="{y-8}" r="3.6" fill="#f2efe0" stroke="#5e5a3c"/><circle cx="{x+14}" cy="{y-8}" r="1.6" fill="#1f2320"/>'
            f'<g fill="#5e5a3c">'+''.join(f'<circle cx="{x-12+i*6}" cy="{y-1+(i%2)}" r="1"/>' for i in range(5))+'</g></g>')
a(f'<g transform="translate(812 {gy(812)}) scale(1.35) translate(-812 {-gy(812)})">'+mudskipper(812)+'</g>')
# Kentish plover on open mud
def plover(x):
    g=gy(x); fy=g
    return (f'<g class="es-low-only"><path d="M{x-2} {fy-14} L{x-4} {fy} M{x+5} {fy-14} L{x+6} {fy}" stroke="#2b2b28" stroke-width="2" stroke-linecap="round"/>'
            f'<path d="M{x-18} {fy-20} C{x-12} {fy-30} {x+4} {fy-32} {x+12} {fy-26} C{x+16} {fy-20} {x+10} {fy-13} {x} {fy-13} C{x-8} {fy-13} {x-14} {fy-15} {x-18} {fy-20} Z" fill="#f4f1e8" stroke="#6b5a45" stroke-width="1.2"/>'
            f'<path d="M{x-18} {fy-20} C{x-12} {fy-30} {x+4} {fy-32} {x+10} {fy-27} C{x+2} {fy-24} {x-8} {fy-22} {x-18} {fy-20} Z" fill="#a9845c"/>'
            f'<circle cx="{x+12}" cy="{fy-31}" r="6" fill="#f4f1e8" stroke="#6b5a45" stroke-width="1.2"/><path d="M{x+7} {fy-35} q5 -5 11 -1 q-5 1 -11 1z" fill="#a9845c"/>'
            f'<path d="M{x+17} {fy-31} l6 1 l-6 1z" fill="#1f1f1c"/><circle cx="{x+13}" cy="{fy-32}" r="1.4" fill="#111"/>'
            f'<path d="M{x+8} {fy-26} q2 4 0 8" stroke="#2b2b28" stroke-width="2.6" fill="none" stroke-linecap="round"/></g>')
a(f'<g transform="translate(910 {gy(910)}) scale(1.2) translate(-910 {-gy(910)})">'+plover(910)+'</g>')
# spoonbill wading
a(f'<g class="es-low-only" transform="translate(987.5 361) scale(1.25)">{spoon}</g>')
# water surface over spoonbill legs (shallow water front layer)
a('<g clip-path="url(#es-above)"><rect x="960" y="470" width="384" height="120" fill="#6fb1c2" fill-opacity=".45"/></g>')
a('<path d="M968 470 H1344" stroke="#e7f4f4" stroke-width="2" opacity=".8"/>')
# high tide overlay
a(f'<g class="es-high-only" clip-path="url(#es-above)"><rect x="0" y="{HIGH}" width="{W}" height="{H-HIGH}" fill="#5fa4b5" fill-opacity=".62"/><path d="M0 {HIGH} H{W}" stroke="#e7f4f4" stroke-width="2"/></g>')
# tide lines
a(f'<g fill="none" stroke="#1f4f5e" stroke-width="2" stroke-dasharray="8 6"><path d="M0 {HIGH}H{W}"/><path d="M0 {LOW}H{W}"/></g>')
def label(x,y,text,anchor='start',w=None,color='#1f4f5e'):
    w=w or (len(text)*15+16)
    rx = x if anchor=='start' else (x-w if anchor=='end' else x-w/2)
    tx = rx+w/2
    return f'<rect x="{rx:.0f}" y="{y-17}" width="{w}" height="24" rx="5" fill="#fffdf4" fill-opacity=".92"/><text x="{tx:.0f}" y="{y}" text-anchor="middle" font-size="15" font-weight="700" fill="{color}">{text}</text>'
a('<g font-family="system-ui, -apple-system, \'Noto Sans TC\', \'PingFang TC\', sans-serif">')
a(label(1336,HIGH-8,'漲潮線','end'))
a(label(1336,LOW-8,'退潮線','end'))
a(label(20,308,'← 河水流進來','start',w=122,color='#3d5a35'))
a(label(1336,318,'海 →','end',w=54))
# feature labels with leader lines
a('<g stroke="#3b2f22" stroke-width="1.6" fill="none"><path d="M168 418 L150 454"/><path d="M764 462 L770 500"/></g>')
a(label(150,472,'呼吸根','middle',w=70,color='#4b3722'))
a(label(770,520,'潮溝','middle',w=52))
a('<g stroke="#e8dcc4" stroke-width="1.6" fill="none"><path d="M650 {0} L604 {1}"/><path d="M856 {2} L900 {3}"/></g>'.format(gy(650)+60, gy(650)+118, gy(836)+70, gy(836)+122))
a(label(580,gy(650)+136,'招潮蟹的洞','middle',w=104,color='#4b3722'))
a(label(930,gy(836)+140,'彈塗魚的洞','middle',w=104,color='#4b3722'))
a(f'<text x="330" y="520" text-anchor="middle" font-size="16" font-weight="700" fill="#e8dcc4">軟泥：縫隙小、泡著水，幾乎沒有氧氣</text>')
a(label(236,212,'海茄苳','middle',w=70,color='#35562e'))
a(label(548,238,'水筆仔','middle',w=70,color='#35562e'))
a('</g>')
a('</svg>')
open(sys.argv[1] if len(sys.argv)>1 else 'assets/scenes/estuary.svg','w',encoding='utf8').write('\n'.join(o))
