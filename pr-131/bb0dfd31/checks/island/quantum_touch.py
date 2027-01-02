"""Rotate while walking and comparing actual detector samples. Tap throughout."""
from slit_choice import predict
from argparse import ArgumentParser
from pathlib import Path
from browser import GUIDE, USE, new_page, pose, server, settle, sync_playwright
from campus import view
from shuttle import wait_area
from contextlib import nullcontext
import json,shutil

def run(b,site,out,large,version):
    errors=[]
    out.mkdir(exist_ok=True,parents=True)
    p=new_page(b,site+'?place=physics-lab',390,errors,2,"localStorage.setItem('knowledge-island:display:1',JSON.stringify({large:true,mode:'eco'}))" if large else '')
    p.set_default_timeout(65000)
    data={'url':p.url,'source':p.locator('#island-version').get_attribute('href'),'touch':True,'large':bool(large),'physical':False,'steps':[]}
    if version:assert data['source'].endswith(version)
    wait_area(p,'physics')
    p.locator(GUIDE).wait_for()
    def read(n):
        view(p)
        report=p.evaluate("""()=>{
           const panel=document.querySelector('.lesson-trail');
           const r=panel.getBoundingClientRect();
           return [...document.querySelectorAll('#viewer button,#island-stick,#city-lab button')].filter(b=>b.getClientRects().length&&getComputedStyle(b).visibility!=='hidden').map(b=>{
              const s=b.getBoundingClientRect();
              return {name:b.id||b.textContent,bad:s.left<0||s.right>innerWidth+1||s.bottom>innerHeight+1||s.top<0||
                Math.min(s.bottom,r.bottom)>Math.max(s.top,r.top)+.4&&Math.min(s.right,r.right)>Math.max(s.left,r.left)+.4||
                !b.contains(document.elementFromPoint(s.x+s.width/2,s.y+s.height/2)),left:s.left,top:s.top,bottom:s.bottom,width:s.width}
           })
        }""")
        issues=[r['name'] for r in report if r['bad']]
        p.screenshot(path=out/(n+'.png'),scale='css')
        print(large,n,issues)
        data['steps'].append(dict(tag=n,buttons=report,issues=issues,pose=pose(p),size=p.viewport_size))
    def rotate(w,h):
        p.set_viewport_size(dict(width=w,height=h))
        settle(p)
    def tap(s):
        p.locator(s).tap()
        settle(p)
    def go():
        label=p.locator(GUIDE).inner_text()
        tap(GUIDE)
        p.wait_for_function("old=>!['停下來',old].includes(document.querySelector('#building-visit').innerText)",arg=label)
    read('entrance')
    rotate(844,390);read('wide')
    tap('#near-action')
    predict(p)
    p.locator('#lab-fire').wait_for()
    read('bench')
    tap('#lab-compare')
    tap('#lab-fill')
    read('compare')
    tap('#lab-exit')
    read('left')
    assert data['steps'][4]['pose']==data['steps'][0]['pose']
    go()
    tap(USE)
    read('plates')
    rotate(390,844)
    read('turned')
    rotate(320,568)
    read('narrow')
    rotate(568,320)
    read('short')
    go()
    tap('#near-action')
    read('narrow-lab')
    tap('#lab-compare')
    read('narrow-count')
    assert p.locator('#lab-count').inner_text()=='每組 400 個落點'
    tap('#lab-exit')
    read('narrow-return')
    assert data['steps'][5]['pose']==data['steps'][8]['pose']
    data['errors']=errors
    (out/'check.json').write_text(json.dumps(data,ensure_ascii=False,indent=2))
    assert not errors and not any(s['issues'] for s in data['steps'])
    p.close()

if __name__=='__main__':
    ap=ArgumentParser(description=__doc__)
    ap.add_argument('output',type=Path)
    ap.add_argument('--url')
    ap.add_argument('--version')
    ap.add_argument('--modes',nargs='+',choices=['large','normal'],default=['normal','large'])
    a=ap.parse_args()
    with (nullcontext(a.url) if a.url else server()) as site,sync_playwright() as pw:
        with pw.chromium.launch(executable_path=shutil.which('chromium'),
                args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']) as b:
            for mode in a.modes:run(b,site,a.output/mode,mode=='large',a.version)
