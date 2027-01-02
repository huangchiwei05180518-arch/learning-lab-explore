"""Two real contacts on the island, optional clip, orientation and input fallback.

python checks/island/handset_walk.py --out /tmp/thumbs --width 1024 1366 844 390 1280
For Pages add --url .../knowledge-city.html --source FULL_PROGRAM_COMMIT.
Chromium emulates the viewport, touch contacts and DPR. No game state is injected.
"""
from math import hypot
from re import fullmatch
from browser import pose,settle,act,follow
from campus import view,press
from window_route import capture,enter
from visit_receipt import test_visit
from twinkle_play import WATCH
from twinkle_walk import media,stamp,SEAL

PHONES={800:360,844:390}
LANDSCAPE={**PHONES,1024:768,1194:834,1366:1024}

def measure(p,selector):
    # A hit at the centre alone can miss two overlapping labels.
    return p.locator(selector).first.evaluate("""e=>{
      const {left:x,top:y,width:w,height:h}=e.getBoundingClientRect();
      let ok=[[.5,.5],[.19,.32],[.81,.68]].every(([i,j])=>e.contains(e.getRootNode().elementFromPoint(x+w*i,y+h*j)));
      // A pin's decorative leader extends beyond the box by design.
      const range=document.createRange();range.selectNodeContents(e);
      const box=range.getBoundingClientRect();
      const extra=e.matches('.pin')?Math.max(0,x-box.left,box.right-x-w):e.scrollWidth-e.clientWidth;
      return {x,y,w,h,ok,text:e.innerText,extra,
          font:parseFloat(getComputedStyle(e).fontSize),visible:x>=-1&&y>=-1&&
          x+w<=innerWidth+1&&y+h<=innerHeight+1}
    }""")

def check(v,*,include_clip=True):
    p=v.page;g=p.locator
    v.weight('plaza')
    if v.w not in LANDSCAPE:
        original(v);return
    assert p.evaluate("""matchMedia('(orientation:landscape)').matches&&
        (navigator.maxTouchPoints>0||matchMedia('(any-pointer:coarse), (pointer:coarse)').matches)""")
    p.evaluate(WATCH)
    v.data['screen']=p.evaluate('[innerWidth,innerHeight,devicePixelRatio]')
    assert v.data['screen']==[v.w,LANDSCAPE[v.w],2]
    g('#viewer[data-thumb]').wait_for()
    assert not g('.pad').is_visible()
    v.data['touchPoints']=p.evaluate('navigator.maxTouchPoints')
    client=p.context.new_cdp_session(p)
    net=v.data['network']={}
    client.send('Network.enable')
    def response(q):
        res=q['response']
        if res['url'] not in media(v):return
        headers={k.lower():r for k,r in res['headers'].items()}
        net[q['requestId']]=dict(url=res['url'],status=res['status'],part=headers.get('content-range'),body=0)
    def chunk(q):
        r=net.get(q['requestId'])
        if r:r['body']+=q['dataLength']
    client.on('Network.responseReceived',response)
    client.on('Network.dataReceived',chunk)
    p.evaluate("""()=>{
      window.contacts=[];
      for(const type of ['pointerdown','pointermove','pointerup','pointercancel']){
        document.addEventListener(type,e=>{
          if(e.pointerType==='touch')contacts.push([type,e.pointerId,Math.round(e.timeStamp),e.clientX,e.clientY,
            e.target.closest('#island-stick,button,canvas')?.id||e.target.tagName,e.isPrimary]);
        },true);
      }
    }""")
    def touch(kind,*points):
        client.send('Input.dispatchTouchEvent',{'type':'touch'+kind,'touchPoints':[
            dict(x=x,y=y,id=k+1) for k,(x,y) in enumerate(points)]})
    def tap(selector):
        g(selector).first.tap()
    def idle():
        p.wait_for_function("!document.querySelector('#viewer[data-glide]')&&document.querySelector('#street-load').hidden",timeout=72000)
        settle(p)
    def snap(tag,*controls):
        idle()
        sample=dict(tag=tag,pose=pose(p),where=g('#location').inner_text(),
          buttons={s:measure(p,s) for s in controls},
          overflow=p.evaluate('document.documentElement.scrollWidth-innerWidth'))
        v.data['steps'].append(sample)
        v.shot(tag)
        print(v.w,tag,sample['where'],[round(sample['pose'][c],3) for c in ('x','z','yaw','pitch')],flush=True)
        assert sample['overflow']<2
        for key,b in sample['buttons'].items():
            assert b['ok'] and b['visible'] and b['h']>=43.9 and b['extra']<=1,(tag,key,b)
        return sample['pose']
    def center(selector):
        r=g(selector).bounding_box()
        return (r['x']+r['width']/2,r['y']+r['height']/2)
    def road(id):
        tap('#city-map-toggle')
        g('#city-map').wait_for()
        v.shot('map-'+id)
        tap('#city-map-content [data-place-id="'+id+'"]')
        g('#building-visit').wait_for()
        idle()
    stick,jump,nextstep,use='#island-stick','#island-jump','#building-visit','#building-use'
    def rotate_screen():
        # Rotate the emulator during a gesture and check that the old pad and
        # the new stick don't both write to movement, or reload the document.
        x,y=center(stick)
        touch('Start',(x,y));touch('Move',(x+14,y))
        p.set_viewport_size({'width':LANDSCAPE[v.w],'height':v.w})
        g('.pad button[data-key=up]').wait_for()
        touch('Cancel')
        turned=snap('portrait')
        assert not g(stick).count() and g('.pad [data-key]:visible').count()==4
        p.wait_for_timeout(330);assert pose(p)==turned
        p.set_viewport_size({'width':v.w,'height':LANDSCAPE[v.w]})
        g(stick).wait_for()
        assert snap('rotated',stick,jump)==turned
        assert g(stick).count()==1 and not g('.pad').is_visible()
    snap('entry','#walk','#city-map-toggle','.physics-pin','.gallery-pin','.museum-pin','.sports-pin')
    tap('#walk')
    snap('start',stick,jump,'#scene-fullscreen','#city-map-toggle')
    tap('#scene-fullscreen')
    g('#scene-fullscreen[aria-pressed=true]').wait_for()
    snap('plaza',stick,jump)
    road('fire-station')
    outside=snap('outside',stick,jump,nextstep)
    v.weight('fire')
    assert not g('.pad').is_visible() and g(stick).count()==1
    for k in (jump,nextstep):
        assert center(k)[0]>.5*v.w and center(k)[1]>.5*LANDSCAPE[v.w]
    x,y=center(stick)
    assert x<.3*v.w and y>.5*LANDSCAPE[v.w]
    # First finger stays held from rest to the end of the right-hand sweep.
    a=(x,y-22);b=(v.w*.62,LANDSCAPE[v.w]*.41)
    touch('Start',(x,y));touch('Move',a)
    touch('Start',a,b)
    for i in range(1,6):
        touch('Move',a,(b[0]+i*10,b[1]+i*4))
    v.shot('held')
    touch('End')
    stroll=snap('stroll',stick,jump,nextstep)
    v.data['contacts']=p.evaluate('contacts')
    assert abs(stroll['yaw']-outside['yaw']+.325)<.01 and abs(stroll['pitch']-outside['pitch']+.10)<.01
    moved=hypot(stroll['x']-outside['x'],stroll['z']-outside['z'])
    v.data['walked']=moved
    left=next(e for e in v.data['contacts'] if e[0]=='pointerdown' and e[-2]=='island-stick')
    right=next(e for e in v.data['contacts'] if e[0]=='pointermove' and e[-2]=='world' and not e[-1])
    up=next(e for e in v.data['contacts'] if e[0]=='pointerup' and e[1]==left[1])
    assert left[1]!=right[1] and left[2]<right[2]<up[2]
    assert moved>.15 and stroll['x']>outside['x'] and stroll['z']<outside['z']
    p.wait_for_timeout(310)
    assert pose(p)==stroll
    # A short hop never changes the street, room or flight mode.
    touch('Start',center(jump));touch('End')
    g('#island-jump[data-up]').wait_for(timeout=2800)
    v.shot('hop')
    g('#island-jump[data-up]').wait_for(state='hidden',timeout=6500)
    assert pose(p)==stroll
    # Cancellation must not keep the character drifting.
    x,y=center(stick)
    touch('Start',(x,y));touch('Move',(x-21,y));p.wait_for_timeout(155);touch('Cancel')
    v.data['cancel']=stop=pose(p)
    p.wait_for_timeout(300)
    assert not g('[data-held]').count() and stop==pose(p) and stop['x']<stroll['x']
    assert '進消防局' in g(nextstep).inner_text()
    tap(nextstep)
    g(use+'[data-equipment=studyIntake]').wait_for(timeout=64000)
    desk=snap('desk',stick,jump,use,nextstep)
    tap(use)
    story='#fire-challenge .story-call'
    g(story).wait_for()
    snap('intake',story,'#fire-challenge [data-do=close]','#fire-challenge .slip')
    tap(story)
    g('[data-do=say]').first.wait_for()
    snap('story','[data-do=say]','[data-do=resume]','[data-do=close]')
    v.weight('episode')
    tap('[data-do=resume]');tap('#fire-challenge [data-do=close]')
    g('#fire-challenge').wait_for(state='detached')
    assert snap('back',use,'#return-to-entry')==desk
    tap('#return-to-entry')
    assert snap('exit',stick,nextstep,'#plaza')==outside
    if v.w not in PHONES or not include_clip:
        # Tablets cover the larger control layout and orientation change;
        # leave the separate movie and transcript journey to the short phones.
        rotate_screen()
        tap('#plaza');snap('home','#walk','#city-map-toggle')
        v.weight('home');v.peak()
        assert p.evaluate("performance.getEntriesByType('navigation').length===1")
        return
    tap('#plaza');snap('home','#walk','#city-map-toggle')
    v.weight('home')
    road('observatory')
    deck=snap('deck',stick,jump,use,nextstep,'#city-place-toggle')
    tap('#city-place-toggle')
    snap('observe','#tw-card','[aria-label="關閉觀察選單"]')
    v.weight('deck')
    assert not g('video').count()
    assert not any(i['url'] in media(v)for r in v.data['traffic']for i in r['files'])
    tap('#tw-card')
    p.wait_for_function("document.querySelector('video')?.currentTime>4&&document.querySelector('.tw-caption')?.innerText.length")
    snap('film','video','#close-exhibit','#tw-start')
    film=measure(p,'video');captions=measure(p,'.tw-caption')
    v.data['video']=dict(film=film,captions=captions)
    assert captions['visible'] and captions['font']>=16 and captions['x']>=film['x']+film['w']-1
    p.wait_for_function("document.querySelector('video')?.currentTime>16")
    v.shot('lesson')
    g('#tw-save').wait_for(timeout=38000)
    v.data['clip']=events=p.evaluate('clipEvents')
    assert len([e for e in events if e['event']=='caption'])==9
    assert not any(e['event'] in ['seeking','error'] for e in events)
    end,=[e for e in events if e['event']=='ended']
    assert end['frames']>630 and end['seconds']>27.9
    assert not stamp(p)
    snap('meter','#tw-save','#close-exhibit')
    tap('#tw-save')
    r=g('#tw-air').bounding_box()
    p.touchscreen.tap(r['x']+3,r['y']+r['height']/2)
    assert g('#tw-air').input_value()=='0' and not stamp(p)
    tap('#tw-save')
    snap('stamp','#tw-save','#close-exhibit')
    assert stamp(p)==[SEAL]
    v.weight('watch',media=media(v))
    # Resource Timing may report 0 for HTTP 206. Record unique bytes read
    # by the player, separately from encoded on-the-wire response sizes.
    intervals=[]
    for response in net.values():
        if not response['url'].endswith('.mp4'):continue
        if response['status']==206:
            part=fullmatch(r'bytes (\d+)-(\d+)/933632',response['part'])
            assert part and int(part[1])+response['body']<=int(part[2])+1
            a=int(part[1])
        else:
            assert response['status']==200
            a=0
        intervals.append((a,a+response['body']))
    end=total=0
    for a,b in sorted(intervals):
        total+=max(0,b-max(a,end))
        end=max(b,end)
    v.data['uniqueMP4']=total
    assert total==933632,intervals
    tap('#close-exhibit')
    g('#exhibit').wait_for(state='hidden')
    if g('#city-place-controls').is_visible():tap('[aria-label="關閉觀察選單"]')
    assert snap('closed',stick,'#city-place-toggle')==deck
    rotate_screen()
    tap('#plaza');snap('return','#walk')
    v.weight('return');v.peak()
    assert p.evaluate("performance.getEntriesByType('navigation').length===1")

def original(v):
    p=v.page
    view(p);press(p,'#walk');view(p)
    p.locator('.pad button[data-key=up]').wait_for()
    assert not p.locator('#island-stick').count()
    capture(v,'plaza')
    if v.touch:
        press(p,'.pad button[data-key=up]')
        press(p,'.pad button[data-key=right]')
    else:
        p.locator('#world').focus()
        p.keyboard.press('w');p.keyboard.down('ArrowRight');p.wait_for_timeout(185);p.keyboard.up('ArrowRight')
    capture(v,'move')
    a,b=[s['pose'] for s in v.data['steps'][:2]]
    assert a['z']!=b['z'] and a['yaw']!=b['yaw']
    enter(p,'fire-station','fire');view(p);capture(v,'outside')
    v.weight('fire')
    follow(p);capture(v,'desk')
    act(p,'e')
    p.locator('.story-call').wait_for()
    v.shot('intake');v.weight('intake')
    press(p,'#fire-challenge [data-do=close]');press(p,'#return-to-entry')
    p.wait_for_function("!document.querySelector('#viewer[data-glide]')")
    view(p);capture(v,'exit')
    press(p,'#plaza')
    p.wait_for_function("""document.querySelector('#location').innerText==='中央廣場'&&
      !document.querySelector('#viewer[data-glide]')""",timeout=50000)
    view(p);capture(v,'return')
    v.weight('return');v.peak()
    assert not any('handset.min.js' in i['url'] for r in v.data['traffic']for i in r['files'])

if __name__=='__main__':
    test_visit(check,phones=LANDSCAPE)
