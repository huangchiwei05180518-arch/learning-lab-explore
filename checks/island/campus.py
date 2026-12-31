"""Use the public controls to walk from the underground station to the train and back."""
import argparse
from contextlib import nullcontext
import os
from pathlib import Path
import shutil

from browser import (GUIDE, USE, act, check_arrival, choose, new_page, plaza, pose,
                     server, settle, sync_playwright, visible_controls)
from crossings import INSTRUMENT, compact_trace, process_peak, transitions

AREAS = ('metro', 'school', 'library', 'gym', 'rail')
PLACES = ('metro-campus', 'school', 'library', 'sports', 'island-sports')
FORWARD = ('步行到學校', '步行到圖書館', '步行到體育館', '步行回體育館站')
BACK = ('步行回校園站', *FORWARD[:3])
FIRST = ('下樓進月台 1/2', '進校舍看立面圖', '進館查架號', '進館看分區', '走到體育館站月台')
CHANGE = '#rail-direction'
REVERSE = '#campus-return'
NEAR = '#near-action'


def touch(p):
    return p.viewport_size['width'] < 600


def press(p, selector):
    b = p.locator(selector)
    # A phone turned sideways can be wider than 600 CSS pixels.
    if touch(p) or p.evaluate('navigator.maxTouchPoints>0'):
        b.tap()
    else:
        b.focus()
        p.keyboard.press('Enter')


def view(p):
    p.evaluate("document.querySelector('#viewer').scrollIntoView({block:'start',behavior:'instant'})")
    settle(p)


def save(p, dest, tag):
    if dest:
        dest.mkdir(parents=True, exist_ok=True)
        p.screenshot(path=dest / f"{p.viewport_size['width']}-{tag}.png")


def at(p, i):
    p.wait_for_function("""([area,label])=>{
      const b=document.querySelector('#building-visit');
      return !b.hidden && b.innerText===label && performance.getEntriesByName('island:residency')
        .at(-1).detail.some(r=>r.id===area && r.lod==='near')
    }""", arg=[AREAS[i], FIRST[i]], timeout=75000)
    settle(p)
    visible_controls(p)
    assert p.locator(f'#city-map-content [data-place-id="{PLACES[i]}"]').get_attribute('data-visited'), PLACES[i]


def walk(p, i, reverse=False):
    before = pose(p)
    if reverse:
        press(p, '#city-map-toggle')
        assert p.locator(REVERSE).inner_text() == BACK[i-1]
        press(p, REVERSE)
    else:
        assert p.locator(CHANGE).inner_text() == FORWARD[i]
        assert p.locator(CHANGE).get_attribute('aria-keyshortcuts') == 'E'
        if touch(p):
            press(p, CHANGE)
        else:
            p.locator('#world').focus()
            p.keyboard.press('e')
    p.wait_for_function("document.querySelector('#building-visit').innerText==='停下來'")
    # A real walk can be interrupted. Snapshot the public resume pose, never
    # position the visitor or replace the time source to make the test pass.
    record = p.evaluate("""()=>new Promise(done=>{
      let prev=null,gap=0,steps=0,y=0;
      const start=performance.now();
      function sample(){
        window.dispatchEvent(new PageTransitionEvent('pagehide'));
        const p=JSON.parse(sessionStorage.getItem('knowledge-city-place-v1'));
        y=Math.max(y,Math.abs(p.elevation));
        if(prev)gap=Math.max(gap,Math.hypot(p.x-prev.x,p.z-prev.z));
        prev=p;
        const btn=document.querySelector('#building-visit');
        if(btn.innerText==='停下來'&&performance.now()-start<110000){
          steps++;requestAnimationFrame(sample);
        }else done({steps,gap,y,ms:Math.round(performance.now()-start),button:btn.innerText});
      }sample();
    })""")
    j = i-1 if reverse else i+1
    print('walk', AREAS[i], AREAS[j], record, flush=True)
    assert record['steps'] > 6 and record['gap'] < 1 and not record['y'], record
    assert record['button'] != '靠近走道再試', record
    at(p, j)
    check_arrival(p, PLACES[j], 0)
    after = pose(p)
    assert not after['flying'] and (after['x'],after['z']) != (before['x'],before['z'])


DEVICES = {
    1: (None, 'question', 'classWeigh', 'airFlow', None, None),
    2: ('bookQuery', 'studyC03', 'scanLoan', 'libraryShade', 'bookReturn', None),
    3: (None, 'gymPass', None, 'netLine', None, None, None, 'locker', 'span', None, 'fence', 'serve', None),
}


def close(p):
    press(p, '#close-exhibit')
    p.locator('#exhibit').wait_for(state='hidden')
    settle(p)


def title(p):
    p.locator('#exhibit[open]').wait_for()
    assert '生物電阻抗' in p.locator('#exhibit-title').inner_text()
    assert len(p.locator('#exhibit-body').inner_text()) > 45


def instrument(p, dest, tag):
    before = pose(p)
    press(p, NEAR)
    reading = p.locator('.bia-reading')
    assert '70.0' in reading.inner_text()
    press(p, '.bia-controls button:nth-child(2)')
    assert '70.5' in reading.inner_text() and '21.0%' in reading.inner_text()
    save(p, dest, tag+'-water')
    press(p, '.bia-experiment summary')
    press(p, '.bia-experiment details a')
    title(p)
    assert len(p.context.pages) == 1
    press(p, '#city-reader-back')
    assert '70.5' in reading.inner_text()
    assert p.locator('.bia-experiment details').get_attribute('open') is not None
    close(p)
    assert before == pose(p)


def throw_ball(p, dest, tag):
    assert '投籃' in p.locator(NEAR).inner_text()
    if touch(p):
        # Playwright tap has no duration. Send an actual held touch on Android's
        # Chromium protocol, with no synthetic click or change to the timer.
        client = p.context.new_cdp_session(p)
        rect = p.locator(NEAR).bounding_box()
        x = rect['x']+rect['width']/2
        y = rect['y']+rect['height']/2
        client.send('Input.dispatchTouchEvent',dict(type='touchStart',touchPoints=[dict(x=x,y=y)]))
    else:
        p.locator('#world').focus()
        p.keyboard.down('e')
    p.locator('#city-sports-meter-shell').wait_for()
    p.wait_for_timeout(430)
    if touch(p):
        client.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
        client.detach()
    else:
        p.keyboard.up('e')
    p.wait_for_function("/投進了|沒進/.test(document.querySelector('#city-sports-result').textContent)")
    assert p.locator('#city-sports-result').is_visible()
    feedback(p)
    save(p, dest, tag+'-result')


def device(p, i, key, dest, tag):
    button = p.locator(USE)
    before = pose(p)
    assert button.is_visible() and button.get_attribute('data-equipment') == key, key
    label = button.inner_text()
    if touch(p) and i < 3:
        # Hit the object in front of the camera, without clicking the HUD.
        r = p.locator('#world').bounding_box()
        dy = {'classWeigh':.629,'scanLoan':.56,'bookReturn':.59,'libraryShade':.665}.get(key,.5)
        p.touchscreen.tap(r['x']+r['width']/2, r['y']+r['height']*dy)
    else:
        act(p, 'e')
    settle(p)
    if key == 'studyC03':
        title(p)
        save(p, dest, tag+'-card')
        close(p)
    else:
        assert button.inner_text() != label, (key,label)
        save(p, dest, tag+'-active')
        if key == 'scanLoan':
            assert button.get_attribute('data-equipment') == 'studyC03'
            act(p, 'e')
            title(p)
            close(p)
            assert button.inner_text() == '讀借來的 C03'
        if key == 'bookReturn':
            assert button.get_attribute('data-equipment') == 'sortBooks'
            act(p, 'e')
            assert button.inner_text() == '放回書車'
    assert pose(p) == before, key


def inspect(p, i, dest):
    """Change the reading angle, keep the same buffers, location and running task."""
    def controls():
        return [p.locator(s).inner_text() for s in (GUIDE, USE, '#campus-wayfinding')]
    def resident():
        return p.evaluate("""()=>[assets.maps, crossings.filter(m=>m.phase==='request').length,
            performance.getEntriesByName('island:residency').at(-1).detail.filter(a=>a.lod==='near').map(a=>a.id)]""")
    state = pose(p), controls(), resident()
    press(p, '#city-place-toggle')
    press(p, '#building-view')
    settle(p)
    visible_controls(p)
    assert p.locator(GUIDE).is_hidden() and p.locator('#plaza').is_visible()
    assert p.locator('#building-roof').inner_text() == '揭開屋頂'
    note = p.locator('#campus-wayfinding')
    initial = note.inner_text()
    assert note.is_visible() and initial != state[1][2]
    save(p, dest, PLACES[i]+'-full')
    if touch(p):
        press(p, '#building-roof')
    else:
        p.keyboard.press('e')
    settle(p)
    assert p.locator('#building-roof').inner_text() == '蓋回屋頂'
    assert note.inner_text() != initial
    save(p, dest, PLACES[i]+'-cut')
    assert pose(p) == state[0]
    if touch(p):
        press(p, '#building-orbit-right')
        press(p, '#building-resume')
    else:
        p.keyboard.press('ArrowRight')
        p.keyboard.press('Escape')
    settle(p)
    assert p.locator('#building-camera').count()==0
    assert state == (pose(p), controls(), resident()), (state, pose(p), controls(), resident())
    print('roof + resume', PLACES[i], state[2], flush=True)


def feedback(p):
    # Pointer-events:none doesn't prevent a visible notice from covering a
    # button. Check rectangles too, including the upper half of the D-pad.
    overlaps = p.evaluate("""()=>{
      const el=document.querySelector('#city-sports-result');
      if(!el.getClientRects().length)return [];
      const f=el.getBoundingClientRect();
      return Array.from(document.querySelectorAll('.viewer-bottom button')).filter(b=>{
        const r=b.getBoundingClientRect();
        return r.width && f.left<r.right && f.right>r.left && f.bottom>r.top && f.top<r.bottom;
      }).map(b=>b.id||b.getAttribute('aria-label'));
    }""")
    assert not overlaps, overlaps


def visit(p, i, dest):
    for step, key in enumerate(DEVICES[i],1):
        label = p.locator(GUIDE).inner_text()
        tag = f'{PLACES[i]}-{step:02}'
        print(p.viewport_size['width'],tag,label,flush=True)
        act(p,'f')
        p.wait_for_function("""label=>{
            const b=document.querySelector('#building-visit');
            return !b.hidden&&![label,'停下來'].includes(b.innerText);
        }""",arg=label,timeout=110000)
        assert p.locator(GUIDE).inner_text() != '靠近走道再試', label
        settle(p)
        # Reaching the doorway and finishing the court download are
        # independent. The visitor can also back out during this wait.
        if i == 3 and step == 1:
            p.wait_for_function("""()=>performance.getEntriesByName('island:residency').at(-1)
                .detail.some(r=>r.id==='gym/inside'&&r.lod==='local')""")
            p.locator('#street-load').wait_for(state='hidden')
            settle(p)
        check_arrival(p, PLACES[i], step)
        visible_controls(p)
        save(p, dest, tag)
        if key:
            device(p, i, key, dest, tag)
            if key in ('airFlow', 'libraryShade', 'span'):
                inspect(p, i, dest)
        if i == 3:
            if step == 3:
                instrument(p, dest, tag)
            if step == 5:
                throw_ball(p, dest, tag)
            if key == 'serve':
                p.wait_for_timeout(2550)
                assert p.locator(USE).inner_text() == '重設發球'
                save(p, dest, tag+'-second')
                act(p, 'e')
                settle(p)
                assert p.locator(USE).inner_text() == '試發一球'
                save(p, dest, tag+'-reset')
            if step >= 6:
                assert p.locator('#city-sports-result').is_hidden(), (tag, 'stale sports notice')
            if step in (6, 7):
                assert pose(p)['elevation'] > 4
            if step == 10:
                press(p, NEAR)
                assert pose(p)['elevation'] < 0 and '上岸' in p.locator(NEAR).inner_text()
                assert '已下水' in p.locator('#city-sports-result:visible').inner_text()
                feedback(p)
                save(p, dest, tag+'-swim')
                press(p, NEAR)
                assert pose(p)['elevation'] == 0
                assert '已上岸' in p.locator('#city-sports-result:visible').inner_text()
                save(p, dest, tag+'-exit')
                assert p.locator(GUIDE).inner_text() == '看擊劍步法'
        settle(p)
        visible_controls(p)
    at(p, i)


def through(browser, url, width, dest, proof, walk_only):
    dpr = 2 if width == 390 else 1
    errors = []
    p = new_page(browser, url, width, errors, dpr, INSTRUMENT)
    p.on('console', lambda m: print('!',m.text[:200]) if 'unavailable' in m.text.lower() else None)
    try:
        choose(p, PLACES[0], AREAS[0])
        view(p)
        at(p, 0)
        start = pose(p)
        print('depart', width, start, flush=True)
        expected = {0:start}
        for i in range(4):
            walk(p, i)
            expected[i+1] = pose(p)
            save(p, dest, PLACES[i+1]+'-entrance')
            if not walk_only and i < 3:
                visit(p, i+1, dest)
                assert pose(p) == expected[i+1], (pose(p), expected[i+1])
        for i in range(4,0,-1):
            walk(p, i, True)
            assert pose(p) == expected[i-1], (pose(p), expected[i-1])
        assert p.evaluate('performance.getEntriesByType("navigation").length===1')
        plaza(p)
        trace = p.evaluate('crossings')
        transitions(trace)
        ready = [r['id'] for r in trace if r['phase']=='ready']
        assert ready == [*AREAS,*AREAS[-2::-1]], ready
        assert not errors, errors
        peak = max(r['total'] for r in trace)
        limit = 24*1024**2
        assets = p.evaluate('assets')
        assert peak <= limit and not assets.get('overlap')
        assert not assets['maps'] and assets['maxMaps'], assets
        if proof:
            assert not walk_only
            assets['linuxRendererPeakRSS'] = process_peak(browser)
            summary = dict(browser=browser.version, width=width, dpr=dpr, software=False,
                           route='campus', cycles=1, events=len(trace), limit=limit, allocations=assets)
            proof.parent.mkdir(parents=True, exist_ok=True)
            proof.write_text(compact_trace(summary, trace))
        print('OK', width, ready, 'peak', peak, 'cls', p.evaluate('live.cls'), flush=True)
    except Exception:
        print('failure',errors,pose(p),p.locator('#location').inner_text(),
              p.locator(GUIDE).inner_text(), p.locator(USE).inner_text(),flush=True)
        print(p.evaluate("crossings.filter(r=>['request','ready','release','cancel'].includes(r.phase)).map(r=>r.id+' '+r.phase)"))
        save(p, dest, 'failure')
        raise
    finally:
        p.close()


if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--width',type=int,default=390)
    ap.add_argument('--url')
    ap.add_argument('--captures',type=Path)
    ap.add_argument('--proof',type=Path)
    ap.add_argument('--walk-only',action='store_true')
    args = ap.parse_args()
    with (nullcontext(args.url) if args.url else server()) as address, sync_playwright() as runner:
        flags=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']
        with runner.chromium.launch(headless=True,executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'),args=flags) as br:
            through(br,address,args.width,args.captures,args.proof,args.walk_only)
