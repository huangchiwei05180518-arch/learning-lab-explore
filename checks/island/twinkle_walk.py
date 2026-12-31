"""Walk up to the actual west plate, measure, reopen in the same telescope,
walk to the meridian, and return via the earned passport stamp. No game state writes."""
from browser import pose,settle,act
from window_route import start,enter,capture,next_stop
from campus import press,view
from landing_walk import stamp
from visit_receipt import test_visit
from observatory import date,stage
from urllib.parse import urljoin

SEAL='sky-twinkle'
MOVIE='assets/space/star_twinkle_hybrid_v4.mp4'
CAPTIONS=MOVIE[:-4]+'.zh-Hant.vtt'


def media(v):
    return [urljoin(v.data['url'],part) for part in (MOVIE,CAPTIONS)]


def measure_now(p):
    p.locator('.tw-film video').wait_for()
    press(p,'#tw-start')
    ready(p)


# CSS pixels read from the 1280 x 900, 390 x 844, and embedded 320 x 568
# entry frames. Deliberately use the real ray picker, not a model-space hook.
PLATE={1280:(367,478),390:(84,414),320:(87,220)}


def close(p):
    if p.viewport_size['width']==1280:p.keyboard.press('Escape')
    else:press(p,'#close-exhibit')
    p.locator('#tw-save').wait_for(state='detached',timeout=4500)
    settle(p)
    assert not p.evaluate("performance.getEntriesByName('island:residency').at(-1).detail.some(x=>x.id==='twinkle')")


def sky(p):
    return p.evaluate("""()=>{
      const q=s=>document.querySelector(s);
      return {site:q('#sky-site').value,lat:q('#sky-latitude').value,
        bearing:q('.city-sky-bearing').innerText,pin:q('.sky-compare').textContent,
        time:q('.city-sky-time summary').innerText,selected:q('#sky-target').value,
        phase:q('.sky-moon-info').innerText,polaris:q('#sky-polaris').innerText};
    }""")


def edge(p,high):
    a=p.locator('#tw-air')
    if p.viewport_size['width']<600:
        r=a.bounding_box()
        p.touchscreen.tap(r['x']+(r['width']-3 if high else 3),r['y']+r['height']/2)
    else:
        a.focus();p.keyboard.press('End' if high else 'Home')
    assert a.input_value()==('4' if high else '0')


def ready(p):
    p.locator('#exhibit[open] #tw-save').wait_for(timeout=27000)
    p.wait_for_function("document.querySelector('#tw-field')?.children.length>0",timeout=27000)
    assert not p.locator('video').count()


def shot(v,tag):
    p=v.page
    r=p.evaluate("""()=>{
      const e=document.querySelector('#exhibit'),bad=[],q=s=>e.querySelector(s);
      for (const b of e.querySelectorAll('button:not([hidden]),input,#tw-note,#tw-reading,#tw-star')){
        const r=b.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
        if(!b.contains(hit)||r.left<0||r.top<0||r.right>innerWidth+.5||r.bottom>innerHeight+.5
          ||b.scrollWidth>b.clientWidth+1||b.matches('button,input')&&r.height<43.9)
          bad.push([b.id||b.innerText,hit?.id,r.toJSON()]);
      }
      return {bad,title:q('#tw-star').innerText,where:q('#tw-where').textContent,
        points:q('#tw-field').children.length,level:q('#tw-level').innerText,
        exposure:q('#tw-times [aria-pressed=true]').textContent,range:q('#tw-reading').innerText,
        feedback:q('#tw-note').innerText,overflow:e.scrollWidth-e.clientWidth,
        y:q('#tw-save').getBoundingClientRect().bottom,scroll:e.scrollTop};
    }""")
    v.shot(tag)
    v.data.setdefault('readings',{})[tag]=r
    assert not r['bad'] and r['overflow']<2 and r['scroll']==0,r
    print(v.w,tag,r['title'],r['level'],r['exposure'],r['range'],flush=True)
    return r


def walk(v):
    p=v.page;g=p.locator
    p.set_default_timeout(48000)
    full=v.w!=320
    plaza=v.weight('plaza')
    if full:start(p)
    else:view(p)
    enter(p,'observatory','sky')
    if not full:view(p)
    assert capture(v,'entry')['control']=='studySky'
    initial=v.data['start']=pose(p)
    arrival=v.weight('deck')
    assert not any('/sky-twinkle.' in f['url'] or '/hyg-v41' in f['url'] for f in plaza+arrival)
    assert not stamp(p)
    xy=v.data['tap']=PLATE[v.w]
    if v.touch:p.touchscreen.tap(*xy)
    else:p.mouse.click(*xy)
    measure_now(p)
    first=shot(v,'meter')
    assert first['points']>0 and first['range']=='本次 90.3%–106.3%'
    files=v.weight('meter',media=media(v))
    assert any('/sky-twinkle.min.js' in f['url'] for f in files)
    assert any('/short-lesson.min.js' in f['url'] for f in files)
    press(p,'#tw-motion')
    assert g('#tw-motion').inner_text()=='慢放'
    press(p,'#tw-save')
    assert g('#tw-save').is_disabled() and not stamp(p)
    shot(v,'first')
    edge(p,False)
    assert shot(v,'calm')['range']=='本次 100.0%–100.0%'
    press(p,'#tw-times [data-ms="500"]')
    assert '兩項都改了' in shot(v,'both')['feedback']
    assert g('#tw-save').is_disabled() and not stamp(p)
    press(p,'#tw-times [data-ms="20"]')
    press(p,'#tw-save')
    assert '16.0 → 0.0' in shot(v,'result')['feedback']
    assert stamp(p)==[SEAL]
    close(p)
    assert pose(p)==initial
    press(p,'#city-place-toggle')
    g('#tw-card').wait_for()
    settle(p)
    b=g('#tw-card').bounding_box()
    assert b['y']+b['height']<=p.viewport_size['height']+1,b
    v.shot('card')
    press(p,'#tw-card')
    measure_now(p)
    assert '16.0 → 0.0' in shot(v,'from-card')['feedback']
    assert g('#tw-motion').inner_text()=='慢放'
    close(p)
    assert g('#tw-card').is_visible() and pose(p)==initial
    press(p,'[aria-label="關閉觀察選單"]')
    g('#city-place-controls').wait_for(state='hidden')
    assert not any(f['transfer'] and f['url'] not in media(v) for f in v.weight('card',media=media(v)))
    act(p,'e')
    g('#sky-site').wait_for()
    p.wait_for_function("document.querySelector('#sky-target')?.disabled===false")
    stage(p);v.shot('scope')
    assert g('#sky-site').input_value()=='equator'
    press(p,'#sky-pin')
    g('#sky-site').select_option('sydney')
    g('#sky-polaris').filter(has_text='地平線下').wait_for()
    date(p,'2026-12-28T11:00')
    press(p,'.city-sky-time summary')
    g('#sky-target').select_option('Canopus')
    settle(p)
    previous=v.data['scope']=sky(p)
    v.shot('sydney')
    v.weight('scope')
    phases=v.data['traffic']
    assert not any('space-lesson.' in f['url'] for r in phases for f in r['files'])
    size=v.data['skyWithZoom']=sum(f['encoded'] for r in phases[1:] for f in r['files']
        if f['transfer'] and f['url'] not in media(v))
    # Fullscreen enters a common street first. Count the complete zone from
    # the embedded view, which does not also start the adjacent physics block.
    if not full:assert size<=96*1024,size
    press(p,'#tw-scope')
    ready(p)
    assert '雪梨' in g('#tw-place').inner_text()
    assert '老人星' in g('#tw-star').inner_text()
    assert '2026-12-28 11:00' in g('#tw-where').text_content()
    edge(p,True);press(p,'#tw-save')
    press(p,'#tw-times [data-ms="500"]')
    press(p,'#tw-save')
    assert '32.2 → 10.6' in shot(v,'exposure')['feedback']
    assert stamp(p)==[SEAL]
    press(p,'#tw-save')
    assert g('#tw-save').inner_text()=='記下這次'
    assert g('#tw-air').input_value()=='4'
    close(p)
    v.data['resumed']=sky(p)
    assert v.data['resumed']==previous
    # Focusing Canopus can finish fetching the optional faint-star catalogue
    # after the scope snapshot. Only count it once, wherever it arrived.
    repeat=[f for f in v.weight('repeat') if f['transfer']]
    assert all(f['url'].endswith('/hyg-v41-faint.bin') for f in repeat),repeat
    assert sum(f['url'].endswith('/hyg-v41-faint.bin') and bool(f['transfer'])
               for phase in phases for f in phase['files'])<=1
    v.data['skyWithZoom']+=sum(f['encoded'] for f in repeat)
    if not full:assert v.data['skyWithZoom']<=96*1024,v.data['skyWithZoom']
    v.shot('resume')
    press(p,'.city-study-return')
    g('#city-study-controls').wait_for(state='hidden')
    settle(p)
    assert pose(p)==initial
    capture(v,'restored')
    next_stop(p,'observatory',1)
    assert capture(v,'desk')['control']=='skyLight'
    next_stop(p,'observatory',2)
    assert capture(v,'north')['control']=='studyNorth'
    press(p,'#plaza')
    p.wait_for_function("""()=>document.querySelector('#location').innerText==='中央廣場'&&
      !document.querySelector('#viewer[data-glide]')&&
      !performance.getEntriesByName('island:residency').at(-1).detail.some(r=>r.lod==='near')""")
    settle(p)
    assert not capture(v,'plaza')['near']
    v.weight('back')
    if full:
        press(p,'#city-map-toggle');press(p,'#city-map [data-passport]')
    else:press(p,'.island-tools [data-passport]')
    g('[data-seal="'+SEAL+'"]').wait_for()
    v.data['seals']=g('[data-seal]').all_inner_texts()
    assert v.data['seals']==['✓ 星空觀測 · 星星眨眼']
    v.shot('passport')
    press(p,'.pp-book')
    back='.pp-go[data-return="'+SEAL+'"]'
    g(back).wait_for()
    assert '觀月台星光測量板' in g(back).get_attribute('aria-label')
    v.shot('stamp')
    press(p,back)
    ready(p)
    reentry=shot(v,'revisit')
    assert '雪梨' in reentry['where'] and stamp(p)==[SEAL]
    close(p)
    assert pose(p)==initial
    capture(v,'again')
    v.weight('passport')
    v.peak()


if __name__=='__main__':test_visit(walk)
