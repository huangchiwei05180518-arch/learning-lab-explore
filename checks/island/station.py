"""The real visitor controls, bookmarks, history lesson and 3D loss."""
import argparse
import os
from pathlib import Path
import shutil
from browser import (new_page, server, sync_playwright, choose, act, follow, GUIDE, USE,
                     capture, visible_controls, pose, settle, plaza, resources, check_arrival)
from crossings import INSTRUMENT, stride
from shuttle import wait_area
from metro import button, push, CLOSE, MENU, ACTION

STATION='island-station'
TITLE='知識島嶼站'
OLD='old-taichung-station'


def retired(page):
    assert not page.locator('[id^="geo-"]').count()
    assert all(not any(s in row['url'] for s in ('/geography','train-scenery','/taichung-station',
                '/old-taichung-station','central-rail','rail-geography-scene','rail-geography-route',
                '/counties.js','/taichung-districts')) for row in resources(page))
    assert not any(s in page.locator('body').text_content()
                   for s in ('往彰化','臺中車站','舊站前','臺中到彰化','扇形車庫','轉車臺','轉車台'))


def blocked_takeoff(page):
    """Inside the station, rejected flight keys must leave the controls in view."""
    assert page.locator('#city-flight-toggle').is_hidden()
    page.locator('#world').focus()
    settle(page)
    before=pose(page),page.evaluate('scrollY')
    page.evaluate("""()=>{
        window.rejectedFlight=[];
        const check=e=>{
            if(e.code!=='Space')return;
            rejectedFlight.push(e.defaultPrevented);
            if(rejectedFlight.length===2)window.removeEventListener('keydown',check);
        };
        window.addEventListener('keydown',check);
    }""")
    page.keyboard.press('Space')
    page.keyboard.press('Space')
    settle(page)
    assert page.evaluate('rejectedFlight')==[True,True]
    assert (pose(page),page.evaluate('scrollY'))==before
    visible_controls(page)


def tour(browser,url,width,dest=None,software=False):
    errors=[]
    page=new_page(browser,url,width,errors,2 if width==390 else 1,INSTRUMENT)
    choose(page,STATION,'rail')
    page.locator('#viewer').scroll_into_view_if_needed()
    current_url=page.url
    def shot(label):
        settle(page)
        assert page.url==current_url
        visible_controls(page)
        capture(page,dest,f'{width}-{label}')
        assert not errors,errors
    def arrive(i):
        follow(page)
        check_arrival(page,STATION,i)
        shot(str(i))
    assert TITLE in page.locator('#location').inner_text()
    assert '往接駁站' in page.locator(USE).inner_text()
    shot('entry')
    for i,key in enumerate(('isleOffice','isleTicket',None,'isleGate0',None,None),1):
        arrive(i)
        if i==1 and width>=600:
            blocked_takeoff(page)
        if not key:
            continue
        assert page.locator(USE).get_attribute('data-equipment')==key
        old=page.locator('#world').screenshot()
        act(page,'e')
        shot(str(i)+'-use')
        assert old!=page.locator('#world').screenshot(),key
        if i==2:
            before=pose(page),page.locator(USE).inner_text(),page.locator(GUIDE).inner_text()
            push(page,'#city-place-toggle')
            panel=page.locator(MENU)
            assert TITLE in panel.inner_text() and '站前找三處' in panel.inner_text()
            assert '金屬折頂下的站徽' in panel.inner_text()
            push(page,MENU+' summary')
            assert '轉乘接駁車' in panel.inner_text()
            if dest:
                page.screenshot(path=dest/f'{width}-observe.png')
            push(page,MENU+' button:has-text("繼續走動")')
            assert before==(pose(page),page.locator(USE).inner_text(),page.locator(GUIDE).inner_text())
            assert page.evaluate("document.activeElement.id")== 'world'
            shot('resume')
    east=pose(page)
    # A visitor can move freely on the apron but cannot walk through the car.
    assert page.locator(ACTION).inner_text()=='上車'
    for n,target in enumerate(('體育館站','大廳月台','西側月台','大廳月台','西側月台')):
        button(page,'上車')
        assert page.locator('#plaza').is_hidden() and page.locator(GUIDE).is_hidden()
        assert page.locator('#world').get_attribute('aria-label').startswith('島內線')
        if target=='西側月台':
            push(page,'#rail-direction')
        assert target in page.locator('#rail-live').inner_text()
        shot(f'seat-{n}')
        button(page,'發車')
        if n==0:
            page.wait_for_function("document.querySelector('#rail-live').innerText.includes('行駛中')")
            page.wait_for_timeout(1830)
            shot('curve')
        page.wait_for_function("document.querySelector('#rail-action').innerText==='下車'")
        assert target in page.locator('#location').inner_text()
        button(page,'下車')
        shot(f'stop-{n}')
        if n==0:
            assert abs(pose(page)['z']-4.19)<.01 and abs(pose(page)['x']+45.185)<.01
            assert page.locator(GUIDE).inner_text()=='出站去體育館'
        else:
            assert page.locator(GUIDE).inner_text()=='沿通廊回大廳'
        if n==1:
            assert abs(pose(page)['x']-east['x'])<.01
    assert pose(page)['x']<east['x']-25
    # Walk back instead of taking another trip, then call the car from the
    # other stop. The alighting yaw is north and the gate corridor stays clear.
    stride(page,'d',east['x']-.46)
    settle(page)
    assert page.locator(ACTION).inner_text()=='候車'
    button(page,'候車')
    page.wait_for_function("document.querySelector('#rail-action').innerText==='上車'")
    shot('called')
    arrive(7);arrive(8)
    assert page.locator(USE).get_attribute('data-equipment')=='toShuttle'
    assert page.evaluate("crossings.filter(r=>r.id==='rail'&&r.phase==='request').length")==1
    assert not page.evaluate("assets.overlap")
    retired(page)
    plaza(page)
    assert not page.evaluate('assets.maps')
    assert not errors,errors
    print('OK',width,'software' if software else 'WebGL','3 devices, observation+resume, 5 trips, walk back, call, plaza',flush=True)
    page.close()


def links(browser,url,width,dest=None):
    errors=[]
    page=new_page(browser,url+'?place='+OLD,width,errors,2 if width==390 else 1)
    page.evaluate("""()=>sessionStorage.setItem('knowledge-island:first-route:visited',
       JSON.stringify(['old-taichung-station','physics']))""")
    for address in ('?place='+OLD,'?world=central&point=3360','?world=central&point='+OLD,'?rail-tour=1',
                    '/knowledge-island/rail-geography.html?county=N','?exhibit='+OLD,'?exhibit='+STATION):
        page.goto(url.rsplit('/',1)[0]+address if address.startswith('/') else url+address)
        wait_area(page,'rail')
        assert OLD not in page.url and STATION in page.url and 'world=' not in page.url,page.url
        assert TITLE in page.locator('#location').inner_text()
        for key in ('physics',STATION):
            item=page.locator(f'#city-map-content [data-place-id="{key}"]').first
            assert item.get_attribute('data-visited')=='true',key
        assert not page.locator('#city-map-content [data-place-id="'+OLD+'"]').count()
        if 'exhibit' in address:
            assert '站前找三處' in page.locator(MENU).inner_text()
            push(page,CLOSE)
        retired(page)
        assert not errors,errors
    push(page,'#city-place-toggle')
    with page.expect_navigation():
        page.locator(MENU+' a[href*="found-guide-knowledge-city"]').click()
    result=page.locator('#found-guide-knowledge-city')
    result.wait_for()
    assert '知識島嶼' in result.inner_text()
    icon='link[rel="icon"][href^="data:image/svg+xml,"]'
    assert page.locator(icon).count()==1
    if dest:
        dest.mkdir(exist_ok=True,parents=True)
        page.screenshot(path=dest/f'{width}-search.png')
    root=url.rsplit('/',1)[0]
    page.goto(root+'/knowledge-island/landmark.html?place=changhua-roundhouse')
    page.wait_for_url('**/knowledge-island/world.html?county=N*')
    page.wait_for_function("document.querySelector('#world-county')?.value==='N'")
    assert '扇形車庫' not in page.locator('body').inner_text()
    # Pages is mounted below the host root. Chromium's implicit request
    # for /favicon.ico would reach a different site and return a 404.
    assert page.locator(icon).count()==1
    page.goto(root+'/knowledge-island/world.html')
    page.locator('#world-county').select_option('B')
    history=page.locator('#world-status a[href*="landmark.html?place='+OLD+'"]')
    assert history.count()==1
    history.click()
    page.locator('#title:text-is("舊臺中車站")').wait_for()
    assert page.locator(icon).count()==1
    page.get_by_role('button',name='中央鐘塔').click()
    assert '翼樓' in page.locator('#result').inner_text()
    page.locator('.actions summary').click()
    lesson=page.locator('.actions:has(summary)')
    assert all(token in lesson.inner_text() for token in ('1905','1917','2016','文化資產'))
    assert page.locator('img[src*="station-history"]').evaluate("im=>im.decode().then(()=>im.naturalWidth>0)")
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    if dest:
        page.screenshot(path=dest/f'{width}-history.png',full_page=True)
    page.locator('#related').click()
    wait_area(page,'rail')
    assert TITLE in page.locator('#location').inner_text()
    assert not errors,errors
    print('OK',width,'old place, world and exhibit links, atlas, search, old visit and history',flush=True)
    page.close()


def recovery(browser,url,width,dest=None):
    errors=[]
    page=new_page(browser,url,width,errors,2 if width==390 else 1,INSTRUMENT)
    pattern='**/city/architecture/station-coach.js*'
    page.route(pattern,lambda r:r.abort())
    choose(page,STATION)
    page.locator('#street-load button').wait_for()
    assert len(errors)==1 and 'net::ERR_FAILED' in errors[0],errors
    errors.clear()
    assert page.locator(GUIDE).is_hidden() and page.locator(USE).is_hidden()
    push(page,'#city-place-toggle')
    assert '站前找三處' in page.locator(MENU).inner_text()
    push(page,CLOSE)
    page.unroute(pattern)
    with page.expect_navigation():
        page.locator('#street-load button').click()
    wait_area(page,'rail')
    for _ in range(6):
        follow(page)
    button(page,'上車')
    flat_station(page,width,'coach',dest,errors)
    page.close()

    # Losing the context in the forecourt keeps the same district id.
    # Its cached guide must change even if it was opened and closed earlier.
    page=new_page(browser,url,width,errors,2 if width==390 else 1,INSTRUMENT)
    choose(page,STATION,'rail')
    push(page,'#city-place-toggle')
    assert '圖文版｜' not in page.locator(MENU).inner_text()
    assert '金屬折頂下的站徽' in page.locator(MENU).inner_text()
    push(page,CLOSE)
    flat_station(page,width,'forecourt',dest,errors)
    print('OK',width,'failed import, retry, context loss in coach and forecourt, poster, reading and plaza',flush=True)
    page.close()


def flat_station(page,width,stage,dest,errors):
    page.locator('#world').evaluate("c=>c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()")
    page.locator('#world').wait_for(state='hidden')
    for sel in (ACTION,GUIDE,USE,'#street-load'):
        assert page.locator(sel).is_hidden(),sel
    assert TITLE in page.locator('#location').inner_text()
    assert page.locator('#view-poster').evaluate("im=>im.decode().then(()=>new URL(im.src).pathname.endsWith('island-station.svg'))")
    capture(page,dest,f'{width}-{stage}-flat')
    push(page,'#city-place-toggle')
    assert '圖文版｜金屬折頂下是車站大廳' in page.locator(MENU).inner_text()
    assert '金屬折頂下的站徽' in page.locator(MENU).inner_text()
    if dest:
        page.locator(MENU).screenshot(path=dest/f'{width}-{stage}-flat-reading.png')
    push(page,CLOSE)
    push(page,'#plaza')
    assert page.locator('#location').inner_text()=='中央廣場'
    assert not errors,errors


if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--width',type=int,default=390)
    cli.add_argument('--captures',type=Path)
    cli.add_argument('--only',choices=['tour','links','recovery'])
    cli.add_argument('--software',action='store_true')
    args=cli.parse_args()
    flags=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']
    if args.software:
        flags.append('--disable-webgl')
    with server() as base,sync_playwright() as driver:
        with driver.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'),args=flags) as browser:
            if args.only in (None,'links'):
                links(browser,base,args.width,args.captures)
            if args.only in (None,'tour'):
                tour(browser,base,args.width,args.captures,args.software)
            if not args.software and args.only in (None,'recovery'):
                recovery(browser,base,args.width,args.captures)
