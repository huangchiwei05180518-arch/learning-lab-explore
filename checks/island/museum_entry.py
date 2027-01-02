"""Hold the real gallery import. Check the cue, the directory and early access to the work."""
from argparse import ArgumentParser
from contextlib import nullcontext
import json
from pathlib import Path
import shutil

from browser import new_page, plaza, server, settle, sync_playwright, visible_controls
from campus import view
from metro import push
from shuttle import wait_area


def visit(browser, url, width, out, from_plaza, early):
    held, errors, events = [], [], []
    p = new_page(browser, url, width, errors, 2 if width == 390 else 1,
                 height={320:568, 390:844}.get(width, 900))
    p.set_default_timeout(45000)
    report = dict(url=p.url, source=p.locator('#island-version').get_attribute('href'),
                  width=width, physical=False, browser=browser.version, events=events,
                  entry='plaza' if from_plaza else 'map', early=early, errors=errors)

    def snap(phase):
        state = p.evaluate("""phase=>{
          const top=s=>document.querySelector(s).getBoundingClientRect().top;
          return {phase,ms:performance.now(),cue:document.querySelector('#campus-wayfinding').innerText,
            viewer:top('#viewer'),directory:top('.hall-directory')+scrollY,cls:live.cls};
        }""", phase)
        events.append(state)
        print(state, flush=True)
        p.screenshot(path=out / (phase+'.png'), scale='css')
        return state

    try:
        p.wait_for_load_state('networkidle')
        view(p)
        # Do not use artificial delays on the island or throttle unrelated requests.
        p.route('**/city/architecture/campus-room.js*', lambda route: held.append(route))
        if from_plaza:
            push(p, '#markers [data-go="museum"]')
        else:
            push(p, '#city-map-toggle')
            push(p, '#city-map-content [data-place-id="museum"]')
        p.wait_for_timeout(1450)
        assert len(held) == 1
        before = snap('pending')
        assert '正在準備' in before['cue'] and '近看' in before['cue']
        if early:
            push(p, '#near-action')
            # An early action waits for the room. It must not create a
            # second model while the original is still arriving.
            assert not p.locator('#exhibit[open]').count()
            snap('early')
        held[0].continue_()
        wait_area(p, 'museum')
        if early:
            p.locator('.ribbon-stage[data-ready]').wait_for()
            assert p.locator('.viewing-work #world').is_visible()
            assert not p.locator('#exhibit canvas').count()
            snap('queued-open')
            push(p, '#close-exhibit')
            p.locator('#exhibit').wait_for(state='hidden')
        settle(p)
        visible_controls(p)
        p.wait_for_timeout(350)
        after = snap('arrived')
        assert '眼前是《迴帶》' in after['cue']
        assert abs(before['directory'] - after['directory']) <= 1
        assert abs(before['viewer'] - after['viewer']) <= 1
        plaza(p)
        p.wait_for_timeout(600)
        report['cls'] = p.evaluate('live.cls')
        assert not errors and report['cls'] < .01, report
        report['passed'] = True
    finally:
        (out / 'entry.json').write_text(json.dumps(report, ensure_ascii=False, indent=2))
        p.context.close()


if __name__ == '__main__':
    ap = ArgumentParser(description=__doc__)
    ap.add_argument('out', type=Path)
    ap.add_argument('--width', type=int, default=390)
    ap.add_argument('--url')
    ap.add_argument('--plaza', action='store_true')
    ap.add_argument('--early', action='store_true')
    args = ap.parse_args()
    args.out.mkdir(exist_ok=True, parents=True)
    flags = ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--disable-dev-shm-usage']
    with (nullcontext(args.url) if args.url else server()) as url, sync_playwright() as pw:
        with pw.chromium.launch(executable_path=shutil.which('chromium'), args=flags) as browser:
            visit(browser, url, args.width, args.out, args.plaza, args.early)
