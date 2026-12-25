"""Check a direct, fresh island entrance. All measurements use browser resource
timing, uncached GET bodies only. No substitutions on live pages."""
import argparse,shutil,json
from pathlib import Path
from contextlib import nullcontext
from browser import server, sync_playwright, new_page, settle, act, follow, plaza
from campus_recheck import ready
from campus import press,save,view
import observatory as sky

def read(p):
    p.wait_for_load_state('networkidle')
    settle(p)
    return p.evaluate("""()=>[...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')].filter(r=>r.name.startsWith(location.origin+'/')&&r.transferSize>0).map(r=>({url:r.name,encoded:r.encodedBodySize,decoded:r.decodedBodySize,transfer:r.transferSize}))""")
def sample(b,site,w,dest,place,do_more=False):
    errors=[]
    path=site+'?place='+place
    p=new_page(b,path,w,errors,2 if w==390 else 1,height={320:568,390:844}.get(w,900))
    try:
        ready(p,'sky' if place=='observatory' else 'spaceport')
        view(p)
        rows=read(p)
        label=p.locator('#location').inner_text()
        assert label==('觀月台' if place=='observatory' else '太空中心'),label
        assert p.locator('#world').is_visible()
        total=sum(f['encoded'] for f in rows)
        covers=[f for f in rows if 'full-moon.' in f['url']]
        print(w,place,total,covers)
        save(p,dest,place)
        if do_more:
            if place=='spaceport':
                follow(p)
                act(p,'e')
                p.locator('.port-bench').wait_for()
                press(p,'[data-pick="1"]')
                press(p,'[data-kse="run"]')
                assert p.locator('[data-kse="verdict"]').get_attribute('data-correct')=='true'
                save(p,dest,'instrument')
                press(p,'.port-head button')
            else:
                act(p,'e')
                sky.stage(p)
                save(p,dest,'telescope')
                press(p,sky.LEAVE)
                sky.street(p)
            plaza(p)
        report={'url':path,'stamp':p.locator('#island-version').get_attribute('href'),'width':w,
          'physicalDevice':None,'entry':label,'encoded':total,'requests':len(rows),'covers':covers,
          'files':rows,'errors':errors,'returned':do_more}
        (dest/f'{w}-{place}.json').write_text(json.dumps(report,ensure_ascii=False,indent=1))
        assert not errors,errors
        if do_more:
            assert len(covers)==1 and covers[0]['url'].endswith('full-moon.webp'),covers
            assert 0<total<=896*1024,total
    finally:p.context.close()

def fallback(b,site,dest):
    assert site.startswith('http://127.0.0.1:')
    p=b.new_page(viewport={'width':390,'height':844},locale='zh-TW',is_mobile=True,has_touch=True)
    p.route('**/city/{walk,walk.min}.js*',lambda r:r.abort())
    for place in ['spaceport','observatory']:
        p.goto(site+'?place='+place,wait_until='networkidle')
        poster=p.locator('#view-poster')
        poster.wait_for()
        assert poster.evaluate("async el=>{await el.decode();return el.naturalWidth===464&&el.naturalHeight===309}")
        assert '3D 無法載入' in poster.get_attribute('alt')
        assert p.locator('#world').is_hidden()
        view(p)
        save(p,dest,'flat-'+place)
        print('PASS flat',place,poster.get_attribute('src'))
    p.context.close()

ap=argparse.ArgumentParser()
ap.add_argument('--url')
ap.add_argument('--out',type=Path,required=True)
ap.add_argument('--width',type=int,default=390)
ap.add_argument('--place',choices=['both','observatory','spaceport'],default='both')
ap.add_argument('--operate',action='store_true')
ap.add_argument('--fallback',action='store_true')
a=ap.parse_args()
with (nullcontext(a.url) if a.url else server()) as site,sync_playwright() as pw:
    with pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']) as b:
        if a.fallback:fallback(b,site,a.out)
        for place in (['spaceport','observatory'] if a.place=='both' else [a.place]):
            sample(b,site,a.width,a.out,place,a.operate)
