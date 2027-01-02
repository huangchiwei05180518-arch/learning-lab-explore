"""Drag, turn, collide and export in the building workshop with real input."""
import argparse
import gzip
import json
from pathlib import Path
from urllib.parse import urljoin, urlsplit

from playwright.sync_api import sync_playwright

from browser import ROOT, server

HOOK = "import('./city/workshop/app.js')"
BUDGET = 896 * 1024
REST = """()=>new Promise((done,fail)=>{
  const read=()=>[scrollX,scrollY,...[...document.querySelectorAll('*')].flatMap(e=>e.scrollTop||e.scrollLeft?[e.scrollTop,e.scrollLeft]:[])].join();
  let last=read(),since=performance.now();const began=since;
  const look=now=>{const at=read();if(at!==last){last=at;since=now}
    if(now-since>180)done();else if(now-began>5000)fail(new Error('still scrolling'));else requestAnimationFrame(look)};
  requestAnimationFrame(look)})"""


def run(browser, base, width, out):
    touch = width < 600
    height = {320: 568, 390: 844}.get(width, 900)
    context = browser.new_context(viewport=dict(width=width, height=height), has_touch=touch, is_mobile=touch,
                                  device_scale_factor=2, locale='zh-TW', permissions=['clipboard-read', 'clipboard-write'])
    p = context.new_page()
    errors, files = [], {}
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    p.on('response', lambda r: files.__setitem__(urlsplit(r.url).path.split('/learning-lab-explore/')[-1], r.status))
    p.goto(urljoin(base, 'island-workshop.html'))
    p.wait_for_selector('[data-ready]')
    p.wait_for_load_state('networkidle')
    wire = context.new_cdp_session(p)
    record = dict(width=width, height=height, touch=touch, physical=False, checks=[])
    done = record['checks'].append

    def frame():
        p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))')

    def state(key):
        return p.evaluate("""async k=>{
          const m=await %s,{rules}={rules:await import('./city/workshop/rules.js')};
          const {world,findings}=m.current(),u=world.units.get(k),pose=m.poses.get(k)||rules.still;
          const r=document.querySelector('#atlas').getBoundingClientRect(),at=rules.place(u,pose)(u.pivot);
          const [x,y]=m.toScreen(at),h=m.handle();
          return {pose:{...pose},at,x:r.x+x,y:r.y+y,hx:h&&r.x+h.hx,hy:h&&r.y+h.hy,scale:m.view.s,
            view:[m.view.x,m.view.z],codes:findings.filter(i=>!i.existing).map(i=>i.code)};
        }""" % HOOK, key)

    def point(kind, spots):
        wire.send('Input.dispatchTouchEvent', dict(type=kind, touchPoints=[dict(x=x, y=y, id=i) for i, (x, y) in enumerate(spots)]))

    def drag(a, b, steps=8):
        path = [(a[0] + (b[0] - a[0]) * i / steps, a[1] + (b[1] - a[1]) * i / steps) for i in range(steps + 1)]
        if touch:
            point('touchStart', path[:1])
            for spot in path[1:]:
                point('touchMove', [spot])
            point('touchEnd', [])
        else:
            p.mouse.move(*a)
            p.mouse.down()
            for spot in path[1:]:
                p.mouse.move(*spot)
            p.mouse.up()
        frame()

    def press(selector):
        target = p.locator(selector)
        # A tap during a scroll only stops the scroll, so let it come to rest.
        target.scroll_into_view_if_needed()
        p.evaluate(REST)
        target.tap() if touch else target.click()
        frame()

    def find(name):
        press('#tab-list')
        p.fill('#query', name)
        press('#rows button >> nth=0')

    def shot(tag):
        frame()
        p.screenshot(path=out / f'{tag}-{width}.png')

    def tidy():
        wide = p.evaluate("""()=>[document.documentElement,document.querySelector('.mast'),document.querySelector('.panel'),
          ...document.querySelectorAll('[role=tabpanel]:not([hidden])')].filter(e=>e.scrollWidth-e.clientWidth>1).map(e=>e.id||e.className||e.tagName)""")
        assert not wide, wide
        small = p.evaluate("""()=>[...document.querySelectorAll('button,input')].filter(e=>e.offsetWidth&&
          (e.offsetHeight<40||e.offsetWidth<40)).map(e=>e.id||e.textContent)""")
        assert not small, small

    # First load. Only the page, its three files and the plan it reads.
    own = ['island-workshop.html', 'city/workshop/workshop.css', 'city/workshop/app.js', 'city/workshop/rules.js', 'island-plan.html']
    assert set(files) == set(own), files
    size = {f: len(gzip.compress((ROOT / f).read_bytes(), 6)) for f in own}
    record['load'] = dict(files=size, gzip=sum(size.values()), raw=sum((ROOT / f).stat().st_size for f in own))
    assert record['load']['gzip'] < BUDGET
    assert p.locator('#total').inner_text() == '50 處入口，2 處支線建築'
    assert p.locator('#rows button').count() == 52
    tidy()
    shot('overview')
    done('first load')

    # A tap picks a building and shows its record.
    spot = state('sports')
    p.touchscreen.tap(spot['x'], spot['y']) if touch else p.mouse.click(spot['x'], spot['y'])
    frame()
    assert p.locator('#info h2').inner_text() == '體育館'
    facts = p.locator('#facts').inner_text()
    assert '4338.2 m²' in facts and 'X -79.87、Z -8.35' in facts and '270°' in facts, facts
    assert state('sports')['pose'] == dict(x=0, z=0, turn=0)
    done('tap shows area, coordinates and status')

    # The post office opened with its survey. Ecology points cannot move.
    find('post-office')
    assert '已開放・支線' in p.locator('#info').inner_text() and '41.6 m²' in p.locator('#facts').inner_text()
    shot('post-office')
    find('ecosystem-lake')
    assert '沒有建築可以搬' in p.locator('#info').inner_text() and not p.locator('#at-x').count()
    done('branch building and fixed places')

    # Drag the library west, onto the school. This is the deliberate overlap.
    find('library')
    before = state('library')
    if touch:
        # An unselected venue pans. It must not be dragged by accident.
        school = state('school')
        x = min(max(school['x'], 30), width - 30)
        drag((x, school['y']), (x + 20, school['y'] + 16))
        assert state('school')['pose']['x'] == 0 and state('school')['view'] != before['view']
        press('#zoom-all')
        find('library')
        before = state('library')
        done('a finger pans over an unselected building')
    away = -8 * before['scale']
    drag((before['x'], before['y'] + 6), (before['x'] + away, before['y'] + 6))
    after = state('library')
    assert abs(after['pose']['x'] + 8) < .11 and after['pose']['z'] == 0, after
    assert 'overlap' in after['codes'], after
    assert '與學校重疊' in p.locator('#findings .error').first.inner_text()
    assert p.locator('#hint').get_attribute('data-level') == 'error' and '與學校重疊' in p.locator('#hint').inner_text()
    red = p.evaluate("""async()=>{const m=await %s,c=document.querySelector('#atlas'),g=c.getContext('2d'),k=c.width/c.clientWidth;
      const {world}=m.current(),out=[];for(const [id,dx] of [['library',-8],['school',0]]){const u=world.units.get(id);
      const [x,y]=m.toScreen([u.pivot[0]+dx+(id==='library'?4:-1),u.pivot[1]+(id==='library'?-2:2)]);out.push([...g.getImageData(x*k,y*k,1,1).data]);}
      return out}""" % HOOK)
    assert all(r > 200 and g < 200 and b < 190 for r, g, b, _ in red), red
    tidy()
    shot('overlap')
    record['overlap'] = after
    done('drag moves the building and the overlap turns red')

    # Turn with the handle, then with the button, and read the heading.
    a = state('library')
    drag((a['hx'], a['hy']), (a['x'] + (a['y'] - a['hy']), a['y']), 10)
    assert state('library')['pose']['turn'] == 90, state('library')
    press('#left')
    assert state('library')['pose']['turn'] == 75 and '75°' in p.locator('#facts').inner_text()
    p.fill('#at-turn', '15')
    assert state('library')['pose']['turn'] == 15
    done('handle, button and number turn the building')

    # A narrow passage, an anchor, and two changes in one proposal.
    find('museum')
    assert '主路線錨點，搬移需特別核准' in p.locator('#info .approval').inner_text()
    p.fill('#at-x', '9.42')
    assert '需核准' in p.locator('#findings').inner_text()
    assert '新中心\nX 9.42、Z -3.73' in p.locator('#facts').inner_text()
    shot('anchor')
    find('market')
    p.fill('#at-z', '35')
    assert p.locator('#count').inner_text() == '3'
    press('#restore')
    assert p.locator('#count').inner_text() == '2' and p.locator('#restore').is_disabled()
    done('anchor notice and return to the original place')

    # The same track, cut 27 m from the old cut, is a new conflict.
    find('police-station')
    p.fill('#at-x', '-66.27')
    p.fill('#at-z', '44.86')
    fresh = p.locator('#findings > ul').inner_text()
    assert '擋到列車的行進範圍，深 0.21 m' in fresh, fresh
    assert not p.locator('#findings details .error').count()
    shot('rail')
    press('#restore')
    done('a conflict at another place is new')

    press('#tab-export')
    tidy()
    shot('export')
    press('#copy')
    p.wait_for_function("document.querySelector('#copy').textContent==='已複製'")
    text = p.evaluate('navigator.clipboard.readText()')
    assert text == p.locator('#output').input_value()
    for part in ('圖書館（library）', '舊座標：X 8、Z 19.56', '0° → 15°', '[衝突] 與學校重疊', '博物館（museum）', '[需核准] 主路線錨點'):
        assert part in text, (part, text)
    press('#as-json')
    press('#copy')
    p.wait_for_function("navigator.clipboard.readText().then(t=>t[0]==='{')")
    plan = json.loads(p.evaluate('navigator.clipboard.readText()'))
    assert [c['id'] for c in plan['changes']] == ['library', 'museum']
    assert plan['changes'][0]['to']['azimuth'] == 15 and len(plan['basis']['sha256']) == 64
    assert plan['changes'][1]['anchor'] is True
    (out / f'proposal-{width}.json').write_text(json.dumps(plan, ensure_ascii=False, indent=1) + '\n')
    (out / f'proposal-{width}.txt').write_text(text)
    done('copied text and JSON match the page')

    # Interrupted gestures leave nothing behind.
    find('school')
    a = state('school')
    if touch:
        point('touchStart', [(a['x'], a['y'])])
        point('touchMove', [(a['x'] + 30, a['y'])])
        point('touchStart', [(a['x'] + 30, a['y']), (a['x'] + 30, a['y'] + 60)])
        assert state('school')['pose']['x'] == 0
        point('touchMove', [(a['x'] + 30, a['y'] - 20), (a['x'] + 30, a['y'] + 90)])
        point('touchEnd', [])
        assert state('school')['scale'] > a['scale'] and state('school')['pose']['x'] == 0
        done('a second finger cancels the drag and zooms')
    else:
        p.mouse.move(a['x'], a['y'])
        p.mouse.down()
        p.mouse.move(a['x'] + 60, a['y'])
        assert state('school')['pose']['x'] > 0
        p.locator('#atlas').focus()
        p.keyboard.press('Escape')
        p.mouse.up()
        assert state('school')['pose']['x'] == 0
        p.keyboard.press('ArrowRight')
        p.keyboard.press('Shift+ArrowDown')
        frame()
        assert state('school')['pose'] == dict(x=.1, z=1, turn=0), state('school')
        p.keyboard.press('Home')
        done('Escape cancels a drag and arrows nudge')
    assert not errors, errors

    # A failed read explains itself and recovers in place.
    q = context.new_page()
    q.route('**/island-plan.html', lambda r: r.abort())
    q.goto(urljoin(base, 'island-workshop.html'))
    q.locator('#retry').wait_for()
    assert '讀不到總平面圖' in q.locator('#loading').inner_text()
    q.unroute('**/island-plan.html')
    q.locator('#retry').click()
    q.wait_for_selector('[data-ready]')
    q.close()
    done('failed plan request can be retried')
    context.close()
    return record


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--out', type=Path, required=True)
    parser.add_argument('--width', type=int, nargs='+', default=[1280, 390, 320])
    parser.add_argument('--url', help='Full address of a published knowledge-city.html')
    args = parser.parse_args()
    args.out.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as play:
        browser = play.chromium.launch()
        def each(base):
            for width in args.width:
                record = run(browser, base, width, args.out)
                (args.out / f'record-{width}.json').write_text(json.dumps(record, ensure_ascii=False, indent=1) + '\n')
                print('OK', width, len(record['checks']), 'checks,', record['load']['gzip'], 'bytes gzip on first load')
        if args.url:
            each(args.url)
        else:
            with server() as base:
                each(base)
        browser.close()
