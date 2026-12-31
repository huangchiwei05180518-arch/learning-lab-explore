"""Walk the island and operate the solar model on the served application.

Use Chromium's mobile viewport and touch simulation. Never assign a pose,
inject a simulation time, replace the ephemeris, or count this as a phone.
"""
from urllib.parse import urlsplit
import argparse
from contextlib import nullcontext
import json
import math
from pathlib import Path
import shutil
import statistics
import flight
from browser import server,new_page,sync_playwright,choose,pose,plaza,settle,act,USE,GUIDE
from campus import save,view,press,touch
from campus_recheck import ready
from crossings import INSTRUMENT, process_peak, transitions, compact_trace
from observatory import stage,street,models_ready,LEAVE,sky_frame,date

BODIES=['sun','mercury','venus','earth','mars','jupiter','saturn','uranus','neptune']
NAMES=['太陽','水星','金星','地球','火星','木星','土星','天王星','海王星']
FIELD='.or-stage > canvas'
OPEN='#city-place-controls button:text-is("操作太陽系模型")'
REF='2026-12-16T21:00'
DIAL='2000-01-01T12:00'
MEMORY=24*1024**2
def write(dest,name,data):
    (dest/name).write_text(json.dumps(data,indent=1,ensure_ascii=False)+'\n')

def check(p):
    bad=p.evaluate("""()=>{
      const errors=[],occupied=[];
      const el=document.querySelector('.or-field'),r=el.getBoundingClientRect();
      if(r.width<159||r.height<164)errors.push(['field',r]);
      if(document.documentElement.scrollWidth>innerWidth+1)errors.push('horizontal scroll');
      const scope=document.querySelector('.or-drawer:not([hidden])');
      if(scope&&scope.scrollWidth>scope.clientWidth+1)errors.push('drawer width');
      for(const b of document.querySelectorAll('.or-ui button,#plaza,#scene-fullscreen,.city-study-return')){
        if(scope&&!b.closest('.or-drawer'))continue;
        const q=b.getBoundingClientRect();
        if(!q.width||!q.height)continue;
        const x=q.left+q.width/2,y=q.top+q.height/2;
        if(scope&&b.id!=='or-dismiss'&&(q.y<scope.getBoundingClientRect().top+60||q.bottom>scope.getBoundingClientRect().bottom))continue;
        const top=document.elementFromPoint(x,y);
        if(!b.contains(top)||q.x<-.5||q.y<-.5||q.bottom>innerHeight+1||q.right>innerWidth+1||
           q.height<43.9||q.width<43.9||b.scrollWidth>b.clientWidth+1)errors.push([b.id,q,top?.id]);
        for(const [id,a] of occupied)if(Math.min(a.right,q.right)-Math.max(a.x,q.x)>1&&
          Math.min(a.bottom,q.bottom)-Math.max(a.y,q.y)>1)errors.push(['overlap',id,b.id]);
        occupied.push([b.id,q]);
      }
      for(const e of document.querySelectorAll('.or-stats,.or-caption,.or-tip')){
        const q=e.getBoundingClientRect();
        if(q.x<-.1||q.right>innerWidth+1||q.bottom>innerHeight+1)errors.push([e.className,q]);
      }
      return errors;
    }""")
    assert not bad,bad

def canvas_hash(p):
    return p.locator(FIELD).evaluate("""el=>{
       const c=el.getContext('2d');
       const a=c.getImageData(0,0,el.width,el.height).data;
       let h=2166136261;
       // Compare the stored premultiplied RGBA pixels. Chromium can round
       // the unpremultiplied value either way at a translucent boundary.
       for(let n=0;n<a.length;n+=4){
         const alpha=a[n+3],k=alpha/255;
         const rgba=Math.round(a[n]*k)|Math.round(a[n+1]*k)<<8|Math.round(a[n+2]*k)<<16|alpha<<24;
         h=Math.imul(h^rgba,16777619);
       }
       return h>>>0;
    }""")

def op(p,id):
    press(p,'#or-'+id)

def stable(p):
    models_ready(p)
    p.wait_for_timeout(635)
    settle(p)

def menu(p):
    press(p,'#city-place-toggle')
    press(p,OPEN)
    p.locator('.or-stage').wait_for()
    models_ready(p)

def clock(p,stamp):
    op(p,'time')
    p.locator('#or-date').fill(stamp)
    op(p,'apply')
    p.locator('.or-drawer').wait_for(state='hidden')
    assert p.locator('#or-time').inner_text()==stamp.replace('T',' ')+' UTC'

def slide(p,where,x,y):
    box=p.locator(where).bounding_box()
    u,v=box['x']+box['width']*.5-x*.5,box['y']+box['height']*.5-y*.5
    if touch(p):
        session=p.context.new_cdp_session(p)
        for i in range(6):
            coords=[dict(x=u+x*i/5,y=v+y*i/5)]
            session.send('Input.dispatchTouchEvent',dict(type='touchMove' if i else 'touchStart',touchPoints=coords))
        session.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
        session.detach()
    else:
        p.mouse.move(u,v);p.mouse.down();p.mouse.move(u+x,v+y,steps=5);p.mouse.up()
    settle(p)

def approach(p,dest):
    # Approach from the actual west entrance on foot. The read-only position
    # comes from the island's own navigation-away snapshot.
    start=pose(p)
    assert abs(start['x']-11.84)<.1 and abs(start['z']-27.96)<.15,start
    # Discrete steps avoid assuming a fixed release latency for a key held
    # across several frames, especially in a busy software renderer.
    p.locator('#world').focus()
    # Read the real plinth before walking. Do not place the visitor.
    tx,tz=p.evaluate("""async()=>{
      const {skyDeck}=await import('./city/architecture/sites.js');
      const {orrery}=await import('./city/architecture/sky-plan.js');
      return skyDeck.world(...orrery.position);
    }""")
    for _ in range(18):
        if pose(p)['x']>=tx-.49:break
        if touch(p):p.locator('button[data-key=up]').tap()
        else:p.keyboard.press('ArrowUp')
        p.wait_for_timeout(320)
    settle(p)
    here=pose(p)
    assert tx-.5<here['x']<tx+1.26,here
    angle=math.atan2(tx-here['x'],tz-here['z'])-math.pi
    dx=math.remainder(here['yaw']-angle,2*math.pi)/.0065
    for i in range(2):slide(p,'#world',dx/2,29)
    p.locator(USE+'[data-equipment=studySolar]').wait_for(timeout=3800)
    assert p.locator(USE).inner_text()==('太陽系模型' if touch(p) else '操作太陽系模型')
    if touch(p) and p.viewport_size['width']<=480:
        assert p.locator(USE).get_attribute('aria-label')=='互動，太陽系模型'
        actions=[p.locator(k).bounding_box() for k in [GUIDE,USE,'.pad']]
        for i in range(2):
            rect=actions[i]
            assert rect['height']>=44 and rect['x']+rect['width']<actions[i+1]['x'],actions
        assert abs(actions[0]['y']-actions[1]['y'])<2,actions
    save(p,dest,'desk')
    print('TABLE',pose(p),flush=True)
    return pose(p)

def tap_desk(p):
    if touch(p):
        r=p.locator('#world').bounding_box()
        p.touchscreen.tap(r['x']+r['width']*.5,r['y']+r['height']*.539)
    else:act(p,'e')
    models_ready(p)
    check(p)


def tour(b,url,w,dest,h=0):
    errors=[]
    dpr=2 if w==390 else 1
    p=new_page(b,url,w,errors,dpr,init="""{
      window.shifts=[];
      new PerformanceObserver(list=>{
        for(const r of list.getEntries())if(!r.hadRecentInput)window.shifts.push([r.value,r.startTime,
        r.sources.map(o=>[o.node?.id||o.node?.className||o.node?.nodeName,o.previousRect,o.currentRect])]);
      }).observe({type:'layout-shift',buffered:true});
    }""",height=h or {320:568,390:844,568:320}.get(w,959))
    q=p.locator
    data=dict(width=w,height=p.viewport_size['height'],dpr=dpr,touch=touch(p),
              browser=b.version,realPhone=None,shots=[],passed=False,errors=errors)
    def shot(key):
        settle(p);check(p)
        save(p,dest,key)
        stats=q('.or-stats').inner_text()
        selected=q('#or-bodies').inner_text()
        entry=dict(name=key,selection=selected,utc=q('#or-time').inner_text(),stats=stats,
                   exact=q('#or-exact').get_attribute('aria-pressed')=='true',
                   hash=canvas_hash(p))
        data['shots'].append(entry)
        print(w,key,selected,stats,flush=True)
        return entry['hash']
    try:
        choose(p,'observatory','sky')
        ready(p,'sky')
        view(p);save(p,dest,'arrive')
        data['approach']=approach(p,dest)
        tap_desk(p)
        clock(p,REF)
        start=shot('model')
        op(p,'look')
        assert shot('overhead')!=start
        op(p,'exact')
        assert shot('actual')!=start
        assert 'px' in q('.or-stats').inner_text() and '空心圈' in q('.or-caption').inner_text()
        op(p,'inner')
        shot('inner')
        assert q('#or-bodies').inner_text()=='地球'
        op(p,'detail');stable(p)
        shot('earth')
        op(p,'look')
        shot('earth-axis')
        assert '23.4°' in q('.or-stats').inner_text()
        op(p,'detail');stable(p)
        op(p,'inner')
        op(p,'visible')
        op(p,'bodies')
        check(p);save(p,dest,'picker')
        op(p,'saturn');stable(p)
        oblique=shot('saturn')
        op(p,'edge')
        assert shot('edge')!=oblique
        op(p,'look')
        measured=shot('tilt')
        assert '26.7°' in q('.or-stats').inner_text()
        if touch(p):slide(p,'.or-field',40,44)
        else:q(FIELD).press('ArrowDown')
        assert shot('dragged')!=measured
        op(p,'bodies');op(p,'uranus')
        op(p,'look')
        shot('uranus')
        assert '逆向自轉' in q('.or-tip').inner_text()
        op(p,'bodies');op(p,'venus')
        shot('venus')
        assert '177.' in q('.or-stats').inner_text()
        op(p,'bodies');op(p,'mars')
        stable(p)
        slide(p,'.or-field',66,19)
        before=shot('mars')
        op(p,'more')
        q('.or-drawer').wait_for(timeout=3000)
        press(p,'.or-read button:first-child')
        q('#exhibit[open]').wait_for()
        board(p).locator('main#diagram h1').wait_for(timeout=12000)
        save(p,dest,'reader')
        assert '火星' in q('#exhibit-title').inner_text()
        if touch(p):press(p,'#close-exhibit')
        else:p.keyboard.press('Escape')
        q('#exhibit').wait_for(state='hidden')
        op(p,'dismiss')
        assert shot('restored')==before
        op(p,'run')
        p.wait_for_function("()=>!document.getElementById('or-time').innerText.includes('21:00')")
        op(p,'run')
        assert shot('spin')!=before
        if not touch(p):
            q(FIELD).press('Escape')
            assert q('#or-detail').inner_text().startswith('近看')
        else:op(p,'detail')
        stable(p)
        op(p,'time')
        check(p);save(p,dest,'date')
        op(p,'dial')
        assert q('#or-time').inner_text().startswith('2000-01-01 12:00')
        dial=shot('dial')
        op(p,'run')
        p.wait_for_function("document.querySelector('#or-time').innerText.slice(0,10)>'2000-01-02'")
        op(p,'run')
        assert shot('progress')!=dial
        clock(p,'2099-12-31T23:59')
        assert q('#or-run').is_disabled()
        op(p,'time')
        q('#or-date').fill('2100-01-01T00:00')
        op(p,'apply')
        assert q('.or-drawer [role=alert]').is_visible()
        op(p,'dismiss')
        clock(p,'2024-02-29T03:04')
        op(p,'more')
        press(p,'.city-space-tabs button:nth-child(1)')
        stage(p)
        data['shared']=sky_frame(p)[:3]
        assert data['shared'][2]=='2024-02-29T03:04'
        save(p,dest,'telescope')
        q('#sky-site').select_option('sydney')
        date(p,REF)
        press(p,'.city-space-tabs button:nth-child(3)')
        models_ready(p)
        assert q('#or-time').inner_text().startswith('2026-12-16 21:00')
        shot('handoff')
        press(p,LEAVE)
        street(p);data['returned']=pose(p)
        assert data['approach']==data['returned']
        save(p,dest,'return')
        menu(p)
        shot('menu')
        press(p,'#plaza')
        p.wait_for_function("document.querySelector('#location').innerText==='中央廣場'")
        assert not q('.or-ui').count() and not q('#city-scene.orrery-active').count()
        settle(p);save(p,dest,'home')
        data['plaza']=check_header(p)
        data['cls']=p.evaluate('live.cls')
        data['shifts']=p.evaluate('shifts')
        assert p.evaluate("performance.getEntriesByType('navigation').length===1")
        assert not errors,errors
        data['passed']=True
    except BaseException:
        print('FAIL',w,errors,q('#city-scene').inner_text()[:280],flush=True)
        save(p,dest,'fail')
        raise
    finally:
        write(dest,f'{w}-tour.json',data)
        p.context.close()


def check_header(p):
    """Read the viewport before another tap or focus can scroll a clipped header back."""
    settle(p)
    header=p.evaluate("""()=>Object.fromEntries(['#location','#scene-fullscreen'].map(id=>{
       const el=document.querySelector(id),r=el.getBoundingClientRect();
       return [id,{top:r.top,bottom:r.bottom,width:r.width,height:r.height,
         hit:el.matches('button')?el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)):null}];
    }))""")
    for r in header.values():
        assert r['height']>0 and r['top']>=-.5 and r['bottom']<=p.viewport_size['height']+.5,header
    assert header['#scene-fullscreen']['hit'],header
    return header

def board(p):
    return p.frame_locator('#exhibit[open] .city-diagram-frame:not([aria-busy])')


def activate(p,target):
    if touch(p):target.tap()
    else:target.press('Enter')


def picture(p,topic):
    if topic=='mars':
        return board(p).locator('[data-board-zoom][href$="/mars-dust-devil.jpg"]').first
    return board(p).locator('a[data-diagram-asset][href$="/moon-interior.png"]').first


def delayed_reader(p,dest):
    """Hold both article requests beyond the input window. Do not move the close target."""
    q=p.locator
    pending=[]
    def boxes():
        settle(p)
        return p.evaluate("""()=>Object.fromEntries(['#exhibit','#close-exhibit'].map(selector=>{
           const el=document.querySelector(selector),r=el.getBoundingClientRect();
           if(selector==='#close-exhibit'&&!el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))
              throw Error('Article close is obscured');
           return [selector,[r.x,r.y,r.width,r.height]]
        }))""")
    op(p,'more')
    rows=[]
    for i,topic in enumerate(('mars','moon')):
        p.route('**/'+topic+'.html?view=island-diagram*',lambda r:pending.append(r),times=1)
        with p.expect_request(lambda r:urlsplit(r.url).path.endswith('/'+topic+'.html')):
            press(p,f'.or-read button:nth-child({i+1})')
        q('#exhibit-body [role=status]').wait_for()
        before=boxes()
        save(p,dest,topic+'-waiting')
        p.wait_for_timeout(700)
        assert len(pending)==1
        retry=None
        if topic=='moon':
            # Incomplete HTML is a successful HTTP response but not a lesson.
            pending.pop().fulfill(status=200,content_type='text/html',body='<!DOCTYPE html><title>Incomplete</title>')
            q('#exhibit-body [role=alert]').wait_for()
            retry=boxes()
            save(p,dest,topic+'-retry')
            assert retry==before,(retry,before)
            press(p,'#exhibit-body button:text-is("重新載入圖解")')
        else:pending.pop().continue_()
        board(p).locator('main#diagram h1').wait_for()
        after=boxes()
        save(p,dest,topic+'-loaded')
        delta=max(abs(x-y) for k in before for x,y in zip(before[k],after[k]))
        rows.append(dict(topic=topic,pending=before,ready=after,retry=retry,maxChange=delta))
        assert delta<1,rows[-1]
        # One original is narrower than the desktop dialog. The other is
        # shorter than the usual loading message on a 320 px screen.
        image=picture(p,topic)
        image.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
        href=image.evaluate("e=>e.href")
        p.route(href,lambda r:pending.append(r),times=1)
        with p.expect_request(lambda r:r.url==href):
            activate(p,image)
        board(p).locator('dialog.pilot-image-dialog[open] .pilot-image-viewport[aria-busy]').wait_for()
        loading=boxes()
        save(p,dest,topic+'-image-waiting')
        p.wait_for_timeout(700)
        assert len(pending)==1
        pending.pop().continue_()
        board(p).locator('dialog[open] .pilot-image-viewport img').evaluate('e=>e.decode()')
        shown=boxes()
        save(p,dest,topic+'-image-ready')
        delta=max(abs(x-y) for k in loading for x,y in zip(loading[k],shown[k]))
        rows[-1]['image']=dict(src=href,pending=loading,ready=shown,maxChange=delta)
        assert delta<1,rows[-1]
        activate(p,board(p).get_by_role('button',name='關閉放大'))
        board(p).locator('main#diagram h1').wait_for()
        press(p,'#close-exhibit')
        q('#exhibit').wait_for(state='hidden')
    op(p,'dismiss')
    return rows

def delayed_scope(p,dest):
    pending=[]
    p.route('**/sky-ground.min.js*',lambda r:pending.append(r),times=1)
    def boxes():
        settle(p)
        return p.evaluate("""()=>Object.fromEntries(['.city-space-tabs','.city-study-detail>.city-resources',
          '.city-study-return','#scene-fullscreen'].map(selector=>{
            const r=document.querySelector(selector).getBoundingClientRect()
            return [selector,[r.x,r.y,r.width,r.height]]
        }))""")
    clock(p,'2024-02-29T03:04')
    op(p,'more')
    with p.expect_request(lambda r:'sky-ground.min.js' in r.url):
        press(p,'.city-space-tabs button:first-child')
    p.locator('.city-sky-control[role=status]').wait_for()
    before=boxes()
    save(p,dest,'scope-pending')
    p.wait_for_timeout(700)
    assert len(pending)==1
    pending.pop().continue_()
    stage(p)
    after=boxes()
    save(p,dest,'scope-ready')
    delta=max(abs(x-y) for k in before for x,y in zip(before[k],after[k]))
    assert delta<1,(before,after)
    press(p,'.city-space-tabs button:nth-child(3)')
    models_ready(p)
    return dict(pending=before,ready=after,maxChange=delta)

def arrival(b,url,w,dest):
    """Hold the real near module at the map entrance, then release it."""
    errors=[];pending=[]
    p=new_page(b,url,w,errors,2 if w==390 else 1,height={320:568,390:844,568:320}.get(w,959))
    q=p.locator
    def measure():
        return p.evaluate("""()=>Object.fromEntries(['#viewer','#campus-wayfinding','.hall-directory']
          .map(s=>{const r=document.querySelector(s).getBoundingClientRect();
          return [s,[r.x+scrollX,r.y+scrollY,r.width,r.height]]}))""")
    try:
        p.route('**/sky-studio.min.js*',lambda r:pending.append(r),times=1)
        press(p,'#city-map-toggle')
        with p.expect_request(lambda r:'sky-studio.min.js' in r.url):
            press(p,'#city-map-content [data-place-id="observatory"]')
        q('#campus-wayfinding').get_by_text('正在準備導覽',exact=False).wait_for(timeout=4500)
        view(p)
        assert len(pending)==1 and not q(GUIDE).is_visible()
        before=measure()
        save(p,dest,'pending')
        p.wait_for_timeout(650)
        pending.pop().continue_()
        ready(p,'sky')
        q(GUIDE).wait_for()
        settle(p)
        after=measure()
        save(p,dest,'ready')
        shift=max(abs(x-y) for name in before for x,y in zip(before[name],after[name]))
        # Opening the observation drawer below the walking view can scroll
        # its heading out of sight. Exercise this before approaching the desk.
        menu(p)
        articles=delayed_reader(p,dest)
        scope=delayed_scope(p,dest)
        press(p,LEAVE)
        q(GUIDE).wait_for()
        settle(p);save(p,dest,'menu-return')
        back=check_header(p)
        street(p)
        press(p,'#plaza')
        q('#location:text-is("中央廣場")').wait_for()
        settle(p);save(p,dest,'plaza')
        home=check_header(p)
        write(dest,f'{w}-arrival.json',dict(width=w,ready=after,pending=before,maxChange=shift,
              street=back,plaza=home,articles=articles,scope=scope,realPhone=None))
        assert not errors and shift<1,(errors,before,after)
        print('PASS held arrival',w,shift,flush=True)
    finally:p.context.close()

def reader(b,url,w,dest):
    """Count the separately requested articles, then enlarge their source photos."""
    errors=[]
    h={320:568,390:844,568:320}.get(w,959)
    p=new_page(b,url,w,errors,2 if w==390 else 1,height=h)
    q=p.locator
    result=dict(width=w,height=h,url=url,steps=[],lessons=[],realPhone=None,passed=False)
    def resources():
        return board(p).locator('main#diagram').evaluate("""e=>{
          const perf=e.ownerDocument.defaultView.performance;
          return [...perf.getEntriesByType('navigation'),...perf.getEntriesByType('resource')]
            .filter(r=>r.name.startsWith('http')).map(r=>({url:r.name.split('/learning-lab-explore/').at(-1),
              encoded:r.encodedBodySize,decoded:r.decodedBodySize,transfer:r.transferSize}))
        }""")
    n=0
    def delta(name):
        nonlocal n
        # Frame load and explicit image decode precede this sample. The
        # 3D scene may still be streaming unrelated tiles underneath it.
        settle(p)
        r=resources();items=r[n:];n=len(r)
        count=sum(x['encoded'] for x in items if x['transfer'])
        out=dict(step=name,files=items,encoded=count)
        result['steps'].append(out)
        return out
    try:
        p.evaluate('performance.setResourceTimingBufferSize(1000)')
        choose(p,'observatory','sky');ready(p,'sky');view(p)
        original=pose(p);menu(p)
        op(p,'bodies');op(p,'mars');stable(p)
        slide(p,'.or-field',30,32)
        assert not p.evaluate("performance.getEntriesByType('resource').some(e=>e.name.includes('/orrery/plates/'))")
        for i,(topic,number) in enumerate([('mars',2),('moon',6)]):
            models_ready(p);save(p,dest,topic+'-start')
            frame=canvas_hash(p)
            op(p,'more')
            press(p,'.or-read button:nth-child('+str(i+1)+')')
            board(p).locator('main#diagram h1').wait_for()
            head=q('#exhibit-title').inner_text()
            assert ('月' if i else '火星') in head
            n=0
            save(p,dest,topic+'-opened')
            doc=board(p)
            for photo in doc.locator('main#diagram img:visible').all():
                photo.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
                photo.evaluate('e=>e.decode()')
                assert '/orrery/plates/' in photo.evaluate('e=>e.currentSrc')
            links=doc.locator('.mars-photo-slot [data-board-zoom]' if topic=='mars' else 'a[data-diagram-asset]')
            sources={link.evaluate('e=>e.href'):link for link in links.all()}
            assert len(sources)==number,sources
            before=delta(topic+'-diagram')
            assert 0<before['encoded']<=96*1024,before
            assert not any(x['url'].startswith('assets/') and x['transfer'] for x in before['files']),before
            assert q('#exhibit').evaluate("d=>d.scrollWidth<=d.clientWidth+1")
            values=dict(id=topic,title=head,encoded=before['encoded'],photos=number,originals=[],before=frame)
            result['lessons'].append(values)
            save(p,dest,topic+'-read')
            for full,link in sources.items():
                link.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
                assert '/assets/' in full
                activate(p,link)
                photo=doc.locator('dialog[open] .pilot-image-viewport:not([aria-busy]) img')
                assert photo.evaluate("e=>e.decode().then(()=>e.src)") == full
                if not values['originals']:save(p,dest,topic+'-full')
                originalSize=delta(topic+'-'+full.split('/')[-1])
                if not originalSize['encoded']:
                    assert any(f['url'].endswith(full.split('/')[-1]) and f['transfer']>0 for f in resources()),full
                    originalSize['alreadyCached']=True
                values['originals'].append(originalSize['encoded'])
                activate(p,doc.get_by_role('button',name='關閉放大'))
                photo.wait_for(state='hidden')
                assert q('#exhibit-title').inner_text()==head
            press(p,'#close-exhibit')
            op(p,'dismiss')
            settle(p);save(p,dest,topic+'-restored')
            values['after']=canvas_hash(p)
            assert values['after']==frame,(frame,values['after'])
            print('PASS article, previews, originals, return',w,values,flush=True)
        press(p,LEAVE);street(p)
        assert pose(p)==original and not errors,errors
        assert len(p.context.pages)==1 and p.evaluate("performance.getEntriesByType('navigation').length===1")
        result['passed']=True
    except BaseException:
        save(p,dest,'reader-failed')
        raise
    finally:
        write(dest,f'{w}-pictures.json',result)
        p.context.close()



def sizes(b,url,w,dest):
    dpr=2 if w==390 else 1
    errors=[]
    p=new_page(b,url,w,errors,dpr)
    p.evaluate('performance.setResourceTimingBufferSize(1000)')
    report=dict(width=w,browser=b.version,url=url,dpr=dpr,realPhone=None,steps=[],
                scope='Cold context. Encoded response bodies without headers or cached reads. Detailed maps only on selected close-ups.')
    steps=report['steps']
    n=0
    def delta(tag):
        nonlocal n
        p.wait_for_load_state('networkidle');settle(p)
        rows=p.evaluate("""()=>[...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')]
          .filter(r=>r.name.startsWith('http')).map(r=>({url:r.name.split('/learning-lab-explore/').at(-1),
            encoded:r.encodedBodySize,decoded:r.decodedBodySize,transfer:r.transferSize}))""")
        new=rows[n:];n=len(rows)
        received=[r for r in new if r['transfer']]
        assert all(r['encoded']>0 for r in received),new
        item=dict(step=tag,requests=len(received),encoded=sum(r['encoded'] for r in received),
                  decoded=sum(r['decoded'] for r in received),cached=len(new)-len(received))
        print(w,item,flush=True)
        steps.append(dict(**item,files=new))
        return item
    def total(key,items):
        row={k:sum(item[k] for item in items) for k in ('encoded','decoded')}
        print('combined',key,row,flush=True)
        report[key]=row
        assert 0<row['encoded']<=96*1024 and 0<row['decoded']<=320*1024,row
    try:
        cold=delta('cold-plaza')
        assert 0<cold['encoded']<=896*1024
        choose(p,'observatory','sky');ready(p,'sky')
        deck=delta('deck')
        assert not any('/orrery/' in r['url'] or 'orbit/' in r['url'] for item in steps for r in item['files'])
        menu(p)
        model=delta('model')
        total('fromPlaza',[deck,model])
        files=[r['url'] for r in steps[-1]['files']]
        assert sum('orbit/small/' in a for a in files)==5 and not any('hyg-' in a for a in files)
        assert sum('astronomy-sky-' in a for a in files)==1
        assert not any('sky-ground' in a for a in files)
        # Fetch all higher-resolution surfaces, once each, by actually
        # visiting them. Distinguish the extra bytes from the arrival.
        for index in [6,3,0,1,2,4,5,7,8]:
            name=BODIES[index]
            op(p,'bodies');op(p,name);stable(p)
            item=delta(name)
            assert p.locator('#or-bodies').inner_text()==NAMES[index]
            if index in [3,0,1,4,5]:assert 0<item['encoded']<12288
            else:assert item['encoded']==0,item
        total('allCloseups',steps[3:])
        total('deckPlusEveryBody',steps[1:])
        press(p,LEAVE);street(p);plaza(p)
        choose(p,'observatory','sky');ready(p,'sky')
        menu(p)
        op(p,'bodies');op(p,'earth');stable(p)
        assert delta('re-enter')['encoded']==0
        press(p,LEAVE);street(p)
        act(p,'e');stage(p);opener=sky_frame(p)
        press(p,'#sky-in')
        p.wait_for_function("performance.getEntriesByType('resource').some(e=>e.name.includes('hyg-v41-faint.bin'))")
        delta('zoom')
        press(p,'#sky-phase');models_ready(p)
        delta('phase')
        press(p,'.city-space-tabs button:nth-child(3)');models_ready(p)
        assert delta('from-phase')['encoded']==0
        op(p,'more');press(p,'.city-space-tabs button:nth-child(4)');models_ready(p)
        delta('gaia')
        assert opener[0]=='equator'
        assert not errors,errors
        report['passed']=True
    except BaseException:
        save(p,dest,'fail')
        print('FAIL',errors,p.locator('#city-scene').inner_text()[:202],flush=True)
        raise
    finally:
        write(dest,f'{w}-sizes.json',report)
        p.context.close()


def memory(b,url,w,dest,cycles=3):
    from browser import follow
    from datetime import datetime,timezone
    import lunar
    errors=[];dpr=2 if w==390 else 1
    p=new_page(b,url,w,errors,dpr,INSTRUMENT+flight.ATTACHMENTS)
    epochs=[]
    try:
        choose(p,'observatory','sky')
        view(p);original=pose(p)
        for i in range(cycles):
            menu(p)
            stamp=[REF,DIAL,'2024-02-29T03:04'][i%3]
            clock(p,stamp)
            for name in ['sun','mercury','earth','mars','jupiter','saturn']:
                op(p,'bodies');op(p,name);models_ready(p)
            stable(p)
            assert not p.locator('.or-notice').is_visible()
            if not i:save(p,dest,'all-surfaces')
            assert p.evaluate("performance.getEntriesByName('island:residency').at(-1).detail.some(r=>r.id==='sky-study'&&r.triangles>20000)")
            press(p,LEAVE);street(p)
            assert pose(p)==original
            flight.cross(p,True)
            flight.launch(p)
            f=flight.frame(p)
            expected=round(datetime.fromisoformat(stamp).replace(tzinfo=timezone.utc).timestamp()*1000)
            assert f['epoch']==expected,(stamp,expected,f)
            press(p,'#flight-info')
            save(p,dest,'handoff-'+str(i))
            press(p,'#flight-close')
            flight.jump(p,61)
            assert flight.frame(p)['h']==400
            lunar.direct(p)
            moon=lunar.frame(p)
            assert moon['epoch']==expected+254951000,moon
            epochs.append(dict(utc=stamp,epoch=expected,launch=f['epoch'],landing=moon['epoch'],phase=moon['light']))
            if not i:save(p,dest,'landing')
            lunar.button(p,'go');lunar.button(p,'back')
            flight.at(p,'return')
            p.locator('#flight-speed').wait_for()
            if not i:press(p,'#flight-speed')
            press(p,'#flight-speed')
            flight.at(p,'landed')
            flight.return_to_pad(p);follow(p)
            flight.cross(p,False)
            assert pose(p)==original
            print('loop',i+1,epochs[-1],flush=True)
        plaza(p)
        rows=p.evaluate('crossings')
        transitions(rows)
        seq=[r['id'] for r in rows if r['phase']=='ready']
        assert seq==['sky']+['spaceport','sky']*cycles,seq
        peak=max(rows,key=lambda r:r['total'])
        assert peak['total']<=MEMORY,peak
        assert sum(bool(r['glStudy']) for r in rows)>=cycles
        for kind in ['sky','flight']:
            assert sum(r['phase']=='study-close' and r['id']==kind for r in rows)==cycles
        for r in rows:
            if r['phase'] in ['study-close','request','release','cancel']:
                assert not r['study'] and not r['glStudy'],r
        stats=p.evaluate('assets')
        extra=stats['attachments']=p.evaluate('flightStorage')
        assert extra['peak']>0 and extra['closed']==[0]*cycles and not extra['bytes'],extra
        stats['linuxRendererPeakRSS']=process_peak(b)
        assert not stats.get('overlap') and not stats['maps'],stats
        assert not errors,errors
        write(dest,f'{w}-epochs.json',epochs)
        summary=dict(browser=b.version,width=w,dpr=dpr,software=False,route='spaceport',cycles=cycles,
                     scenario='orrery-all-maps-to-moon',events=len(rows),limit=MEMORY,allocations=stats)
        (dest/f'{w}-memory.json').write_text(compact_trace(summary,rows))
        print('PASS',w,seq,peak,stats,len(rows),flush=True)
    except BaseException:
        save(p,dest,'memory-fail')
        print('FAIL',errors,p.locator('#city-scene').inner_text()[:280],p.evaluate('crossings.slice(-1)'),flush=True)
        raise
    finally:p.context.close()


def rapid(b,url,w,dest):
    """Force a queued close to arrive after the next article has opened."""
    errors=[];pending={}
    p=new_page(b,url+'?place=observatory',w,errors,2 if w==390 else 1,
               height={320:568,390:844,568:320}.get(w,959))
    q=p.locator
    report=dict(width=w,height=p.viewport_size['height'],passed=False,errors=errors)
    def hold(r):
        if 'afterLateMars' in report:
            r.continue_()
        else:
            pending[urlsplit(r.request.url).path.split('/')[-1]]=r
    def reopen(n):
        # Two DOM control activations in one task deterministically put the
        # second dialog ahead of the first close event. No state is assigned.
        assert p.evaluate("""async n=>{
            const d=document.querySelector('#exhibit');
            const closed=new Promise(resolve=>d.addEventListener('close',()=>resolve(d.open),{once:true}));
            document.querySelector('#close-exhibit').click();
            document.querySelectorAll('.or-read button')[n].click();
            return await closed;
        }""",n)
        settle(p)
        assert q('#exhibit[open].city-resource-dialog').count()
        assert q('#city-reader-back').is_hidden()
        assert q('#close-exhibit').evaluate('el=>document.activeElement===el')
    def release(topic):
        # Removing an iframe cancels the old navigation in Chromium.
        route=pending.pop(topic)
        if topic=='mars.html':route.continue_()
        else:
            with p.expect_request_finished(lambda r:urlsplit(r.url).path.endswith('/'+topic)):
                route.continue_()
        settle(p)
    try:
        ready(p,'sky');view(p)
        start=pose(p);menu(p);clock(p,REF)
        op(p,'bodies');op(p,'mars');stable(p)
        report['before']=canvas_hash(p)
        op(p,'more')
        # Keep routing active until both overlapping responses finish.
        p.route('**/{mars,moon}.html?view=island-diagram*',hold)
        press(p,'.or-read button:first-child')
        q('#exhibit[open] #exhibit-body [role=status]').wait_for()
        with p.expect_request(lambda r:urlsplit(r.url).path.endswith('/moon.html')):reopen(1)
        q('#exhibit[open] #exhibit-body [role=status]').wait_for()
        assert set(pending)=={'mars.html','moon.html'}
        save(p,dest,'waiting')
        release('moon.html')
        board(p).locator('main#diagram h1').wait_for()
        release('mars.html')
        title=q('#exhibit-title').inner_text()
        assert '月面' in title and '月面' in board(p).locator('main#diagram').inner_text()
        report['afterLateMars']=title
        image=picture(p,'moon')
        image.evaluate("el=>el.scrollIntoView({block:'center',behavior:'instant'})")
        save(p,dest,'moon')
        activate(p,image)
        board(p).locator('dialog[open] .pilot-image-viewport img').evaluate('el=>el.decode()')
        save(p,dest,'enlarged')
        reopen(0)
        board(p).locator('main#diagram h1').wait_for()
        report['afterImage']=q('#exhibit-title').inner_text()
        assert '火星' in report['afterImage'] and '火星' in board(p).locator('main#diagram').inner_text()
        save(p,dest,'mars')
        # Focus the next control before the asynchronous close event. Enter
        # must activate that control, not reopen the article just dismissed.
        report['nextFocus']=p.evaluate("""async()=>{
            const d=document.querySelector('#exhibit');
            const closed=new Promise(resolve=>d.addEventListener('close',()=>resolve(),{once:true}));
            document.querySelector('#close-exhibit').click();
            document.querySelector('#or-dismiss').focus({preventScroll:true});
            await closed;
            return document.activeElement.id;
        }""")
        assert report['nextFocus']=='or-dismiss'
        p.keyboard.press('Enter')
        q('.or-drawer').wait_for(state='hidden')
        assert not q('#exhibit').is_visible()
        settle(p)
        check(p);save(p,dest,'restored')
        report['after']=canvas_hash(p)
        assert report['after']==report['before']
        press(p,LEAVE);street(p)
        assert pose(p)==start and not errors
        report['passed']=True
        print('PASS late close, reversed responses, enlarged photo, rapid reopen',w,flush=True)
    except BaseException:
        save(p,dest,'rapid-failure')
        print('FAIL rapid',w,errors,q('#exhibit').inner_text()[:120],list(pending),flush=True)
        raise
    finally:
        p.context.close();write(dest,f'{w}-rapid.json',report)


def surface_luma(p):
    # Only sample a square inscribed inside Mars. A clock, a label or
    # subpixel rounding on the limb cannot make a stationary globe pass.
    return p.locator(FIELD).evaluate("""canvas=>{
      const rect=canvas.getBoundingClientRect(),b=document.querySelector('.or-field').getBoundingClientRect();
      const k=canvas.width/rect.width;
      const a=Math.floor(Math.min(b.width,b.height)*.20*k);
      const x=Math.round((b.x+b.width/2-rect.x)*k);
      const y=Math.round((b.y+b.height/2-rect.y)*canvas.height/rect.height);
      // Repeated getImageData on the source can make Chromium switch
      // to a different rasterizer between the two passes.
      const sample=document.createElement('canvas');
      sample.width=sample.height=2*a;
      const ctx=sample.getContext('2d',{willReadFrequently:true});
      ctx.drawImage(canvas,a-x,a-y);
      const rgba=ctx.getImageData(0,0,2*a,2*a).data;
      const samples=[];
      for(let j=0;j<100;j++)for(let i=0;i<100;i++){
        const u=4*(Math.floor((j+.5)*2*a/100)*2*a+Math.floor((i+.5)*2*a/100));
        samples.push((rgba[u]+2*rgba[u+1]+rgba[u+2])>>2);
      }
      return samples;
    }""")

def fallback(b,url,w,dest):
    from observatory import make_page
    record=[]
    for case in ['late','shell','module','style','ground','texture','cpu','lost','flat','motion']:
        errors=[];p=make_page(b,w,errors,True)
        entry=dict(case=case,passed=False)
        failed=[];delayed=[]
        q=p.locator
        try:
            def block(route):
                failed.append(route.request.url);route.abort()
            if case=='late':p.route('**/orrery/table.min.js*',lambda r:delayed.append(r),times=1)
            elif case=='shell':p.route('**/sky-study.min.js*',block,times=1)
            elif case in ('module','style'):
                p.route('**/orrery/table.min.'+('js' if case=='module' else 'css')+'*',block,times=1)
            elif case=='ground':p.route('**/sky-ground.min.js*',block,times=1)
            elif case=='flat':p.route('**/city/{walk,walk.min}.js*',block)
            elif case=='motion':p.emulate_media(reduced_motion='reduce')
            elif case=='texture':p.route('**/orbit/rings.webp',block)
            elif case in ['cpu','lost']:
                p.add_init_script("""{
                   const canvas=HTMLCanvasElement.prototype,get=canvas.getContext;
                   canvas.getContext=function(...args){
                     if(!this.classList.contains('city-solar-buffer')||args[0]!=='webgl2')return get.call(this,...args);
                     if(%s)return null;
                     const ctx=get.call(this,...args);
                     window.lose=()=>ctx.getExtension('WEBGL_lose_context').loseContext();return ctx;
                   };
                }"""%('true' if case=='cpu' else 'false'))
            p.goto(url+'?place=observatory',wait_until='domcontentloaded')
            if case!='flat':ready(p,'sky')
            view(p)
            if case!='flat':original=pose(p)
            if case=='ground':
                act(p,'e')
                q('.city-sky-control').get_by_text('望遠鏡未載入',exact=False).wait_for()
                save(p,dest,case)
                press(p,'.city-sky-control button:text-is("重試望遠鏡")')
                stage(p)
                assert sky_frame(p)[0]=='equator'
                entry['retry']=len(failed)==1
                assert entry['retry']
                save(p,dest,case+'-retry')
                press(p,'.city-space-tabs button:nth-child(3)')
            else:
                if q('#city-place-toggle').is_visible():press(p,'#city-place-toggle')
                if case=='late':
                    with p.expect_request(lambda req:'orrery/table.min.js' in req.url):press(p,OPEN)
                    q('.city-space-mode:text-is("正在準備八大行星…")').wait_for()
                    save(p,dest,'loading')
                    assert len(delayed)==1
                    press(p,LEAVE);street(p)
                    with p.expect_request_finished(lambda req:'orrery/table.min.js' in req.url):delayed.pop().continue_()
                    settle(p)
                    assert not q('.or-ui').count() and not q('#city-scene.orrery-active').count()
                    assert not p.evaluate("performance.getEntriesByType('resource').some(r=>r.name.includes('/orbit/'))")
                    menu(p)
                else:press(p,OPEN)
            if case=='shell':
                q('#sky-missing').wait_for()
                save(p,dest,case)
                press(p,'#sky-missing button:first-child')
                q('#exhibit[open]').wait_for()
                assert '月相' in q('#exhibit-title').inner_text()
                press(p,'#close-exhibit')
                press(p,'#sky-missing button:text-is("原地重試")')
                models_ready(p)
                entry['retry']=not q('.or-notice').is_visible() and len(failed)==1
                assert entry['retry']
                check(p)
                save(p,dest,case+'-retry')
            elif case in ['module','style']:
                q('.city-study-detail [role=alert]').wait_for()
                assert len(failed)==1 and '圖文備援' in q('.city-space-mode').inner_text()
                save(p,dest,case)
                # The dialog opens before the article request completes.
                # Exercise both states even when all resources are local.
                p.route('**/mars.html?view=island-diagram*',lambda r:delayed.append(r),times=1)
                with p.expect_request(lambda r:urlsplit(r.url).path.endswith('/mars.html')):
                    press(p,'.city-study-detail button:text-is("讀火星為什麼是紅色的")')
                q('#exhibit[open] #exhibit-body [role=status]').wait_for()
                assert len(delayed)==1
                save(p,dest,case+'-reading-pending')
                delayed.pop().continue_()
                article=board(p).locator('main#diagram')
                article.wait_for()
                assert '火星' in q('#exhibit-title').inner_text() and '火星' in article.inner_text()
                save(p,dest,case+'-reading')
                press(p,'#close-exhibit')
                press(p,'.city-study-detail button:text-is("重試模型")')
                models_ready(p)
                entry['retry']=not q('.or-notice').is_visible() and len(failed)==1
                assert entry['retry']
                check(p)
                save(p,dest,case+'-retry')
            else:
                models_ready(p)
                op(p,'detail');stable(p)
                if case=='lost':
                    p.evaluate('lose()')
                    q('.or-notice').get_by_text('繪圖中斷',exact=False).wait_for()
                if case in ('texture','cpu','lost'):
                    entry['notice']=q('.or-notice').inner_text()
                    assert entry['notice'] and q('.or-notice').is_visible()
                if case=='motion':assert p.evaluate("matchMedia('(prefers-reduced-motion: reduce)').matches")
                if case=='flat':assert len(failed)==1
                check(p)
                save(p,dest,case+'-saturn')
                op(p,'bodies');op(p,'mars');stable(p)
                clock(p,REF)
                first=p.locator('.or-stats').inner_text()
                if case=='lost':
                    assert '青線隨球轉' in q('.or-tip').inner_text()
                    save(p,dest,'lost-before')
                    before=surface_luma(p)
                else:start=canvas_hash(p)
                clock(p,'2026-12-17T03:00')
                assert first==p.locator('.or-stats').inner_text()
                if case=='lost':
                    changed=sum(abs(a-b)>24 for a,b in zip(before,surface_luma(p)))
                    entry['surfaceChangesPer10000']=changed
                    assert changed>=100,entry
                else:assert start!=canvas_hash(p)
                save(p,dest,case+'-mars')
                if case=='lost':
                    clock(p,REF)
                    residual=sum(abs(a-b)>24 for a,b in zip(before,surface_luma(p)))
                    entry['residualPer10000']=residual
                    assert residual<10,entry
                    save(p,dest,'lost-restored')
                entry['peak']=p.evaluate("performance.getEntriesByName('island:memory').at(-1)?.detail.total")
            press(p,LEAVE)
            if case!='flat':
                street(p)
                assert pose(p)==original
            else:q('.or-ui').wait_for(state='detached')
            assert p.evaluate("performance.getEntriesByType('navigation').length===1")
            assert not q('.or-ui').count()
            assert not errors,errors
            entry['passed']=True
            print('PASS',case,entry,flush=True)
        except BaseException:
            print('FAIL',case,errors,q('#city-scene').inner_text()[:297],flush=True)
            save(p,dest,case+'-failure')
            raise
        finally:
            p.context.close();record.append(entry)
            write(dest,f'{w}-fallback.json',record)


def layouts(b,url,w,dest):
    report=[]
    for normal in [True,False]:
        errors=[]
        init='' if normal else """Object.defineProperty(document,'fullscreenEnabled',{value:false})"""
        p=new_page(b,url+'?place=observatory',w,errors,2,init)
        q=p.locator
        try:
            ready(p,'sky');view(p);menu(p)
            if normal:
                op(p,'bodies');op(p,'uranus');stable(p)
                op(p,'look');check(p)
            press(p,'#scene-fullscreen')
            p.wait_for_function("!!document.fullscreenElement||!!document.querySelector('.scene-expanded')")
            actual=p.evaluate("!!document.fullscreenElement")
            assert actual==normal
            for width,height in [(390,844),(844,390),(568,320),(320,568),(667,375),(412,915),(390,844)]:
                p.set_viewport_size(dict(width=width,height=height))
                settle(p)
                for exact in [False,True]:
                    op(p,'exact' if exact else 'visible')
                    check(p)
                    if normal:
                        assert '97.8°' in q('.or-stats').inner_text()
                    name=('full' if actual else 'expanded')+'-'+str(height)+('-actual' if exact else '-large')
                    save(p,dest,name)
                    report.append(dict(width=width,height=height,exact=exact,native=actual,
                        scene=q('#city-scene').bounding_box(),field=q('.or-field').bounding_box()))
                op(p,'time');settle(p);check(p)
                op(p,'dismiss')
            press(p,'#scene-fullscreen')
            p.wait_for_function("!document.fullscreenElement&&!document.querySelector('.scene-expanded')")
            settle(p);check(p)
            press(p,LEAVE);street(p)
            assert not errors,errors
            print('PASS layouts',normal,len(report),flush=True)
        except BaseException:
            print('FAIL layout',normal,p.viewport_size,errors,flush=True)
            save(p,dest,'fail')
            raise
        finally:
            p.context.close();write(dest,'layouts.json',report)

def pace(b,url,w,dest):
    # Observe presentation, not just the rate of requestAnimationFrame
    # callbacks. Each completed clock change follows one ephemeris draw.
    errors=[];dpr=2 if w==390 else 1
    p=new_page(b,url+'?place=observatory',w,errors,dpr)
    result=dict(width=w,dpr=dpr,realPhone=None,browser=b.version,renderer='Chromium SwiftShader',modes=[])
    try:
        ready(p,'sky');view(p);menu(p);clock(p,REF)
        for phase in ['whole','mars','saturn','actual']:
            if phase in ['mars','saturn']:
                op(p,'bodies');op(p,phase);stable(p)
            if phase=='actual':op(p,'detail');stable(p);op(p,'exact')
            check(p)
            op(p,'run')
            sample=p.evaluate("""async()=>{
              const when=document.getElementById('or-time'),canvas=document.querySelector('.or-stage>canvas');
              const start=performance.now(),out={draws:[],frames:[],pixels:canvas.width*canvas.height,start:when.innerText};
              const watch=new MutationObserver(()=>out.draws.push(performance.now()-start));
              watch.observe(when,{subtree:true,childList:true,characterData:true});
              await new Promise(done=>{function sample(t){
                if(t-start>4800)return done();out.frames.push(t-start);requestAnimationFrame(sample)
              }requestAnimationFrame(sample)});
              watch.disconnect();out.end=when.innerText;
              return out;
            }""")
            op(p,'run')
            assert sample['start']!=sample['end']
            for field in ('draws','frames'):
                times=sample[field]
                gap=[c-a for a,c in zip(times,times[1:])]
                assert len(gap)>6
                sample[field+'Report']=dict(fps=round(1000/statistics.mean(gap),2),frames=len(times),
                    medianMs=round(statistics.median(gap),2),p95Ms=round(sorted(gap)[int(.95*len(gap))],2),
                    over100=sum(t>100 for t in gap),maxMs=round(max(gap),2))
            sample['mode']=phase
            print('timing',phase,sample['drawsReport'],sample['framesReport'],flush=True)
            result['modes'].append(sample)
        assert not errors,errors
    finally:
        result['cls']=p.evaluate('live.cls')
        p.context.close();write(dest,f'{w}-pace.json',result)

def preview(b,url,w,dest):
    """Hold the street engine, then inspect the real poster and original no-script routes."""
    from observatory import make_page
    h={320:568,390:844,568:320}.get(w,959)
    errors=[]
    data=dict(width=w,height=h,realPhone=None,url=url,passed=False,errors=errors)
    for case in ('plaza','solar','plain'):
        direct=case=='solar'
        waiting=[]
        path=url+('?exhibit=studySolar' if direct else '')
        if case=='plain':
            p=b.new_page(java_script_enabled=False,locale='zh-TW',viewport=dict(width=w,height=h))
        else:
            p=make_page(b,w,errors)
            p.set_viewport_size(dict(width=w,height=h))
            p.route('**/city/{walk,walk.min}.js*',lambda r:waiting.append(r))
        q=p.locator
        try:
            p.goto(path,wait_until='domcontentloaded')
            if case=='plain':
                assert q('.hall-card.physics').get_attribute('href')=='quantum.html#experiment'
                assert q('.hall-card.museum').get_attribute('href')=='#ribbon-guide'
                assert q('#ribbon-guide img').get_attribute('src')=='city/ribbon.webp'
                poster=q('#viewer noscript img')
            else:
                q('#location').wait_for()
                if direct:
                    assert q('#markers').is_hidden()
                    assert '太陽系模型' in q('#location').inner_text()
                else:
                    q('#markers .pin').first.wait_for()
                poster=q('#view-poster')
            poster.wait_for()
            shot=poster.evaluate("""async el=>{
                await el.decode();
                return [el.getAttribute('src'),el.naturalWidth,el.naturalHeight];
            }""")
            data[case]=shot
            assert shot==(['city/orrery/saturn.jpg',526,266] if direct else ['city/campus.webp',1400,720]),shot
            if case!='plain':
                resources="performance.getEntriesByType('resource').map(item=>new URL(item.name).pathname)"
                paths=p.evaluate(resources)
                assert not any(path.endswith(('/campus.webp' if direct else '/orrery/saturn.jpg')) for path in paths)
                assert len(waiting)==1
            save(p,dest,case)
            if case!='plain':
                waiting.pop().continue_()
                if direct:
                    models_ready(p);check(p)
                    assert not any(path.endswith('/campus.webp') for path in p.evaluate(resources))
                else:
                    q('#world').wait_for()
                    q('#markers .pin').first.wait_for()
            assert not errors,errors
            print('PASS preview',w,case,shot)
        finally:
            write(dest,f'{w}-preview.json',data)
            p.context.close()
    data['passed']=True
    write(dest,f'{w}-preview.json',data)

def search(b,url,w,dest):
    """The equipment shortcut belongs to an experiment, never a second article."""
    from observatory import make_page
    from urllib.parse import urlparse,parse_qs
    errors=[]
    p=make_page(b,w,errors)
    h={320:568,390:844,568:320}.get(w,959)
    p.set_viewport_size(dict(width=w,height=h))
    q=p.locator
    result='#found-experiment-studySolar'
    scope='#found-experiment-city-observatory-sky'
    data=dict(width=w,height=h,realPhone=None,touch=touch(p),url=url,passed=False,
              browser=b.version,errors=errors,queries={})
    def find(text,expected=True):
        q('#q').fill(text)
        q('#q').press('Enter')
        p.wait_for_function("s=>new URL(location).searchParams.get('q')===s",arg=text)
        settle(p)
        assert q(result).count()==int(expected),text
        if expected:assert q(result).inner_text()=='太陽系模型'
        data['queries'][text]=q('#count').inner_text()
    def arrow(opened):
        field=q('#or-bodies')
        assert field.get_attribute('aria-controls')=='or-drawer'
        assert field.get_attribute('aria-expanded')==str(opened).lower()
        css=field.evaluate("""el=>{
           const c=getComputedStyle(el,'::after');
           return [c.content,c.borderBottomWidth,c.borderRightWidth,c.transform,c.display]
        }""")
        assert css[0] in ('""',"''") and css[1:3]==['2px','2px'] and css[3]!='none',css
        return css
    try:
        site=url.rsplit('/',1)[0]+'/'
        p.goto(site+'articles.html',wait_until='domcontentloaded')
        find('太陽系模型')
        assert '共 1 筆' in q('#count').inner_text()
        assert q('[data-t=all]').get_attribute('aria-pressed')=='true'
        tile=q('li[data-key="experiment:studySolar"]')
        tile.evaluate("el=>el.scrollIntoView({block:'center',behavior:'instant'})")
        p.wait_for_function("()=>document.querySelector('[data-key=\"experiment:studySolar\"] img')?.naturalWidth===526")
        settle(p)
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
        save(p,dest,'found')
        for key in ('scene','article','experiment'):
            press(p,'[data-t='+key+']')
            assert q(result).count()==int(key=='experiment')
        q('#topic').select_option(label='宇宙')
        for term in ('太陽系','土星環','太陽系 模型','觀月台'):
            find(term)
        assert q(scope).is_visible() and 'observatory-sky' in q(scope).get_attribute('href')
        find('北極星',False)
        assert q(scope).inner_text()=='知識島星空望遠鏡'
        find('太陽系模型')
        href=q(result).get_attribute('href')
        entry=parse_qs(urlparse(href).query)
        assert entry['exhibit']==['studySolar'] and 'view' not in entry
        assert entry['returnTo'][0].endswith(result)
        data['href']=href
        press(p,result)
        models_ready(p)
        assert p.url==href and '知識島嶼' in p.title()
        assert q('#plaza').is_visible() and q(LEAVE).inner_text()=='回到原處'
        assert q('#or-bodies').inner_text()=='土星'
        check(p)
        data['closed']=arrow(False)
        save(p,dest,'model')
        op(p,'bodies')
        data['open']=arrow(True)
        assert data['closed'][3]!=data['open'][3]
        save(p,dest,'choice')
        op(p,'uranus')
        stable(p);check(p)
        assert q('#or-bodies').inner_text()=='天王星'
        assert data['closed']==arrow(False)
        save(p,dest,'changed')
        op(p,'more')
        assert q('.or-drawer .city-space-tabs button:visible').count()==4
        save(p,dest,'guide')
        # A direct link can pause the walk while its landing is pending.
        # Exercise views without the orrery's higher stacking order.
        data['instruments']={}
        for index,key in [(2,'phase'),(4,'galaxy'),(3,'solar'),(1,'scope')]:
            tab='.city-space-tabs button:nth-child('+str(index)+')'
            press(p,tab)
            if key=='scope':stage(p)
            else:models_ready(p)
            assert q(tab).get_attribute('aria-pressed')=='true'
            state=p.evaluate("""()=>{
              const banner=document.querySelector('#street-load');
              return [banner.hidden,banner.classList.contains('pending'),
                banner.classList.contains('landing'),document.querySelector('#world').getAttribute('aria-busy')];
            }""")
            data['instruments'][key]=state
            assert state==[True,False,False,'false'],(key,state)
            if key=='solar':op(p,'more')
            if key in ('phase','galaxy'):save(p,dest,key)
        assert q(LEAVE).inner_text()=='離開目鏡'
        save(p,dest,'scope')
        press(p,LEAVE)
        ready(p,'sky');street(p)
        assert '?place=observatory' in p.url or '&place=observatory' in p.url
        data['onDeck']=p.evaluate("document.activeElement.id")
        assert data['onDeck']=='world',data['onDeck']
        save(p,dest,'deck')
        if not touch(p):
            p.keyboard.press('Tab')
            assert p.evaluate("document.activeElement.id")=='plaza'
            p.keyboard.press('Enter')
        else:press(p,'#plaza')
        p.wait_for_function("()=>document.querySelector('#location').innerText==='中央廣場'")
        save(p,dest,'plaza')
        press(p,'[data-experiment-search-return]')
        q(result).wait_for()
        assert urlparse(p.url).fragment==result[1:]
        assert q('#q').input_value()=='太陽系模型' and q('[data-t=experiment]').get_attribute('aria-pressed')=='true'
        assert q('#topic option:checked').inner_text()=='宇宙'
        data['returnTo']=p.url
        settle(p);save(p,dest,'return')
        assert not errors,errors
        data['passed']=True
        print('PASS model search, separate filters, arrow, scope, plaza and return',w)
    except Exception:
        save(p,dest,'failure')
        print(p.url,errors,p.locator('body').inner_text()[:315])
        raise
    finally:
        write(dest,f'{w}-search.json',data)
        p.context.close()

if __name__=='__main__':
    cases={f.__name__:f for f in [tour,arrival,reader,rapid,preview,search,sizes,memory,fallback,layouts,pace]}
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--out',type=Path,required=True)
    ap.add_argument('--only',choices=list(cases))
    ap.add_argument('--url',help='Full public knowledge-city.html URL')
    ap.add_argument('--width',type=int,default=390)
    options=ap.parse_args()
    with (nullcontext(options.url) if options.url else server()) as address,sync_playwright() as pw:
        flags=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']
        with pw.chromium.launch(executable_path=shutil.which('chromium'),headless=True,args=flags) as browser:
            for case,fn in cases.items():
                if options.only and options.only!=case:continue
                output=options.out/case;output.mkdir(parents=True,exist_ok=True)
                fn(browser,address,options.width,output)
