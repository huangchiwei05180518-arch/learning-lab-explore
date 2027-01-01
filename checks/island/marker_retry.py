"""Exercise device loss, selective retry, diagram return and opt-in voice wiring.
--fixture is restricted to a local server. It uses synthetic silence, never
a production voice, and only supplies the same contract as a signed-off cue.
"""
from slit_choice import predict
import argparse,io,json,shutil,wave
from contextlib import nullcontext
from pathlib import Path

from browser import new_page,pose,server,settle,sync_playwright
from campus import press,view
from marker_walk import DOCK,result,data


def run(browser,url,case,folder,source):
    folder.mkdir(exist_ok=True,parents=True)
    events=[]
    w=320 if case in ['detail','fixture'] else 390
    log=dict(width=w,physical=False,case=case,url=url,errors=[],missed=[],events=events,blocked=[])
    page=new_page(browser,url,w,log['errors'],2,height=568 if w==320 else 844,touch=True)
    page.set_default_timeout(24000)
    find=page.locator
    def shot(tag):
        settle(page)
        events.append(dict(tag=tag,pose=pose(page),dock=page.evaluate(DOCK),dialog=find('#exhibit').is_visible()))
        page.screenshot(path=folder/(tag+'.png'),scale='css')
        print(case,tag,flush=True)
    def drop(route):
        log['blocked'].append(route.request.url)
        route.abort()
    def done():
        if case=='fixture' or case=='flat':return
        assert not [item for item in events if item['dock'] and not item['dialog'] and
          (max(item['dock']['scroll'])>1 or any(not c['clear'] for c in item['dock']['controls']))]
    page.on('requestfailed',lambda r:log['missed'].append([r.url,r.failure]))
    try:
        log['source']=find('#island-version').get_attribute('href')
        if source:assert log['source'].endswith(source)
        if case=='flat':
            page.route('**/city/{walk,walk.min}.js*',drop)
            page.goto(url+'?exhibit=double-slit',wait_until='domcontentloaded')
            find('#exhibit[open]').wait_for()
            assert '3D 未載入' in find('#exhibit-title').inner_text()
            shot('flat')
            press(page,'#exhibit-body button:has-text("觀測效應")')
            find('.mb-ask').wait_for()
            shot('predict')
            press(page,'.mb-choices button:nth-child(3)')
            assert find('.mb-board').is_visible()
            shot('observe')
            press(page,'.mb-back')
            press(page,'#close-exhibit')
            assert find('.mb-board').count()==0
            shot('back')
        else:
            press(page,'.first-route a:first-of-type')
            view(page)
            find('#near-action').wait_for()
            find('#street-load').wait_for(state='hidden')
            press(page,'#near-action')
            predict(page)
            find('#lab-fire').wait_for()
            if case=='index':
                # A failed optional recording index must not block text.
                seen=[]
                page.on('request',lambda r:seen.append(r.url) if '/physics-cues.js' in r.url else None)
                page.route('**/city/physics-cues.js*',drop,times=1)
                press(page,'#lab-brief')
                find('#lab-reading [data-page]').wait_for()
                assert find('#lab-reading .bg-sound').is_hidden()
                assert find('#lab-reading blockquote').inner_text()
                shot('index-offline')
                press(page,'.bg-close')
                press(page,'#lab-brief')
                find('#lab-reading .bg-close').wait_for()
                assert len(seen)==2 and '?retry=' in seen[-1]
                log['indexAttempts']=seen
                shot('index-back')
                press(page,'.bg-close')
                press(page,'#lab-exit')
            if case=='fixture':
                log['fixture']='Local 3s, 8 kHz silence. Not the recording.'
                probe(page,log,shot,drop)
            if case=='retry':
                page.route('**/city/bench-guide.js*',drop,times=1)
                page.route('**/quantum-double-slit.html',drop,times=1)
                press(page,'#lab-brief')
                again='#lab-reading>button:has-text("重試")'
                find(again).wait_for()
                shot('guide-offline')
                press(page,again)
                find('.bench-guide [data-again]').wait_for()
                shot('article-offline')
                press(page,'#lab-reading [data-again]')
                find('.bench-guide [data-page]').wait_for()
                shot('recovered')
                press(page,'.bg-close')
            if case not in ('fixture','index'):
                press(page,'#lab-compare')
                press(page,'#lab-fill')
                before=data(page)
                if case=='retry':
                    page.route('**/city/marker-bench.js*',drop,times=1)
                    press(page,'#lab-marker')
                    find('#lab-marker:has-text("重試")').wait_for()
                    shot('marker-offline')
                press(page,'#lab-marker')
                find('.mb-ask').wait_for()
                press(page,'#lab-brief')
                find('.bg-close').wait_for()
                assert '先預測' in find('#lab-reading blockquote').inner_text()
                shot('reminder')
                press(page,'.bg-close')
                press(page,'.mb-choices button:first-child')
                press(page,'.mb-save')
                state=result(page)
                original=pose(page)
                shot('reading')
                if case=='detail':
                    press(page,'#scene-fullscreen')
                    find('#scene-fullscreen[aria-pressed=true]').wait_for()
                    shot('expanded')
                    press(page,'#lab-screenshot')
                    find('.lab-capture img').wait_for()
                    assert all(str(n) in find('.lab-capture figcaption').inner_text() for n in state)
                    shot('capture')
                    press(page,'#close-exhibit')
                    press(page,'[data-city-reader]')
                    page.frame_locator('.city-diagram-frame').locator('main#diagram .slits-board').wait_for()
                    shot('diagram')
                    press(page,'#close-exhibit')
                    assert find('.mb-save').get_attribute('aria-disabled')=='true'
                    shot('resumed')
                    press(page,'#scene-fullscreen')
                    find('#scene-fullscreen[aria-pressed=false]').wait_for()
                    view(page)
                assert result(page)==state and pose(page)==original and before==data(page)
                press(page,'#lab-exit')
                shot('back')
                press(page,'#near-action')
                press(page,'#lab-marker')
                find('.mb-test').wait_for()
                assert result(page)==state and before==data(page)
                shot('again')
                press(page,'#lab-exit')
            press(page,'#return-to-entry')
            find('#return-to-entry').wait_for(state='hidden')
            shot('outside')
        assert not [m for m in log['errors'] if 'net::ERR_FAILED' not in m],log['errors']
        assert all(any(u==x and why=='net::ERR_FAILED' for x,why in log['missed']) for u in log['blocked'])
        done()
        log['ok']=True
    except Exception:
        shot('failure')
        raise
    finally:
        (folder/'walk.json').write_text(json.dumps(log,ensure_ascii=False,indent=2))
        page.context.close()


def probe(page,log,shot,drop):
    # Instrument native playback and resource release. No synthesized speech.
    buffer=io.BytesIO()
    with wave.open(buffer,'wb') as f:
        f.setparams((1,2,8000,0,'NONE',''))
        f.writeframes(bytes(48000))
    log['requests']=requests=[]
    def media(route):
        requests.append(route.request.url)
        if len(requests)==1:
            drop(route)
        else:
            route.fulfill(content_type='audio/wav',body=buffer.getvalue())
    page.route('**/silence.wav',media)
    page.route('**/city/physics-cues.js*',lambda r:r.fulfill(content_type='application/javascript',body=
      "export const narration={labBench:{src:'silence.wav',transcript:'測試用靜音檔'}}"))
    page.evaluate("""()=>{
      const Native=Audio;
      window.Audio=class extends Native {constructor(){super();window.lastSound=this;}};
    }""")
    button='.bg-sound button'
    press(page,'#lab-brief')
    page.locator(button).wait_for()
    shot('ready')
    assert not requests and not page.evaluate('!!window.lastSound')
    press(page,button)
    page.locator(button+':has-text("重試播放")').wait_for()
    shot('retry')
    press(page,button)
    page.wait_for_function('lastSound.currentTime>0.05')
    press(page,button)
    page.locator(button+':has-text("繼續聽")').wait_for()
    assert page.evaluate('lastSound.paused&&lastSound.currentTime>0')
    shot('paused')
    press(page,button)
    page.locator(button+':has-text("再聽一次")').wait_for()
    assert page.evaluate('lastSound.ended')
    shot('ended')
    press(page,button)
    page.wait_for_function('!lastSound.ended&&!lastSound.paused')
    press(page,'.bg-close')
    assert page.evaluate("lastSound.paused&&!lastSound.hasAttribute('src')")
    assert len(requests)>=2
    shot('released')
    press(page,'#lab-exit')


if __name__=='__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('--url')
    ap.add_argument('--source')
    ap.add_argument('--out',type=Path,required=True)
    ap.add_argument('--case',nargs='+',choices=['flat','retry','detail','fixture','index'],default=['flat','retry','detail'])
    args=ap.parse_args()
    if args.url and 'fixture' in args.case:ap.error('Fixture only on local server')
    with (nullcontext(args.url) if args.url else server()) as site,sync_playwright() as pw, \
            pw.chromium.launch(executable_path=shutil.which('chromium'),
              args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']) as browser:
        for name in args.case:run(browser,site,name,args.out/name,args.source)
