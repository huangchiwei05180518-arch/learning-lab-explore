"""Sample the same entrances in daylight and in the optional evening study.
Use real map controls and equipment, never patched station coordinates.
"""
import argparse
import json
import shutil
from contextlib import nullcontext
from pathlib import Path

from browser import (GUIDE, USE, TOURS, new_page, pose, server, settle, sync_playwright,
                     visible_controls, check_arrival, exercise, act)
from campus import press, view
from landmarks import check_scene


def visit(b, url, width, out, brief, software, signs=False):
    out.mkdir(parents=True, exist_ok=True)
    mobile = width < 600
    errors = []
    p = new_page(b, url, width, errors, 2 if width == 390 else 1,
                 height={320: 568, 390: 844}.get(width, 900))
    p.set_default_timeout(75000)
    steps = []
    report = dict(url=p.url, source=p.locator('#island-version').get_attribute('href'),
                  browser=b.version, width=width, physical=False, touch=mobile,
                  software=software, steps=steps, errors=errors)
    prefix = out / str(width)

    def capture(label):
        p.wait_for_function("document.getElementById('street-load').hidden")
        settle(p)
        filename = Path(f'{prefix}-{label}.png')
        p.screenshot(path=filename, scale='css')
        stats = check_scene(p, filename)
        if not errors:
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert not errors, errors
        info = p.locator('#location').inner_text()
        steps.append(dict(image=filename.name, title=info, at=pose(p), stats=stats,
                          cue=p.locator('#walking-cue').inner_text(),
                          next=p.locator(GUIDE).inner_text(),
                          control=p.locator(USE).inner_text() if p.locator(USE).is_visible() else ''))
        print(width, label, info, steps[-1]['control'], flush=True)
        return stats

    def lighting(enabled):
        old = pose(p)
        press(p, '#city-map-toggle')
        press(p, '#city-map [data-display]')
        dialog = p.locator('.island-display[open]')
        choice = dialog.locator('input[name=night]')
        assert choice.is_checked() != enabled
        if mobile:
            choice.tap()
        else:
            choice.press('Space')
        assert choice.is_checked() == enabled
        assert dialog.evaluate("e=>e.scrollWidth<=e.clientWidth+1")
        press(p, '.island-display[open] button')
        dialog.wait_for(state='detached')
        press(p, '#city-map-close')
        p.locator('#city-map').wait_for(state='hidden')
        settle(p)
        assert pose(p) == old

    def enter(place, block):
        press(p, '#city-map-toggle')
        press(p, f'#city-map-content [data-place-id="{place}"]')
        p.wait_for_function("""id=>performance.getEntriesByName('island:residency').at(-1)
          ?.detail.some(r=>r.id===id&&r.lod==='near')""", arg=block)
        p.locator(GUIDE).wait_for(state='visible')
        settle(p)
        visible_controls(p)

    try:
        press(p, '#walk')
        view(p)
        press(p, '#scene-fullscreen')
        p.locator('#scene-fullscreen[aria-pressed=true]').wait_for()
        plans = [('fire-station', 5), ('police-station', 1 if brief else 8),
                 ('shopping-centre', 2 if brief else 7)]
        if signs:
            plans = [('fire-station', 1), ('police-station', 1), ('shopping-centre', 4)]
        elif not brief:
            plans += [('cinema', 2), ('clothing-shop', 3)]
        for place, count in plans:
            block, _, devices = TOURS[place]
            repeated = place in ('cinema', 'clothing-shop')
            name = place if repeated else block
            enter(place, block)
            if block in ('fire','civic','mall') and not repeated:
                target = dict(fire='消防局',civic='警察局',mall='購物中心')[block]
                assert target in p.locator(GUIDE).inner_text(), target
            day = capture(name+'-day')
            if not repeated:
                lighting(True)
                night = capture(name+'-night')
                assert night['median'] < day['median']-3, (name, day, night)
            for i in range(1, count+1):
                # Software WebGL on a shared runner may advance only a
                # few simulation frames per second. Wait for the actual
                # label transition instead of advancing the scene clock.
                previous = p.locator(GUIDE).inner_text()
                act(p, 'f')
                p.wait_for_function("""prev=>{
                    const el=document.querySelector('#building-visit');
                    return !el.hidden && ![prev,'停下來'].includes(el.innerText)
                }""", arg=previous)
                settle(p)
                assert p.locator(GUIDE).inner_text() != '靠近走道再試'
                visible_controls(p)
                check_arrival(p, place, i)
                capture(f'{name}-{i}')
                if i in devices:
                    key = devices[i]
                    if key in ('shutter', 'projector'):
                        button = p.locator(USE)
                        assert button.get_attribute('data-equipment') == key
                        before = button.inner_text()
                        act(p, 'e')
                        p.wait_for_function("""old=>{
                            const el=document.querySelector('#building-use')
                            return !el.hidden && el.innerText!==old
                        }""", arg=before)
                        capture(f'{name}-{i}-{key}-off')
                        act(p, 'e')
                        p.wait_for_function("""old=>{
                            const el=document.querySelector('#building-use')
                            return !el.hidden && el.innerText===old
                        }""", arg=before)
                    else:
                        exercise(p, key)
                    capture(f'{name}-{i}-{key}')
                    if signs and key == 'lift':
                        assert p.locator(USE).inner_text() == '搭電梯下樓'
                        if width == 390:
                            # Check the same cab with a short landscape HUD.
                            p.set_viewport_size({'width':844,'height':390})
                            settle(p); visible_controls(p)
                            capture('landscape-lift')
                            p.set_viewport_size({'width':390,'height':844})
                            settle(p)
                        act(p,'e')
                        p.wait_for_function("""()=>document.getElementById('building-use').innerText==='搭電梯上樓'""")
                        settle(p)
                        assert pose(p)['elevation'] == 0
                        capture('mall-lift-down')
                if not repeated and i == 1:
                    lighting(False)
                    capture(name+'-inside')
            press(p, '#return-to-entry')
            p.wait_for_function("""()=>document.getElementById('building-visit').innerText!=='停下來'""")
            settle(p)
            capture(name+'-return')
            press(p, '#plaza')
            p.wait_for_function("""()=>document.getElementById('location').innerText==='中央廣場'
              && !performance.getEntriesByName('island:residency').at(-1)?.detail.some(r=>r.lod==='near')""")
            assert p.evaluate('live.sounds') == 0
        assert not errors, errors
        report['passed'] = True
    finally:
        if not report.get('passed'):
            p.screenshot(path=f'{prefix}-failure.png', scale='css')
        prefix.with_suffix('.json').write_text(json.dumps(report, ensure_ascii=False, indent=2))
        p.context.close()


if __name__=='__main__':
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--out', type=Path, required=True)
    ap.add_argument('--width', type=int, default=390)
    ap.add_argument('--url')
    ap.add_argument('--software', action='store_true')
    ap.add_argument('--brief', action='store_true')
    ap.add_argument('--signs', action='store_true', help='Three door captions and a return lift ride')
    a=ap.parse_args()
    flags=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']
    if a.software:
        flags.append('--disable-webgl')
    with (nullcontext(a.url) if a.url else server()) as site,sync_playwright() as pw:
        with pw.chromium.launch(executable_path=shutil.which('chromium'),args=flags) as browser:
            visit(browser, site, a.width, a.out, a.brief, a.software, a.signs)
