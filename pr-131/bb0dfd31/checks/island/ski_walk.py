"""Cold visit, camera, gates, brake, stamp, adjacent paths and return.
No game state writes, no injected clocks. Use a fresh browser per route."""
import json
import math
import re

from browser import pose, settle, visible_controls
from campus import press, view
from landing_walk import WATCH as SCENE_PROBE, FIT as CONTROL_CHECK, stamp
from visit_receipt import test_visit
from window_route import start

SITE = 'ecosystem-alpine'
ENTRY = '#play-ski'
SEAL = 'sport-ski'
WATCH = SCENE_PROBE.replace('.jet', '.ski').replace('finishLandingProbe', 'finishSkiProbe')
FIT = CONTROL_CHECK.replace('.jet-copy,.jet-note,output,.jet-wind,.jet-alt',
                            '.ski-deck,strong,small,output,.ski-ticket')


def visit(p, where):
    press(p, '#city-map-toggle')
    p.locator('#city-map').wait_for()
    press(p, '#city-map-content [data-place-id="'+where+'"]')
    p.locator('#city-map').wait_for(state='hidden')
    arrive(p)


def arrive(p):
    p.wait_for_function('!document.querySelector("#viewer[data-glide]")', timeout=79000)
    settle(p)


def check_units(v, name):
    # innerText does not expose line breaks introduced by the browser.
    lines = v.page.locator('.ski small').evaluate("""el => {
      const r = document.createRange(), s = el.firstChild, rows = {};
      for (let i = 0; i < s.length; i++) {
        r.setStart(s, i);
        r.setEnd(s, i + 1);
        const y = Math.round(r.getBoundingClientRect().top);
        rows[y] = (rows[y] || '') + s.data[i];
      }
      return {rows:Object.values(rows), style:getComputedStyle(el).textWrap, width:el.clientWidth};
    }""")
    v.data.setdefault('breaks', {})[name] = lines
    values = re.compile(r'\d+\.\d+\s*m(?:/s)?')
    full = values.findall(''.join(lines['rows']))
    assert len(full) == (4 if name == 'low-award' else 2), lines
    assert [value for row in lines['rows'] for value in values.findall(row)] == full, lines


def record(v, name):
    p = v.page
    panel = p.locator('.ski')
    visible_controls(p)
    state = dict(at=name, earned=stamp(p))
    if panel.count():
        state.update(ui=panel.inner_text(), leg=panel.get_attribute('data-leg'),
                     gates=panel.get_attribute('data-gates'), **panel.evaluate(FIT))
        assert not state['issues'], (name, state)
    else:
        state.update(ui=p.locator('#viewer').inner_text(), where=p.locator('#location').inner_text())
    v.data['steps'].append(state)
    print(v.w, name, state['ui'][:96].replace('\n', ' '), flush=True)
    v.shot(name)


def read_probe(v):
    rows = v.page.evaluate('finishSkiProbe()')
    (v.dest/'frames.json').write_text(json.dumps(rows))
    bright = [r for r in rows if 'mean' in r]
    assert all(r['mean'] > 7 and r['span'] > 26 for r in bright)
    assert all(r['draws'] and r['triangles'] for r in rows)
    assert {'lift','run'} <= {r['leg'] for r in bright}
    assert max(r['eye'][2] for r in rows) - min(r['eye'][2] for r in rows) > 39
    moving = [(a, b) for a,b in zip(rows, rows[1:]) if a['leg']==b['leg']=='run']
    intervals = [b['time'] - a['time'] for a,b in moving]
    assert len(intervals) > 20
    v.data['frames'] = dict(renders=len(rows), samples=len(bright),
        darkest=min(r['mean'] for r in bright), minRange=min(r['span'] for r in bright),
        largestStep=round(max(math.dist(a['eye'], b['eye']) for a,b in moving), 3),
        skiIntervals=len(intervals), meanHz=round(1000*len(intervals)/sum(intervals), 1))


def check(v):
    p = v.page
    g = p.locator
    note = lambda name: record(v, name)
    ui = g('.ski')
    large = v.w != 320
    compare = v.w == 390 and not v.data['software']

    def wait(leg):
        g('.ski[data-leg="'+leg+'"]').wait_for(timeout=65000)

    def tap(action, key=None):
        if key and not v.touch:
            p.keyboard.press(key)
        else:
            press(p, '.ski [data-'+action+']')

    def go():
        p.wait_for_function('!document.querySelector(".ski [data-go]").disabled')
        tap('go', 'Enter')
        wait('run')

    def gate(n):
        g(f'.ski:is([data-leg="miss"],[data-gates="{n}"][data-leg="run"])').wait_for(timeout=38000)
        assert ui.get_attribute('data-leg') == 'run', ui.inner_text()

    def descend(tag):
        gate(0)
        if v.touch:
            tap('side="-1"')
        else:
            box = ui.bounding_box()
            x, y = box['x']+box['width']/2, box['y']+box['height']*.4
            step = min(96, max(34, box['width']/7))
            p.mouse.move(x, y)
            p.mouse.down()
            p.mouse.move(x-1.82*step, y, steps=4)
            p.mouse.up()
        g('.ski [data-side="-1"][data-aim]').wait_for()
        if not v.touch:
            tap('pause', 'p')
            wait('paused')
            note('pause')
            tap('go', 'p')
            wait('run')
        p.wait_for_timeout(960)
        note(tag+'left')
        gate(1)
        tap('side="1"', 'ArrowRight')
        p.wait_for_timeout(860)
        note(tag+'right')
        gate(2)
        tap('side="-1"', 'ArrowLeft')
        p.wait_for_timeout(710)
        note(tag+'third')
        gate(3)
        g('.ski[data-stop]').wait_for(timeout=7500)
        tap('brake', 'Space')
        assert g('.ski [data-brake]').is_disabled()
        note(tag+'brake')
        g('.ski:is([data-leg=done],[data-leg=miss])').wait_for(timeout=28000)
        assert ui.get_attribute('data-leg')=='done', ui.inner_text()
        p.wait_for_function('!document.querySelector(".ski [data-go]").disabled')
        note(tag+'award')
        check_units(v, tag+'award')
        assert stamp(p)==[SEAL] and '滑雪過旗門' in ui.inner_text() and 'm/s' in ui.inner_text()

    assert not any('/play/' in f['url'] for f in v.weight('plaza'))
    if large:
        start(p)
    else:
        view(p)
    visit(p, SITE)
    if not large:
        view(p)
    initial = v.data['stand'] = pose(p)
    note('entry')
    assert '高山' in g('#location').inner_text()
    assert g(ENTRY).inner_text()=='滑雪過旗門'
    assert not any('/play/' in f['url'] for f in v.weight('alpine')) and not stamp(p)
    if not v.data['software']:
        p.evaluate(WATCH)
    press(p, ENTRY)
    wait('ready')
    note('ready')
    course = v.weight('ski')
    modules = [f for f in course if '/play/' in f['url']]
    assert len(modules)==1 and '/play/ski.min.js?' in modules[0]['url']
    load = v.data['district'] = {k:sum(q[k] for q in v.data['traffic'][1:]) for k in ('encoded','decoded')}
    assert load['encoded'] < 96*1024 and load['decoded'] < 320*1024
    go()
    if compare:
        tap('pause')
        wait('paused')
        old = ui.inner_text()
        note('pause')
        settle(p)
        assert ui.inner_text()==old
        go()
        wait('miss')
        assert '錯過第 1 門' in ui.inner_text() and not stamp(p)
        note('miss')
        go()
    elif v.w==320 and not v.data['software']:
        tap('brake')
        wait('miss')
        assert '停得太早' in ui.inner_text() and not stamp(p)
        note('early')
        go()
    descend('')
    if compare:
        tap('style')
        wait('run')
        descend('low-')
        result = ui.inner_text()
        assert '上回' in result and '減速相同' in result
        v.data['comparison'] = result
    for place, value in [(SITE,'2'),('sports','0'),('aviation-terminal','0')]:
        assert g('#city-map-content [data-place-id='+place+']').first.get_attribute('data-lamp') == value
    tap('leave','Escape')
    g('.island-game').wait_for(state='detached')
    settle(p)
    assert p.evaluate("document.activeElement.id==='play-ski'")
    restored = v.data['restored'] = pose(p)
    assert initial == restored
    note('restored')
    if not v.data['software']:
        read_probe(v)
    v.weight('exit')
    events = p.evaluate('crossings')
    assert next(x['study'] for x in events if x['phase']=='study' and x['id']=='ski') > 0
    assert any(x['phase']=='study-close' and x['id']=='ski' and x['study']==0 for x in events)
    for key,label in [('ridge','岩稜'),('grass','箭竹草坡')]:
        press(p, '#city-place-toggle')
        q = p.get_by_role('button', name='走向'+label, exact=True).first
        if v.touch:
            q.tap()
        else:
            q.click()
        arrive(p)
        assert label in g('#location').inner_text() and g(ENTRY).is_hidden()
        note(key)
        v.weight(key)
        visit(p, SITE)
        assert pose(p)==initial
        note(key+'-return')
    press(p, '#plaza')
    p.wait_for_function("""()=>document.querySelector('#location').innerText==='中央廣場'
        && !document.querySelector('#viewer[data-glide]')
        && !performance.getEntriesByName('island:residency').at(-1).detail.some(r=>r.lod==='near')""", timeout=90000)
    settle(p)
    note('home')
    v.weight('return')
    if large:
        press(p, '#city-map-toggle')
        press(p, '#city-map [data-passport]')
    else:
        press(p, '.island-tools [data-passport]')
    g('[data-seal="'+SEAL+'"]').wait_for()
    v.data['seals'] = g('[data-seal]').all_inner_texts()
    assert v.data['seals']==['✓ 高山運動 · 滑雪過旗門']
    v.shot('passport')
    press(p, '.pp-book')
    back = '.pp-go[data-return="'+SEAL+'"]'
    g(back).wait_for()
    assert '高山模擬雪道' in g(back).get_attribute('aria-label')
    v.shot('stamp')
    press(p, back)
    g(ENTRY).wait_for(timeout=84000)
    settle(p)
    assert pose(p)==initial and not ui.count() and stamp(p)==[SEAL]
    note('revisit')
    assert not any(f['transfer'] for f in v.weight('passport') if '/play/' in f['url'])
    v.peak()


if __name__=='__main__':
    test_visit(check)
