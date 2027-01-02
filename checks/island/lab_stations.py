"""Open three experiments from the list and use them without leaving it.

The window must stay covered until the apparatus itself is on screen: the
recorder below looks at every frame, so a flash of the plaza fails the run.
"""
import argparse
from contextlib import nullcontext
from pathlib import Path
from urllib.parse import urljoin
from browser import server, sync_playwright, settle
from campus import press, save
from crossings import INSTRUMENT

STATIONS = {
    'electron-slits': ('#city-lab', '#world', '#city-lab'),
    'city-museum-ribbon': ('#exhibit[open] .ribbon-trace-action', '#exhibit .ribbon-stage', '#exhibit .work-tools'),
    'city-observatory-sky': ('.sky-active #sky-latitude', '#city-study-view', '#city-study-controls'),
}
WATCH = """ready=>{
  const seen=window.uncovered=[];
  (function look(){
    const box=document.querySelector('.lab-inline-dialog[open]');
    if(box&&box.querySelector('.lab-inline-load').hidden){
      const el=box.querySelector('iframe').contentDocument?.querySelector(ready);
      seen.push(!!el?.getClientRects().length);
    }
    window.looking=requestAnimationFrame(look);
  })();
}"""
COVER = '.lab-inline-load'


class Window:
    def __init__(self, browser, site, width, height, out, errors, entry='articles.html?content=experiment', init=''):
        small = width < 600
        self.p = p = browser.new_page(viewport=dict(width=width, height=height), is_mobile=small,
            has_touch=small, device_scale_factor=2, locale='zh-TW')
        p.set_default_timeout(40000)
        p.on('pageerror', lambda e: errors.append(str(e)))
        if init: p.add_init_script(init)
        self.small, self.out = small, out
        self.f = p.frame_locator('.lab-inline-frame')
        p.goto(urljoin(site, entry), wait_until='domcontentloaded')

    def open(self, key):
        self.follow(key, self.p.locator(f'#items li[data-key="experiment:{key}"] h3 a'))

    def follow(self, key, link):
        self.link = link
        self.link.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
        settle(self.p)
        self.top, self.url = self.p.evaluate('scrollY'), self.p.url
        self.p.evaluate('cancelAnimationFrame(window.looking)')
        self.p.evaluate(WATCH, '#viewer.city-studying' if 'sky' in key else STATIONS[key][0])
        self.tap(self.link)
        self.p.locator('.lab-inline-dialog[data-station][open]').wait_for()

    def ready(self, key):
        self.p.locator(COVER).wait_for(state='hidden')
        self.f.locator(STATIONS[key][0]).wait_for()
        settle(self.p)

    def tap(self, target):
        target.tap() if self.small else target.click()

    def closed(self):
        self.p.locator('.lab-inline-dialog').wait_for(state='hidden')
        settle(self.p)
        assert self.p.url == self.url
        assert abs(self.p.evaluate('scrollY') - self.top) < 2
        assert self.link.evaluate('e=>e===document.activeElement')
        frames = self.p.evaluate('uncovered')
        assert frames and all(frames), ('another place was visible', frames.count(False), len(frames))

    def close(self):
        press(self.p, '.lab-inline-head button')
        self.closed()


def layout(w, key):
    """The scene and its controls share the window; neither is cut off."""
    _, scene, panel = STATIONS[key]
    a, b = (w.f.locator(s).bounding_box() for s in (scene, panel))
    size = w.p.viewport_size
    frame = w.p.locator('.lab-inline-frame').bounding_box()
    assert frame['width'] > size['width'] * .96 and frame['height'] > size['height'] * .8, frame
    if size['width'] > size['height']:
        assert a['x'] + a['width'] <= b['x'] + 1, (a, b)
        assert a['width'] > frame['width'] * .5 and a['height'] > frame['height'] * .75, (a, frame)
    else:
        assert a['y'] + a['height'] <= b['y'] + 1 and a['height'] >= 200, (a, b)
    for box in (a, b):
        assert box['x'] >= frame['x'] - 1 and box['x'] + box['width'] <= frame['x'] + frame['width'] + 1, (box, frame)
        assert box['y'] + box['height'] <= frame['y'] + frame['height'] + 1, (box, frame)
    inside = w.f.locator('html').evaluate('e=>[e.scrollWidth-innerWidth,scrollY]')
    assert inside[0] <= 1 and inside[1] == 0, inside


def guide(w, shot):
    """The three passages come from the article, and must open again."""
    f, pages = w.f, []
    for _ in range(2):
        w.tap(f.locator('#lab-brief'))
        for k in (1, 2, 3):
            f.locator('.bg-progress', has_text=f'{k} / 3').wait_for()
            pages.append(f.locator('.bench-guide blockquote').inner_text())
            if k == 1: layout(w, 'electron-slits'); shot('guide')
            if k < 3: w.tap(f.locator('.bench-guide [data-page]'))
        w.tap(f.locator('.bg-close'))
        f.locator('.bench-guide').wait_for(state='hidden')
    assert pages[:3] == pages[3:] and len(set(pages)) == 3 and min(map(len, pages)) > 20, pages


def slits(w, shot):
    f = w.f
    w.tap(f.locator('#lab-forecast [data-prediction=double]'))
    w.tap(f.locator('#lab-fire'))
    w.p.wait_for_function("""()=>parseInt(document.querySelector('.lab-inline-frame').contentDocument
        .querySelector('#lab-count').textContent)>2""")
    layout(w, 'electron-slits'); shot('fire')
    w.tap(f.locator('#lab-fire'))
    w.tap(f.locator('#lab-compare')); w.tap(f.locator('#lab-fill'))
    f.locator('#lab-marker').wait_for()
    layout(w, 'electron-slits'); shot('compare')
    guide(w, shot)
    w.tap(f.locator('#lab-marker'))
    f.locator('.mb-ask').wait_for()
    prompt = f.locator('.mb-ask .mb-prompt').bounding_box()
    assert prompt['width'] > 200, prompt
    layout(w, 'electron-slits'); shot('marker')


def ribbon(w, shot):
    f = w.f
    for stop in ('相對側', '回到起點'):
        w.tap(f.locator('.ribbon-trace-action'))
        f.locator('.ribbon-trace-status', has_text=stop).wait_for()
    f.locator('.rim-slide input').evaluate("e=>{e.value=50;e.dispatchEvent(new Event('input'))}")
    assert f.locator('.rim-slide span span').inner_text() == '0.50 圈'
    layout(w, 'city-museum-ribbon')
    w.tap(f.locator('#exhibit summary').first); settle(w.p); shot('questions')
    assert not f.get_by_text('下一站').locator('visible=true').count(), 'no walking route belongs in this window'
    assert f.locator('.work-key').is_visible()
    w.tap(f.locator('#exhibit summary').first)


def sky(w, shot):
    f = w.f
    f.locator('#sky-latitude').fill('24')
    assert f.locator('#sky-polaris').inner_text().startswith('北極星 24')
    layout(w, 'city-observatory-sky'); shot('latitude')
    w.tap(f.locator('#sky-phase'))
    f.locator('.city-space-stage[data-model-ready="true"]:not(.city-space-ground)').wait_for()
    back = f.locator('#sky-return')
    back.scroll_into_view_if_needed(); settle(w.p); shot('phase')
    a, b = (f.locator(s).bounding_box() for s in ('#viewer', '#city-study-controls'))
    if w.p.viewport_size['width'] > w.p.viewport_size['height']:
        assert a['x'] + a['width'] <= b['x'] + 1, (a, b)
    last = f.locator('#city-study-controls button:visible, #city-study-controls a:visible').last
    last.scroll_into_view_if_needed(); settle(w.p)
    box, frame = last.bounding_box(), w.p.locator('.lab-inline-frame').bounding_box()
    assert box['y'] + box['height'] <= frame['y'] + frame['height'] + 1, (box, frame)
    w.tap(back); f.locator('.sky-active #sky-latitude').wait_for()


def normal(w, save_as):
    for key, operate in (('electron-slits', slits), ('city-museum-ribbon', ribbon), ('city-observatory-sky', sky)):
        w.open(key)
        assert w.p.locator(COVER).is_visible(), 'the island was visible before its apparatus'
        w.ready(key); layout(w, key); save_as(key)
        operate(w, lambda name: save_as(key + '-' + name))
        w.close()
        print('OK', key, flush=True)
    w.open('city-museum-ribbon'); w.ready('city-museum-ribbon')
    w.p.keyboard.press('Escape'); w.closed()
    print('OK Escape', flush=True)


def fault(w, save_as, key):
    stop = lambda route: route.abort()
    w.p.route('**/city/walk*.js*', stop)
    w.open(key)
    again = w.p.locator(COVER + ' button'); again.wait_for(); save_as(key + '-failed')
    assert '沒有載入' in w.p.locator(COVER).inner_text()
    w.p.unroute('**/city/walk*.js*', stop)
    w.tap(again); w.ready(key); w.close()
    w.open(key); w.ready(key)
    w.f.locator('#world').evaluate("e=>e.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()")
    again.wait_for(); save_as(key + '-lost')
    w.tap(again); w.ready(key)
    press(w.p, '.lab-inline-head button')
    print('OK retry', key, flush=True)


def slow(w, save_as):
    held, late = [], []
    hold = lambda route: route.continue_() if late else held.append(route)
    w.p.route('**/city/walk*.js*', hold)
    w.open('electron-slits')
    w.p.locator(COVER, has_text='網路較慢').wait_for(); save_as('slow')
    assert held
    late.append(True)
    for route in held: route.continue_()
    w.ready('electron-slits'); w.close()
    print('OK slow', flush=True)


def flat(w, save_as):
    """The island draws without WebGL too, so the same stations must open."""
    for key in STATIONS:
        w.open(key); w.ready(key); layout(w, key); save_as(key + '-flat'); w.close()
        print('OK no WebGL', key, flush=True)


def home(w, save_as):
    """The front page opens the same window from its own cards."""
    for key, href in (('electron-slits', 'exhibit=double-slit'), ('city-museum-ribbon', 'ribbon-experiment'),
                      ('city-observatory-sky', 'exhibit=observatory-sky')):
        w.follow(key, w.p.locator(f'a[href*="{href}"]:visible').first)
        w.ready(key); layout(w, key); w.close()
        print('OK home', key, flush=True)


def memory(w, save_as):
    """Three rounds of all three. Each window must release what it took."""
    tops = {key: [] for key in STATIONS}
    for _ in range(3):
        for key, operate in (('electron-slits', slits), ('city-museum-ribbon', ribbon), ('city-observatory-sky', sky)):
            # The bench keeps its finished run. Start each round from nothing.
            w.p.evaluate('sessionStorage.clear();localStorage.clear()')
            w.open(key); w.ready(key)
            frame = w.p.locator('.lab-inline-frame').element_handle().content_frame()
            peak = "Math.max(assets.peak,...crossings.map(r=>r.total))"
            start = frame.evaluate(peak)
            operate(w, lambda *_: None)
            tops[key].append((start, frame.evaluate(peak)))
            w.close()
            assert len(w.p.frames) == 1 or w.p.frames[1].url == 'about:blank', [f.url for f in w.p.frames]
    for key, rows in tops.items():
        print(w.p.viewport_size['width'], key, 'ready/used', rows, flush=True)
        assert max(r[1] for r in rows) <= 24 * 1024**2, rows
        assert rows[2][1] <= rows[0][1] * 1.02, ('grows with every opening', rows)


if __name__ == '__main__':
    a = argparse.ArgumentParser(description=__doc__)
    a.add_argument('--width', type=int, default=1280)
    a.add_argument('--height', type=int)
    a.add_argument('--case', choices=['normal', 'fault', 'slow', 'flat', 'home', 'memory'], default='normal')
    a.add_argument('--out', type=Path, default=Path('lab-stations'))
    a.add_argument('--url')
    o = a.parse_args()
    o.out.mkdir(parents=True, exist_ok=True)
    height = o.height or {1280: 800, 390: 844, 320: 640}.get(o.width, 800)
    with (nullcontext(o.url) if o.url else server()) as site, sync_playwright() as pw:
        b = pw.chromium.launch(args=['--disable-gpu', '--disable-software-rasterizer'] if o.case == 'flat' else []); errors = []
        def window():
            return Window(b, site, o.width, height, o.out, errors,
                **({'entry': 'index.html'} if o.case == 'home' else {}), init=INSTRUMENT if o.case == 'memory' else '')
        w = window()
        shot = lambda name: save(w.p, o.out, name)
        try:
            if o.case == 'normal': normal(w, shot)
            elif o.case == 'slow': slow(w, shot)
            elif o.case in ('flat', 'home', 'memory'): globals()[o.case](w, shot)
            else:
                for key in STATIONS:
                    w = window(); fault(w, shot, key)
        except Exception:
            shot('failure'); raise
        if o.case in ('normal', 'home', 'memory'): assert not errors, errors
        print('PASS', o.width, o.case, flush=True)
        b.close()
