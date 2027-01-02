"""Measure the door, two laps and local return separately. Force only the requested failure."""
from argparse import ArgumentParser
from contextlib import nullcontext
import json
from pathlib import Path
import shutil

from browser import new_page, plaza, pose, server, settle, sync_playwright, visible_controls
from crossings import INSTRUMENT, transitions
from metro import push
from shuttle import wait_area


def visit(browser, url, width, case, out):
    mobile, errors, intercepted = width < 600, [], []
    p = new_page(browser, url, width, errors, 2 if width == 390 else 1, INSTRUMENT,
                 height={320:568, 390:844}.get(width, 900))
    p.set_default_timeout(40000)
    prefix = out / f'{width}-{case}'
    report = dict(url=p.url, source=p.locator('#island-version').get_attribute('href'),
                  width=width, touch=mobile, physical=False, browser=browser.version, case=case,
                  intercepted=intercepted, errors=errors, steps=[], feedback=[])
    seen = 0

    def snap(name):
        settle(p)
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        p.screenshot(path=f'{prefix}-{name}.png', scale='css')

    def record(name):
        nonlocal seen
        p.wait_for_load_state('networkidle')
        settle(p)
        entries = p.evaluate("""()=>[...performance.getEntriesByType('navigation'),
          ...performance.getEntriesByType('resource')].filter(r=>r.name.startsWith(location.origin+'/'))
          .map(r=>({url:r.name,body:r.encodedBodySize,decoded:r.decodedBodySize,transfer:r.transferSize}))""")
        rows = entries[seen:]
        seen = len(entries)
        step = dict(phase=name, files=rows, at=pose(p),
                    body=sum(r['body'] for r in rows if r['transfer'] > 0),
                    decoded=sum(r['decoded'] for r in rows if r['transfer'] > 0))
        report['steps'].append(step)
        print(width, case, name, step['body'], step['decoded'], flush=True)

    def abort(route):
        intercepted.append(route.request.url)
        route.abort('failed')

    try:
        record('plaza')
        if case != 'trace':
            p.route('**/city/ribbon-view.js*', abort)
        if case == 'retry':
            p.route('**/city/ribbon-preview.webp', abort, times=1)
        push(p, '#markers [data-go="museum"]')
        wait_area(p, 'museum')
        visible_controls(p)
        record('museum')
        inside = pose(p)
        assert inside['room'] == 'museum'
        snap('room')
        push(p, '#near-action')
        button = '.ribbon-trace-action'
        message = p.locator('.ribbon-trace-status')
        p.locator('.ribbon-stage:not([aria-busy])').wait_for()
        if case == 'trace':
            p.locator('.viewing-work #world').wait_for()
            p.locator('.ribbon-stage[data-ready]').wait_for()
            assert not p.locator('#exhibit canvas').count()
            assert not p.locator('.museum-view img').count()
            for target, label in [('相對側', 'one'), ('回到起點', 'two')]:
                push(p, button)
                p.wait_for_function("t=>document.querySelector('.ribbon-trace-status').innerText.includes(t)",arg=target)
                report['feedback'].append(message.inner_text())
                snap(label)
            assert not intercepted
        else:
            assert '無法載入沿邊追蹤' in message.inner_text()
            if case == 'retry':
                p.get_by_text('作品圖未載入', exact=True).wait_for()
                assert p.locator(button).inner_text() == '重試作品圖'
                assert p.locator(button).evaluate("""b=>{
                  const box=b.getBoundingClientRect(), stage=b.closest('.ribbon-stage').getBoundingClientRect();
                  return box.top>stage.top&&box.bottom<=stage.bottom&&box.height>=44&&
                    b.contains(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2));
                }""")
                snap('failed')
                push(p, button)
            img = p.locator('.museum-view img')
            img.wait_for()
            assert p.locator(button).is_hidden()
            assert img.evaluate("async e=>{await e.decode();return e.naturalWidth===640&&e.naturalHeight===480}")
            assert len(intercepted) == (2 if case == 'retry' else 1)
            assert len(errors) == len(intercepted) and all('ERR_FAILED' in e for e in errors), errors
            report['expectedErrors'] = errors.copy()
            errors.clear()
            snap('still')
        record('close-up')
        # The ask panel has a separate summary. Select the artwork explanation by name.
        push(p, '#exhibit-body details > summary:text-is("看作品解說")')
        text = p.locator('#exhibit-body details[open] > p').first
        assert text.is_visible() and '莫比烏斯帶' in text.inner_text()
        snap('reading')
        push(p, '#close-exhibit')
        assert pose(p) == inside
        push(p, '#return-to-entry')
        assert not pose(p)['room'] and '門口外' in p.locator('#location').inner_text()
        snap('outside')
        plaza(p)
        record('returned')
        visits = p.evaluate('crossings')
        transitions(visits)
        report['peak'] = max(r['total'] for r in visits)
        assert report['peak'] <= 24*1024**2
        assert not errors, errors
        path = [f for s in report['steps'] for f in s['files']]
        assert not any('/city/ribbon.webp' in f['url'] for f in path)
        hit = [f for f in path if 'ribbon-preview.webp' in f['url'] and f['body']]
        assert len(hit) == (0 if case == 'trace' else 1), hit
        after = report['steps'][1:]
        assert sum(s['body'] for s in after) <= 96*1024
        assert sum(s['decoded'] for s in after) <= 320*1024
        report['passed'] = True
    finally:
        Path(f'{prefix}.json').write_text(json.dumps(report, ensure_ascii=False, indent=2))
        p.context.close()


if __name__ == '__main__':
    ap = ArgumentParser(description=__doc__)
    ap.add_argument('--out', type=Path, required=True)
    ap.add_argument('--url')
    ap.add_argument('--width', type=int, default=390)
    ap.add_argument('--cases', nargs='+', choices=['trace','still','retry'], default=['trace','retry'])
    args = ap.parse_args()
    args.out.mkdir(parents=True, exist_ok=True)
    flags = ['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']
    with (nullcontext(args.url) if args.url else server()) as base, sync_playwright() as pw, \
            pw.chromium.launch(executable_path=shutil.which('chromium'),args=flags) as b:
        for scenario in args.cases:
            visit(b, base, args.width, scenario, args.out)
