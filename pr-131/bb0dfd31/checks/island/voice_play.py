"""A local 30-second silent recording. No content or production substitutions."""
from slit_choice import predict
import io,json,wave
from urllib.parse import urlsplit

from browser import pose,settle
from campus import press,view
from marker_walk import data,DOCK
from visit_receipt import test_visit

PLAY='#lab-reading .bg-sound button'
CLOSE='#lab-reading .bg-close'
RANGE='#lab-reading .bg-sound input'
NEXT='#lab-reading [data-page]'
SAMPLE=''.join(f'靜音測試第{i}段，這一行只用來量測排版與換頁。' for i in range(1,8))

def check(v):
    p=v.page
    find=p.locator
    assert urlsplit(p.url).hostname in ('127.0.0.1','localhost')
    v.data.update(fixture=True,fixtureNote='30 s mono digital silence, 8 kHz. Test text, no production recording.')
    silence=io.BytesIO()
    with wave.open(silence,'wb') as file:
        file.setparams((1,1,8000,0,'NONE',''))
        file.writeframes(b'\x80'*240000)
    requests=v.data['requests']=[]
    def offer(r):
        requests.append(r.request.url)
        blob=silence.getvalue()
        start=int((r.request.headers.get('range') or 'bytes=0-').split('=')[1].split('-')[0])
        r.fulfill(status=206,headers={'Accept-Ranges':'bytes','Content-Length':str(len(blob)-start),
                  'Content-Range':f'bytes {start}-{len(blob)-1}/{len(blob)}'},content_type='audio/wav',body=blob[start:])
    p.route('**/local-silence.wav',offer)
    clip={'labBench':dict(src='local-silence.wav',transcript=SAMPLE)}
    p.route('**/city/physics-cues.js*',lambda r:r.fulfill(content_type='application/javascript',
            body='export const narration='+json.dumps(clip,ensure_ascii=False)))
    p.evaluate("""()=>{
      const Native=Audio;
      window.players=[];
      window.Audio=class extends Native {constructor(){super();players.push(this);}};
    }""")
    trace="""()=>players.map(a=>({time:a.currentTime,length:a.duration,paused:a.paused,ended:a.ended,
          source:a.getAttribute('src')}))"""
    def snap(tag):
        settle(p)
        dock=p.evaluate(DOCK)
        state=p.evaluate(trace)
        print(v.w,tag,dock.get('scroll'),len(requests),state[-1]['time'] if state else 0,flush=True)
        v.data['steps'].append(dict(tag=tag,players=state,requests=len(requests),dock=dock))
        v.shot(tag)
        assert max(dock['scroll'])<=1,(tag,dock['scroll'])
        for control in dock['controls']:
            assert control['clear'] and not control['clip'],(tag,control)
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
    def open_ui():
        press(p,'#lab-brief')
        find(PLAY).wait_for()
        settle(p)
    def playing(t):
        p.wait_for_function('t=>players.at(-1).currentTime>t&&!players.at(-1).paused',arg=t,timeout=18000)

    press(p,'.first-route a:first-of-type')
    view(p)
    find('#near-action').wait_for()
    find('#street-load').wait_for(state='hidden')
    press(p,'#near-action')
    predict(p)
    find('#lab-fire').wait_for()
    view(p)
    press(p,'#lab-compare')
    press(p,'#lab-fill')
    p.wait_for_function("document.querySelector('#lab-count').textContent.includes('400')")
    before=data(p)
    q=pose(p)
    open_ui()
    snap('ready')
    assert not requests and p.evaluate('players.length===0')
    press(p,PLAY)
    playing(.2)
    snap('sound')
    press(p,PLAY)
    p.wait_for_function("players.at(-1).paused")
    snap('pause')
    assert len(requests)==1
    assert p.evaluate('[players[0].duration,players[0].paused]')==[30,True]
    slider=find(RANGE)
    assert p.evaluate("players[0].seekable.length===1&&players[0].seekable.end(0)===30")
    if v.touch:
        r=slider.bounding_box()
        p.touchscreen.tap(r['x']+r['width']*.45,r['y']+r['height']/2)
    else:
        slider.focus()
        for _ in range(4):p.keyboard.press('PageUp')
    p.wait_for_function('players[0].currentTime>=10&&players[0].currentTime<=17',timeout=3200)
    pos=p.evaluate('players[0].currentTime')
    press(p,NEXT)
    parts=find('#lab-reading blockquote')
    second=parts.inner_text()
    assert second.startswith('靜音測試第2')
    snap('scrub')
    press(p,CLOSE)
    assert p.evaluate("players[0].paused&&!players[0].getAttribute('src')")
    assert q==pose(p) and before==data(p)
    snap('release')
    open_ui()
    assert parts.inner_text()==second
    assert p.evaluate('players.length==1')
    assert len(requests)==1 and find(PLAY).inner_text()=='繼續聽'
    snap('reopen')
    press(p,PLAY)
    playing(pos+.2)
    snap('resume')
    assert p.evaluate('players[1].currentTime')-pos<4
    # Simulated document-hidden notification, distinct from real phone backgrounding.
    p.evaluate("""()=>{
      Object.defineProperty(document,'hidden',{configurable:true,value:true});
      document.dispatchEvent(new Event('visibilitychange'));delete document.hidden;
    }""")
    find(PLAY+':has-text("繼續聽")').wait_for()
    assert p.evaluate('players[1].paused')
    snap('hidden')
    if v.w!=390:
        slider.focus()
        p.keyboard.press('End')
        p.keyboard.press('ArrowLeft')
        if p.evaluate('players[1].paused'):press(p,PLAY)
    else:
        press(p,PLAY)
    p.wait_for_function('players[1].ended',timeout=36000)
    find(PLAY+':has-text("再聽一次")').wait_for()
    snap('end')
    press(p,PLAY)
    playing(.1)
    assert p.evaluate('players[1].currentTime<4')
    snap('over')
    press(p,CLOSE)
    assert p.evaluate("players.every(a=>a.paused&&!a.getAttribute('src'))")
    assert q==pose(p) and before==data(p)
    snap('back')
    assert len(requests)==2
    v.data.update(at=q,after=pose(p),hits=before,seek=pos,naturalEnd=v.w==390)
    v.peak()
    press(p,'#lab-exit')


if __name__=='__main__':
    test_visit(check,phones={800:360,844:390})
