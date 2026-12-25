"""Isolated failure injection and a normal night shot. Never reuse these as visitor actions."""
import argparse
import json
import shutil
from contextlib import nullcontext
from pathlib import Path
from browser import new_page,server,sync_playwright,settle,pose
from campus import press,view

ap=argparse.ArgumentParser()
ap.add_argument('--out',required=True,type=Path)
ap.add_argument('--url')
ap.add_argument('--source')
args=ap.parse_args()
args.out.mkdir(exist_ok=True,parents=True)
errors=[];requests=[];held=[];views=[];writes=[]
with (nullcontext(args.url) if args.url else server()) as url,sync_playwright() as pw, \
        pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']) as b:
    p=new_page(b,url,390,errors,2)
    p.set_default_timeout(48000)
    src=p.locator('#island-version').get_attribute('href')
    if args.source:assert src.endswith(args.source)
    data=dict(url=p.url,source=src,browser=b.version,width=390,dpr=2,touch=True,physical=False,fixture=True,
              console=errors,requestFailures=requests,steps=views,networkWrites=writes)
    p.on('requestfailed',lambda req:requests.append([req.url,req.failure]))
    p.on('request',lambda req:writes.append([req.url,req.method]) if req.method not in ('GET','HEAD') else None)
    shutter='#city-map [data-field-camera]'
    pattern='**/city/field-camera.js*'
    dlg='.field-camera'
    def shot(name):
        settle(p)
        p.screenshot(path=args.out/(name+'.png'),scale='css')
        views.append(dict(tag=name,pose=pose(p),text=p.locator(dlg).inner_text() if p.locator(dlg).count() else None))
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
    def show():
        press(p,'#city-map-toggle');p.locator(shutter).wait_for()
    def close():
        press(p,'.fc-return')
        p.locator(dlg).wait_for(state='detached')
    try:
        press(p,'#walk')
        view(p)
        p.route(pattern,lambda r:held.append(r),times=1)
        show()
        with p.expect_request(pattern):press(p,shutter)
        shot('pending')
        press(p,'#city-map-close')
        with p.expect_request_finished(lambda x:'field-camera.js?' in x.url):
            held.pop().continue_()
        p.locator(shutter+'[aria-busy=true]').wait_for(state='detached')
        shot('late')
        assert not p.locator(dlg).count()
        p.reload(wait_until='networkidle')
        if p.locator('#walk').is_visible():press(p,'#walk')
        view(p)
        p.route(pattern,lambda r:r.abort(),times=1)
        show()
        press(p,shutter)
        p.locator(shutter).filter(has_text='重試拍照').wait_for()
        shot('missing')
        p.evaluate("""()=>{
          const original=URL.createObjectURL,revoke=URL.revokeObjectURL;
          window.blobs={live:[],sizes:[]};
          URL.createObjectURL=function(blob){
            const url=original.call(this,blob);
            if(blob.type==='image/jpeg'){blobs.live.push(url);blobs.sizes.push(blob.size);}
            return url;
          };
          URL.revokeObjectURL=function(url){
            blobs.live=blobs.live.filter(row=>row!==url);
            return revoke.call(this,url);
          };
        }""")
        before=pose(p)
        with p.expect_request(pattern) as req:press(p,shutter)
        assert 'retry=' in req.value.url
        p.locator('.fc-view').wait_for()
        shot('recovered')
        assert p.evaluate('blobs.live.length')==1
        press(p,'.fc-view');press(p,'.fc-keep');close()
        assert p.evaluate('blobs.live.length')==0
        assert pose(p)==before
        show()
        # Drop one and only one copy of the rendered world into the offscreen
        # canvas. Do not alter the actual street, the camera or the record.
        p.evaluate("""()=>{
          const proto=CanvasRenderingContext2D.prototype;
          const draw=proto.drawImage;
          window.dropped=0;
          proto.drawImage=function(image,...rest){
            if(image===document.getElementById('world')&&!this.canvas.isConnected){
              proto.drawImage=draw;
              window.dropped++;
              return;
            }
            return draw.call(this,image,...rest);
          };
        }""")
        press(p,shutter)
        p.locator('.fc-message').filter(has_text='沒有可用').wait_for()
        shot('black')
        assert p.evaluate('dropped')==1 and p.evaluate('blobs.sizes.length')==1
        assert not p.locator('.fc-view').is_visible()
        close()
        assert pose(p)==before
        if not p.locator('#city-map').is_visible():show()
        press(p,'#city-map [data-display]')
        for q in ['input[value=eco]','input[name=large]','input[name=night]']:
            press(p,'.island-display label:has('+q+')')
            assert p.locator('.island-display '+q).is_checked()
        press(p,'.island-display button')
        p.locator('.island-display').wait_for(state='detached')
        press(p,'#city-map-close')
        view(p);shot('night-street')
        show();press(p,shutter)
        p.locator('.fc-meta span').filter(has_text='夜景').wait_for()
        shot('night')
        press(p,'.fc-swap')
        p.locator('.fc-meta span').filter(has_text='日景').wait_for()
        shot('day')
        assert p.evaluate('blobs.live.length')==1
        press(p,'.fc-swap');press(p,'.fc-large')
        shot('night-big')
        close()
        data['blobs']=p.evaluate('blobs')
        assert not data['blobs']['live'] and len(data['blobs']['sizes'])==4
        assert len(requests)==1 and 'field-camera.js' in requests[0][0] and requests[0][1]=='net::ERR_FAILED',requests
        assert len(errors)<=1 and all(e=='Failed to load resource: net::ERR_FAILED' for e in errors),errors
        assert not writes
        assert p.locator('#island-version').get_attribute('href')==src
        data['passed']=True
        print('PASS delayed response, retry, no blank shot, night preview, URL cleanup, no writes')
    except Exception:
        p.screenshot(path=args.out/'failure.png',scale='css')
        raise
    finally:
        for r in held:r.abort()
        (args.out/'retry.json').write_text(json.dumps(data,ensure_ascii=False,indent=2))
