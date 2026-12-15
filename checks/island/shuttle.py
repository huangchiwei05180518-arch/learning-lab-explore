"""Walk from the island station, ride both legs and walk through the mall doors."""
import argparse
import os
import shutil
from pathlib import Path
from browser import (new_page, choose, capture, server, sync_playwright, settle, check_arrival, exercise,
                     follow, transfer, visible_controls, pose, GUIDE, USE, plaza, resources, transferred)
from crossings import INSTRUMENT
from metro import button, push, CLOSE, MENU, ACTION

CAMERA='#shuttle-view'


def wait_stop(page,text):
    page.wait_for_function("t=>document.querySelector('#location')?.innerText.includes(t)",arg=text)
    settle(page)


def wait_area(page,name):
    page.wait_for_function("""area=>performance.getEntriesByName('island:residency')
        .at(-1)?.detail.some(s=>s.lod==='near'&&s.id===area)""",arg=name)
    settle(page)


def viewpoint(page):
    if page.viewport_size['width']<600:
        push(page,CAMERA)
    else:
        page.locator('#world').focus()
        page.keyboard.press('v')
        settle(page)


def tour(browser,url,width,dest,software=False,quick=False):
    errors=[]
    page=new_page(browser,url,width,errors,2 if width==390 else 1,INSTRUMENT)
    page.wait_for_load_state('networkidle')
    initial=resources(page)
    def shot(label):
        settle(page)
        visible_controls(page)
        capture(page,dest,str(width)+'-'+label)
        print(width,label,page.locator('#location').inner_text(),page.locator(GUIDE).inner_text(),
              page.locator(USE).inner_text() if page.locator(USE).is_visible() else '-',flush=True)
    def walk():
        label=page.locator(GUIDE).inner_text()
        follow(page)
        check_arrival(page,'shuttle',label)
    def use(label,key):
        walk()
        exercise(page,key)
        shot(label)
    choose(page,'island-station')
    page.locator('#viewer').scroll_into_view_if_needed()
    page.locator(GUIDE).wait_for()
    shot('station')
    transfer(page)
    wait_area(page,'shuttle')
    assert not any(r['url'].endswith('shuttle-coach.js') for r in initial)
    assert not any('/counties.js' in r['url'] for r in resources(page))
    assert len(page.evaluate("crossings.filter(r=>r.phase==='ready'&&r.id==='rail')"))==1
    print('station+ride',transferred(resources(page)[len(initial):]),flush=True)
    assert page.locator(ACTION).inner_text()=='搭接駁車'
    shot('door')
    here=pose(page)
    if not quick:
        walk()
        wait_stop(page,'站前休息區')
        shot('shelter')
        use('desk','shuttleOffice')
        before=(page.url,pose(page),page.locator(USE).inner_text())
        push(page,'#city-place-toggle')
        assert '知識島嶼站' in page.locator(MENU).inner_text()
        push(page,CLOSE)
        visible_controls(page)
        assert (page.url,pose(page),page.locator(USE).inner_text())==before
        use('old-plan','oldBusPlan')
        use('old-light','oldBusCall')
        walk()
        shot('board')
        assert abs(pose(page)['x']-here['x'])<.001 and abs(pose(page)['z']-here['z'])<.001

    for i,(to,name) in enumerate([('中央廣場','plaza'),('商圈','shops')]):
        button(page,'搭接駁車')
        assert page.locator(GUIDE).is_hidden() and page.locator('#plaza').is_hidden()
        assert page.locator('#city-map-toggle').is_hidden()
        wait_stop(page,to)
        assert page.locator(CAMERA).is_visible()
        assert '接駁' in page.locator('#world').get_attribute('aria-label')
        if not quick:
            shot('out-'+name)
            viewpoint(page)
            assert page.locator(CAMERA).inner_text()=='看車外'
            shot('in-'+name)
            page.locator('#world').focus()
            for _ in range(6):
                page.keyboard.press('ArrowRight')
            shot('side-'+name)
            viewpoint(page)
            assert page.locator(CAMERA).inner_text()=='到車內'
        button(page,'下車')
        assert page.locator(CAMERA).is_hidden()
        assert page.locator('#plaza').is_visible()
        wait_area(page,'shuttle')
        wait_stop(page,to)
        shot('alight-'+name)
        if i==1:assert page.locator(ACTION).get_attribute('data-to')=='往中央廣場'
        if not quick:
            use(name+'-plan',name+'BusPlan')
            use(name+'-light',name+'BusCall')
            if i==0:
                walk();shot('next')
    assert page.evaluate("crossings.filter(r=>r.id==='shuttle'&&r.phase==='request').length") == 1
    assert not page.evaluate("assets.overlap")
    if not quick:
        assert page.locator(ACTION).is_hidden()
        walk()
        wait_area(page,'mall')
        shot('mall')
        assert '中庭' in page.locator(GUIDE).inner_text()
        follow(page)
        shot('court')
        check_arrival(page,'shopping-centre',1)
        assert abs(pose(page)['z']-37.441)<.02 and '天窗' in page.locator('#campus-wayfinding').inner_text()
        follow(page)
        check_arrival(page,'shopping-centre',2)
        assert pose(page)['z']<37.1 and page.locator(USE).get_attribute('data-equipment')=='book'
        assert page.evaluate("crossings.filter(r=>r.phase==='release'&&r.id==='shuttle').length") == 1
    plaza(page)
    assert not page.evaluate("assets.maps")
    assert not errors,errors
    page.close()
    print('OK',width,'software' if software else 'WebGL','direct' if quick else 'seven devices',
          'island station, two rides, alight, return',flush=True)


def failures(browser,url,width):
    errors=[]
    page=new_page(browser,url,width,errors,2 if width==390 else 1,INSTRUMENT)
    pattern='**/city/architecture/shuttle-coach.js*'
    page.route(pattern,lambda r:r.abort())
    choose(page,'island-station','rail')
    page.locator('#viewer').scroll_into_view_if_needed()
    push(page,USE)
    retry=page.locator('#street-load button')
    retry.wait_for()
    assert page.locator(GUIDE).is_hidden() and page.locator(ACTION).is_hidden()
    assert len(errors)==1 and 'net::ERR_FAILED' in errors[0],errors
    errors.clear()
    here=pose(page)
    push(page,'#city-place-toggle')
    assert '知識島嶼站' in page.locator(MENU).inner_text()
    push(page,CLOSE)
    assert pose(page)==here
    page.unroute(pattern)
    with page.expect_navigation():
        retry.click()
    page.locator(GUIDE).wait_for()
    if page.locator(ACTION).is_hidden():
        transfer(page)
    wait_area(page,'shuttle')
    button(page,'搭接駁車')
    assert page.locator(CAMERA).is_visible()
    page.locator('#world').evaluate("c=>c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()")
    page.locator('#world').wait_for(state='hidden')
    for sel in [ACTION,GUIDE,CAMERA,'#street-load']:
        assert page.locator(sel).is_hidden(),sel
    assert '車站前' in page.locator('#location').inner_text()
    push(page,'#city-place-toggle')
    assert '知識島嶼站' in page.locator(MENU).inner_text()
    push(page,CLOSE)
    push(page,'#plaza')
    assert page.locator('#location').inner_text()=='中央廣場'
    assert not errors,errors
    page.close()
    print('OK',width,'interrupted coach download, retry, loss during a ride, reading and plaza',flush=True)


def reverse(browser,url,width,dest=None):
    errors=[]
    page=new_page(browser,url,width,errors,2 if width==390 else 1,INSTRUMENT)
    choose(page,'shuttle-shops','shuttle')
    page.locator('#viewer').scroll_into_view_if_needed()
    start=pose(page)
    assert '商圈' in page.locator('#location').inner_text()
    button(page,'候車')
    assert '正開往商圈' in page.locator('#rail-live').inner_text()
    page.wait_for_function("document.querySelector('#rail-action').innerText==='搭接駁車'",timeout=48000)
    assert start==pose(page)
    assert page.locator(ACTION).get_attribute('data-to')=='往中央廣場'
    visible_controls(page)
    capture(page,dest,f'{width}-call')
    for i,destination in enumerate(['中央廣場','車站前','中央廣場','車站前']):
        visible_controls(page)
        if i in (1,3):
            capture(page,dest,f'{width}-fork-{i}')
        if i==3:
            assert '搭往車站前' in page.locator('#rail-direction').inner_text()
            push(page,'#rail-direction')
        else:
            assert page.locator(ACTION).get_attribute('data-to')=='往'+destination
            button(page,'搭接駁車')
        wait_stop(page,destination)
        assert page.locator(CAMERA).is_visible()
        button(page,'下車')
        wait_stop(page,destination)
        visible_controls(page)
    assert not page.evaluate('assets.overlap')
    assert not errors,errors
    plaza(page)
    page.close()
    print('OK',width,'curb call, no passenger motion, return and direction choice',flush=True)


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--width',type=int,default=390)
    parser.add_argument('--captures',type=Path)
    parser.add_argument('--software',action='store_true')
    parser.add_argument('--reverse',action='store_true')
    parser.add_argument('--quick',action='store_true')
    parser.add_argument('--recovery',action='store_true')
    args=parser.parse_args()
    flags=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']
    if args.software:
        flags.append('--disable-webgl')
    with server() as base,sync_playwright() as driver:
        with driver.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'),args=flags) as browser:
            if args.reverse:
                reverse(browser,base,args.width,args.captures)
            elif args.recovery:
                failures(browser,base,args.width)
            else:
                tour(browser,base,args.width,args.captures,args.software,args.quick)
