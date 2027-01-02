"""Walk the published sky deck without interception, seeking or time acceleration.

    python checks/island/twinkle_play.py --out /path/to/evidence --width 390 320 1280
Add --url .../knowledge-city.html --source FULL_PROGRAM_COMMIT for a live check.
The browser response log is independent of the optional offline fixture test.
"""
from urllib.parse import urlsplit
from browser import pose,settle
from campus import press,view
from window_route import start,enter,capture
from twinkle_walk import edge,stamp,SEAL,PLATE,ready,shot,media,close
from visit_receipt import test_visit

# Listen before the first tap. The player removes its video during 'ended',
# so capture the decoder counters during the capture phase of that event.
WATCH="""()=>{
  const events=window.clipEvents=[];
  for(const type of ['loadedmetadata','playing','waiting','seeking','ended','error']){
    document.addEventListener(type, e=>{
      const v=e.target;
      if(v.tagName!=='VIDEO'||!v.currentSrc)return;
      const q=v.getVideoPlaybackQuality();
      events.push({event:type,ms:performance.now(),seconds:v.currentTime,
        width:v.videoWidth,height:v.videoHeight,duration:Number.isFinite(v.duration)?v.duration:null,
        url:v.currentSrc,frames:q.totalVideoFrames,dropped:q.droppedVideoFrames});
    },true);
  }
  new MutationObserver(()=>{
    const s=document.querySelector('.tw-caption')?.textContent;
    if(!s){window.clipLast='';return;}
    if(s!==window.clipLast){
      window.clipLast=s;
      events.push({event:'caption',text:s,seconds:document.querySelector('.tw-film video').currentTime});
    }
  }).observe(document.querySelector('#exhibit-body'),{subtree:true,childList:true});
}"""

def verify_control(p,selector):
    bounds=p.locator(selector).evaluate("""e=>{
        const b=e.getBoundingClientRect();
        return {x:b.x,y:b.y,width:b.width,height:b.height,overflow:e.scrollWidth-e.clientWidth,
          ok:e.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))&&
             b.left>=0&&b.top>=0&&b.right<=innerWidth+1&&b.bottom<=innerHeight+1};
    }""")
    assert bounds['ok'] and bounds['height']>=44 and bounds['overflow']<2,(selector,bounds)
    return bounds

def check(v):
    p=v.page;g=p.locator
    p.set_default_timeout(48000)
    p.evaluate(WATCH)
    calls=v.data['requests']=[]
    film,sub=media(v)
    def related(u):
        return u in (film,sub)or urlsplit(u).path.endswith('/short-lesson.min.js')
    phase='plaza'
    p.on('request',lambda r:calls.append(dict(phase=phase,url=r.url)) if related(r.url)else None)
    net=v.data['network']={}
    client=p.context.new_cdp_session(p)
    client.send('Network.enable')
    def response(q):
        res=q['response']
        if related(res['url']):
            headers={k.lower():r for k,r in res['headers'].items()}
            net[q['requestId']]=dict(phase=phase,url=res['url'],status=res['status'],mime=res['mimeType'],
                length=headers.get('content-length'),part=headers.get('content-range'),cache=res.get('fromDiskCache',False),
                body=0,encoded=0)
    def chunk(q):
        r=net.get(q['requestId'])
        if r:
            r['body']+=q['dataLength']
            r['encoded']+=q['encodedDataLength']
    client.on('Network.responseReceived',response)
    client.on('Network.dataReceived',chunk)
    first=v.weight('plaza')
    if v.w==320:view(p)
    else:start(p)
    enter(p,'observatory','sky')
    if v.w==320:view(p)
    capture(v,'deck')
    initial=v.data['initial']=pose(p)
    arrival=v.weight('deck')
    press(p,'#city-place-toggle');settle(p)
    assert '看 28 秒短片' in g('#tw-card').inner_text()
    v.data['cardBox']=verify_control(p,'#tw-card')
    v.data['external']=link=g('#tw-youtube').get_attribute('href')
    assert link=='https://youtu.be/sws-fP47ewk'
    verify_control(p,'#tw-youtube')
    v.shot('card')
    menu=v.weight('card')
    assert not calls and not g('video').count() and not stamp(p)
    assert not any(related(e['url'])or '/sky-twinkle.min.js' in e['url'] for e in first+arrival+menu)

    def playback(label):
        video=g('.tw-film video')
        video.wait_for()
        p.wait_for_function("""()=>{const v=document.querySelector('.tw-film video');
             return v?.currentTime>.45&&v.readyState>=2&&v.textTracks[0]?.cues?.length===9}""", timeout=22000)
        snap=video.evaluate("""v=>({width:v.videoWidth,height:v.videoHeight,
          duration:v.duration,seconds:v.currentTime,inline:v.playsInline,controls:v.controls,
          frames:v.getVideoPlaybackQuality().totalVideoFrames,src:v.currentSrc,
          text:v.closest('.tw-film').querySelector('.tw-caption').innerText})""")
        assert snap['frames']>0 and snap['width']==1280 and snap['height']==720
        assert snap['inline'] and snap['controls'] and snap['src']==film and 27.9<snap['duration']<28.1
        assert snap['text'] and not stamp(p)
        assert g('.tw-film .tw-out').get_attribute('href')==link
        for target in ('#tw-start','.tw-film .tw-out','#close-exhibit'):verify_control(p,target)
        assert g('#exhibit').evaluate('e=>e.scrollWidth<=e.clientWidth+1&&e.scrollTop===0')
        v.data[label]=snap
        v.shot(label)
        print(v.w,label,snap['seconds'],snap['text'],flush=True)

    # First an interruption. Keep the initial observation drawer and the 3D pose.
    phase='interrupt'
    press(p,'#tw-card')
    playback('playing-card')
    assert pose(p)==initial
    press(p,'#close-exhibit')
    g('video').wait_for(state='detached')
    settle(p)
    assert g('#tw-card').is_visible() and not stamp(p)
    v.data['afterClose']=pose(p)
    assert v.data['afterClose']==initial
    assert not p.evaluate("performance.getEntriesByName('island:residency').at(-1).detail.some(x=>x.id==='twinkle')")
    v.shot('back')
    v.weight('interrupt',media=media(v))
    press(p,'[aria-label="關閉觀察選單"]')
    g('#city-place-controls').wait_for(state='hidden');settle(p)
    v.shot('plate')
    point=PLATE[v.w]
    phase='plate'
    split=p.evaluate('clipEvents.length')
    if v.touch:p.touchscreen.tap(*point)
    else:p.mouse.click(*point)
    playback('playing-plate')
    for sec in [12.9,25.5]:
        p.wait_for_function("sec=>document.querySelector('.tw-film video')?.currentTime>=sec",arg=sec,timeout=35000)
        v.shot('scene-'+str(int(sec)))
    ready(p);settle(p)
    v.data['mediaEvents']=events=p.evaluate('clipEvents')
    full=events[split:]
    end,=[e for e in full if e['event']=='ended']
    assert end['seconds']>=27.90 and end['frames']>630 and end['url']==film
    assert not any(e['event'] in ['seeking','error'] for e in full)
    assert len([e for e in full if e['event']=='caption'])==9,full
    assert not stamp(p) and pose(p)==initial and not g('video').count()
    assert g('#tw-air').evaluate('e=>e===document.activeElement')
    phase='meter'
    assert shot(v,'meter')['range']=='本次 90.3%–106.3%'
    v.weight('play-and-measure',media=media(v))
    press(p,'#tw-save')
    edge(p,False)
    assert not stamp(p) and shot(v,'calm')['range']=='本次 100.0%–100.0%'
    press(p,'#tw-save')
    assert '16.0 → 0.0' in shot(v,'result')['feedback'] and stamp(p)==[SEAL]
    close(p)
    v.data['afterMeter']=pose(p)
    assert initial==v.data['afterMeter']
    assert not p.evaluate("performance.getEntriesByName('island:residency').at(-1).detail.some(x=>x.id==='twinkle')")
    v.shot('same')
    assert not any(row['transfer'] for row in v.weight('result'))
    press(p,'#plaza')
    p.wait_for_function("""()=>document.querySelector('#location').innerText==='中央廣場'&&
      !document.querySelector('#viewer[data-glide]')&&
      !performance.getEntriesByName('island:residency').at(-1).detail.some(x=>x.lod==='near')""")
    settle(p)
    capture(v,'home')
    v.weight('return')
    if v.w!=320:
        press(p,'#city-map-toggle');press(p,'#city-map [data-passport]')
    else:press(p,'.island-tools [data-passport]')
    g('[data-seal="'+SEAL+'"]').wait_for()
    assert g('[data-seal]').all_inner_texts()==['✓ 星空觀測 · 星星眨眼']
    v.shot('passport')
    press(p,'.pp-book')
    press(p,'.pp-go[data-return="'+SEAL+'"]')
    ready(p)
    assert '16.0 → 0.0' in shot(v,'revisit')['feedback']
    assert stamp(p)==[SEAL] and pose(p)==initial
    close(p)
    assert all(e['phase']in ['interrupt','plate'] for e in calls)
    assert len([e for e in calls if 'short-lesson.min.js' in e['url']])==1
    assert any(e['url']==film and e['status'] in (200,206) for e in net.values())
    assert not p.evaluate("performance.getEntriesByType('navigation').length!==1")
    v.weight('passport')
    v.peak()
    print('PASS',v.w,end,v.data['peak']['total'])

if __name__=='__main__':test_visit(check)
