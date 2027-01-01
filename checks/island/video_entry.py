"""From the lab home to the shelf and back. Verify both use the published data."""
import json, argparse, shutil
from pathlib import Path
from urllib.parse import urljoin
from contextlib import nullcontext
from playwright.sync_api import sync_playwright
from browser import server,settle
from campus import press

def check(browser,url,w,args):
    out=args.out/str(w)
    out.mkdir(parents=True,exist_ok=True)
    mobile=w<600
    p=browser.new_page(viewport={'width':w,'height':{320:568,390:844}.get(w,900)},is_mobile=mobile,has_touch=mobile,
                       device_scale_factor=2 if mobile else 1,locale='zh-TW')
    errors=[];requests=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('request',lambda r:requests.append(r.url))
    p.on('response',lambda r:errors.append([r.status,r.url]) if r.status>=400 else None)
    home=urljoin(url,'index.html')
    p.goto(home,wait_until='domcontentloaded')
    pick='.home-topics a[href="knowledge-city.html#shorts"]'
    a=p.locator(pick)
    a.scroll_into_view_if_needed()
    p.evaluate('document.fonts.ready')
    settle(p)
    p.screenshot(path=out/'lab.png',scale='css')
    first=p.evaluate("""()=>({width:document.documentElement.scrollWidth,lab:typeof labContentCatalog.loadVideos,
                        links:[...document.querySelectorAll('.home-topics a')].map(a=>a.innerText)})""")
    assert first['width']<=w and first['lab']=='function' and '島上短片' in first['links'],first
    assert not any('island-videos' in path for path in requests)
    lab=p.evaluate("async()=>(await labContentCatalog.loadVideos()).map(f=>[f.id,f.title])")
    press(p,pick)
    p.wait_for_url(url+'#shorts')
    p.locator('.vs-grid').wait_for(timeout=65000)
    p.wait_for_function("()=>[...document.querySelectorAll('.vs-pick img')].slice(0,4).every(e=>e.naturalWidth>0)")
    p.screenshot(path=out/'island.png',scale='css')
    island=p.evaluate("()=>[...document.querySelectorAll('.vs-pick')].map(b=>[b.dataset.short,b.querySelector('strong').textContent])")
    assert lab==island and len(lab)>=4
    source=p.locator('#island-version').get_attribute('href')
    if args.source:assert source.endswith(args.source),source
    press(p,'#close-exhibit');p.locator('#exhibit').wait_for(state='hidden')
    assert not errors and not any(path.endswith(('.mp4','.vtt'))or 'youtube.' in path or 'youtu.be/' in path for path in requests),errors
    p.go_back(wait_until='domcontentloaded')
    p.wait_for_url(home)
    assert p.locator(pick).is_visible() and not errors,errors
    row=dict(passed=True,source=source,url=url,width=w,home=home,physical=False,actions=['home','island shelf','close','history back'],lab=lab,island=island,initial=first,errors=errors)
    (out/'home.json').write_text(json.dumps(row,ensure_ascii=False,indent=2))
    print(w,'PASS',source[-40:-31],len(lab))
    p.context.close()

if __name__=='__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('--url')
    ap.add_argument('--source')
    ap.add_argument('--out',type=Path,required=True)
    ap.add_argument('--width',type=int,nargs='+',default=[390])
    args=ap.parse_args()
    with (nullcontext(args.url)if args.url else server()) as url,sync_playwright() as pw,pw.chromium.launch(
       executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage'])as browser:
        for w in args.width:check(browser,url,w,args)
