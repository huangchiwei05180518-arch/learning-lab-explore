"""Repeat a set of eye-level views with the island's own resume format.
For walking / interaction coverage, use arcade.py, terminal_door.py separately.
"""
import argparse
import json
import math
import shutil
from contextlib import nullcontext
from pathlib import Path
from browser import new_page, pose, server, settle, sync_playwright
from campus import press, view

pi=math.pi
VIEWS={
    'mall-court': ('mall',-11.7,33,2.94,.131),
    'mall-near': ('mall',-9.7,37.45,2.704,.015),
    'mall-up': ('mall',-10.924,33.667,2.823,-.186,2.55),
    'mall-door': ('mall',-12,36,pi,.064),
    'mall-west': ('mall',-14.434,35.36,1.72,.022),
    'police-east': ('civic',-36.18,36.8,2.8,.025),
    'police-door': ('civic',-38.1,35.9,pi,.012),
    'police-west': ('civic',-39.95,36.7,-2.72,.032),
    'air-seat': ('air',-36.19,64.06,2.988,.129),
    'air-apron': ('air',-34.201,66.221,-1.913,.032),
    'air-door': ('air',-37.35,66.6,0,.07),
    'air-garden': ('air',-37.4,66.2,1.008,.102)
}

def stills(b,url,out,w,keys,sw=False,source='',views=VIEWS,night=False):
    out.mkdir(parents=True,exist_ok=True)
    height={320:568,390:844,844:390}.get(w,860)
    dpr=2 if w<500 else 1
    # Reuse the HTTP cache across photographs. Each tab still restores
    # a fresh snapshot and closes before the next one starts.
    class Views:
        context=None
        def new_page(self,**options):
            if not self.context:self.context=b.new_context(**options)
            return self.context.new_page()
    pages=Views()
    for name in keys:
        site,x,z,yaw,pitch,*level=views[name]
        start=dict(mode='walk',room='',x=x,z=z,yaw=yaw,pitch=pitch,lift=0,flying=False,elevation=level[0] if level else 0)
        errors=[]
        init="sessionStorage.setItem('knowledge-city-place-v1',JSON.stringify("+json.dumps(start)+"));"
        p=new_page(pages,url,w,errors,dpr,init,height=height)
        p.set_default_timeout(50000)
        data=dict(tag=name,initial=start,url=p.url,source=p.locator('#island-version').get_attribute('href'),
                  viewport=[w,height],dpr=dpr,software=sw,touch=w<600,physical=False,errors=errors)
        try:
            p.wait_for_function("document.getElementById('street-load').hidden")
            view(p)
            press(p,'#scene-fullscreen')
            p.locator("#scene-fullscreen[aria-pressed=true]").wait_for()
            if night:
                press(p,'#city-map-toggle')
                press(p,'#city-map [data-display]')
                press(p,'.island-display[open] input[name=night]')
                press(p,'.island-display[open] button')
                press(p,'#city-map-close')
            settle(p)
            actual=pose(p)
            data.update(actual=actual)
            assert all(abs(actual[k]-start[k])<.002 for k in ('x','z','yaw','pitch','elevation')),(name,actual)
            p.wait_for_function("""id=>performance.getEntriesByName('island:residency').at(-1)
                ?.detail.some(r=>r.id===id&&r.lod==='near')""",arg=site)
            settle(p)
            data.update(p.evaluate("""()=>({
              location:document.querySelector('#location').innerText,
              buffer:live.Buffer,texture:live.Texture,
              overflow:document.documentElement.scrollWidth-innerWidth,
              labels:[...document.querySelectorAll('.sky-tag')].filter(e=>e.offsetWidth).map(e=>e.dataset.id),
              near:performance.getEntriesByName('island:residency').at(-1).detail.filter(e=>e.lod==='near').map(e=>e.id)
            })"""))
            assert not errors and data['overflow']<2 and bool(data['buffer'])!=sw,data
            assert not source or data['source'].endswith(source),data['source']
            data['passed']=True
            print(w,name,data['location'],data['near'],data['labels'],flush=True)
        finally:
            p.screenshot(path=out/(name+'.png'),scale='css')
            (out/(name+'.json')).write_text(json.dumps(data,ensure_ascii=False,indent=2))
            p.close()
    if pages.context:pages.context.close()

def main(views=VIEWS):
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--out',type=Path,required=True)
    ap.add_argument('--width',type=int,default=390)
    ap.add_argument('--url')
    ap.add_argument('--source',default='')
    ap.add_argument('--software',action='store_true')
    ap.add_argument('--night',action='store_true')
    ap.add_argument('names',nargs='*')
    a=ap.parse_args()
    flags=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']
    if a.software:flags.append('--disable-webgl')
    with (nullcontext(a.url) if a.url else server()) as site,sync_playwright() as pw:
        with pw.chromium.launch(executable_path=shutil.which('chromium'),args=flags) as b:
            stills(b,site,a.out,a.width,a.names or list(views),a.software,a.source,views,a.night)
if __name__=='__main__':main()
