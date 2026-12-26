"""Prove bookmark, reference, fallback and manual controls without a private scene API."""
import argparse
from contextlib import nullcontext
import os
import shutil
from pathlib import Path

from browser import GUIDE, USE, choose, new_page, plaza, pose, server, settle, sync_playwright, visible_controls
from campus import (AREAS, PLACES, NEAR, at, close, instrument, press, save, title, view)

INFO = '#city-place-toggle'
PANEL = '#city-place-controls'
EXIT = PANEL+' button[aria-label="關閉觀察選單"]'
SOURCES = ('www.kerearchitecture.com','tpml.gov.taipei','www.zha.com')
RETRY = '#street-load button'


def check_panel(p, i, mode, dest):
    press(p, INFO)
    visible = p.locator(PANEL)
    visible.wait_for()
    assert p.locator('#building-view').is_visible() == (mode == 'direct')
    if i < 3:
        press(p, '.campus-design summary')
        img = p.locator('.campus-design img')
        img.scroll_into_view_if_needed()
        assert img.evaluate('el=>el.decode().then(()=>el.naturalWidth===800&&!!el.alt)')
        assert '原創' in visible.inner_text()
    assert visible.locator(f'a[href*="{SOURCES[i-1]}"]').count()==1
    assert visible.evaluate("el=>el.scrollWidth<=el.clientWidth+1")
    save(p, dest, mode+'-'+PLACES[i]+'-guide')
    if i == 2:
        arch=visible.locator('.campus-design a[href="https://www.snohetta.com/projects/calgary-central-library"]')
        assert arch.count()==1 and '木拱' in visible.inner_text() and '卡加利' in arch.inner_text()
        for item in ('A01','B02'):
            press(p, PANEL+f' button:has-text("{item}")')
            board=p.frame_locator('.city-diagram-frame').locator('main#diagram')
            board.locator('h1').wait_for()
            assert len(board.inner_text()) > 80
            save(p, dest, mode+'-'+item)
            close(p)
        press(p, '.campus-shelves summary')
        assert p.locator('.campus-shelves button').count() >= 3
        press(p, '.campus-shelves button:has-text("人體")')
        assert p.locator('.city-resource-list button').count() > 1
        press(p, '.city-resource-list button:has-text("生物電阻抗")')
        title(p)
        press(p,'#city-reader-back')
        p.locator('.city-resource-list').wait_for()
        close(p)
    if i < 3:
        press(p, PANEL+' button:has-text("C03")')
        title(p)
        close(p)
    if i == 3 and mode != 'direct':
        assert p.locator('#sports-floor-guide button:visible').count()==1
        press(p, '#sports-reading')
        p.locator('.bia-controls').wait_for()
        close(p)
    assert len(p.context.pages) == 1
    press(p, EXIT)
    visible.wait_for(state='hidden')


def flat(browser, url, width, dest):
    p = browser.new_page(viewport={'width':width,'height':844}, locale='zh-TW',
                         is_mobile=width<600, has_touch=width<600,
                         device_scale_factor=2 if width==390 else 1)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
    p.route('**/city/{walk,walk.min}.js*', lambda route:route.abort())
    p.goto(url)
    p.wait_for_function("document.querySelector('.city-title > p').textContent.includes('開啟地圖直達')")
    try:
        for i in range(1,4):
            print('flat', PLACES[i], flush=True)
            choose(p,PLACES[i])
            view(p)
            home=p.locator('#view-poster')
            assert home.is_visible() and p.locator('#world').is_hidden()
            assert home.evaluate("p=>p.decode().then(()=>p.naturalWidth===800&&!!p.alt)")
            assert home.get_attribute('src').endswith(AREAS[i]+'.svg')
            assert p.locator(GUIDE).is_hidden() and p.locator(USE).is_hidden()
            assert p.locator('#rail-direction').is_hidden()
            visible_controls(p)
            save(p,dest,'flat-'+PLACES[i])
            check_panel(p, i, 'flat', dest)
            if i == 3:
                assert '備援' in p.locator(NEAR).inner_text()
                press(p, NEAR)
                p.locator('.bia-controls').wait_for()
                close(p)
        press(p,'#plaza')
        assert p.locator('#location').inner_text()=='中央廣場'
        assert not errors, errors
        print('OK',width,'no renderer, 3 diagrams, articles A01/B02, same card C03, gym and plaza',flush=True)
    except Exception:
        save(p,dest,'flat-failure')
        print(errors, p.locator('#location').inner_text(),p.locator(PANEL).inner_text()[:225],flush=True)
        raise
    finally:
        p.close()


def arrivals(browser,url,width,dest):
    for i in range(1,4):
        errors=[]
        place=PLACES[i]
        p=new_page(browser,url,width,errors,2 if width==390 else 1)
        try:
            print('retry',place,flush=True)
            route='**/city/architecture/'+AREAS[i]+'.js*'
            p.route(route,lambda request:request.abort())
            p.goto(url+'?place='+place,wait_until='domcontentloaded')
            p.locator(RETRY).wait_for()
            view(p)
            assert p.locator(GUIDE).is_hidden() and p.locator(USE).is_hidden()
            assert '備援' in p.locator(NEAR if i==3 else '#city-place-action').inner_text()
            link = p.locator(f'#city-map-content [data-place-id="{place}"]')
            assert link.get_attribute('data-visited') is None
            visible_controls(p)
            assert p.locator('.pad').evaluate("""el=>{
                const box=document.querySelector('#viewer').getBoundingClientRect();
                return el.getBoundingClientRect().right<=box.right;
            }""")
            save(p,dest,'retry-'+place)
            check_panel(p,i,'retry',dest)
            assert len(errors) == 1 and 'net::ERR_FAILED' in errors[0], errors
            errors.clear()
            p.unroute(route)
            with p.expect_navigation():
                press(p, RETRY)
            view(p)
            at(p,i)
            assert p.url.endswith('?place='+place)
            start = pose(p)
            check_panel(p,i,'direct',dest)
            assert pose(p) == start
            if i==3:
                press(p,INFO)
                press(p,'#sports-floor-guide button:has-text("到身體組成分析儀前")')
                p.locator(PANEL).wait_for(state='hidden')
                assert '健身房' in p.locator('#location').inner_text()
                instrument(p,dest,'direct-bia')
            else:
                # A short unassisted step from the door must move across the
                # actual threshold. The back-to-entrance button resets the pose.
                p.locator('#world').focus()
                p.keyboard.down('ArrowUp')
                try:
                    p.wait_for_function("""end=>{
                      window.dispatchEvent(new PageTransitionEvent('pagehide'));
                      return JSON.parse(sessionStorage.getItem('knowledge-city-place-v1')).z>end;
                    }""",arg=22.25 if i==1 else 17.13)
                finally:
                    p.keyboard.up('ArrowUp')
                assert p.locator('#city-flight-toggle').is_hidden()
                press(p,'#return-to-entry')
                at(p,i)
                assert pose(p) == start
            plaza(p)
            assert not errors,errors
        except Exception:
            save(p,dest,'failure-'+place)
            print('failed',errors,p.locator('#location').inner_text(),p.locator(PANEL).inner_text()[:255])
            raise
        finally:
            p.close()
    print('OK',width,'three blocked imports, retry, 3 bookmarks, 2 manual walks, gym shortcut',flush=True)


def rotate(browser, url, width, dest):
    """Switch orientation while the roof is open, then walk or leave for the plaza."""
    errors=[]
    p=new_page(browser, url, width, errors, 2 if width == 390 else 1)
    def tap(selector):
        p.locator(selector).tap()
        settle(p)
    try:
        for i in range(1,4):
            name=PLACES[i]
            choose(p,name,AREAS[i])
            view(p)
            start=pose(p)
            tap('#scene-fullscreen')
            p.wait_for_function("!!document.fullscreenElement||!!document.querySelector('.scene-expanded')")
            tap(INFO)
            tap('#building-view')
            tap('#building-roof')
            p.set_viewport_size(dict(width=844 if width==390 else 667,height=width))
            settle(p)
            visible_controls(p)
            assert p.locator('#building-roof').inner_text()=='蓋回屋頂'
            assert p.locator('#campus-wayfinding').evaluate("b=>b.getBoundingClientRect().bottom<=innerHeight+1")
            save(p,dest,name+'-landscape')
            tap('#building-orbit-right')
            tap('#building-roof')
            tap('#building-resume')
            visible_controls(p)
            assert start==pose(p)
            tap(INFO)
            tap('#building-view')
            p.set_viewport_size(dict(width=width,height=844))
            settle(p)
            visible_controls(p)
            tap('#plaza')
            assert p.locator('#building-camera').count()==0
            assert p.locator('#location').inner_text()=='中央廣場'
            if p.evaluate("!!document.fullscreenElement||!!document.querySelector('.scene-expanded')"):
                tap('#scene-fullscreen')
            print('OK',width,name,'landscape, restore, plaza',flush=True)
        assert not errors,errors
    except Exception:
        save(p,dest,'rotation-failure')
        print('error',errors,p.url,flush=True)
        raise
    finally:
        p.close()


if __name__ == '__main__':
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--width',type=int,default=390)
    ap.add_argument('--url')
    ap.add_argument('--captures',type=Path)
    ap.add_argument('--only',choices=['flat','retry','rotate'])
    args=ap.parse_args()
    with (nullcontext(args.url) if args.url else server()) as address, sync_playwright() as runner:
        flags=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']
        with runner.chromium.launch(headless=True,executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'),args=flags) as br:
            if args.only == 'rotate' or (args.only is None and args.width < 600):
                rotate(br,address,args.width,args.captures)
            if args.only in (None,'flat'):
                flat(br,address,args.width,args.captures)
            if args.only in (None,'retry'):
                arrivals(br,address,args.width,args.captures)
