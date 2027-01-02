"""Shared drawings for the forest and high-mountain scenes."""
import math, random


def crown_blobs(cx, cy, rx, ry, fills, n=9, seed=1):
    r = random.Random(seed)
    out = ''
    for i in range(n):
        t = i / n * math.tau
        x = cx + math.cos(t) * rx * .55 + r.uniform(-8, 8)
        y = cy + math.sin(t) * ry * .45 + r.uniform(-6, 6)
        out += f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{rx * .5:.0f}" ry="{ry * .5:.0f}" fill="{fills[i % len(fills)]}"/>'
    out += f'<ellipse cx="{cx}" cy="{cy}" rx="{rx * .6:.0f}" ry="{ry * .55:.0f}" fill="{fills[0]}"/>'
    return out


def broadleaf_tree(x, ground, h, w, seed=1, fills=('#4f8a45', '#5e9a4f', '#447a3c')):
    top = ground - h
    trunk = (f'<path d="M{x - 9} {ground} C{x - 7} {ground - h * .4:.0f} {x - 5} {top + h * .35:.0f} {x - 3} {top + h * .3:.0f} '
             f'L{x + 3} {top + h * .3:.0f} C{x + 5} {top + h * .35:.0f} {x + 7} {ground - h * .4:.0f} {x + 9} {ground}Z" fill="#6d5640"/>'
             f'<path d="M{x} {top + h * .42:.0f} L{x - w * .28:.0f} {top + h * .22:.0f} M{x} {top + h * .48:.0f} L{x + w * .3:.0f} {top + h * .26:.0f}" stroke="#6d5640" stroke-width="5" stroke-linecap="round"/>')
    return trunk + crown_blobs(x, top + h * .2, w / 2, h * .28, fills, seed=seed)


def fir(x, ground, h, color='#2f5a44', dark='#24483a', tiers=7):
    out = f'<rect x="{x - 4}" y="{ground - h * .25:.0f}" width="8" height="{h * .25:.0f}" fill="#5b4634"/>'
    for i in range(tiers):
        y = ground - h * .18 - i * (h * .8 / tiers)
        half = (h * .24) * (1 - i / tiers) + 6
        out += f'<path d="M{x - half:.0f} {y:.0f} L{x} {y - h * .2:.0f} L{x + half:.0f} {y:.0f} Z" fill="{color if i % 2 else dark}"/>'
    return out


def upright_cone(x, y, s=1):
    return (f'<g transform="translate({x} {y}) scale({s})"><rect x="-4" y="-16" width="8" height="18" rx="4" fill="#6a4f7a"/>'
            + ''.join(f'<path d="M-4 {-14 + i * 4} h8" stroke="#4d3a5a" stroke-width="1"/>' for i in range(4)) + '</g>')


def cypress(x, ground, h, w):
    """A big old cypress: thick reddish trunk, broad flat-topped crown of sprays."""
    top = ground - h
    out = (f'<path d="M{x - 16} {ground} C{x - 12} {ground - h * .4:.0f} {x - 8} {top + h * .4:.0f} {x - 5} {top + h * .3:.0f} '
           f'L{x + 5} {top + h * .3:.0f} C{x + 8} {top + h * .4:.0f} {x + 12} {ground - h * .4:.0f} {x + 16} {ground}Z" fill="#8a5238"/>'
           + ''.join(f'<path d="M{x + dx} {ground - 4} V{top + h * .45:.0f}" stroke="#6e3e2a" stroke-width="1.4"/>' for dx in (-8, -2, 5)))
    r = random.Random(int(x))
    for k in range(9):
        cx = x + r.uniform(-w * .42, w * .42)
        cy = top + h * .12 + r.uniform(0, h * .3)
        out += f'<path d="M{cx - 44:.0f} {cy:.0f} C{cx - 24:.0f} {cy - 22:.0f} {cx + 24:.0f} {cy - 22:.0f} {cx + 44:.0f} {cy:.0f} C{cx + 20:.0f} {cy + 10:.0f} {cx - 20:.0f} {cy + 10:.0f} {cx - 44:.0f} {cy:.0f}Z" fill="{("#3d6650", "#4a755c", "#355c48")[k % 3]}"/>'
    return out


def maple(x, ground, h, w, fills=('#c9573a', '#d9743d', '#b94a33')):
    return broadleaf_tree(x, ground, h, w, seed=7, fills=fills)


def bamboo(x0, x1, ground_fn, h=50, color='#7fa24e', seed=3):
    r = random.Random(seed)
    out = ''
    for x in range(int(x0), int(x1), 7):
        g = ground_fn(x)
        hh = h + r.randint(-10, 10)
        lean = r.randint(-6, 6)
        out += f'<path d="M{x} {g} q{lean / 2} -{hh / 2} {lean} -{hh}" stroke="{color}" stroke-width="1.8" fill="none"/>'
        for k in (0.5, 0.8):
            yy = g - hh * k
            out += f'<path d="M{x + lean * k:.0f} {yy:.0f} q8 -2 14 -8" stroke="#6b8f3f" stroke-width="2.6" fill="none" stroke-linecap="round"/>'
    return out


def rhizome(x0, x1, ground_fn, depth=14):
    """A horizontal underground stem with roots at nodes and shoots coming up."""
    pts = [(x, ground_fn(x) + depth) for x in range(int(x0), int(x1) + 1, 24)]
    out = '<path d="M' + ' L'.join(f'{x} {y:.0f}' for x, y in pts) + '" stroke="#b49a62" stroke-width="5" fill="none" stroke-linecap="round"/>'
    for i, (x, y) in enumerate(pts):
        out += f'<circle cx="{x}" cy="{y:.0f}" r="3.4" fill="#8a7444"/><path d="M{x} {y:.0f} q-4 12 -2 20 M{x} {y:.0f} q5 10 8 16" stroke="#d9cfb4" stroke-width="1.4" fill="none"/>'
        if i % 2 == 0:
            out += f'<path d="M{x} {y:.0f} V{ground_fn(x) - 2:.0f}" stroke="#9cb86a" stroke-width="2.4"/>'
    return out


def rhodo(x, ground, s=1, flowers=True):
    out = ''
    r = random.Random(int(x))
    for i in range(7):
        dx = (i - 3) * 9 * s
        out += f'<ellipse cx="{x + dx:.0f}" cy="{ground - 14 * s - abs(i - 3) * -2:.0f}" rx="{12 * s:.0f}" ry="{8 * s:.0f}" fill="{("#355e3a", "#2f5534")[i % 2]}"/>'
    out += f'<ellipse cx="{x}" cy="{ground - 22 * s:.0f}" rx="{22 * s:.0f}" ry="{10 * s:.0f}" fill="#3b6a40"/>'
    if flowers:
        for i in range(4):
            out += f'<circle cx="{x - 18 * s + i * 12 * s:.0f}" cy="{ground - 26 * s + r.randint(-4, 4):.0f}" r="{4 * s:.1f}" fill="#f3d7dc" stroke="#d99aa6" stroke-width=".8"/>'
    return out


def juniper_mat(x0, x1, ground_fn):
    out = ''
    for x in range(int(x0), int(x1), 12):
        g = ground_fn(x)
        out += f'<ellipse cx="{x}" cy="{g - 6:.0f}" rx="14" ry="8" fill="{("#4d6f5a", "#3f5f4c")[(x // 12) % 2]}"/>'
    x = (x0 + x1) / 2
    out += f'<path d="M{x0 + 6} {ground_fn(x0) - 2:.0f} C{x - 30} {ground_fn(x) - 4:.0f} {x + 30} {ground_fn(x) - 4:.0f} {x1 - 6} {ground_fn(x1) - 2:.0f}" stroke="#6b4d36" stroke-width="3" fill="none"/>'
    return out


def pheasant(x, y, kind='swinhoe', s=1, pecking=True):
    """A ground-feeding pheasant, facing left, head down when pecking."""
    body = {'swinhoe': '#2e3c6a', 'mikado': '#27304a'}[kind]
    tail = {'swinhoe': '#f2f2f0', 'mikado': '#27304a'}[kind]
    hy = 14 if pecking else -18
    g = (f'<path d="M12 -6 C40 -10 70 -14 96 -26 C74 -8 52 0 30 6Z" fill="{tail}" stroke="#1f2436" stroke-width="1.2"/>'
         + (''.join(f'<path d="M{30 + i * 14} {-6 - i * 3} l8 -3" stroke="#1f2436" stroke-width="2"/>' for i in range(4)) if kind == 'mikado' else '')
         + f'<ellipse cx="0" cy="0" rx="26" ry="16" fill="{body}"/>'
         + f'<path d="M-18 -6 Q-28 {hy / 2 - 6} -30 {hy}" stroke="{body}" stroke-width="10" stroke-linecap="round" fill="none"/>'
         + f'<circle cx="-30" cy="{hy}" r="6" fill="{body}"/><path d="M-30 {hy - 4} h-6" stroke="#c23a3a" stroke-width="5" stroke-linecap="round"/>'
         + f'<path d="M-36 {hy} l-6 2 l6 2z" fill="#d8d0b8"/>'
         + (f'<path d="M-6 -12 q10 -6 18 0" stroke="#7a2e32" stroke-width="6" fill="none"/>' if kind == 'swinhoe' else '')
         + f'<path d="M-6 14 l-3 12 M6 14 l3 12" stroke="#c23a3a" stroke-width="2.6"/>')
    return f'<g transform="translate({x} {y}) scale({s})">{g}</g>'


def small_bird(x, y, body='#8a6a4a', breast='#c9a67a', s=1, face=None):
    g = (f'<path d="M12 -2 l14 -6 l-4 10z" fill="{body}"/><ellipse cx="0" cy="0" rx="14" ry="10" fill="{body}"/>'
         f'<ellipse cx="-3" cy="3" rx="9" ry="6" fill="{breast}"/><circle cx="-12" cy="-8" r="7" fill="{body}"/>'
         f'<path d="M-19 -8 l-6 1 l6 2z" fill="#3a3028"/><circle cx="-14" cy="-9" r="1.4" fill="#111"/>'
         + (face or '') + '<path d="M-3 9 l-2 8 M3 9 l2 8" stroke="#5a4a30" stroke-width="1.6"/>')
    return f'<g transform="translate({x} {y}) scale({s})">{g}</g>'


def fog(y, x0=0, x1=1344, op=.5, seed=4):
    r = random.Random(seed)
    return '<g>' + ''.join(f'<ellipse cx="{x}" cy="{y + r.randint(-10, 10)}" rx="{r.randint(110, 170)}" ry="{r.randint(14, 22)}" fill="#ffffff" opacity="{op}"/>'
                           for x in range(x0 + 60, x1, 190)) + '</g>'


def shrub(x, ground, w=60, h=34, fills=('#3f7238', '#4c8442')):
    return (f'<ellipse cx="{x - w * .25:.0f}" cy="{ground - h * .45:.0f}" rx="{w * .35:.0f}" ry="{h * .5:.0f}" fill="{fills[0]}"/>'
            f'<ellipse cx="{x + w * .2:.0f}" cy="{ground - h * .4:.0f}" rx="{w * .35:.0f}" ry="{h * .45:.0f}" fill="{fills[1]}"/>'
            f'<ellipse cx="{x}" cy="{ground - h * .6:.0f}" rx="{w * .3:.0f}" ry="{h * .45:.0f}" fill="{fills[0]}"/>')
