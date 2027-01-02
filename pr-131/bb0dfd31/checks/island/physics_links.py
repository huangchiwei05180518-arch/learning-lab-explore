"""Public search surface, route deep link and return to the retained query."""
import argparse,json,shutil
from contextlib import nullcontext
from pathlib import Path
from urllib.parse import urljoin,urlsplit,parse_qs
from browser import sync_playwright,server,settle,pose
from campus import press
from field_walk import stamps

def verify(browser,city,out,source,width,plaza=False):
    target=out/str(width)
    target.mkdir(parents=True,exist_ok=True)
    p=browser.new_page(viewport=dict(width=width,height={320:568,390:844}.get(width,900)),
        has_touch=width<600,is_mobile=width<600,device_scale_factor=2 if width<600 else 1,locale='zh-TW')
    p.set_default_timeout(48000)
    errors=[]
    data=dict(errors=errors,lookups=[],touch=width<600,width=width,physical=False)
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('response',lambda r:errors.append([r.status,r.url]) if r.status>=400 else None)
    def snap(tag):
        settle(p)
        p.screenshot(path=target/(tag+'.png'),scale='css')
    try:
        p.goto(urljoin(city,'articles.html'),wait_until='domcontentloaded')
        terms=['記憶迷宮','迷宮','回想','試點','物理樓記憶路線','實驗室記憶迷宮',
               '雙縫回想','物理實驗樓記憶路線','記憶路線','記憶迷宮試點']
        if plaza:terms=['廣場的三個記號','回想三站','廣場三站','主線回想']
        for i,name in enumerate(terms):
            field=p.locator('#q')
            field.fill(name)
            field.press('Enter')
            p.wait_for_function("n=>document.querySelector('#count').textContent.includes(n)",arg=name)
            settle(p)
            p.locator('#count').evaluate("e=>e.scrollIntoView({block:'start',behavior:'instant'})")
            rows=p.locator('#items li[data-key]').evaluate_all("""list=>list.map(el=>{
              const a=el.querySelector('h3 a');
              return {key:el.dataset.key,title:a.textContent,href:a.href,selector:'#'+a.id}
            })""")
            snap('search'+str(i))
            data['lookups'].append(dict(query=name,rows=rows,count=p.locator('#count').inner_text()))
            print(width,name,[r['key'] for r in rows[:3]],flush=True)
            hits=[r for r in rows if r['key']=='guide:knowledge-city' and terms[0] in r['title']]
            assert len(hits)==1 and rows[0]==hits[0],rows[:3]
            hit=hits[0]
            dest=urlsplit(hit['href'])
            args=parse_qs(dest.query)
            assert dest.path.endswith('/knowledge-city.html') and args['place']==['plaza' if plaza else 'physics-lab']
            assert args['goal']==['plaza-recall' if plaza else 'physics-recall'] and 'articles.html?' in args['returnTo'][0]
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
        press(p,hit['selector'])
        p.wait_for_url('**/knowledge-city.html?**')
        data['dest']=p.url
        data['source']=p.locator('#island-version').get_attribute('href')
        if source:assert data['source'].endswith(source)
        if plaza:
            panel=p.locator('#plaza-recall[open][data-step=pending]')
            panel.wait_for()
            assert '物理實驗樓' in panel.inner_text() and panel.locator('[data-place]').count()==0
            assert not stamps(p)
            snap('first')
            press(p,'#plaza-recall [data-close]')
            panel.wait_for(state='detached')
        else:
            p.locator('#recall-panel[data-arrived][data-station="labPlate"]').wait_for()
            snap('first')
            data['pose']=pose(p)
            assert data['pose']['room']=='physics'
            assert 'physics-recall' not in stamps(p)
            assert p.locator('.rm-choices button').count()==2
        press(p,'[data-experiment-search-return]')
        p.wait_for_url('**/articles.html?**')
        p.locator('#items h3 a').first.wait_for()
        assert p.locator('#q').input_value()==name
        data['return']=p.url
        snap('return')
        assert not errors,errors
        data['passed']=True
    finally:
        if not data.get('passed'):snap('failure')
        (target/'receipts.json').write_text(json.dumps(data,ensure_ascii=False,indent=2))
        p.close()

if __name__=='__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('--url')
    ap.add_argument('--plaza',action='store_true')
    ap.add_argument('--source')
    ap.add_argument('--width',type=int,nargs='+',default=[390])
    ap.add_argument('--out',type=Path,required=True)
    args=ap.parse_args()
    with (nullcontext(args.url) if args.url else server()) as city,sync_playwright() as w:
        with w.chromium.launch(executable_path=shutil.which('chromium'),
            args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']) as b:
            for width in args.width:verify(b,city,args.out,args.source,width,args.plaza)
