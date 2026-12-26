"""Exercise artwork recovery with real files and a labelled client-side outage."""
import argparse,shutil,json
from pathlib import Path
from contextlib import nullcontext
from urllib.parse import urljoin
from browser import sync_playwright,server,settle


def run(site,browser,args):
    out=args.out
    out.mkdir(parents=True,exist_ok=True)
    result=[]
    p=browser.new_page(viewport=dict(width=390,height=844),is_mobile=True,has_touch=True,device_scale_factor=2)
    p.set_default_timeout(10500)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    for kind,selector in [('freshwater','.fw-r3-art'),('alpine','.r4-main-art')]:
        image=urljoin(site,'assets/diagram-thumbs/'+kind+'-board-r1.webp')
        failed=[]
        def offline(route):
            failed.append(route.request.url)
            route.abort('failed')
        p.route(image,offline)
        p.goto(urljoin(site,'ecosystem-'+kind+'-story.html#diagram'),wait_until='domcontentloaded')
        panel=p.locator(selector).first
        banner=p.get_by_role('button',name='重新載入底圖').first
        banner.wait_for()
        assert failed and p.get_by_text('圖解底圖暫時無法載入',exact=False).first.is_visible()
        p.screenshot(path=out/(kind+'-blocked.png'),scale='css')
        p.unroute(image,offline)
        with p.expect_response(lambda r:r.url.startswith(image+'?retry=') and r.ok) as response:
            banner.tap()
        banner.wait_for(state='detached')
        settle(p)
        src=panel.evaluate("""e=>e.querySelector('image')?.getAttribute('href')||getComputedStyle(e).backgroundImage""")
        assert response.value.url in src
        assert not p.get_by_role('button',name='重新載入底圖').count()
        p.screenshot(path=out/(kind+'-restored.png'),scale='css')
        result.append(dict(site=p.url,blocked=failed,status=response.value.status,recovered=src))
        print('RESTORED',kind,response.value.status,flush=True)
    assert not errors,errors
    p.context.close()
    (out/'fault.json').write_text(json.dumps(dict(simulatedFailure=True,width=390,physical=False,checks=result,errors=errors),indent=2))

if __name__=='__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('--url')
    ap.add_argument('--out',type=Path,required=True)
    args=ap.parse_args()
    with (nullcontext(args.url) if args.url else server()) as site,sync_playwright() as pw, \
         pw.chromium.launch(executable_path=shutil.which('chromium')) as b:
        run(site,b,args)
