"""Repeat a street view from a saved pose, then use Map > Display.
No model, rendering state or labels are patched for the comparison.
"""
import argparse
import base64
import json
import shutil
from contextlib import nullcontext
from pathlib import Path
from PIL import Image, ImageStat
from browser import new_page, pose, server, settle, sync_playwright
from campus import press, view
from landmarks import check_scene

VIEWS = {
    'row': (-44.48, 44.75, -1.194, .115),
    'west': (-50.45, 44.16, -1.212, .07),
    'civic': (-38.17, 42.886, 0, .115),
    'forecourt': (-40.16, 44.62, .096, .302),
    'patrol': (-43.81, 44.21, -.285, .319),
    'lanes': (-29.49, 44.55, .953, .313),
    'fire': (-27.448, 43.984, 0, .227),
    'arrival': (-27.448,44.551,0,.357),
    'left': (-44.48,44.75,-.941,.323),
    'tip': (-19.291,44.21,.854,.422),
    'shopfront': (-21.41, 44.64, -1.016, .16),
    'avenue': (-25.635,44.59,-1.083,.293),
    'dome': (-18.534,44.41,-.679,.416),
    'arcade': (1.991,43.38,1.03,.286),
    'oculus': (-12.033,37.441,.088,.889),
    'boutique': (8,42.034,0,.145),
    'mall': (-12, 42.034, 0, .145),
    'east': (-19, 44.28, 1.015, .041),
    'watch': (-31.73, 44.48, .709, .22),
    'crews': (-38.107, 44.526, -.942, .191),
    'skyline': (-43.32, 44.43, -.931, -.21),
    'lantern': (-21.41, 44.64, -.882, -.21),
    'back-police': (-41, 24.75, -2.906, -.697),
    'back-fire': (-31, 24.83, -2.799, -.672),
    'tower': (-31, 24.83, -2.799, -1.016),
    'back-mall': (3, 24.87, 2.48, -.673),
}


def compare(browser, url, width, name, out, *, restore=False):
    out.mkdir(parents=True, exist_ok=True)
    mobile = width < 600
    errors = []
    x,z,yaw,pitch = VIEWS[name]
    start = dict(mode='walk', room='', x=x, z=z, yaw=yaw, pitch=pitch, lift=0, flying=False, elevation=0)
    init = "sessionStorage.setItem('knowledge-city-place-v1',JSON.stringify("+json.dumps(start)+"));"
    p = new_page(browser, url, width, errors, 2 if width == 390 else 1, init,
                 height={320:568, 390:844}.get(width, 900))
    p.set_default_timeout(40000)
    report = dict(url=p.url, source=p.locator('#island-version').get_attribute('href'),
                  width=width, browser=browser.browser_type.name, version=browser.version, physical=False,
                  touch=mobile, errors=errors, initial=start, scenes={})
    prefix = out / f'{width}-{name}'

    def capture(stage):
        p.wait_for_function("document.getElementById('street-load').hidden")
        p.evaluate('document.fonts.ready')
        settle(p)
        here = pose(p)
        for field in ('x','z','yaw','pitch'):
            assert abs(here[field]-start[field]) < .001, (name, field, here)
        tags = p.locator('.sky-tag:visible').evaluate_all('els=>els.map(e=>e.dataset.id)')
        dest = Path(f'{prefix}-{stage}.png')
        p.screenshot(path=dest, scale='css')
        stats = check_scene(p, dest)
        mini=p.locator('#nearby-map')
        if name=='row':
            assert mini.is_visible()
        report['scenes'][stage] = dict(pose=here, tags=tags, stats=stats, screen=dest.name,
                                       map=mini.is_visible(), focus=mini.get_attribute('aria-label'))
        print(width, name, stage, tags, stats)
        return tags

    def toggle(hidden, option='shape'):
        press(p, '#city-map-toggle')
        p.locator('#city-map').wait_for()
        assert p.locator('#city-map-content [data-place-id=fire-station]').count()
        press(p, '#city-map [data-display]')
        dialog = p.locator('.island-display[open]')
        choice = dialog.locator(f'input[name={option}]')
        assert choice.is_checked() != hidden
        if mobile:
            choice.tap()
        else:
            choice.press('Space')
        assert choice.is_checked() == hidden
        assert dialog.evaluate("e=>e.scrollWidth<=e.clientWidth+1")
        if hidden and option=='shape':
            p.screenshot(path=f'{prefix}-settings.png', scale='css')
        press(p, '.island-display[open] button')
        dialog.wait_for(state='detached')
        press(p, '#city-map-close')
        p.locator('#city-map').wait_for(state='hidden')
        settle(p)

    try:
        view(p)
        press(p, '#scene-fullscreen')
        p.locator("#scene-fullscreen[aria-pressed=true]").wait_for()
        if name in ('skyline','lantern','tower') or name.startswith('back-'):
            press(p, '#city-flight-toggle')
            p.locator('#city-flight-toggle[aria-pressed=true]').wait_for()
            p.wait_for_function("document.getElementById('street-load').hidden")
            if name.startswith('back-') or name=='tower':
                p.locator('#world').focus()
                p.keyboard.down('Space')
                try:
                    p.wait_for_function("""target=>{
                        window.dispatchEvent(new PageTransitionEvent('pagehide'));
                        return JSON.parse(sessionStorage.getItem('knowledge-city-place-v1')).lift>=target
                    }""",arg=22 if name=='tower' else 11.7)
                finally:
                    p.keyboard.up('Space')
            for _ in range(15):
                settle(p)
        labelled = capture('street')
        if name=='row':
            assert 'fire-station' in labelled
        toggle(True)
        assert not capture('shape')
        # Capture the actual rendered world without the HUD, including the
        # location pill which otherwise gives away the kind of building.
        data=p.evaluate("""async()=>{
            window.dispatchEvent(new Event('island-display'));
            return new Promise(done=>requestAnimationFrame(()=>
              done(document.getElementById('world').toDataURL('image/png'))));
        }""")
        clean=Path(f'{prefix}-raw.png')
        clean.write_bytes(base64.b64decode(data.split(',')[1]))
        with Image.open(clean) as frame:
            assert ImageStat.Stat(frame.convert('L')).stddev[0]>9
        report['scenes']['shape']['canvas']=clean.name
        if name=='dome' and mobile:
            toggle(True,'night')
            assert not capture('night')
            assert report['scenes']['night']['pose']==report['scenes']['shape']['pose']
            toggle(False,'night')
        if name=='row':
            assert report['scenes']['street']['focus']==report['scenes']['shape']['focus']
            press(p,'#nearby-map')
            assert p.locator('#nearby-map').get_attribute('aria-expanded')=='true'
            press(p,'#nearby-map')
            assert p.locator('#nearby-map').get_attribute('aria-expanded')=='false'
        if restore:
            toggle(False)
            assert capture('restored') == labelled
        if name=='tower':
            assert pose(p)['lift']>=22
            press(p,'#city-flight-toggle')
            p.locator('#city-flight-toggle[aria-pressed=false]').wait_for()
            back=report['returned']=pose(p)
            assert not back['flying'] and not back['lift']
            for field in ('x','z','yaw','pitch','elevation'):
                assert abs(back[field]-start[field])<.001,(name,field,back)
        assert not errors,errors
        report['passed']=True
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
    ap.add_argument('--restore', action='store_true')
    ap.add_argument('names',nargs='+',choices=sorted(VIEWS))
    a=ap.parse_args()
    flags=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']
    if a.software:
        flags.append('--disable-webgl')
    with (nullcontext(a.url) if a.url else server()) as site,sync_playwright() as pw:
        with pw.chromium.launch(executable_path=shutil.which('chromium'),args=flags) as b:
            for key in a.names:
                compare(b,site,a.width,key,a.out,restore=a.restore)
