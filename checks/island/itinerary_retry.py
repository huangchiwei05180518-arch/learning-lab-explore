"""Interrupt each of two optional downloads once. Cancel with the map closed; retry from the entrance."""
from contextlib import nullcontext
import argparse
import json
from pathlib import Path
import shutil
from browser import new_page, server, sync_playwright, settle
from campus import press
from itinerary import check,OPEN,MAP,PLAN,START

ap=argparse.ArgumentParser()
ap.add_argument('--out',required=True,type=Path)
ap.add_argument('--url')
ap.add_argument('--source')
args=ap.parse_args()
args.out.mkdir(exist_ok=True,parents=True)
errors=[];requests=[];held=[];views=[]
with (nullcontext(args.url) if args.url else server()) as url,sync_playwright() as pw, \
        pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--disable-webgl']) as b:
    p=new_page(b,url,390,errors,2,"localStorage.setItem('knowledge-island:display:1',JSON.stringify({large:true,mode:'eco'}));")
    p.set_default_timeout(45000)
    src=p.locator('#island-version').get_attribute('href')
    if args.source:assert src.endswith(args.source)
    data=dict(url=p.url,source=src,browser=b.version,width=390,dpr=2,touch=True,physical=False,
              webgl=False,console=errors,requestFailures=requests,steps=views)
    p.on('requestfailed',lambda req:requests.append([req.url,req.failure]))
    def shot(name):
        settle(p)
        p.screenshot(path=args.out/(name+'.png'),scale='css')
        v=check(p) if p.locator(PLAN).count() else {}
        views.append(dict(tag=name,plan=v,location=p.locator('#location').inner_text()))
        assert not v.get('bad'),v
    pat='**/city/itinerary.js*'
    try:
        p.route(pat,lambda route:held.append(route),times=1)
        press(p,'#city-map-toggle')
        with p.expect_request(pat):press(p,MAP)
        press(p,'#city-map-close')
        with p.expect_request_finished(lambda req:'/city/itinerary.js?' in req.url):held.pop().continue_()
        p.locator(MAP+'[aria-busy]').wait_for(state='detached')
        shot('late')
        assert not p.locator(PLAN).count()
        p.reload(wait_until='networkidle')
        assert p.locator('#island-version').get_attribute('href')==src
        p.route(pat,lambda route:route.abort(),times=1)
        press(p,OPEN)
        p.locator(OPEN+'[data-retry]').wait_for()
        shot('retry')
        assert not p.locator(PLAN).count()
        press(p,OPEN)
        p.locator(PLAN).wait_for()
        shot('restored')
        assert p.locator(OPEN).inner_text()=='排行程'
        press(p,PLAN+' [data-dismiss]')
        p.locator(PLAN).wait_for(state='detached')
        press(p,'#city-map-toggle')
        press(p,MAP)
        p.locator(PLAN).wait_for()
        press(p,PLAN+' [data-pick=none]')
        press(p,PLAN+' .plan-topic:has([value=orbit])')
        x=check(p)
        assert x['choice']=='5 項 · 約 13 分' and x['start']=='到太空中心登艙',x
        shot('orbit')
        p.route('**/city/passport.js*',lambda route:route.abort(),times=1)
        press(p,START)
        p.locator(PLAN+' .plan-status p').filter(has_text='路線未載入').wait_for()
        shot('missed')
        assert check(p)['selected']==['orbit']
        press(p,START)
        p.wait_for_url('**/*place=spaceport*')
        p.locator('#building-use[data-equipment="studyBoard"]').wait_for()
        shot('port')
        assert not p.locator('#mission').count()
        assert '行程 0 / 5' in p.locator('#island-stops').inner_text()
        assert len(requests)==2 and all(f in u and e=='net::ERR_FAILED' for (u,e),f in zip(requests,['itinerary.js','passport.js'])),requests
        assert len(errors)<=2 and all(v=='Failed to load resource: net::ERR_FAILED' for v in errors),errors
        data['passed']=True
        print('PASS delayed response, retry, large HUD, orbital choices and no auto-boarding')
    except Exception:
        p.screenshot(path=args.out/'failure.png',scale='css')
        raise
    finally:
        for r in held:r.abort()
        (args.out/'retry.json').write_text(json.dumps(data,ensure_ascii=False,indent=2))
