"""Exercise lag, replacement, stale loads, failure and the non-WebGL path.
Use only against the local build. Network failures here are intentional.
"""
import argparse
from pathlib import Path
import shutil
from browser import server, sync_playwright, act, follow, new_page, settle, visible_controls
from campus import press, save, view
from campus_recheck import ready
from mission_labs import key
from ground_missions import PANEL, STOPS

def simulate(b,url,w,dest):
    failures=[]
    p=b.new_page(viewport=dict(width=w,height=844 if w==390 else 568 if w==320 else 900),
         is_mobile=w<600,has_touch=w<600,locale='zh-TW')
    p.on('pageerror',lambda e:failures.append(str(e)))
    p.route('**/city/{walk,walk.min}.js*',lambda r:r.abort())
    try:
        p.goto(url+'?place=spaceport',wait_until='domcontentloaded')
        p.locator('#city-place-action').wait_for()
        assert '平面備援' in p.locator('#city-place-action').inner_text()
        press(p,'#city-place-toggle')
        press(p,'#port-standby')
        p.locator(PANEL+' .ki-station-exp').wait_for()
        for op in ['weather','missionBoard','tracking',*STOPS[1:-1]]:
            p.locator('.port-switch select').select_option(op)
            assert '平面備援' in p.locator('.port-head').inner_text()
            press(p,'[data-pick="0"]')
            press(p,key('run'))
            assert p.locator(key('verdict')).inner_text()
        save(p,dest,'flat-recovery')
        p.keyboard.press('Escape')
        p.locator(PANEL).wait_for(state='detached')
        assert not failures,failures
        print('PASS',w,'seven ground simulations without the 3D engine')
    except Exception:
        print(failures,p.locator('body').inner_text()[:460])
        save(p,dest,'flat-error')
        raise
    finally:p.context.close()

def interruption(b,url,w,dest):
    errors=[]
    p=new_page(b,url+'?place=spaceport',w,errors,height=844 if w==390 else 720)
    pending=[]
    try:
        ready(p,'spaceport')
        view(p)
        follow(p)
        p.route('**/flight/ground.min.js*',lambda r:pending.append(r),times=1)
        with p.expect_request('**/flight/ground.min.js*'):
            act(p,'e')
        p.locator(PANEL).wait_for()
        follow(p)
        assert p.locator(PANEL).count()==0
        with p.expect_request_finished(lambda r:'ground.min.js' in r.url):
            pending.pop().continue_()
        settle(p)
        assert p.locator(PANEL).count()==0
        act(p,'e')
        p.locator(PANEL+'[data-operation=crewSeal]').wait_for()
        if w<600:
            original=p.viewport_size
            for wide in [(844,390),(568,320)]:
                p.set_viewport_size(dict(width=wide[0],height=wide[1]))
                settle(p)
                save(p,dest,'rotate-crewSeal')
                visible_controls(p)
                assert not p.locator(PANEL).evaluate('e=>e.scrollWidth>e.clientWidth+1')
            p.set_viewport_size(original)
            settle(p)
        press(p,'#city-map-toggle')
        assert p.locator(PANEL).count()==0
        press(p,'#city-map-toggle')
        act(p,'e')
        p.locator(PANEL+'[data-operation=crewSeal]').wait_for()
        press(p,key('log'))
        assert '任務控制室' in p.locator('.kse-log').inner_text()
        assert '尚未留下讀值' in p.locator('.kse-log').inner_text()
        save(p,dest,'encounter')
        press(p,'.port-head button')
        assert not errors,errors
        print('PASS cancelled import, movement, menu and no fabricated measurements')
    except Exception:
        print(errors)
        save(p,dest,'interruption-error')
        raise
    finally:
        for r in pending:r.abort()
        p.context.close()
    p=new_page(b,url+'?place=spaceport',w,errors)
    try:
        ready(p,'spaceport')
        follow(p)
        p.route('**/flight/ground.min.js*',lambda r:r.abort(),times=1)
        act(p,'e')
        p.locator(PANEL+' button:first-of-type').wait_for()
        assert '重試設備' in p.locator(PANEL).inner_text()
        press(p,PANEL+' button:first-of-type')
        p.locator(PANEL+'[data-operation=missionBoard]').wait_for()
        press(p,'.port-head button')
        print('PASS local module retry')
    finally:p.context.close()

if __name__=='__main__':
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--width',type=int,default=390)
    ap.add_argument('--out',type=Path,required=True)
    args=ap.parse_args()
    with server() as url,sync_playwright() as pw:
        with pw.chromium.launch(executable_path=shutil.which('chromium'),
           args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']) as browser:
            simulate(browser,url,args.width,args.out)
            interruption(browser,url,args.width,args.out)
