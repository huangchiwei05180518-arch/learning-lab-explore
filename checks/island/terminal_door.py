"""Walk through the actual terminal door and boarding reader. No camera assignments.
Local by default. --url runs against the named page. 'late' holds one response
and 'retry' aborts one response in this test browser only, even on Pages.
"""
import argparse, json, shutil
from pathlib import Path
from contextlib import nullcontext
from browser import (sync_playwright, server, new_page, choose, follow, act, pose, settle,
                     visible_controls, plaza, GUIDE, USE)
from crossings import INSTRUMENT, compact_trace

ROOM = 'air/inside'
ASSET = '**/city/architecture/air-interior.js*'
POSITION = "performance.getEntriesByName('island:residency').at(-1).detail"


def walk(page, key, axis, goal, sign):
    # Release in the browser on the first frame across the threshold.
    result = page.evaluate('s=>stride(s)', dict(key=key, axis=axis, goal=goal, sign=sign))
    assert not result['blocked'], result
    settle(page)


def check(browser, url, dest, width, case, version):
    errors, images, intercepted = [], [], []
    page = new_page(browser, url, width, errors, 2 if width == 390 else 1, INSTRUMENT,
                    height={390: 844, 320: 568}.get(width, 900))
    page.set_default_timeout(65000)
    source = page.locator('#island-version').get_attribute('href').split('/')[-1]
    assert not version or source.startswith(version), source
    folder = dest / (str(width) + '-' + case)
    folder.mkdir(exist_ok=True, parents=True)
    load = page.locator('#street-load')
    guide = page.locator(GUIDE)

    def capture(name):
        settle(page)
        visible_controls(page)
        assert page.locator('#world').is_visible()
        page.screenshot(path=folder / (name + '.png'), scale='css')
        state = dict(name=name, place=pose(page), guide=guide.inner_text(),
                     banner=load.inner_text() if load.is_visible() else '',
                     rows=page.evaluate(POSITION + ".filter(r=>r.id.startsWith('air'))"))
        images.append(state)
        print(case, name, state['guide'], state['banner'], [r['id'] for r in state['rows']])
        return state

    def ready():
        page.wait_for_function(POSITION + ".some(r=>r.id==='air/inside'&&r.lod==='local')")
        load.wait_for(state='hidden')
        assert guide.is_enabled()

    def advance(steps):
        for _ in range(steps):
            follow(page)

    try:
        if case == 'late':
            page.route(ASSET, lambda r: intercepted.append(r), times=1)
        elif case == 'retry':
            def abort(route):
                intercepted.append(route)
                route.abort('failed')
            page.route(ASSET, abort, times=1)
        choose(page, 'aviation-terminal', 'air')
        advance(2)
        before = capture('outside')
        assert [r['id'] for r in before['rows']] == ['air']
        assert not intercepted
        assert not page.evaluate(r"""performance.getEntriesByType('resource')
          .some(r=>/\/(air-interior|cloud-garden|air-fittings)\.js/.test(r.name))""")
        advance(1)
        if case == 'late':
            load.wait_for()
            stalled = capture('loading')
            assert '正在載入航廈內部' in stalled['banner']
            assert guide.is_disabled() and len(intercepted) == 1
            assert not page.locator('#street-load.landing').count()
            walk(page, 's', 'z', 62.91, -1)
            load.wait_for(state='hidden')
            assert guide.is_enabled()
            released = capture('cancel')
            assert len(released['rows']) == 1
            intercepted[0].continue_()
            page.wait_for_load_state('networkidle')
            assert not page.evaluate("crossings.some(r=>r.phase==='interior-ready')")
            assert page.evaluate("crossings.some(r=>r.phase==='interior-cancel')")
            walk(page, 'w', 'z', 64.04, 1)
        elif case == 'retry':
            load.locator('button').wait_for()
            failed = capture('failed')
            assert '室內設備未載入' in failed['banner'] and len(intercepted) == 1
            assert load.locator('button').inner_text() == '原地重試'
            load.locator('button').tap() if width < 600 else load.locator('button').click()
        ready()
        inside = capture('inside')
        if case == 'retry':
            assert inside['place'] == failed['place'] and inside['guide'] == failed['guide']
            assert page.evaluate("crossings.some(r=>r.phase==='interior-failed')")
            assert page.evaluate("performance.getEntriesByType('navigation').length") == 1
        assert len(inside['rows']) == 2
        if case == 'gate':
            advance(5)
            assert page.locator(USE).get_attribute('data-equipment') == 'airGate'
            start = capture('closed')
            # Leave room for the last collision substep before the posts.
            walk(page, 'w', 'x', -35.56, 1)
            assert pose(page)['x'] < -35.21
            # Pushing against a closed gate must leave the reader posts intact.
            page.locator('#world').focus()
            page.keyboard.down('w')
            page.evaluate("new Promise(done=>{let n=8;function tick(){if(--n)requestAnimationFrame(tick);else done()} tick()})")
            page.keyboard.up('w')
            assert pose(page)['x'] < -35.21
            # A slow frame can travel 3.9 * .25 m before keyup. Aim near
            # the front of the reach zone so that the last frame is inside.
            read_at = start['place']['x'] + .85
            walk(page, 's', 'x', read_at, -1)
            assert page.locator(USE).is_visible()
            act(page, 'e')
            page.locator(USE + '[aria-busy=true]').wait_for(state='detached')
            capture('open')
            walk(page, 'w', 'x', -33.91, 1)
            assert not page.locator(USE).is_visible()
            capture('through')
            walk(page, 's', 'x', read_at, -1)
            assert page.locator(USE).is_visible()
            assert page.locator(USE).get_attribute('data-equipment') == 'airGate'
            act(page, 'e')
            page.locator(USE + '[aria-busy=true]').wait_for(state='detached')
            capture('closed-again')
        else:
            walk(page, 's', 'z', 62.96, -1)
            back = capture('released')
            assert len(back['rows']) == 1
            walk(page, 'w', 'z', 64.031, 1)
            ready()
            again = capture('again')
            assert inside['rows'] == again['rows']
            assert page.evaluate("""performance.getEntriesByType('resource')
              .filter(r=>r.name.includes('/air-interior.js') && r.transferSize).length""") == 1
            assert page.evaluate("performance.getEntriesByType('navigation').length") == 1
        plaza(page)
        assert not capture('plaza')['rows']
        records = page.evaluate('crossings')
        phases = [r['phase'] for r in records if r['id'] == ROOM]
        assert phases[-1] == 'interior-release', phases
        assert phases.count('interior-ready') == phases.count('interior-release')
        peak = max(r['total'] for r in records)
        assert peak <= 24*1024**2
        assert not page.evaluate("assets.overlap||assets.maps")
        if case == 'retry':
            errors = [err for err in errors if 'net::ERR_FAILED' not in err]
        assert not errors, errors
        info = dict(source=source, url=url, width=width, physical=False, scenario=case, frames=images,
                    peak=peak, browser=browser.version, phases=phases, passed=True)
        (folder / 'result.json').write_text(json.dumps(info, ensure_ascii=False, indent=1))
        summary = dict(browser=browser.version, width=width, dpr=page.evaluate("devicePixelRatio"),
                       software=False, route=case, cycles=phases.count('interior-ready'),
                       events=len(records), limit=24*1024**2, allocations=page.evaluate('assets'))
        (folder / 'marks.json').write_text(compact_trace(summary, records))
        print('PASS', width, case, source, peak)
    except Exception:
        page.screenshot(path=folder / 'failure.png', scale='css')
        print(pose(page), errors)
        raise
    finally:
        page.context.close()


if __name__ == '__main__':
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument('out', type=Path)
    args.add_argument('--url')
    args.add_argument('--version')
    args.add_argument('--width', type=int, default=390)
    args.add_argument('--cases', nargs='+', choices=['late','retry','gate'], default=['late','retry','gate'])
    a = args.parse_args()
    with (nullcontext(a.url) if a.url else server()) as root, sync_playwright() as pw:
        with pw.chromium.launch(executable_path=shutil.which('chromium'),
            args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']) as b:
            for c in a.cases:
                check(b, root, a.out, a.width, c, a.version)
