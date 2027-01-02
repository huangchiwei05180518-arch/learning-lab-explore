"""Shared helpers for the scene illustrations in assets/scenes/.

Each scene script writes one original side-view SVG. Run from the repo root:
    python3 tools/scene-art/<scene>.py
Coordinates use the scene's own viewBox; the marker positions (`at`) in
ecology-scene-guides.js use the same coordinates.
"""
import math

FONT = "system-ui, -apple-system, 'Noto Sans TC', 'PingFang TC', sans-serif"


class Profile:
    """A ground line given as (x, y) points; gy(x) interpolates between them."""

    def __init__(self, points):
        self.points = points

    def gy(self, x):
        pts = self.points
        if x <= pts[0][0]:
            return pts[0][1]
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            if x0 <= x <= x1:
                return y0 + (y1 - y0) * (x - x0) / (x1 - x0)
        return pts[-1][1]

    def path(self):
        """Smooth-ish path through the points (straight segments with rounded joins)."""
        p = self.points
        d = f'M{p[0][0]} {p[0][1]}'
        for (x0, y0), (x1, y1) in zip(p, p[1:]):
            mx = (x0 + x1) / 2
            d += f' C{mx:.1f} {y0} {mx:.1f} {y1} {x1} {y1}'
        return d

    def fill(self, bottom):
        p = self.points
        return self.path() + f' L{p[-1][0]} {bottom} L{p[0][0]} {bottom}Z'

    def above(self, top=0):
        """Closed region above the ground, for clipping water to above-ground."""
        p = self.points
        d = f'M{p[0][0]} {top} L{p[-1][0]} {top} L{p[-1][0]} {p[-1][1]}'
        rev = list(reversed(p))
        for (x0, y0), (x1, y1) in zip(rev, rev[1:]):
            mx = (x0 + x1) / 2
            d += f' C{mx:.1f} {y0} {mx:.1f} {y1} {x1} {y1}'
        return d + 'Z'


def label(x, y, text, anchor='middle', w=None, color='#1f4f5e'):
    """A short plain label on a pale chip. (x, y) is the text baseline point."""
    w = w or (len(text) * 15 + 18)
    rx = x if anchor == 'start' else (x - w if anchor == 'end' else x - w / 2)
    return (f'<rect x="{rx:.0f}" y="{y - 17}" width="{w}" height="24" rx="5" fill="#fffdf4" fill-opacity=".93"/>'
            f'<text x="{rx + w / 2:.0f}" y="{y}" text-anchor="middle" font-size="15" font-weight="700" fill="{color}">{text}</text>')


def leader(x1, y1, x2, y2, color='#3b2f22'):
    return f'<path d="M{x1} {y1} L{x2} {y2}" stroke="{color}" stroke-width="1.6" fill="none"/>'


def scale_at(x, y, s, inner):
    """Scale a drawing around its anchor point (x, y)."""
    return f'<g transform="translate({x} {y}) scale({s}) translate({-x} {-y})">{inner}</g>'


def inset(cx, cy, r, inner, title, color='#35562e'):
    """A round magnified detail with a caption underneath."""
    return (f'<g><circle cx="{cx}" cy="{cy}" r="{r + 4}" fill="#fffdf4"/>'
            f'<clipPath id="inset-{cx}-{cy}"><circle cx="{cx}" cy="{cy}" r="{r}"/></clipPath>'
            f'<g clip-path="url(#inset-{cx}-{cy})"><rect x="{cx - r}" y="{cy - r}" width="{2 * r}" height="{2 * r}" fill="#eef3e6"/>{inner}</g>'
            f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="#6f7f68" stroke-width="2"/>'
            + label(cx, cy + r + 24, title, color=color) + '</g>')


def svg(view, title, desc, body, style=''):
    x, y, w, h = view
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x} {y} {w} {h}" role="img" aria-labelledby="scene-title scene-desc">'
            f'<title id="scene-title">{title}</title><desc id="scene-desc">{desc}</desc>'
            + (f'<style>{style}</style>' if style else '')
            + f'<g font-family="{FONT}">' + '\n'.join(body) + '</g></svg>\n')


def write(path, text):
    with open(path, 'w', encoding='utf8') as f:
        f.write(text)
