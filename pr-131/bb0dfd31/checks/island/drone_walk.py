"""Coast, field of view, live shutter, landing, adjacent paths and passport.
No game state writes, no injected clocks. Use a fresh browser per route."""
import json
import math

from browser import pose, settle, visible_controls
from campus import press, view
from landing_walk import WATCH as SCENE_PROBE, FIT as CONTROL_CHECK, stamp
from visit_receipt import test_visit
from window_route import start

SITE = 'ecosystem-coast'
ENTRY = '#play-drone'
SEAL = 'pilot-drone'
WATCH = SCENE_PROBE.replace('.jet', '.drone').replace('finishLandingProbe', 'finishDroneProbe')
FIT = CONTROL_CHECK.replace('.jet-copy,.jet-note,output,.jet-wind,.jet-alt',
                            '.quad-head,.quad-stick,.quad-deck,strong,small,output,.quad-task,.quad-frame,.quad-prints figcaption')


def visit(p, where):
    press(p, '#city-map-toggle')
    p.locator('#city-map').wait_for()
    press(p, '#city-map-content [data-place-id="'+where+'"]')
    p.locator('#city-map').wait_for(state='hidden')
    arrive(p)


def arrive(p):
    p.wait_for_function('!document.querySelector("#viewer[data-glide]")', timeout=79000)
    settle(p)


def record(v, name):
    p = v.page
    panel = p.locator('.drone')
    visible_controls(p)
    state = dict(at=name, earned=stamp(p))
    if panel.count():
        state.update(ui=panel.inner_text(), leg=panel.get_attribute('data-leg'),
                     shots=panel.get_attribute('data-shots'), altitude=panel.get_attribute('data-height'), **panel.evaluate(FIT))
        assert not state['issues'], (name, state)
    else:
        state.update(ui=p.locator('#viewer').inner_text(), where=p.locator('#location').inner_text())
    v.data['steps'].append(state)
    print(v.w, name, state['ui'][:96].replace('\n', ' '), flush=True)
    v.shot(name)


def read_probe(v):
    rows = v.page.evaluate('finishDroneProbe()')
    (v.dest/'frames.json').write_text(json.dumps(rows))
    bright = [r for r in rows if 'mean' in r]
    assert all(r['mean'] > 7 and r['span'] > 26 for r in bright)
    assert all(r['draws'] and r['triangles'] for r in rows)
    assert {'approach','takeoff','close','wide','home','land'} <= {r['leg'] for r in bright}
    assert max(r['eye'][0] for r in rows) - min(r['eye'][0] for r in rows) > 21
    step = max(math.dist(a['eye'], b['eye']) for a,b in zip(rows, rows[1:]))
    assert all(math.dist(a['eye'],b['eye'])<2.2 for a,b in zip(rows,rows[1:])
               if a['leg']==b['leg']=='approach')
    # Measure only flying portions. The full-resolution, locked lens is idle.
    intervals = [b['time'] - a['time'] for a,b in zip(rows, rows[1:])
                 if a['leg']==b['leg'] and b['leg'] in ['takeoff','land','close','wide','home']
                 and math.dist(a['eye'],b['eye'])>.002]
    assert len(intervals)>25
    v.data['frames'] = dict(renders=len(rows), samples=len(bright),
        darkest=min(r['mean'] for r in bright), minRange=min(r['span'] for r in bright),
        largestStep=round(step,3), flightIntervals=len(intervals),
        meanHz=round(1000*len(intervals)/sum(intervals),1))


def target(v):
    p = v.page
    mark = p.locator('.quad-pin')
    mark.wait_for()
    b = mark.bounding_box()
    x,y = b['x']+b['width']/2,b['y']+b['height']/2
    if v.touch:
        p.touchscreen.tap(x,y)
    else:
        p.mouse.click(x,y)


def photos(v):
    # Inspect the two actual canvas copies, not the HUD's numeric labels.
    pair = v.page.locator('.quad-prints canvas').evaluate_all("""nodes=>nodes.map(c=>{
      const {width:w,height:h}=c;
      const a=c.getContext('2d').getImageData(0,0,w,h).data;
      let orange=0, gold=0, left=w, right=0;
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        const i=4*(y*w+x),r=a[i],g=a[i+1],b=a[i+2];
        if(r>180&&g>63&&g<165&&b<88){
          left=Math.min(left,x);right=Math.max(right,x);orange++;
        }
        if(x>.77*w && r>190 && g>169 && b<133)gold++;
      }
      return {orange,diameter:right-left+1,gold,w,h,visible:c.getBoundingClientRect().width};
    })""")
    v.data['photos'] = pair
    print('readback',pair,flush=True)
    a,b = pair
    assert all(q['w']==q['h']==204 and q['visible']>=92 for q in pair)
    assert a['gold']==0 and b['gold']>=12
    assert 1.86 < a['diameter']/b['diameter'] < 2.14
    assert 3.4 < a['orange']/b['orange'] < 4.6


def check(v):
    p = v.page
    g = p.locator
    note = lambda name: record(v, name)
    ui = g('.drone')
    large = v.w!=320

    def wait(leg,extra=''):
        g('.drone[data-leg="'+leg+'"]'+extra).wait_for(timeout=42000)

    def tap(action,key=None):
        selector = '.drone [data-'+action+']'
        p.wait_for_function('s=>!document.querySelector(s).disabled',arg=selector)
        if v.touch:
            # Hit the displayed button directly. Locator retries may scroll a
            # disabled control to the middle of an embedded viewport.
            b = g(selector).bounding_box()
            p.touchscreen.tap(b['x']+b['width']/2,b['y']+b['height']/2)
        elif key:
            p.keyboard.press(key)
        else:
            g(selector).click()

    assert not any('/play/' in f['url'] for f in v.weight('plaza'))
    if large:
        start(p)
    else:
        view(p)
    visit(p,SITE)
    if not large:
        view(p)
    initial = v.data['stand'] = pose(p)
    note('entry')
    assert '岩岸潮間帶' in g('#location').inner_text()
    assert g(ENTRY).inner_text()=='無人機取景'
    assert not any('/play/' in f['url'] for f in v.weight('coast')) and not stamp(p)
    if not v.data['software']:
        p.evaluate(WATCH)
    press(p,ENTRY)
    wait('ready')
    note('ready')
    modules = [f for f in v.weight('drone') if '/play/' in f['url']]
    assert len(modules)==1 and '/play/drone.min.js?' in modules[0]['url']
    load = v.data['district'] = {k:sum(q[k] for q in v.data['traffic'][1:]) for k in ('encoded','decoded')}
    assert load['encoded']<96*1024 and load['decoded']<320*1024
    tap('go','Enter')
    wait('takeoff')
    note('launch')
    wait('close')
    note('first')
    tap('snap','Space')
    assert '還沒對準' in ui.inner_text() and not stamp(p)
    note('away')
    if v.touch:
        b = g('.quad-stick').bounding_box()
        p.touchscreen.tap(b['x']+b['width']*.5,b['y']+9)
    else:
        p.keyboard.down('ArrowUp')
        p.wait_for_timeout(352)
        p.keyboard.up('ArrowUp')
    p.wait_for_function('!document.querySelector(".quad-task").innerText.includes("6.8 m")')
    note('steer')
    tap('pause','p')
    wait('paused')
    old = ui.inner_text()
    note('pause')
    settle(p)
    assert ui.inner_text()==old
    tap('go','p')
    wait('close')
    target(v)
    wait('close','[data-down][data-level][data-locked]')
    note('near')
    tap('snap','Space')
    wait('wide','[data-shots="1"]')
    note('wide')
    tap('snap','Space')
    assert '要升到 6 m' in ui.inner_text() and ui.get_attribute('data-shots')=='1'
    note('wrong-height')
    if v.w==390:
        tap('look')
        wait('wide',':not([data-down])[data-steady]')
        note('chase')
        tap('look')
        wait('wide','[data-down]')
    tap('alt','e')
    wait('wide','[data-down][data-locked][data-level][data-height="6.0"]')
    note('far')
    tap('snap','Space')
    wait('pair','[data-shots="2"]')
    p.wait_for_function('!document.querySelector(".drone [data-go]").disabled')
    note('pair')
    photos(v)
    assert not stamp(p)
    tap('go','Enter')
    wait('home','[data-steady]')
    tap('snap','Space')
    assert '還沒到浮臺' in ui.inner_text() and not stamp(p)
    note('late')
    tap('alt','q')
    target(v)
    wait('home','[data-level][data-locked]')
    note('lock')
    tap('snap','Space')
    wait('land')
    note('land')
    assert not stamp(p)
    wait('done')
    p.wait_for_function('!document.querySelector(".drone [data-go]").disabled')
    assert stamp(p)==[SEAL] and '9 m²' in ui.inner_text() and '36 m²' in ui.inner_text()
    note('award')
    for place, value in [(SITE,'2'),('ecosystem-alpine','0'),('aviation-terminal','0')]:
        assert g('#city-map-content [data-place-id='+place+']').first.get_attribute('data-lamp') == value
    tap('leave','Escape')
    g('.island-game').wait_for(state='detached')
    settle(p)
    assert p.evaluate("document.activeElement.id==='play-drone'")
    restored = v.data['restored'] = pose(p)
    assert initial == restored
    note('restored')
    if not v.data['software']:
        read_probe(v)
    v.weight('exit')
    events = p.evaluate('crossings')
    assert next(x['study'] for x in events if x['phase']=='study' and x['id']=='drone') > 0
    assert any(x['phase']=='study-close' and x['id']=='drone' and x['study']==0 for x in events)
    for key,action,label in [('estuary','回到河口','河口'),('nearshore','往近岸淺海','近岸淺海')]:
        press(p, '#city-place-toggle')
        q = p.get_by_role('button', name=action, exact=True).first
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
    assert v.data['seals']==['✓ 海岸航拍 · 無人機取景']
    v.shot('passport')
    press(p, '.pp-book')
    back = '.pp-go[data-return="'+SEAL+'"]'
    g(back).wait_for()
    assert '岩岸潮間帶' in g(back).get_attribute('aria-label')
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
