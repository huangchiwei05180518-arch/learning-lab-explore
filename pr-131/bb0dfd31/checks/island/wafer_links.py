"""Browser contract for catalogue, in-place experiment and four old URLs."""
import argparse,json,shutil
from contextlib import nullcontext
from pathlib import Path
from urllib.parse import urljoin,urlsplit,parse_qs
from browser import sync_playwright,server,settle,GUIDE
from campus import press

def verify(browser,city,out,source,width,legacy):
    target=out/str(width)
    target.mkdir(parents=True,exist_ok=True)
    p=browser.new_page(viewport=dict(width=width,height={320:568,390:844}.get(width,900)),
        has_touch=width<600,is_mobile=width<600,device_scale_factor=2 if width<600 else 1,locale='zh-TW')
    p.set_default_timeout(78000)
    errors=[]
    data=dict(errors=errors,legacy=[],lookups=[],touch=width<600,width=width,physical=False)
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('response',lambda r:errors.append([r.status,r.url]) if r.status>=400 else None)
    def snap(tag):
        settle(p)
        p.screenshot(path=target/(tag+'.png'),scale='css')
    def gate(frame):
        frame.locator(GUIDE).wait_for()
        frame.locator(GUIDE).filter(has_text='無塵衣').wait_for()
        assert '晶圓學習館' in frame.locator('#location').inner_text()
        version=frame.locator('#island-version').get_attribute('href')
        if source:assert version.endswith(source),version
        assert frame.locator('#world').is_visible()
        return version
    try:
        p.goto(urljoin(city,'articles.html?content=experiment'),wait_until='domcontentloaded')
        for i,name in enumerate(['晶圓學習館｜八站產線','良率挑戰','晶圓良率挑戰']):
            q=p.locator('#q')
            q.fill(name)
            q.press('Enter')
            p.wait_for_function("n=>document.querySelector('#count').textContent.includes(n)",arg=name)
            settle(p)
            p.locator('#count').evaluate("e=>e.scrollIntoView({block:'start',behavior:'instant'})")
            rows=p.locator('#items li[data-key]').evaluate_all("""list=>list.map(el=>{
              const a=el.querySelector('h3 a');
              return {key:el.dataset.key,title:a.textContent,href:a.href,selector:'#'+a.id}
            })""")
            snap('search'+str(i))
            data['lookups'].append(dict(query=name,rows=rows))
            print(width,name,[r['key'] for r in rows][:3],flush=True)
            right=[r for r in rows if 'city-wafer-line' in r['key']]
            assert len(right)==1 and (i==0 or len(rows)==1),rows[:3]
            hit=right[0]
            dest=urlsplit(hit['href'])
            assert dest.path.endswith('/knowledge-city.html') and parse_qs(dest.query)['exhibit']==['wafer-hall']
            assert 'returnTo' in parse_qs(dest.query)
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
        press(p,hit['selector'])
        p.locator('dialog.lab-inline-dialog[open] iframe').wait_for()
        frame=p.frame_locator('.lab-inline-frame')
        data['version']=gate(frame)
        snap('at-door')
        press(p,'.lab-inline-head button')
        p.locator('.lab-inline-dialog[open]').wait_for(state='detached')
        assert p.locator('#q').input_value()==name
        snap('back-to-search')
        if legacy:
            for i,old in enumerate(['wafer-experiment.html','wafer-experiment/index.html',
                'experiments/semiconductor-fab.html','experiments/semiconductor-fab/index.html']):
                p.goto(urljoin(city,old+'?returnTo=articles.html%23search&from=watch#same'),wait_until='commit')
                p.wait_for_url('**/knowledge-city.html?exhibit=wafer-hall**')
                dest=urlsplit(p.url)
                assert parse_qs(dest.query)=={'exhibit':['wafer-hall'],'from':['watch'],'returnTo':['articles.html#search']}
                assert dest.fragment=='same'
                assert gate(p)==data['version']
                assert not p.evaluate("performance.getEntriesByType('resource').some(e=>/wafer-(focused|yield)[.]m?js$/.test(new URL(e.name).pathname))")
                data['legacy'].append(dict(old=old,href=p.url))
                snap('legacy'+str(i))
                print(width,old,'OK',flush=True)
        assert not errors,errors
        data['passed']=True
    finally:
        if not data.get('passed'):snap('failure')
        (target/'receipts.json').write_text(json.dumps(data,ensure_ascii=False,indent=2))
        p.close()

if __name__=='__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('--url')
    ap.add_argument('--source')
    ap.add_argument('--width',type=int,nargs='+',default=[390,320,1280])
    ap.add_argument('--out',type=Path,required=True)
    args=ap.parse_args()
    with (nullcontext(args.url) if args.url else server()) as city,sync_playwright() as w:
        with w.chromium.launch(executable_path=shutil.which('chromium'),
            args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']) as b:
            for width in args.width:verify(b,city,args.out,args.source,width,width==390)
