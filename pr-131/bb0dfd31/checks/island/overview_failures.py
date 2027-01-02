"""Isolated failure injection and a cancelled fly-in. Never reuse these as visitor actions."""
import argparse
import json
import shutil
from contextlib import nullcontext
from pathlib import Path
from browser import new_page,server,sync_playwright,settle,pose
from campus import press,view

ap=argparse.ArgumentParser()
ap.add_argument('--out',required=True,type=Path)
ap.add_argument('--url')
ap.add_argument('--source')
args=ap.parse_args()
args.out.mkdir(exist_ok=True,parents=True)
errors=[];requests=[];held=[];views=[];writes=[]
with (nullcontext(args.url) if args.url else server()) as url,sync_playwright() as pw, \
        pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']) as b:
    p=new_page(b,url,390,errors,2)
    p.set_default_timeout(48000)
    src=p.locator('#island-version').get_attribute('href')
    if args.source:assert src.endswith(args.source)
    data=dict(url=p.url,source=src,browser=b.version,width=390,dpr=2,touch=True,physical=False,fixture=True,
              console=errors,requestFailures=requests,steps=views,networkWrites=writes)
    p.on('requestfailed',lambda req:requests.append([req.url,req.failure]))
    p.on('request',lambda req:writes.append([req.url,req.method]) if req.method not in ('GET','HEAD') else None)
    button='#open-overlook'
    pattern='**/city/overlook.js*'
    panel='.street-map[open]'
    def shot(tag):
        settle(p)
        p.screenshot(path=args.out/(tag+'.png'),scale='css')
        views.append(dict(tag=tag,at=p.locator('#location').text_content(),url=p.url,
                          observed=p.locator(panel).count(),learned=p.evaluate("localStorage.getItem('knowledge-island:learned:1')")))
    def interrupt(selector):
        # A touch in a short, live transition should not wait for the
        # unrelated 3D canvas to become still. Verify actual hit testing.
        b=p.locator(panel+' '+selector)
        pos=b.evaluate("""b=>{const r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
          return [x,y,b.contains(document.elementFromPoint(x,y))&&!b.disabled]}""")
        assert pos[2],pos
        p.touchscreen.tap(*pos[:2])
    def show():
        press(p,'#city-map-toggle')
        p.locator(button).wait_for()
    try:
        p.route(pattern,lambda r:held.append(r),times=1)
        show()
        with p.expect_request(pattern):press(p,button)
        shot('pending')
        press(p,'#city-map-close')
        with p.expect_request_finished(lambda x:'overlook.js?' in x.url):
            held.pop().continue_()
        p.locator(button+'[aria-busy=true]').wait_for(state='detached')
        shot('late')
        assert not p.locator(panel).count()
        p.reload(wait_until='networkidle')
        if p.locator('#plaza').is_visible():press(p,'#plaza')
        p.route(pattern,lambda r:r.abort(),times=1)
        show()
        press(p,button)
        p.locator(button).filter(has_text='重試鳥瞰').wait_for()
        shot('missing')
        press(p,button)
        p.locator(panel+':not([data-moving])').wait_for()
        shot('retry')
        press(p,panel+' [data-goal]')
        p.locator(panel+'[data-flight]').wait_for()
        interrupt('[data-close]')
        p.locator(panel).wait_for(state='detached')
        p.wait_for_timeout(1800)
        shot('cancel')
        assert views[-1]['at']=='中央廣場' and views[-1]['url']==views[0]['url']
        show()
        press(p,'#city-map [data-display]')
        for q in ['input[value=eco]','input[name=large]','input[name=night]']:
            press(p,'.island-display label:has('+q+')')
            assert p.locator('.island-display '+q).is_checked()
        press(p,'.island-display button')
        if p.locator('#city-map').is_visible():press(p,'#city-map-close')
        press(p,'#scene-fullscreen')
        p.wait_for_function("document.fullscreenElement||document.querySelector('.scene-expanded')")
        show()
        press(p,button)
        p.locator(panel+':not([data-moving])').wait_for()
        shot('night')
        press(p,panel+' [data-goal]')
        p.locator(panel+'[data-flight]').wait_for()
        interrupt('[data-goal]')
        p.locator(panel).wait_for(state='detached')
        p.wait_for_function("document.querySelector('#location').textContent.includes('物理實驗樓')&&document.querySelector('#street-load').hidden")
        shot('lab')
        show()
        p.locator(button).filter(has_text='回廣場鳥瞰').wait_for()
        press(p,button)
        p.locator(panel+':not([data-moving])').wait_for()
        press(p,panel+' [data-close]')
        shot('home')
        assert not any(s['learned'] for s in views)
        assert len(requests)==1 and 'overlook.js' in requests[0][0] and requests[0][1]=='net::ERR_FAILED',requests
        assert len(errors)<=1 and all(e=='Failed to load resource: net::ERR_FAILED' for e in errors),errors
        assert not writes and views[-1]['at']=='中央廣場'
        assert p.locator('#island-version').get_attribute('href')==src
        data['passed']=True
        print('PASS late response, retry, landing cancel, night fullscreen, skip, return and no writes')
    except Exception:
        p.screenshot(path=args.out/'failure.png',scale='css')
        raise
    finally:
        for r in held:r.abort()
        (args.out/'retry.json').write_text(json.dumps(data,ensure_ascii=False,indent=2))
