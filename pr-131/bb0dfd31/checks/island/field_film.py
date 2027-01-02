"""Walk the real, on-demand field film. Chromium, never a physical phone.
Use --width 390 320 1280 800. The first pass plays at the native rate.
Only the optional replay exercises controls and leaves early.
"""
import json
import subprocess
from browser import pose, settle
from campus import press
from field_walk import DIALOG, at, go, use, button, stamps, screen, compare, close
from visit_receipt import test_visit
from window_route import start

FILM='#field-film'
VIDEO=FILM+' video'
CARD=json.loads(subprocess.check_output(['node','--input-type=module','-e',
    """import {filmAt} from './city/careers/field-films.js';
    console.log(JSON.stringify(filmAt('camp-visitor','camp-compare')))"""]))
SRC=CARD['src']


def meter(v):
    # Cross-origin ResourceTiming may be zero without Timing-Allow-Origin.
    # CDP distinguishes body bytes actually received, range lengths offered
    # and completed transfers. Never count every announced range as a download.
    client=v.page.context.new_cdp_session(v.page)
    client.send('Network.enable')
    reqs=v.data['mediaRequests']={}
    def request(e):
        r=e['request']
        if r['url']!=SRC:return
        reqs[e['requestId']]=dict(start=e['timestamp'],url=r['url'],body=0,
            range=r['headers'].get('Range'),encodedChunks=0)
    def update(event,fn):
        def read(e):
            r=reqs.get(e.get('requestId'))
            if r is not None:r.update(fn(e,r))
        client.on('Network.'+event,read)
    def headers(e,r):
        response=e['response']
        h={k.lower():v for k,v in response['headers'].items()}
        return dict(status=response['status'],contentRange=h.get('content-range'),
                    length=h.get('content-length'),type=response['mimeType'],etag=h.get('etag'),
                    fromCache=response.get('fromDiskCache',False),response=e['timestamp'])
    client.on('Network.requestWillBeSent',request)
    update('responseReceived',headers)
    update('dataReceived',lambda e,r:dict(body=r['body']+e['dataLength'],
                                          encodedChunks=r['encodedChunks']+e['encodedDataLength']))
    update('loadingFinished',lambda e,r:dict(end=e['timestamp'],transfer=e['encodedDataLength']))
    update('loadingFailed',lambda e,r:dict(end=e['timestamp'],aborted=e['errorText']))
    return reqs


def tap(p,action,value=None):
    selector=FILM+' [data-do="'+action+'"]'
    if value is not None:selector+=f'[data-value="{value}"]'
    press(p,selector)


def panel(v,tag,stage):
    p=v.page
    box=p.locator(FILM+'[data-page="'+stage+'"]')
    box.wait_for()
    q=box.evaluate("""el=>{
      const r=el.getBoundingClientRect(),sh=el.querySelector('div').shadowRoot,m=sh.querySelector('main');
      const buttons=Array.from(sh.querySelectorAll('button:not([hidden]),input:not([hidden])'))
        .filter(b=>b.getClientRects().length).map(b=>{
          const t=b.getBoundingClientRect();
          return {label:b.innerText||b.getAttribute('aria-label'),w:t.width,h:t.height,
            hit:b.contains(sh.elementFromPoint(t.left+t.width/2,t.top+t.height/2))&&
            b.scrollWidth<=b.clientWidth+1&&b.scrollHeight<=b.clientHeight+1&&
            t.top>=r.top-1&&t.bottom<=r.bottom+1&&t.left>=r.left-1&&t.right<=r.right+1};
        });
      return {body:m.innerText,over:m.scrollHeight-m.clientHeight,wide:m.scrollWidth-m.clientWidth,buttons,
        within:r.left>=0&&r.top>=0&&r.right<=innerWidth+.5&&r.bottom<=innerHeight+.5,
        video:sh.querySelector('video')?.getBoundingClientRect().toJSON(),modal:el.matches(':modal')};
    }""")
    q.update(tag=tag,stage=stage,marks=stamps(p))
    v.data.setdefault('film',[]).append(q)
    v.shot(tag)
    assert q['within'] and q['wide']<=1 and q['modal'] and (tag=='script' or q['over']<=1),q
    assert all(b['hit'] and min(b['h'],b['w'])>=43 for b in q['buttons']),q
    return q


def frame(video):
    # A missing decoder or interrupted request must time out, including
    # the case where cue zero rendered but no video frame ever arrived.
    video.evaluate("""v=>new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>reject(Error('No decoded frame: '+(v.error?.message||v.networkState))),16000);
      v.requestVideoFrameCallback(()=>{clearTimeout(timer);resolve()});
    })""")


def watch(v,opener):
    p=v.page
    assert not p.locator(VIDEO).count() and not stamps(p)
    now=p.evaluate('performance.now()')
    press(p,opener)
    video=p.locator(VIDEO)
    video.wait_for()
    stats=video.evaluate_handle("""(el,begin)=>{
      const playback={begin,src:el.src,frames:0,gaps:[],interruptions:[],timeline:[],rate:el.playbackRate};
      let prev;
      function collect(now,meta){
        playback.frames++;
        if(!prev)playback.firstMs=now-begin;
        if(prev&&now-prev>200)playback.gaps.push(Math.round(now-prev));
        prev=now;
        playback.finalMediaTime=meta.mediaTime;
        if(!el.ended&&el.isConnected)el.requestVideoFrameCallback(collect);
      }
      el.requestVideoFrameCallback(collect);
      for(const name of ['playing','pause','stalled','waiting','error','ended','seeking','ratechange'])
        el.addEventListener(name,()=>playback.interruptions.push([name,el.currentTime,performance.now()-begin]));
      el.addEventListener('timeupdate',()=>{
        const line=el.getRootNode().querySelector('.words .line');
        if(line&&playback.timeline.at(-1)?.cue!==line.dataset.cue)
          playback.timeline.push({t:el.currentTime,cue:line.dataset.cue,text:line.textContent});
        if(el.videoWidth){
          const q=el.getVideoPlaybackQuality();
          Object.assign(playback,{totalFrames:q.totalVideoFrames,dropped:q.droppedVideoFrames,
            decoded:el.webkitDecodedFrameCount,audio:el.webkitAudioDecodedByteCount,
            width:el.videoWidth,height:el.videoHeight,duration:el.duration,muted:el.muted});
        }
      });
      return playback;
    }""",now)
    for i,tag in [(0,'playing'),(2,'heat'),(8,'flare')]:
        p.locator(FILM+f' [data-cue="{i}"]').wait_for(timeout=46000)
        frame(video)
        v.page.wait_for_function('a=>a.frames>2',arg=stats,timeout=18000)
        panel(v,tag,'movie')
    panel(v,'question','judgment')
    track=v.data['playback']=stats.json_value()
    print(v.w,'film',track.get('duration'),track['totalFrames'],track.get('dropped'),track.get('firstMs'),flush=True)
    assert track['src']==SRC and track['rate']==1 and not track['muted']
    assert [track['width'],track['height']]==[1280,720] and 32.4<track['duration']<32.6
    assert track['frames']>100 and track['finalMediaTime']>32 and track['totalFrames']>730,track
    assert not any(e[0] in ('error','seeking','ratechange') for e in track['interruptions'])
    assert any(e[0]=='ended' for e in track['interruptions'])
    assert [x['text'] for x in track['timeline']]==[s for t,s in CARD['captions']],track
    assert not track['gaps'] or max(track['gaps'])<1000,track
    assert all(abs(x['t']-t)<.8 for x,(t,_) in zip(track['timeline'],CARD['captions'])),track
    assert not video.count() and not stamps(p)
    tap(p,'decide',0)
    assert CARD['exercise']['hint'] in panel(v,'rethink','judgment')['body']
    assert not p.locator(FILM+' [data-do=game]').count() and not stamps(p)
    tap(p,'decide',1)
    assert CARD['exercise']['result'] in panel(v,'ready','ready')['body']
    assert not stamps(p)
    tap(p,'game')
    assert not p.locator(FILM).count()
    screen(v,'brief','brief',0)
    assert p.locator(DIALOG).get_attribute('data-desk')==CARD['stamp']

def win(v):
    p=v.page
    button(p,'start','manual')
    for i in range(3):
        button(p,'scan')
        goal,available,right=compare(p)
        v.data.setdefault('choices',[]).append(dict(goal=goal,shown=available,choice=right))
        button(p,'off')
        button(p,'pick',right)
        if not i:
            screen(v,'game','match',0)
        assert not stamps(p)
        button(p,'commit')
        if i<2:
            assert not stamps(p)
            button(p,'next')
    p.locator(DIALOG+'[data-page=won]').wait_for()
    assert stamps(p)==[CARD['stamp']]
    assert '護照已蓋章' in p.locator(DIALOG+' main').inner_text()
    v.shot('won')


def book(v,ids):
    p=v.page
    if p.locator('#scene-fullscreen').get_attribute('aria-pressed')=='true':
        press(p,'#scene-fullscreen')
        p.locator('#scene-fullscreen[aria-pressed=false]').wait_for()
        settle(p)
    press(p,'.island-tools [data-passport]')
    p.locator('[data-seal="'+CARD['stamp']+'"]').wait_for()
    press(p,'.pp-book')
    p.locator('.pp-receipt').first.wait_for()
    targets=v.data['passportTargets']=p.locator('.pp-receipt [data-return]').evaluate_all(
        'a=>a.map(b=>b.dataset.return)')
    assert targets==ids[::-1] and stamps(p)==ids
    p.locator('.pp-receipt [data-return="'+CARD['stamp']+'"]').scroll_into_view_if_needed()
    settle(p)
    v.shot('book')
    press(p,'.pp-close')


def no_media(v):
    p=v.page
    entries=p.evaluate("u=>performance.getEntriesByName(u).map(e=>e.name)",SRC)
    v.data['beforeClick']=dict(entries=entries,videos=p.locator(VIDEO).count(),
                              media=len(v.data['mediaRequests']))
    assert v.data['beforeClick']==dict(entries=[],videos=0,media=0)


def playback_bytes(v):
    reqs=v.data['mediaRequests']
    assert any(r.get('status') in (200,206) and r.get('type')=='video/mp4' for r in reqs.values())
    v.data['firstPlay']=dict(body=sum(r['body'] for r in reqs.values()),ids=list(reqs))
    print(v.w,'first playback',v.data['firstPlay'],flush=True)
    assert 0<v.data['firstPlay']['body']<=1024**2,v.data['firstPlay']


def early(v):
    p=v.page
    before=pose(p)
    raw=p.locator(DIALOG+' main').inner_text()
    button(p,'film')
    video=p.locator(VIDEO)
    video.wait_for()
    frame(video)
    tap(p,'toggle')
    assert video.evaluate('v=>v.paused')
    tap(p,'sound')
    assert video.evaluate('v=>v.muted')
    tap(p,'script')
    assert p.locator(FILM+' .script li').count()==len(CARD['captions'])
    panel(v,'script','movie')
    tap(p,'script')
    assert video.evaluate('v=>v.paused')
    tap(p,'toggle')
    frame(video)
    if v.touch:tap(p,'close')
    else:p.keyboard.press('Escape')
    p.locator(FILM).wait_for(state='detached')
    after=pose(p)
    details=v.data['dismiss']=dict(before=before,after=after,marks=stamps(p),
        preserved=p.locator(DIALOG+' main').inner_text()==raw,
        focus=p.locator(DIALOG+' [data-do=film]').evaluate('e=>e===e.getRootNode().activeElement'))
    assert before==after and details['preserved'] and details['focus'] and not details['marks'],details
    assert not p.locator(VIDEO).count()
    v.shot('restored')


def check(v):
    p=v.page
    meter(v)
    v.weight('plaza')
    start(p)
    go(p,CARD['place'])
    v.weight('camp')
    spot=pose(p)
    world=p.locator('#world').element_handle()
    use(v)
    screen(v,'hub','gate',0)
    v.weight('desk')
    button(p,'visit',CARD['exhibit'])
    screen(v,'card','see',0)
    # Compare the two entrances without mounting a hidden video.
    if v.w==1280:
        button(p,'menu')
        button(p,'visit',CARD['stamp'])
        screen(v,'initial','brief',0)
        v.weight('tokens')
    no_media(v)
    watch(v,DIALOG+' [data-do=film]')
    v.weight('movie-and-game',media=[SRC])
    playback_bytes(v)
    # A second tap tests early close on a different card.
    if v.w==1280:
        button(p,'menu')
        button(p,'visit',CARD['exhibit'])
        button(p,'flip')
    early(v)
    if v.w==1280:
        button(p,'menu')
        button(p,'visit',CARD['stamp'])
    win(v)
    close(v,spot,'back')
    assert world.evaluate("el=>el===document.querySelector('#world')&&el.isConnected")
    assert p.evaluate("performance.getEntriesByType('navigation').length===1&&!assets.overlap")
    press(p,'#plaza')
    at(p)
    v.weight('plaza-back',media=[SRC])
    v.peak()
    book(v,[CARD['stamp']])
    if v.w==390:
        p.reload(wait_until='domcontentloaded',timeout=94000)
        p.locator('#world').wait_for()
        p.wait_for_load_state('networkidle')
        assert stamps(p)==[CARD['stamp']] and not p.evaluate('u=>performance.getEntriesByName(u).length',SRC)
        v.data['reloadMarks']=stamps(p)


if __name__=='__main__':
    test_visit(check,phones={390:844,320:568,800:360,844:390})
