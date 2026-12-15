"""Exercise both approaches, the original wait/board route and real context loss."""
import argparse
import os
import shutil
from pathlib import Path
from browser import (new_page, choose, capture, server, sync_playwright, settle, act, follow,
                     visible_controls, pose, GUIDE, USE, plaza, resources, transferred)
from crossings import INSTRUMENT, rail_trip

CLOSE='button[aria-label="關閉觀察選單"]'
MENU='#city-place-controls'
ACTION='#rail-action'


def push(page,selector):
    target=page.locator(selector)
    if page.viewport_size['width']<600:
        target.tap()
    else:
        target.focus()
        page.keyboard.press('Enter')
    settle(page)


def button(page,label):
    page.wait_for_function("t=>document.querySelector('#rail-action:not([hidden])')?.innerText===t",arg=label)
    visible_controls(page)
    if page.viewport_size['width']<600:
        push(page,ACTION)
    else:
        page.locator('#world').focus()
        page.keyboard.press('Enter')
        settle(page)


def along(page,axis,goal):
    result=page.evaluate('step=>stride(step)',dict(key='w',axis=axis,sign=1,goal=goal))
    assert not result['blocked'], result
    settle(page)


def on_site(browser,url,width,dest,software):
    errors=[]
    page=new_page(browser,url+'?exhibit=metro-centre',width,errors,2 if width==390 else 1,INSTRUMENT)
    page.locator(GUIDE).wait_for()
    page.wait_for_load_state('networkidle')
    page.locator('#viewer').scroll_into_view_if_needed()
    def photo(name):
        settle(page)
        visible_controls(page)
        capture(page,dest,str(width)+'-'+name)
    assert '市中心站' in page.locator('#location').inner_text()
    assert pose(page)['x']==13
    photo('entry')
    # The lecture link starts at the street. No walkthrough, check-in or
    # ticket machine must gate this original direct path.
    along(page,'x',17.85)
    assert -3.1<pose(page)['elevation']<-1.7,pose(page)
    assert page.locator(ACTION).is_hidden()
    photo('stairs')
    along(page,'x',25.52)
    assert abs(pose(page)['elevation']+4.32)<.001
    assert '出口' in page.locator(GUIDE).inner_text()
    photo('waiting')
    before=(pose(page),page.url)
    push(page,'#city-place-toggle')
    assert '候車' in page.locator(MENU).inner_text()
    push(page,CLOSE)
    assert (pose(page),page.url)==before
    button(page,'候車')
    page.wait_for_function("document.querySelector('#rail-live').innerText.includes('停靠')")
    photo('train')
    button(page,'上車')
    assert page.locator(GUIDE).is_hidden() and page.locator('#plaza').is_hidden()
    assert page.locator('#world').get_attribute('aria-label').startswith('捷運')
    photo('cabin')
    stage=page.locator('#world')
    base=stage.screenshot()
    stage.focus()
    if width>=600:
        for _ in range(7):
            page.keyboard.press('ArrowLeft')
    else:
        # Drag with a real Chromium touch input sequence in the mobile viewport.
        r=stage.bounding_box()
        block=page.context.new_cdp_session(page)
        for i in range(6):
            point={'x':r['x']+r['width']*(.82-.116*i),'y':r['y']+r['height']*.46,'id':7}
            block.send('Input.dispatchTouchEvent',{'type':'touchStart' if not i else 'touchMove','touchPoints':[point]})
        block.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
        block.detach()
    photo('look')
    assert stage.screenshot()!=base
    assert pose(page)['x']==25.6 and pose(page)['z']==43
    button(page,'發車')
    assert '行駛中' in page.locator('#rail-live').inner_text()
    photo('depart')
    button(page,'下車')
    photo('alight')
    assert '校園站' in page.locator('#location').inner_text()
    assert '往校園出口' in page.locator(GUIDE).inner_text()
    assert pose(page)['z']==21
    follow(page);follow(page)
    assert abs(pose(page)['z']-10.79)<.002
    photo('exit')
    if width<=390:
        page.set_viewport_size({'width':width,'height':568 if width==320 else 710})
    push(page,'#scene-fullscreen')
    page.wait_for_function("document.querySelector('#scene-fullscreen').ariaPressed==='true'")
    photo('arch')
    along(page,'z',20.924)
    assert page.locator(USE).get_attribute('data-equipment')=='campusOffice'
    photo('station')
    push(page,'#scene-fullscreen')
    page.wait_for_function("document.querySelector('#scene-fullscreen').ariaPressed==='false'")
    page.set_viewport_size({'width':width,'height':844})
    settle(page)
    # The map is in the same loaded district. No second copy of the rolling stock.
    count=len(resources(page))
    choose(page,'metro-campus','metro')
    assert not transferred(resources(page)[count:])['gzip']
    for _ in range(7):
        follow(page)
    rail_trip(page,'市中心站')
    assert page.evaluate("!assets.overlap")
    assert page.evaluate("crossings.filter(x=>x.id==='metro'&&x.phase==='request').length")==1
    plaza(page)
    assert not page.evaluate("assets.maps")
    assert not errors,errors
    print('OK',width,'software' if software else 'WebGL','direct, read, wait, ride, look, campus, fullscreen, return',flush=True)
    page.close()


def failures(browser,url,width):
    errors=[]
    page=new_page(browser,url,width,errors,2 if width==390 else 1,INSTRUMENT)
    pattern='**/city/architecture/metro-train.js*'
    page.route(pattern,lambda route:route.abort())
    choose(page,'metro-centre')
    retry=page.locator('#street-load button')
    retry.wait_for()
    assert page.locator(GUIDE).is_hidden()
    assert len(errors)==1 and 'net::ERR_FAILED' in errors[0],errors
    errors.clear()
    before=pose(page)
    push(page,'#city-place-toggle')
    assert '棧橋' in page.locator(MENU).inner_text()
    push(page,CLOSE)
    assert pose(page)==before
    page.unroute(pattern)
    with page.expect_navigation():
        retry.click()
    page.locator(GUIDE).wait_for()
    assert pose(page)==before
    along(page,'x',25.41)
    button(page,'上車')
    button(page,'發車')
    page.wait_for_function("document.querySelector('#rail-live').innerText.includes('行駛中')")
    page.locator('#world').evaluate("c=>c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()")
    page.locator('#world').wait_for(state='hidden')
    assert '市中心站' in page.locator('#location').inner_text()
    assert page.locator(ACTION).is_hidden() and page.locator(GUIDE).is_hidden()
    assert page.locator('#plaza').is_visible()
    push(page,'#city-place-toggle')
    assert '圖文版' in page.locator(MENU).inner_text()
    push(page,CLOSE)
    push(page,'#plaza')
    assert page.locator('#location').inner_text()=='中央廣場'
    assert not errors, errors
    page.close()
    print('OK',width,'interrupted download, reading, retry and lost WebGL mid-ride',flush=True)


if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--width',type=int,default=390)
    cli.add_argument('--captures',type=Path)
    cli.add_argument('--software',action='store_true')
    cli.add_argument('--recovery',action='store_true')
    opt=cli.parse_args()
    flags=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']
    if opt.software:
        flags.append('--disable-webgl')
    with server() as base,sync_playwright() as driver:
        with driver.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'),args=flags) as browser:
            if opt.recovery:
                failures(browser,base,opt.width)
            else:
                on_site(browser,base,opt.width,opt.captures,opt.software)
