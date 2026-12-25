"""Use visible display controls and compare the badge to real HUD rectangles."""
import argparse, json, shutil
from contextlib import nullcontext
from pathlib import Path
from browser import server, sync_playwright, new_page, settle
from campus import press, view

def run(browser, site, dest, w, baseline=False):
    dest.mkdir(parents=True,exist_ok=True)
    errors=[]
    p=new_page(browser,site,w,errors,2 if w==390 else 1,height={320:568,390:844}.get(w,940))
    p.set_default_timeout(38000)
    report=dict(site=site,width=w,physical=False,touch=w<600,errors=errors,steps=[],baseline=baseline,
                source=p.locator('#island-version').get_attribute('href'))
    def store(name):
        settle(p)
        state=p.evaluate("""()=>{
          const badge=document.getElementById('island-fps'), rect=e=>{
            const {left,top,width,height}=e.getBoundingClientRect();
            return [left,top,width,height].map(x=>Math.round(x*10)/10);
          };
          const b=badge.getBoundingClientRect(), hits=[];
          for(const el of document.querySelectorAll('#viewer button,#viewer .location,#viewer .sky-tag,#viewer #location')){
            const r=el.getBoundingClientRect();
            if(Math.min(b.bottom,r.bottom)-Math.max(b.top,r.top)>.5 &&
               Math.min(b.right,r.right)-Math.max(b.left,r.left)>.5)
              hits.push(el.id||el.getAttribute('data-go')||el.innerText.slice(0,20));
          }
          const map=document.querySelector('#nearby-map'),m=map.getBoundingClientRect();
          const covered=[...document.querySelectorAll('.city-hud button,.viewer-bottom button')].filter(el=>{
            const r=el.getBoundingClientRect();
            return Math.min(r.right,m.right)>Math.max(r.left,m.left)+.5 &&
              Math.min(r.bottom,m.bottom)>Math.max(r.top,m.top)+.5;
          }).map(el=>el.id||el.getAttribute('aria-label'));
          return {fps:badge.textContent,quality:badge.dataset.quality,box:rect(badge),hits,covered,
            map:rect(document.querySelector('#nearby-map')),
            art:rect(document.querySelector('.gallery-pin')),
            width:document.documentElement.scrollWidth-innerWidth,
            place:document.querySelector('#location').innerText,
            large:document.documentElement.hasAttribute('data-large-hud')};
        }""")
        report['steps'].append(dict(name=name,**state))
        p.screenshot(path=dest/f'{w}-{name}.png',scale='css')
        print(w,name,state['hits'],state['box'],flush=True)
        assert state['box'][2]>0 and state['width']<=1
        if not baseline:
            assert not state['hits'],state
            if name in ('walk','expand','collapse'):
                assert state['map'][3]>=44 and not state['covered'],state
    try:
        p.locator('#walk').wait_for()
        assert p.locator('#island-fps').is_hidden()
        press(p,'.island-tools [data-display]')
        for name in ['large','fps']:
            choice=p.locator('.island-display[open] input[name='+name+']')
            if w<600:choice.tap()
            else:choice.press('Space')
            assert choice.is_checked()
        press(p,'.island-display[open] button')
        p.locator('#island-fps').wait_for()
        store('plaza')
        press(p,'#walk')
        view(p)
        store('first-walk')
        p.goto(site.split('?')[0]+'?place=library',wait_until='domcontentloaded')
        p.locator('#building-visit').wait_for()
        view(p)
        mini=p.locator('#nearby-map')
        mini.wait_for()
        store('walk')
        press(p,'#nearby-map')
        assert mini.get_attribute('aria-expanded')=='true'
        store('expand')
        press(p,'#nearby-map')
        assert mini.get_attribute('aria-expanded')=='false'
        store('collapse')
        assert not errors,errors
        report['pass']=True
    finally:
        (dest/f'{w}-fps.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
        p.context.close()

if __name__=='__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('--out',type=Path,required=True)
    ap.add_argument('--width',type=int,nargs='+',default=[390])
    ap.add_argument('--baseline',action='store_true')
    ap.add_argument('--url')
    a=ap.parse_args()
    with (nullcontext(a.url) if a.url else server()) as site, sync_playwright() as pw:
        with pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader','--disable-dev-shm-usage']) as b:
            for width in a.width:run(b,site,a.out,width,a.baseline)
