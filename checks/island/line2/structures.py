"""Make identical controlled views, separate from walking evidence."""
from browser import server,sync_playwright,shutil
import sys,json,base64,os
from pathlib import Path
here=Path(__file__).resolve().parent

def open_scene(b,url,extra={}):
    p=b.new_page(viewport={'width':1120,'height':720})
    p.set_default_timeout(150000)
    p.on('pageerror',lambda e:print(e))
    p.on('console',lambda m:print(m.text[:250]) if m.type=='error' else None)
    p.route('**/model-compare.html',lambda r:r.fulfill(content_type='text/html',body='<meta charset="utf-8"><script type="importmap">{"imports":{"three":"./vendor/three.module.js"}}</script>'))
    for key,file in {'structures.mjs':here/'structures.mjs',**extra}.items():
        p.route('**/'+key,lambda r,request,*,f=file:r.fulfill(content_type='text/javascript',body=Path(f).read_text()))
    p.goto(url.replace('knowledge-city.html','model-compare.html'))
    p.evaluate('document.fonts.ready')
    return p

def chromium(pw):
    return pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage'])
if __name__=='__main__':
    mode,dest=sys.argv[1:3];dest=Path(dest);dest.mkdir(exist_ok=True,parents=True)
    with server() as u,sync_playwright() as pw,chromium(pw) as b:
        p=open_scene(b,u)
        record=p.evaluate("async m=>JSON.parse(JSON.stringify(await (await import('./structures.mjs')).shoot(m)))",mode)
        (dest/'record.json').write_text(json.dumps(record,indent=1,ensure_ascii=False))
        for name in record['cameras']:
            raw=base64.b64decode(p.evaluate("key=>drawFrame(key)",name))
            assert len(raw)>6000,(name,len(raw))
            (dest/(name+'.png')).write_bytes(raw)
            print(name,len(raw),flush=True)
