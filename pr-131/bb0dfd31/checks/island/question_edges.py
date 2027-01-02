"""Small boundary set for the question index. Fault injection is local only."""
from contextlib import nullcontext
import argparse
import json
from pathlib import Path
import shutil
from urllib.parse import urljoin, urlsplit, parse_qs

from browser import server, settle, sync_playwright
from campus import press
from question_search import ask, ready, screenshot, index_files, CASES, HEIGHTS, INVENTORY, RESULTS


def exercise(b,url,w,out,mode):
    dest=out/str(w)/mode
    dest.mkdir(exist_ok=True,parents=True)
    p=b.new_page(viewport=dict(width=w,height=HEIGHTS[w]),locale='zh-TW',
                 has_touch=w<600,is_mobile=w<600,device_scale_factor=2 if w==390 else 1)
    p.set_default_timeout(23000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    g=p.locator
    result=dict(mode=mode,width=w,physical=False,browser=b.version,url=url,passed=False,
                localFault=mode!='filters',errors=errors,rows=[])
    phrase=CASES[4][0]

    def hit(selector):
        press(p,selector)
        settle(p)

    def assert_rows(label,prefix=None):
        rows=p.evaluate(RESULTS)
        case=dict(label=label,query=g('#q').input_value(),rows=rows,count=g('#count').inner_text())
        result['rows'].append(case)
        keys=[r['key'] for r in rows]
        print(w,mode,label,keys[:3],flush=True)
        if prefix:
            assert keys and all(k.startswith(prefix) for k in keys),keys
        else:
            assert not keys,keys
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
        return rows

    try:
        p.goto(urljoin(url,'articles.html'),wait_until='domcontentloaded')
        g('#items>li').first.wait_for()
        if mode=='filters':
            ask(p,'✓ 消防駕駛 · 水箱車出庫')
            assert 'goal=fire-drive' in assert_rows('label','guide:')[0]['href']
            hit('[data-t="scene"]')
            assert 'goal=fire-drive' in g('#passport-hit a').get_attribute('href')
            assert_rows('badge outside filter')
            ask(p,'太陽系模型')
            assert_rows('literal outside filter')
            hit('[data-t="experiment"]')
            assert_rows('literal experiment','experiment:studySolar')
            hit('[data-t="all"]')
            ask(p,'連續的邊')
            assert_rows('old passport','experiment:city-museum-ribbon')
            for title in ('月亮之書','哥本哈根港','地球儀'):
                ask(p, title)
                assert_rows('unresolved name')
                assert not g('#items[data-related]').count() and not g('#passport-hit').is_visible()
                screenshot(p, dest, 'name-'+str(len(title)))
            assert not index_files(p.evaluate(INVENTORY))
            ask(p,phrase)
            hit('[data-t="article"]')
            assert_rows('articles','article:human-circulation.html')
            hit('[data-t="card"]')
            assert_rows('cards','card:')
            hit('[data-v="list"]')
            assert not g('#items .art').count()
            screenshot(p,dest,'cards')
            g('#topic').select_option('ecology')
            ready(p,phrase)
            assert_rows('unrelated topic')
            g('#topic').select_option('all')
            hit('[data-t="all"]')
            ask(p,'為什麼紅樹林的根要探出爛泥？')
            hit('[data-t="card"]')
            roots=assert_rows('same habitat','card:')
            assert roots[0]['key']=='card:roots'
            assert all(r['key'] in ('card:roots','card:vivipary','card:kandelia-obovata') for r in roots)
            screenshot(p,dest,'habitat')
            hit('[data-t="all"]')
            ask(p,'我想在太空站體驗漂浮起來的感覺')
            orbital=assert_rows('floating','guide:')
            assert parse_qs(urlsplit(orbital[0]['href']).query)['goal']==['microgravity']
            ask(p,'把甘蔗放進機器怎麼壓出糖汁')
            hit('[data-t="experiment"]')
            assert_rows('questions in experiments','experiment:qiaotou-sugar-press')
            screenshot(p,dest,'machine')
            hit('[data-t="all"]')
            ask(p,'台灣高鐵票怎麼訂')
            assert_rows('out of scope')
            assert g('#empty').is_visible()
            screenshot(p,dest,'no-match')
            hit('#clear')
            assert not g('#q').input_value() and not g('#items[data-related]').count()
            hit('#quick-search button:last-child')
            ready(p,'星星為什麼會閃？')
            assert 'goal=sky-twinkle' in assert_rows('sample shortcut','guide:')[0]['href']
        elif mode=='resubmit':
            # Reproduce the input debounce expiring shortly before a tap.
            # Keep the first request alive until the next submit is dispatched.
            pending=[]
            p.route('**/question-index.json*',lambda route:pending.append(route),times=1)
            with p.expect_request('**/question-index.json*'):
                g('#q').fill(phrase)
            for _ in range(30):
                if pending:
                    break
                p.wait_for_timeout(12)
            assert pending
            payload=pending[0].fetch()
            press(p,'#searchform [type=submit]')
            pending.pop().fulfill(response=payload)
            ready(p,phrase)
            p.wait_for_load_state('networkidle')
            first=p.evaluate(RESULTS)[0]
            assert first['key']=='card:heart-valves'
            screenshot(p,dest,'single-load')
            result['rows'].append(dict(label='submit during load',rows=p.evaluate(RESULTS)))
            result['index']=index_files(p.evaluate(INVENTORY))
            assert len(result['index'])==2,result['index']
        elif mode=='late':
            # Hold the first index response. Typing an exact title must not
            # be undone when the old response finally arrives.
            pending=[]
            p.route('**/question-index.json*',lambda route:pending.append(route),times=1)
            g('#q').fill(phrase)
            with p.expect_request('**/question-index.json*'):
                hit('#searchform [type=submit]')
            for _ in range(30):
                if pending:
                    break
                p.wait_for_timeout(12)
            assert pending
            screenshot(p,dest,'pending')
            ask(p,'水箱車出庫')
            pending.pop().continue_()
            p.wait_for_load_state('networkidle')
            assert 'goal=fire-drive' in assert_rows('late response ignored','guide:')[0]['href']
            screenshot(p,dest,'superseded')
            # After first use, asking another question in text view needs no network.
            hit('[data-v="list"]')
            ask(p,phrase)
            count=len(p.evaluate(INVENTORY))
            p.context.set_offline(True)
            ask(p,CASES[1][0])
            assert_rows('without network','card:mudskipper')
            screenshot(p,dest,'offline')
            assert not p.evaluate(INVENTORY)[count:]
            p.context.set_offline(False)
        else:
            if mode=='unavailable':
                p.route('**/question-index.json*',lambda r:r.fulfill(status=503,body='unavailable'),times=1)
            elif mode=='bad-data':
                p.route('**/question-index.json*',lambda r:r.fulfill(json={'version':-1}),times=1)
            elif mode=='module':
                p.route('**/question-search.js*',lambda r:r.abort(),times=1)
            ask(p,phrase)
            assert g('#retry-questions').is_visible()
            assert_rows('visible failure')
            screenshot(p,dest,'failure-message')
            ask(p,'月相')
            assert g('#items>li').count() and not g('#retry-questions').is_visible()
            assert not g('#items[data-related]').count()
            ask(p,phrase)
            hit('#retry-questions')
            ready(p,phrase)
            assert g('#items[data-related]').count() and not g('#retry-questions').is_visible()
            rows=p.evaluate(RESULTS)
            assert rows[0]['key']=='card:heart-valves',rows
            result['rows'].append(dict(label='retry',rows=rows))
            screenshot(p,dest,'retry')
        result['index']=index_files(p.evaluate(INVENTORY))
        assert not errors,errors
        result['passed']=True
    except Exception:
        screenshot(p,dest,'failure',True)
        raise
    finally:
        (dest/'test.json').write_text(json.dumps(result,indent=2,ensure_ascii=False))
        p.context.close()


if __name__=='__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('--out',type=Path,required=True)
    ap.add_argument('--url')
    ap.add_argument('--source')
    ap.add_argument('--width',nargs='+',type=int,default=[320])
    ap.add_argument('--modes',nargs='+',default=['filters'])
    args=ap.parse_args()
    assert set(args.modes)<=({'filters'} if args.url else {'filters','late','unavailable','bad-data','module','resubmit'})
    with (nullcontext(args.url) if args.url else server()) as site,sync_playwright() as pw:
        with pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--disable-dev-shm-usage'])as b:
            for width in args.width:
                for name in args.modes:
                    exercise(b,site,width,args.out,name)
