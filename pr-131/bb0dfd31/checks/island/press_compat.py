"""Check the standalone press and the original citations after reusing its rig."""
from argparse import ArgumentParser
from contextlib import nullcontext
from pathlib import Path
import json, shutil, hashlib
from urllib.parse import urljoin
from playwright.sync_api import sync_playwright
from browser import server, settle
from metro import push

def check(b,url,out,width):
    out.mkdir(parents=True,exist_ok=True)
    p=b.new_page(viewport={'width':width,'height':844 if width>360 else 568},locale='zh-TW',
                is_mobile=width<600,has_touch=width<600,device_scale_factor=2 if width==390 else 1)
    errors=[]
    p.on('pageerror',lambda exc: errors.append(str(exc)))
    p.on('response',lambda r: errors.append([r.status,r.url]) if r.status>=400 else None)
    p.goto(urljoin(url,'qiaotou-experiment.html'),wait_until='networkidle')
    p.wait_for_function("!document.querySelector('#press').disabled")
    p.evaluate('document.fonts.ready')
    canvas=p.locator('#press-scene')
    assert p.locator('#press-fallback').is_hidden()
    def shot(name):
        settle(p)
        path=out/(name+'.png')
        canvas.screenshot(path=path)
        p.screenshot(path=out/(name+'-page.png'),scale='css')
        data=p.evaluate("""()=>['press-status','fiber','juice'].map(id=>document.getElementById(id).innerText)""")
        return {'values':data,'canvas':hashlib.sha256(path.read_bytes()).hexdigest()}
    start=shot('feed')
    push(p,'#press')
    end=shot('split')
    assert end['values'][1:]==['由右側排出','流入下方汁槽'] and '砂糖' in end['values'][0]
    assert start['canvas']!=end['canvas']
    push(p,'#reset')
    assert start==shot('undo')
    push(p,'.experiment-more summary')
    links=p.locator('.experiment-more a').evaluate_all("els=>els.map(e=>e.href)")
    assert len(links)>=2 and not errors
    record=dict(width=width,physical=False,version=b.version,url=p.url,errors=errors,links=links,
        start=start,end=end,passed=True)
    print(width,'PASS',start['canvas'][:9],end['canvas'][:9],flush=True)
    (out/'result.json').write_text(json.dumps(record,ensure_ascii=False,indent=2))
    p.close()

if __name__=='__main__':
    parser=ArgumentParser(description=__doc__)
    parser.add_argument('out',type=Path)
    parser.add_argument('--url')
    parser.add_argument('--width',nargs='+',type=int,default=[390,1280])
    a=parser.parse_args()
    with (nullcontext(a.url) if a.url else server()) as url,sync_playwright() as pw:
        with pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--disable-dev-shm-usage']) as b:
            for w in a.width:check(b,url,a.out/str(w),w)
