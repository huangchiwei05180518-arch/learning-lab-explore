"""A delayed import, offline failure and cross-tab receipts in isolated browser contexts."""
import argparse
import json
import shutil
from contextlib import nullcontext
from pathlib import Path
from urllib.parse import urljoin
from browser import new_page,server,sync_playwright,settle
from campus import press
from passport import BOX,OPEN,ALL
from discovery import TAB,CLUE

ap=argparse.ArgumentParser()
ap.add_argument('--out',required=True,type=Path)
ap.add_argument('--url')
ap.add_argument('--source')
args=ap.parse_args()
args.out.mkdir(exist_ok=True,parents=True)
errors=[];requests=[];held=[];views=[]
with (nullcontext(args.url) if args.url else server()) as url,sync_playwright() as pw, \
        pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--disable-webgl']) as b:
    class Multi:
        @staticmethod
        def new_page(**settings):
            return b.new_context(**settings).new_page()
    p=new_page(Multi,url,390,errors,2,"localStorage.setItem('knowledge-island:display:1',JSON.stringify({large:true,mode:'eco'}));")
    p.set_default_timeout(45000)
    src=p.locator('#island-version').get_attribute('href')
    if args.source:assert src.endswith(args.source)
    data=dict(url=p.url,source=src,browser=b.version,width=390,dpr=2,touch=True,physical=False,fixture=True,
              webgl=False,console=errors,requestFailures=requests,steps=views)
    p.on('requestfailed',lambda req:requests.append([req.url,req.failure]))
    def shot(name):
        settle(p)
        p.screenshot(path=args.out/(name+'.png'),scale='css')
        q=p.locator(BOX)
        assert q.evaluate("d=>[d,...d.querySelectorAll('button,summary,.pp-list')].every(v=>v.scrollWidth<=v.clientWidth+1)")
        views.append(dict(tag=name,text=q.inner_text()))
    pattern='**/city/discovery.js*'
    try:
        p.route(pattern,lambda r:held.append(r),times=1)
        press(p,OPEN)
        with p.expect_request(pattern):press(p,TAB)
        shot('loading')
        press(p,ALL)
        with p.expect_request_finished(lambda x:'discovery.js?' in x.url):
            held.pop().continue_()
        shot('after')
        assert not p.locator(CLUE).count() and p.locator('[data-concept]').count()==3
        p.reload(wait_until='networkidle')
        p.route(pattern,lambda r:r.abort(),times=1)
        press(p,OPEN);press(p,TAB)
        again='.pp-list button:text-is("重試載入線索")'
        p.locator(again).wait_for()
        shot('missing')
        with p.expect_request(pattern) as req:press(p,again)
        assert 'retry=' in req.value.url
        p.locator(CLUE).first.wait_for()
        shot('retry')
        press(p,'[data-clue=city-museum-ribbon] summary')
        names={}
        for i in range(4):
            press(p,'.pp-packs button:nth-child('+str(i+1)+')')
            for cid in p.locator(CLUE).evaluate_all('els=>els.map(e=>e.dataset.clue)'):
                names[cid]=None
        assert len(names)==12
        press(p,'.pp-packs button:first-child')
        press(p,'[data-clue=city-museum-ribbon] summary')
        tab=p.context.new_page();tab.goto(urljoin(url,'city/lab-card.webp'));p.bring_to_front()
        def storage(ids):
            tab.evaluate("ids=>localStorage.setItem('knowledge-island:learned:1',JSON.stringify(ids))",ids)
        storage(list(names))
        p.locator('.pp-clue:not([data-earned])').first.wait_for(state='detached')
        assert p.locator('details[data-hint="city-museum-ribbon"][open]').count()==1
        shot('synced')
        for i in range(4):
            if i:press(p,'.pp-packs button:nth-child('+str(i+1)+')')
            rows=p.locator('.pp-clue[data-earned]').evaluate_all("els=>els.map(el=>[el.dataset.clue,el.querySelector('strong').innerText,el.querySelector('p').innerText])")
            assert len(rows)==3
            for cid,name,text in rows:
                assert cid in names and name and '已完成' in text and 'undefined' not in text
                names[cid]=[name,text]
            shot('all-'+str(i))
        assert all(names.values())
        data['labels']=names
        press(p,ALL)
        assert p.locator('.pp-regions button').all_text_contents()==['新手路線 3/3','太空中心 3/7','太空站 3/5']
        shot('refreshed')
        press(p,TAB)
        p.locator(CLUE).first.wait_for()
        storage([])
        p.locator('.pp-clue[data-earned]').first.wait_for(state='detached')
        shot('cleared')
        press(p,'.pp-close')
        p.locator(BOX).wait_for(state='detached')
        assert len(requests)==1 and 'discovery.js' in requests[0][0] and requests[0][1]=='net::ERR_FAILED',requests
        assert len(errors)<=1 and all(e=='Failed to load resource: net::ERR_FAILED' for e in errors),errors
        data['passed']=True
        print('PASS delayed response, retry, large HUD, reveal and reset 12 existing items')
    except Exception:
        p.screenshot(path=args.out/'failure.png',scale='css')
        raise
    finally:
        for r in held:r.abort()
        (args.out/'retry.json').write_text(json.dumps(data,ensure_ascii=False,indent=2))
