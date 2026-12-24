"""Check the final composited frame, including idle frames on mobile WebKit.

python checks/island/flight_paint.py --out /path/to/captures [--url https://.../knowledge-city.html]
Use --width 390 for Chromium touch or --landscape for horizontal WebKit.
Uses the actual display, no injected clock, renderer, pose or readPixels.
"""
import argparse
from contextlib import nullcontext
import io
import json
from pathlib import Path
import shutil

from PIL import Image, ImageStat
from browser import server, settle, sync_playwright
from campus_recheck import ready
from flight import at, frame
from station_deck import DECK, EXIT


def tour(p, url, output, touch, via_plaza):
    output.mkdir(parents=True, exist_ok=True)
    errors = []
    report = dict(url=url, browser=p.context.browser.version, device=p.viewport_size,
                  physical=False, touch=touch, stages={}, errors=errors)
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.on('response', lambda r: errors.append([r.status, r.url]) if r.status >= 400 else None)
    g = p.locator

    def act(selector):
        if touch:
            g(selector).tap()
        else:
            g(selector).focus()
            p.keyboard.press('Enter')

    def shot(name, immediate=False):
        # At a stop, the first composited frame can fail even if the next is
        # sharp. Don't let a wait for layout obscure that transition.
        if not immediate:
            settle(p)
        box = g('#world').bounding_box()
        raw = p.screenshot(path=output / (name + '.png'), scale='css')
        canvas = Image.open(io.BytesIO(raw)).convert('RGB')
        x, y, w, h = (box[key] for key in ('x', 'y', 'width', 'height'))
        region = canvas.crop(tuple(round(i) for i in
                             (x + .22*w, y + .32*h, x + .78*w, y + .65*h)))
        stat = ImageStat.Stat(region)
        d = frame(p) or {}
        result = report['stages'][name] = {
            'buffer': g('#world').evaluate('c=>[c.width,c.height]'),
            'mean': [round(n, 2) for n in stat.mean],
            'std': [round(n, 2) for n in stat.stddev],
            'scene': {k: d[k] for k in ('t', 'climb', 'speed', 'label', 'cockpit', 'ratio') if k in d}
        }
        print(name, result)
        assert max(stat.stddev) > 6 and max(stat.mean) > 10, (name, result)
        if d:
            assert not d.get('flat')

    try:
        p.set_default_timeout(65000)
        p.goto(url if via_plaza else url+'?place=spaceport', wait_until='domcontentloaded')
        if via_plaza:
            act('#port-shortcut')
        ready(p, 'spaceport')
        report['source'] = g('#island-version').get_attribute('href')
        act('#building-use')
        at(p, 'ready')
        shot('outside')
        act('#flight-mode')
        p.wait_for_function("performance.getEntriesByName('island:flight').at(-1).detail.cockpit===1")
        shot('cockpit')
        stable = report['stages']['cockpit']['buffer']
        for t, label in [(12, 'cloud'), (28, 'edge'), (50, 'orbit'), (57, 'dock')]:
            if t < 50:
                act('#flight-jump')
                act(f'[data-station="{t}"]')
            else:
                act('#flight-go')
                if t == 50:
                    p.wait_for_function("+document.querySelector('#mission').dataset.time>=46")
                    shot('approach', immediate=True)
            p.wait_for_function("t=>+document.querySelector('#mission').dataset.time===t", arg=t)
            shot(label + '-now', immediate=True)
            shot(label)
            assert report['stages'][label]['scene']['t'] == t
            assert all(s['buffer'] == stable for s in report['stages'].values())
            if t == 12:
                # Playback speed can change while the actual climb reading is held.
                climb = frame(p)['climb']
                for speed in (2, 5, 1):
                    act('#flight-speed')
                    settle(p)
                    assert f'{speed}×' in g('#flight-speed').inner_text()
                    assert f'{speed} 倍速' in g('.mission-caption small').inner_text()
                    assert frame(p)['climb'] == climb
                    if speed == 2:
                        shot('double')
                        act('#flight-info')
                        act('#flight-journal summary')
                        act('#flight-sample')
                        assert '2 倍速' in g('#flight-journal').inner_text()
                        act('#flight-close')
                act('#flight-speed')  # reproduce the continuous 2× arrival
        act('#flight-station')
        g(DECK).wait_for()
        shot('hatch')
        act(EXIT)
        at(p, 'docked')
        shot('return')
        act('#plaza')
        g('#mission').wait_for(state='detached')
        assert not errors, errors
        report['status'] = 'pass'
    finally:
        (output / 'paint.json').write_text(json.dumps(report, ensure_ascii=False, indent=2)+'\n')


if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--url')
    ap.add_argument('--out', type=Path, required=True)
    ap.add_argument('--landscape', action='store_true')
    ap.add_argument('--plaza', action='store_true')
    ap.add_argument('--width', type=int, help='Use Chromium at this width instead of WebKit')
    a = ap.parse_args()
    with (nullcontext(a.url) if a.url else server()) as link, sync_playwright() as pw:
        if a.width:
            browser = pw.chromium.launch(executable_path=shutil.which('chromium'),
                args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
            height = {320: 568, 390: 844}.get(a.width, 900)
            device = dict(viewport=dict(width=a.width, height=height), has_touch=a.width < 600,
                          is_mobile=a.width < 600, device_scale_factor=2 if a.width==390 else 1)
        else:
            browser = pw.webkit.launch()
            device = pw.devices['iPad Pro 11 landscape' if a.landscape else 'iPad Pro 11']
        with browser:
            tour(browser.new_page(**device, locale='zh-TW'), link, a.out, device['has_touch'], a.plaza)
