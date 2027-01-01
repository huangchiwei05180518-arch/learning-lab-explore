"""Walk through each plaza door and return, including retained exhibit state."""
from slit_choice import predict
import argparse
import json
from contextlib import nullcontext
import os
import shutil
from pathlib import Path

from browser import (capture, choose, new_page, plaza, pose, resources, server, settle,
                     sync_playwright, visible_controls, ROOMS)
from crossings import INSTRUMENT, stride, transitions
from metro import push
from shuttle import wait_area


def near(page, text):
    page.wait_for_function("""label=>{
       const b=document.querySelector('#near-action');
       return !b.hidden&&b.innerText===label;
    }""",arg=text)
    guided=pose(page)['room'] in ROOMS and page.locator('#view-poster').is_hidden()
    assert page.locator('#building-visit').is_visible()==guided
    assert page.locator('#building-use').is_hidden()
    visible_controls(page)


def test_lab(page,snap):
    push(page,'#near-action')
    predict(page)
    for mode in ('single','double'):
        push(page,'[data-slit-mode="'+mode+'"]')
        assert page.locator('[data-slit-mode="'+mode+'"]').get_attribute('aria-pressed')=='true'
    push(page,'#lab-fire')
    page.wait_for_function("!document.querySelector('#lab-count').innerText.startsWith('0 ')")
    push(page,'#lab-fire')
    count=page.locator('#lab-count').inner_text()
    snap('hits')
    push(page,'[data-city-reader]')
    page.frame_locator('.city-diagram-frame').locator('main#diagram .slits-board').wait_for()
    push(page,'#close-exhibit')
    push(page,'#lab-screenshot')
    assert page.locator('.lab-capture img').evaluate('i=>i.decode().then(()=>i.naturalWidth>0)')
    push(page,'#close-exhibit')
    assert count==page.locator('#lab-count').inner_text()
    assert page.locator('[data-slit-mode="double"]').get_attribute('aria-pressed')=='true'
    snap('hits-restored')
    push(page,'#lab-exit')
    return count


def test_museum(page,snap=None):
    push(page,'#near-action')
    page.locator('.ribbon-trace-action').wait_for()
    assert '迴帶' in page.locator('#exhibit-title').inner_text()
    for text in ('相對側','回到起點'):
        push(page,'.ribbon-trace-action')
        page.wait_for_function("t=>document.querySelector('.ribbon-trace-status').innerText.includes(t)",arg=text)
    if snap:
        snap('return-edge')
    page.locator('#exhibit-body details summary').first.click()
    assert page.locator('#exhibit-body details[open] p').first.is_visible()
    push(page,'#close-exhibit')


def test_art(page,snap):
    before=page.locator('#world').screenshot()
    push(page,'#near-action')
    slider=page.locator('#city-shadow-distance')
    slider.wait_for()
    assert slider.input_value()=='3'
    assert '美術館' in page.locator('#exhibit-hall').inner_text()
    slider.focus()
    page.keyboard.press('ArrowLeft')
    assert slider.input_value()=='2'
    assert page.locator('#city-shadow-measurement').inner_text()=='3 格'
    snap('shadow-reading')
    push(page,'#close-exhibit')
    snap('large')
    assert before!=page.locator('#world').screenshot()


def tour(browser,url,width,dest,software=False):
    errors=[]
    height={320:568,390:844}.get(width,900)
    page=new_page(browser,url,width,errors,2 if width==390 and not software else 1,INSTRUMENT,height=height)
    page.set_default_timeout(65000)
    page.locator('#viewer').scroll_into_view_if_needed()
    record=dict(url=page.url,source=page.locator('#island-version').get_attribute('href'),width=width,height=height,
                software=software,touch=width<600,physical=False,browser=browser.version,steps=[],errors=errors)
    def snap(name):
        capture(page,dest,f'{width}-{name}')
        record['steps'].append(dict(view=name,at=pose(page),location=page.locator('#location').inner_text()))
    visible_controls(page)
    snap('plaza')
    assert not any('campus-room.js' in r['url'] for r in resources(page))
    for id,name,action in zip(ROOMS,('物理實驗樓','博物館','美術館'),('操作雙縫實驗','近看《迴帶》','試皮影')):
        push(page,f'#markers [data-go="{id}"]')
        wait_area(page,id)
        near(page,action)
        assert name in page.locator('#location').inner_text()
        assert page.locator('#return-to-entry').inner_text()=='出館'
        marker=page.locator(f'#city-map-content [data-place-id="{id}"]')
        assert marker.get_attribute('data-visited')=='true'
        here=pose(page)
        assert here['room']==id
        assert page.locator('#city-flight-toggle').is_hidden()
        snap(id)
        if id=='physics':
            count=test_lab(page,snap)
            record['hits']=count
        elif id=='museum':
            test_museum(page,snap)
        else:
            test_art(page,snap)
        assert here==pose(page)
        near(page,action)
        push(page,'#return-to-entry')
        near(page,'進入'+name)
        outside=pose(page)
        assert not outside['room'] and outside['z']>0
        assert not page.locator('#viewer .trail-pin:visible').count()
        snap('door-'+id)
        # Cross with unmodified movement events in both directions.
        page.locator('#world').focus()
        page.keyboard.down('w')
        try:
            # Indoor coordinates are independent of the plaza. Stop on
            # the actual scene boundary, even after relocating a door.
            page.wait_for_function("""id=>{
              window.dispatchEvent(new PageTransitionEvent('pagehide'));
              return JSON.parse(sessionStorage.getItem('knowledge-city-place-v1')).room===id;
            }""",arg=id,timeout=35000)
        finally:
            page.keyboard.up('w')
        wait_area(page,id)
        if pose(page)['z']> -1.24:
            stride(page,'w',-1.24)
        near(page,action)
        assert pose(page)['room']==id
        assert page.evaluate("performance.getEntriesByType('navigation').length===1")
        if id=='physics':
            push(page,'#near-action')
            assert page.locator('#lab-count').inner_text()==count
            push(page,'#lab-exit')
        if id=='art-gallery':
            push(page,'#near-action')
            assert page.locator('#city-shadow-distance').input_value()=='2'
            push(page,'#close-exhibit')
        stride(page,'s',.26)
        assert not pose(page)['room']
        plaza(page)
        print('OK',width,id,'operate, return to pose, cross door and retain state',flush=True)
    visits=page.evaluate('crossings')
    transitions(visits)
    assert page.evaluate('!assets.overlap&&!assets.maps')
    # The open door retains the same room when stepping straight back in.
    assert [m['id'] for m in visits if m['phase']=='ready']==list(ROOMS)
    peak=max(r['total'] for r in visits)
    assert peak<=24*1024**2
    assert not errors,errors
    print('OK',width,'three rooms share one lazy import, peak bytes',peak,'software',software,flush=True)
    if dest:
        record.update(passed=True,peak=peak,marks=visits)
        (dest/f'{width}-rooms.json').write_text(json.dumps(record,ensure_ascii=False,indent=2))
    page.close()


def street(browser,url,width,dest):
    errors=[]
    page=new_page(browser,url,width,errors,2 if width==390 else 1,INSTRUMENT)
    push(page,'#walk')
    page.locator('#viewer').scroll_into_view_if_needed()
    if width<600:
        for _ in range(32):
            if pose(page)['room']:
                break
            push(page,'[data-key="up"]')
    else:
        stride(page,'w',-1)
    wait_area(page,'physics')
    near(page,'操作雙縫實驗')
    push(page,'#return-to-entry')
    # The pool separates the plaza's main axis. Use the promenade
    # across the front of the doors, clear of the sundial.
    stride(page,'w',2.56)
    for x,id,name in [(0,'art-gallery','美術館'),(8,'museum','博物館')]:
        # This is one walk across the foreground of the three doors.
        stride(page,'d',x-.37)
        near(page,'進入'+name)
        capture(page,dest,f'{width}-walk-{id}')
        push(page,'#near-action')
        wait_area(page,id)
        assert pose(page)['room']==id
        if width<600:
            for _ in range(9):
                if not pose(page)['room']:
                    break
                push(page,'[data-key="down"]')
        else:
            stride(page,'s',.5)
        assert not pose(page)['room'] and abs(pose(page)['x']-x)<1
    plaza(page)
    assert not errors,errors
    page.close()
    print('OK',width,'walk from plaza to lab then along the same street to the other doors',flush=True)


def failures(browser,url,width):
    errors=[]
    page=new_page(browser,url,width,errors,2 if width==390 else 1,INSTRUMENT)
    pattern='**/city/architecture/campus-room.js*'
    retry='#street-load button'
    page.route(pattern,lambda r:r.abort())
    choose(page,'art-gallery')
    page.locator(retry).wait_for()
    page.locator('#view-poster').wait_for()
    assert page.locator('#view-poster').evaluate('p=>p.decode().then(()=>p.naturalWidth>0)')
    assert page.locator('#world').is_hidden()
    assert '3D 未載入' in page.locator('#street-load').inner_text()
    # Failed rooms do not count as successful entries.
    assert not page.locator('#city-map-content [data-place-id="art-gallery"]').get_attribute('data-visited')
    push(page,'#near-action')
    page.locator('#city-shadow-distance').wait_for()
    push(page,'#close-exhibit')
    assert len(errors)==1 and 'net::ERR_FAILED' in errors[0],errors
    errors.clear()
    page.unroute(pattern)
    restored=pose(page)
    assert page.locator(retry).inner_text()=='原地重試'
    push(page,retry)
    wait_area(page,'art-gallery')
    assert restored==pose(page)
    assert page.evaluate("performance.getEntriesByType('navigation').length===1")
    assert page.locator('#world').is_visible()
    page.locator('#world').evaluate("c=>c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()")
    page.locator('#world').wait_for(state='hidden')
    push(page,'#near-action')
    page.locator('#city-shadow-distance').wait_for()
    push(page,'#close-exhibit')
    push(page,'#plaza')
    assert page.locator('#location').inner_text()=='中央廣場'
    assert not errors,errors
    page.close()

    # A direct experiment waits for its own module with the door and exit
    # available. Only the actions of a ready lab may replace this stage.
    delayed = new_page(browser, url, width, errors, 2 if width == 390 else 1)
    held = []
    module = '**/city/architecture/quantum-interior.js*'
    delayed.route(module, lambda r: held.append(r))
    with delayed.expect_request(module):
        delayed.goto(url+'?exhibit=double-slit', wait_until='domcontentloaded')
    loading = delayed.locator('#street-load.pending')
    loading.wait_for()
    assert '量子實驗室' in loading.inner_text()
    assert delayed.locator('#plaza').is_visible()
    assert delayed.locator('#city-lab').is_hidden()
    assert delayed.locator('#near-action').is_hidden()
    origin = delayed.evaluate('performance.timeOrigin')
    for _ in range(100):
        if held:
            break
        delayed.wait_for_timeout(20)
    assert len(held) == 1
    held.pop().continue_()
    delayed.locator('#lab-forecast').wait_for()
    assert delayed.locator('#street-load').is_hidden()
    assert delayed.evaluate('performance.timeOrigin') == origin
    assert not errors, errors
    delayed.close()

    # A missing room still offers the same material at the bookmarked experiment.
    page=new_page(browser,url,width,errors)
    page.route(pattern,lambda r:r.abort())
    page.goto(url+'?exhibit=double-slit',wait_until='domcontentloaded')
    page.locator('#exhibit[open]').wait_for()
    assert '3D 未載入' in page.locator('#exhibit-title').inner_text()
    assert page.locator('#exhibit-body [data-city-article]').count()>=1
    push(page,'#close-exhibit')
    option = page.locator('#near-action')
    assert option.inner_text() == '開啟雙縫備援'
    if width < 600:
        assert option.evaluate("""el=>{
          const tag=getComputedStyle(el,'::before');
          return tag.content.includes('互動') && tag.color===getComputedStyle(el).color &&
            el.scrollWidth<=el.clientWidth+1 && el.scrollHeight<=el.clientHeight+1;
        }""")
    assert '原地重試' in page.locator('#walking-cue').inner_text()
    push(page,'#near-action')
    page.locator('#exhibit[open]').wait_for()
    push(page,'#close-exhibit')
    push(page,'#return-to-entry')
    page.locator('#world').wait_for()
    assert not pose(page)['room']
    assert len(errors)==1 and 'net::ERR_FAILED' in errors[0],errors
    page.close()
    print('OK',width,'blocked gallery and direct lab imports, same-page reading, retry and GL loss',flush=True)


def bookmarks(browser,url,width):
    errors=[]
    page=new_page(browser,url,width,errors)
    for exhibit,room,check in [('double-slit','physics','#city-lab'),('museum-ribbon','museum','.ribbon-trace-action'),
                              ('museum-shadow','museum','#city-shadow-distance')]:
        page.goto(url+'?exhibit='+exhibit,wait_until='domcontentloaded')
        page.locator(check).wait_for()
        wait_area(page,room)  # the matching hall must also be behind the open reader
        if exhibit=='museum-shadow':
            assert '博物館' in page.locator('#exhibit-hall').inner_text()
        push(page,'#lab-exit' if room=='physics' else '#close-exhibit')
        wait_area(page,room)
        assert pose(page)['room']==room
        if exhibit=='museum-shadow':
            near(page,'試皮影')
        plaza(page)
    # The entry points remain distinct even with identical local coordinates.
    for id,key in [('physics','physics-lab'),('museum','museum'),('art-gallery','art-gallery')]:
        page.goto(url+'?place='+key,wait_until='domcontentloaded')
        wait_area(page,id)
        assert pose(page)['room']==id
    page.go_back(wait_until='domcontentloaded')
    wait_area(page,'museum')
    assert not errors,errors
    page.close()
    print('OK',width,'3 original exhibit URLs, 3 room links and browser back',flush=True)



def flat(browser,url,width,dest=None):
    page=browser.new_page(viewport={'width':width,'height':844},is_mobile=width<600,has_touch=width<600,
                          device_scale_factor=2 if width==390 else 1,locale='zh-TW')
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
    page.route('**/city/{walk,walk.min}.js*',lambda request:request.abort())
    page.goto(url)
    page.wait_for_function("document.querySelector('.city-title > p').textContent.includes('開啟地圖直達')")
    home=page.locator('#view-poster')
    destinations=[*ROOMS,'island-station','island-sports','shuttle-old','shuttle-plaza','shuttle-shops',
                  'metro-centre','metro-campus']
    for id in destinations:
        choose(page,id)
        assert page.locator('#world').is_hidden() and home.is_visible()
        assert home.evaluate('p=>p.decode().then(()=>p.naturalWidth>0&&p.alt.length>0)')
        assert page.locator('#rail-action').is_hidden() and page.locator('#rail-direction').is_hidden()
        assert page.locator('#return-to-entry').is_hidden()
        if id in ['art-gallery','metro-centre','island-sports','shuttle-shops']:
            capture(page,dest,f'{width}-flat-{id}')
        if id in ROOMS:
            push(page,'#near-action')
            page.locator('#exhibit[open]').wait_for()
            if id=='physics':
                assert '3D 未載入' in page.locator('#exhibit-title').inner_text()
            if id=='museum':
                assert '迴帶' in page.locator('#exhibit-title').inner_text()
            if id=='art-gallery':
                page.locator('#city-shadow-distance').wait_for()
            push(page,'#close-exhibit')
        else:
            push(page,'#city-place-toggle')
            assert '圖文' in page.locator('#city-place-controls').inner_text()
            push(page,'button[aria-label="關閉觀察選單"]')
        push(page,'#plaza')
        assert page.locator('#location').inner_text()=='中央廣場'
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    assert not errors,errors
    page.close()
    print('OK',width,len(destinations),'posters, local fallback reading and plaza without 3D module',flush=True)



if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--width',type=int,default=390)
    parser.add_argument('--captures',type=Path)
    parser.add_argument('--url')
    parser.add_argument('--software',action='store_true')
    parser.add_argument('--recovery',action='store_true')
    parser.add_argument('--links',action='store_true')
    parser.add_argument('--street',action='store_true')
    parser.add_argument('--flat',action='store_true')
    args=parser.parse_args()
    flags=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']
    if args.software:
        flags.append('--disable-webgl')
    with (nullcontext(args.url) if args.url else server()) as base,sync_playwright() as driver:
        with driver.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'),args=flags) as b:
            if args.flat:
                flat(b,base,args.width,args.captures)
            elif args.recovery:
                failures(b,base,args.width)
            elif args.street:
                street(b,base,args.width,args.captures)
            elif args.links:
                bookmarks(b,base,args.width)
            else:
                tour(b,base,args.width,args.captures,args.software)
