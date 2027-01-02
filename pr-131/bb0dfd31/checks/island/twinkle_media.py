"""Local only. A generated silent colour test and WebVTT prove the player.
No clip metadata, mock poster or bytes are inserted into the release.
Requires ffmpeg, Chromium and Playwright. Never accepts a remote --url.
"""
import argparse
import json
import shutil
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.parse import urlsplit

from browser import server, sync_playwright, pose, settle, PROBE
from campus import press, view
from window_route import enter,start
from twinkle_walk import PLATE,ready,stamp,close,SEAL
from crossings import INSTRUMENT


def fixture(folder):
    file=folder/'test.mp4'
    subprocess.run(['ffmpeg','-loglevel','error','-f','lavfi','-i','testsrc=size=1280x720:rate=12',
       '-t','28','-pix_fmt','yuv420p','-c:v','libx264','-threads','2','-movflags','+faststart',
       '-preset','veryfast','-crf','29','-an',str(file)],check=True)
    movie=file.read_bytes()
    assert 1000<len(movie)<1_000_000
    return {'test.mp4':('video/mp4',movie),
      'test.svg':('image/svg+xml',b'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 90"><rect width="160" height="90" fill="navy"/><text x="10" y="54" font-size="36" fill="white">TEST</text></svg>'),
      'test.vtt':('text/vtt',b'WEBVTT\n\n00:00.000 --> 00:28.000\nTEST ONLY\n')}


def run(browser,url,files,w,out):
    out.mkdir(parents=True,exist_ok=True)
    p=browser.new_page(viewport={'width':w,'height':{1280:900,390:844,320:568}[w]},
         device_scale_factor=1 if w>=600 else 2,is_mobile=w<600,has_touch=w<600,locale='zh-TW')
    g=p.locator
    p.set_default_timeout(44000)
    p.add_init_script(PROBE+INSTRUMENT)
    calls=[];errors=[];scripts=[]
    bare=w==390
    result=dict(fixture=True,officialClip=False,physical=False,width=w,requests=calls,errors=errors,
                bytes=len(files['test.mp4'][1]),browser=browser.version,videoOnly=bare,scripts=scripts)
    def save(tag):p.screenshot(path=out/(tag+'.png'),scale='css')
    p.on('pageerror',lambda e:errors.append(str(e)))
    def asset(route):
        name=urlsplit(route.request.url).path.split('/')[-1]
        mime,data=files[name];calls.append(name)
        if name=='test.mp4' and result.get('fail'):
            route.abort()
        else: route.fulfill(status=200,body=data,content_type=mime)
    def labels(route):
        source=Path('city/challenge-labels.js').read_text()
        key='export const twinkleSeal={'
        assert key in source
        clip=dict(video='./test.mp4')
        if not bare:clip.update(poster='./test.svg',captions='./test.vtt',transcript='TEST ONLY')
        source+='\ntwinkleSeal.clip='+json.dumps(clip)+';\n'
        route.fulfill(content_type='text/javascript',body=source)
    p.route('**/challenge-labels.js*',labels)
    def module(route):
        scripts.append(route.request.url)
        if w==1280 and len(scripts)==1:route.abort()
        else:route.continue_()
    p.route('**/short-lesson.min.js*',module)
    p.route('**/short-lesson.js*',module)  # retry bypasses a failed import-map URL
    p.route('**/test.*',asset)
    def usable(selector):
        ok=g(selector).evaluate("""b=>{
          const r=b.getBoundingClientRect();
          return r.left>=0&&r.top>=0&&r.bottom<=innerHeight+1&&r.right<=innerWidth+1&&r.height>=44
            &&b.scrollWidth<=b.clientWidth+1&&b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
        }""")
        assert ok,selector
    try:
        p.goto(url,wait_until='domcontentloaded')
        g('#world').wait_for()
        if w!=320:start(p)
        else:view(p)
        enter(p,'observatory','sky')
        if w==320:view(p)
        before=result['before']=pose(p)
        press(p,'#city-place-toggle')
        settle(p);usable('#tw-card')
        save('card')
        result['beforePress']=[*calls,*scripts]
        assert not calls and not scripts and not stamp(p)
        assert '28 秒短片' in g('#tw-card').inner_text()
        assert not g('video').count()
        press(p,'#tw-card')
        if w==1280:
            g('#exhibit [role=status]').filter(has_text='播放器未載入').wait_for(timeout=9000)
            assert not calls and not stamp(p)
            usable('#exhibit button:has-text("重試短片")')
            usable('#exhibit button:has-text("直接測量")')
            save('blocked-module')
            press(p,'#exhibit button:has-text("重試短片")')
        vid=g('video')
        vid.wait_for(timeout=11000)
        def playing():
            if vid.evaluate('e=>e.paused'):vid.press('Space')
            p.wait_for_function("document.querySelector('video')?.currentTime>.25")
            return vid.evaluate("""v=>({width:v.videoWidth,height:v.videoHeight,duration:v.duration,
              seconds:v.currentTime,inline:v.playsInline,captions:v.textTracks[0]?.cues?.length,
              sample:v.getVideoPlaybackQuality().totalVideoFrames})""")
        result['card']=playing()
        assert result['card']['inline'] and result['card']['sample']>0
        assert (not g('.tw-film details').count() and set(calls)=={'test.mp4'}) if bare else result['card']['captions']==1
        usable('#tw-start');usable('#close-exhibit')
        save('card-video')
        press(p,'#close-exhibit');g('video').wait_for(state='detached')
        settle(p)
        assert not stamp(p) and pose(p)==before and g('#tw-card').is_visible()
        assert not p.evaluate("performance.getEntriesByName('island:residency').at(-1).detail.some(x=>x.id==='twinkle')")
        press(p,'[aria-label="關閉觀察選單"]')
        g('#city-place-controls').wait_for(state='hidden');settle(p)
        if w<600:p.touchscreen.tap(*PLATE[w])
        else:p.mouse.click(*PLATE[w])
        vid.wait_for(timeout=11500)
        result['plate']=playing()
        assert result['plate']['duration']==28 and result['plate']['width']==1280
        save('plate-video')
        if w==390:
            result['naturalEnd']=True
            p.wait_for_function("document.querySelector('video')?.currentTime>=26.5",timeout=39000)
            result['nearEnd']=vid.evaluate("""v=>({at:v.currentTime,frames:v.getVideoPlaybackQuality().totalVideoFrames,
                dropped:v.getVideoPlaybackQuality().droppedVideoFrames})""")
            save('last-seconds')
        else:
            result['naturalEnd']=False
            press(p,'#tw-start')
        ready(p);save('after-video')
        assert pose(p)==before and not stamp(p)
        press(p,'#tw-save');press(p,'#tw-times [data-ms="500"]');press(p,'#tw-save')
        assert stamp(p)==[SEAL]
        save('after-comparison');close(p)
        result['after']=pose(p)
        assert not errors and pose(p)==before
        result['peak']=max(p.evaluate('crossings'),key=lambda r:r['total'])
        assert result['peak']['total']<=24*1024**2
        if w==320:
            result['fail']=True
            press(p,'#city-place-toggle');press(p,'#tw-card')
            g('.tw-film [role=status]').filter(has_text='短片未載入').wait_for(timeout=8500)
            usable('#tw-start');usable('.tw-film button:has-text("重試短片")')
            assert g('#tw-start').evaluate("""b=>{
              const a=document.createRange();a.selectNodeContents(b);return a.getClientRects().length===1;
            }""")
            press(p,'.tw-film summary')
            assert 'TEST ONLY' in g('.tw-film details').inner_text()
            save('blocked-video')
            result['fail']=False
            press(p,'.tw-film button:has-text("重試短片")')
            result['retry']=playing()
            assert result['retry']['duration']==28
            save('retried')
            press(p,'#tw-start')
            ready(p)
            assert '16.0 → 5.3' in g('#tw-note').inner_text()
            close(p)
            assert stamp(p)==[SEAL] and pose(p)==before
        assert not errors
        result['passed']=True
        print('PASS synthetic only',w,result['plate'],result['peak']['total'],flush=True)
    except Exception:
        print('failed',w,errors,calls,g('#exhibit').inner_text()[:160],flush=True)
        save('failure');raise
    finally:
        (out/'check.json').write_text(json.dumps(result,indent=2,ensure_ascii=False))
        p.context.close()


if __name__=='__main__':
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--width',type=int,nargs='+',default=[390,320,1280])
    ap.add_argument('--out',type=Path,required=True)
    args=ap.parse_args()
    with TemporaryDirectory() as d,server() as url,sync_playwright() as pw, \
          pw.chromium.launch(executable_path=shutil.which('chromium'),args=[
          '--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']) as b:
        files=fixture(Path(d))
        for w in args.width:run(b,url,files,w,args.out/str(w))
