"""Same-origin island to orbit checks. No injected poses, heights or clocks."""
import argparse
import base64
import json
import math
import shutil
import statistics
from contextlib import nullcontext
from pathlib import Path
from browser import (server, sync_playwright, act, choose, follow, new_page, check_arrival,
                     visible_controls, pose, settle, plaza, GUIDE, USE)
from campus import view, press, save
from campus_recheck import ready
from crossings import INSTRUMENT, compact_trace, transitions, process_peak
from observatory import make_page, stage, street, date, LEAVE

MAIN = 'https://huangchiwei05180518-arch.github.io/learning-lab-explore/knowledge-city.html'
BLOCK = 'spaceport'
LIMIT = 24*1024*1024
# Observational only. Store a compact sample for every rendered flight
# frame, not just a screenshot of the height readout after a station jump.
MONITOR = """{
  window.flights=[];
  const mark=performance.mark.bind(performance);
  performance.mark=(name,options)=>{
    const m=mark(name,options);
    if(name==='island:flight'){
      const {t,h,back,eye,angle,fov,paused,ratio,moving,speed,cockpit,stars,epoch,flat}=m.detail;
      flights.push([m.startTime,t,h,back,eye,angle,fov,paused,ratio,moving,speed,cockpit,stars,epoch,flat]);
    }
    return m;
  }
}"""

# The flight uses the island canvas. Separately watch the WebGL storage
# created while travelling, including the full-resolution depth attachment.
# This is evidence about release, not an extra term to add to sceneBytes.
ATTACHMENTS = """{
  const gl=WebGL2RenderingContext.prototype,allocated=new WeakMap();
  const audit=window.flightStorage={bytes:0,peak:0,closed:[],types:{}};
  function track(name,fn){
    const original=gl[name];
    gl[name]=function(...args){
      const result=original.apply(this,args);
      if(this.canvas.id==='world')fn(this,...args);
      return result;
    };
  }
  function size(obj,n,type){
    if(!obj)return;
    if(n&&!document.querySelector('#mission'))return;
    audit.bytes+=n-(allocated.get(obj)||0);
    allocated.set(obj,n);
    if(n)audit.types[type]=Math.max(audit.types[type]||0,n);
    audit.peak=Math.max(audit.bytes,audit.peak);
  }
  track('texStorage2D',(ctx,target,levels,fmt,w,h)=>{
    if(target!==ctx.TEXTURE_2D||fmt===ctx.RGB5_A1)return;
    let n=0;
    for(let i=0;i<levels;i++){n+=w*h;w=Math.max(1,w>>1);h=Math.max(1,h>>1);}
    size(ctx.getParameter(ctx.TEXTURE_BINDING_2D),n*(fmt===ctx.R8?1:4),'texture-'+fmt);
  });
  track('texImage2D',(ctx,target,level,fmt,w,h)=>{
    if(!level&&target===ctx.TEXTURE_2D&&typeof h==='number'&&w*h>0)
      size(ctx.getParameter(ctx.TEXTURE_BINDING_2D),w*h*4,'image-'+fmt);
  });
  track('renderbufferStorage',(ctx,target,fmt,w,h)=>{
    size(ctx.getParameter(ctx.RENDERBUFFER_BINDING),w*h*(fmt===ctx.DEPTH_COMPONENT16?2:4),'rb-'+fmt);
  });
  track('deleteTexture',(_,obj)=>size(obj,0));
  track('deleteRenderbuffer',(_,obj)=>size(obj,0));
  const mark=performance.mark.bind(performance);
  performance.mark=(name,options)=>{
    const m=mark(name,options);
    if(name==='island:memory'&&m.detail.id==='flight'&&m.detail.phase==='study-close')audit.closed.push(audit.bytes);
    return m;
  };
}"""

def record(path,payload):
    if path:
        path.parent.mkdir(parents=True,exist_ok=True)
        path.write_text(json.dumps(payload,ensure_ascii=False,indent=2)+'\n')

def frame(p):
    return p.evaluate("performance.getEntriesByName('island:flight').at(-1)?.detail")

def at(p,status):
    p.locator('#mission[data-state="'+status+'"]').wait_for(timeout=153000)
    settle(p)

def hit_check(p):
    errors=p.evaluate("""()=>{
      const bad=[];
      const hud=document.querySelector('#mission');
      const read=hud.getBoundingClientRect();
      const badge=hud.querySelector('.mission-reading span');
      const status=badge.getBoundingClientRect();
      if(!status.width||!status.height||status.top<0||status.bottom>read.bottom||
           (hud.dataset.view==='flat'&&badge.textContent!=='平面備援'))bad.push(['status',badge.textContent]);
      if(!(read.width>=260&&read.height>=175))bad.push(['frame',read.width,read.height]);
      if(document.documentElement.scrollWidth>innerWidth+1)bad.push('scroll');
      const rects=[];
      for(const node of document.querySelectorAll('.mission-controls button,#mission button,#scene-fullscreen,#plaza')){
        const r=node.getBoundingClientRect();
        if(!r.width||!r.height||node.closest('.mission-drawer'))continue;
        const x=r.x+r.width/2,y=r.y+r.height/2;
        const hit=document.elementFromPoint(x,y);
        if(!node.contains(hit)||r.x<-.8||r.right>innerWidth+1||r.y<-1||r.bottom>innerHeight+1||
           r.height<42||r.width<42)bad.push([node.id,r.toJSON(),hit?.id]);
        for(const [id,a] of rects)if(Math.min(a.right,r.right)-Math.max(a.x,r.x)>1&&
          Math.min(a.bottom,r.bottom)-Math.max(a.y,r.y)>1)bad.push(['overlap',id,node.id]);
        rects.push([node.id,r]);
      }
      return bad;
    }""")
    assert not errors,errors

def shot(p,dest,label):
    settle(p)
    save(p,dest,label)
    hit_check(p)
    f=frame(p)
    assert math.isfinite(f['h']) and 0<=f['h']<=400
    print(label,round(f['t'],2),round(f['h'],2),f['label'], flush=True)

def jump(p,t):
    press(p,'#flight-jump')
    press(p,f'#flight-panel [data-station="{t}"]')
    p.wait_for_function("t=>Number(document.querySelector('#mission')?.dataset.time)===t",arg=t,timeout=45000)
    settle(p)
    assert frame(p)['held']

def from_plaza(p):
    press(p,'#port-shortcut')
    ready(p,BLOCK)
    # Assets may finish loading before the walk to the lobby ends.
    p.locator(GUIDE).wait_for(state='visible',timeout=45000)
    p.wait_for_function("!document.querySelector('#viewer[data-glide]')")
    settle(p)

def launch(p,stop=False):
    target='studyFlight' if stop else 'studyBoard'
    assert p.locator(USE).get_attribute('data-equipment')==target
    act(p,'e')
    at(p,'ready')
    assert p.locator('#mission').get_attribute('data-view')=='3d'
    assert frame(p)['stars']==1839

def show(p):
    if p.viewport_size['width']<600:
        p.locator('#city-place-toggle').tap()
    else:
        p.locator('#city-place-toggle').click()
    press(p,'#building-view')
    p.locator('#building-resume').wait_for()
    settle(p)

def return_to_pad(p):
    press(p,'#flight-go')
    p.locator('#mission').wait_for(state='detached')
    p.locator('#building-use[data-equipment="studyFlight"]').wait_for()
    ready(p,BLOCK)
    assert not frame(p)
    assert not p.evaluate("performance.getEntriesByName('island:residency').at(-1).detail.some(r=>r.id==='flight-study')")

def cross(p,going):
    press(p,'#city-place-toggle')
    b=p.locator('#port-walk')
    b.wait_for()
    assert b.inner_text()==('步行到太空中心' if going else '步行回觀月台')
    press(p,'#port-walk')
    p.wait_for_function("document.querySelector('#building-visit').innerText==='停下來'")
    trace=p.evaluate("""()=>new Promise(done=>{
      const t=performance.now();let prev=null,distance=0,peak=0,frames=0;
      function watch(){
        window.dispatchEvent(new PageTransitionEvent('pagehide'));
        const {x,z,elevation}=JSON.parse(sessionStorage.getItem('knowledge-city-place-v1'));
        if(prev){
          const step=Math.hypot(x-prev.x,z-prev.z);
          peak=Math.max(peak,step);distance+=step;
        }
        prev={x,z};frames++;
        const label=document.querySelector('#building-visit').innerText;
        if(elevation===0&&label==='停下來'&&performance.now()-t<85000)requestAnimationFrame(watch);
        else done({distance,peak,frames,elevation,label});
      }
      watch();
    })""")
    print('cross',going,trace,flush=True)
    assert trace['frames']>20 and trace['peak']<1 and trace['distance']>16 and trace['elevation']==0,trace
    ready(p,BLOCK if going else 'sky')
    assert trace['label']==('進任務控制室' if going else '到觀測桌')
    check_arrival(p,'port walk',going)

def sizes(b,url,w,dest,journey=None):
    errors=[]
    dpr=2 if w==390 else 1
    p=new_page(b,url,w,errors,dpr)
    report=dict(browser=b.version,url=url,width=w,dpr=dpr,physicalDevice=None,
                scope='Cold contexts. Resource Timing. Encoded body bytes, excludes headers and cached responses.',steps=[])
    seen=0
    def measure(tag):
        nonlocal seen
        p.wait_for_load_state('networkidle')
        settle(p)
        rows=p.evaluate("""()=>[...performance.getEntriesByType('navigation'), ...performance.getEntriesByType('resource')]
          .filter(e=>e.name.startsWith('http')).map(e=>({url:e.name.split('/learning-lab-explore/').at(-1),
           encoded:e.encodedBodySize,decoded:e.decodedBodySize,transfer:e.transferSize}))""")
        delta=rows[seen:]
        seen=len(rows)
        got=[r for r in delta if r['transfer']>0]
        assert all(r['encoded']>0 for r in got),got
        stats=dict(step=tag,requests=len(got),encoded=sum(r['encoded'] for r in got),
                   decoded=sum(r['decoded'] for r in got),cached=len(delta)-len(got))
        print(w,stats,flush=True)
        report['steps'].append(dict(**stats,files=delta))
        return stats
    try:
        first=measure('cold-plaza')
        choose(p,BLOCK,BLOCK)
        port=measure('spaceport')
        assert not any('/flight/' in f['url'] for row in report['steps'] for f in row['files'])
        launch(p)
        ride=measure('board')
        jump(p,61)
        later=measure('cupola')
        assert later['encoded']==0
        if journey:
            assert not any('lunar.' in f['url'] or '/moon.webp' in f['url']
                           for row in report['steps'] for f in row['files'])
            journey(p)
            moon=measure('lunar')
            assert 0<moon['encoded']<=96*1024 and moon['decoded']<=320*1024,moon
            assert p.locator('#lunar[data-stage="land"]').count()
            press(p,'#lunar-go')
            press(p,'#lunar-back')
            at(p,'return')
        else:
            press(p,'#flight-back')
        press(p,'#flight-back')
        ready(p,BLOCK)
        plaza(p)
        choose(p,BLOCK,BLOCK)
        launch(p)
        if journey:
            jump(p,61)
            journey(p)
        again=measure('re-enter')
        assert not again['encoded'],again
        assert first['encoded']<=896*1024,first
        for key,limit in [('encoded',96*1024),('decoded',320*1024)]:
            assert 0<port[key]+ride[key]<=limit,(port,ride)
        assert not errors,errors
    finally:
        record(dest/(str(w)+'-sizes.json'),report)
        p.context.close()

def memory(b,url,w,dest,cycles=3,journey=None,at_dock=None):
    errors=[]
    dpr=2 if w==390 else 1
    p=new_page(b,url,w,errors,dpr,INSTRUMENT+ATTACHMENTS)
    try:
        choose(p,'observatory','sky')
        view(p)
        original=pose(p)
        for i in range(cycles):
            act(p,'e')
            stage(p)
            if not i:
                date(p,'2026-12-15T21:00')
                p.locator('#sky-site').select_option('greenwich')
            press(p,LEAVE);street(p)
            assert pose(p)==original
            cross(p,True)
            launch(p)
            if not i:
                press(p,'#flight-info')
                assert '格林威治' in p.locator('#flight-panel').inner_text()
                press(p,'#flight-close')
                save(p,dest,'ascent-ready')
            if at_dock:
                jump(p,57)
                at_dock(p,i,dest)
            jump(p,61)
            assert frame(p)['stars']==1839 and frame(p)['h']==400
            if journey:
                journey(p,i,dest)
                at(p,'return')
            else:
                press(p,'#flight-back')
            # Until the next paint, the speed button is hidden. Focusing
            # a hidden button would send Enter to "return" a second time.
            p.locator('#flight-speed').wait_for(state='visible')
            if not i:press(p,'#flight-speed')
            press(p,'#flight-speed')
            at(p,'landed')
            return_to_pad(p)
            follow(p)
            cross(p,False)
            assert pose(p)==original
        plaza(p)
        rows=p.evaluate('crossings')
        transitions(rows)
        seq=[r['id'] for r in rows if r['phase']=='ready']
        assert seq==['sky']+[BLOCK,'sky']*cycles,seq
        peak=max(rows,key=lambda r:r['total'])
        assert peak['total']<=LIMIT,peak
        assert sum(r['phase']=='study-close' and r['id']=='flight' for r in rows)==cycles
        for r in rows:
            if r['phase'] in ['study-close','request','release','cancel']:
                assert not r['study'] and not r['glStudy'],r
        stats=p.evaluate('assets')
        stats['attachments']=extra=p.evaluate('flightStorage')
        if journey:
            stats['legs']=p.evaluate('window.legs')
        assert extra['peak']>0 and extra['closed']==[0]*cycles and not extra['bytes'],extra
        stats['linuxRendererPeakRSS']=process_peak(b)
        assert not stats.get('overlap') and not stats['maps'],stats
        assert not errors,errors
        summary=dict(browser=b.version,width=w,dpr=dpr,software=False,route='spaceport',cycles=cycles,
                     events=len(rows),limit=LIMIT,allocations=stats)
        dest.mkdir(parents=True,exist_ok=True)
        (dest/(str(w)+'-memory.json')).write_text(compact_trace(summary,rows))
        print('PASS',w,seq,peak,stats,len(rows),flush=True)
    except Exception:
        save(p,dest,'memory-fail')
        print(errors,p.evaluate("crossings.filter(r=>['ready','release','study-close'].includes(r.phase)).map(r=>r.phase+' '+r.id)"))
        raise
    finally:p.context.close()

def drag_window(p):
    box=p.locator('#mission').bounding_box()
    cdp=p.context.new_cdp_session(p)
    try:
        for i in range(8):
            cdp.send('Input.dispatchTouchEvent',dict(type='touchMove' if i else 'touchStart',
              touchPoints=[dict(x=box['x']+box['width']*.5,y=box['y']+box['height']*(.32+i*.04))]))
        cdp.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
    finally:cdp.detach()

def first_tap(p):
    # Do not wait for inertia to subside. A fling immediately followed by
    # a tap used to deliver touchend but no browser-generated click.
    line=p.locator('.mission-horizon')
    button=p.locator('#flight-go')
    box=button.bounding_box()
    drag_window(p)
    for action in ('hidden','visible'):
        p.touchscreen.tap(box['x']+box['width']*.5,box['y']+box['height']*.5)
        line.wait_for(state=action,timeout=2400)
    assert button.inner_text()=='收起直線'
    print('PASS drag and first tap',p.viewport_size)

def tour(b,url,w,dest,height=0):
    errors=[]
    p=new_page(b,url,w,errors,2 if w==390 else 1,MONITOR)
    if height or w>=1600:p.set_viewport_size(dict(width=w,height=height or 1080))
    try:
        choose(p,BLOCK,BLOCK)
        view(p)
        visible_controls(p)
        original=pose(p)
        save(p,dest,'entry')
        show(p)
        save(p,dest,'exterior')
        press(p,'#building-roof');settle(p)
        save(p,dest,'interior')
        for i in range(3):
            for _ in range(3):press(p,'#building-orbit-right')
            settle(p)
            save(p,dest,'quarter-'+str(i))
        press(p,'#building-resume')
        assert pose(p)==original
        for i,action in enumerate(['missionBoard','crewSeal','crewWindow',None,'recovery','studyFlight']):
            next_label=p.locator(GUIDE).inner_text()
            follow(p)
            check_arrival(p,BLOCK,i)
            visible_controls(p)
            save(p,dest,f'walk-{i}')
            print('walk',i,next_label,action,flush=True)
            if action:
                assert p.locator(USE).get_attribute('data-equipment')==action
                if i<5:
                    old=p.locator(USE).inner_text()
                    act(p,'e')
                    settle(p)
                    assert old!=p.locator(USE).inner_text()
                    save(p,dest,f'walk-{i}-active')
                    act(p,'e')
        tower=pose(p)
        launch(p,True)
        shot(p,dest,'ready')
        press(p,'#flight-info')
        assert '阿波羅' in p.locator('#flight-panel').inner_text()
        save(p,dest,'credits')
        press(p,'#flight-close')
        press(p,'#flight-go')
        at(p,'countdown')
        shot(p,dest,'countdown')
        press(p,'#flight-go')
        p.wait_for_function('flights.at(-1)[7]')
        assert frame(p)['paused']
        initial=frame(p)['t']
        p.wait_for_timeout(240)
        assert frame(p)['t']==initial
        press(p,'#flight-jump');save(p,dest,'stations');press(p,'#flight-close')
        jump(p,0)
        shot(p,dest,'liftoff')
        jump(p,12)
        shot(p,dest,'cloud')
        jump(p,28)
        shot(p,dest,'edge')
        assert frame(p)['h']==100
        before=frame(p)['eye']
        press(p,'#flight-mode')
        p.wait_for_function('flights.at(-1)[11]>.994')
        assert math.dist(frame(p)['eye'],before)>4
        shot(p,dest,'cabin')
        press(p,'#flight-mode')
        p.wait_for_function('flights.at(-1)[11]<.003')
        jump(p,50)
        assert frame(p)['h']==400
        shot(p,dest,'orbit')
        press(p,'#flight-speed')
        p.wait_for_function('flights.at(-1)[10]===2')
        assert frame(p)['speed']==2
        press(p,'#flight-go')
        at(p,'docked')
        shot(p,dest,'dock')
        press(p,'#flight-go')
        at(p,'window')
        shot(p,dest,'cupola')
        assert abs(frame(p)['pitch']+frame(p)['angle'])<.001
        assert p.locator('.mission-horizon').is_visible()
        press(p,'#flight-go')
        p.locator('.mission-horizon').wait_for(state='hidden')
        press(p,'#flight-go')
        initial=frame(p)['pitch']
        if w>=600:
            p.locator('#mission').focus()
            p.keyboard.press('ArrowUp')
        else:
            drag_window(p)
        p.wait_for_function("x=>Math.abs(performance.getEntriesByName('island:flight').at(-1).detail.pitch-x)>2",arg=initial)
        shot(p,dest,'pan')
        assert p.locator('#flight-go').inner_text()=='對準地平線'
        press(p,'#flight-go')
        p.locator('.mission-horizon').wait_for(state='visible')
        assert p.locator('#flight-go').inner_text()=='收起直線'
        p.wait_for_function("x=>Math.abs(performance.getEntriesByName('island:flight').at(-1).detail.pitch-x)<.12",arg=initial)
        shot(p,dest,'aligned')
        p.locator('#mission').focus()
        p.keyboard.press('ArrowUp')
        press(p,'#flight-reset')
        p.wait_for_function("x=>Math.abs(performance.getEntriesByName('island:flight').at(-1).detail.pitch-x)<.12",arg=initial)
        press(p,'#flight-back')
        at(p,'return')
        shot(p,dest,'return')
        at(p,'landed')
        shot(p,dest,'back')
        return_to_pad(p)
        assert pose(p)==tower
        save(p,dest,'tower')
        follow(p)
        assert original==pose(p)
        cross(p,False)
        save(p,dest,'deck')
        plaza(p)
        assert not errors,errors
    except Exception:
        print('failure',errors,frame(p),p.locator('body').inner_text()[:280])
        save(p,dest,'failed')
        raise
    finally:p.context.close()

def handoff(b,url,w,dest):
    """Observe the compositor, including the frames before the next rAF.

    A normal screenshot after returning to the tower misses a cleared
    drawing buffer between flight and the first complete street frame.
    """
    errors=[]
    p=new_page(b,url+'?place=spaceport',w,errors,2 if w==390 else 1)
    try:
        ready(p,BLOCK)
        view(p)
        press(p,'#scene-fullscreen')
        p.wait_for_function("!!document.fullscreenElement||!!document.querySelector('.scene-expanded')")
        launch(p)
        jump(p,28)
        press(p,'#flight-back')
        press(p,'#flight-speed')
        at(p,'landed')
        capture=p.context.new_cdp_session(p)
        frames=[]
        def take(packet):
            frames.append(packet['data'])
            capture.send('Page.screencastFrameAck',dict(sessionId=packet['sessionId']))
        capture.on('Page.screencastFrame',take)
        try:
            capture.send('Page.startScreencast',dict(format='jpeg',quality=86,maxWidth=480,maxHeight=864))
            p.wait_for_timeout(480)
            return_to_pad(p)
            p.wait_for_timeout(450)
        finally:
            capture.send('Page.stopScreencast')
            capture.detach()
        levels=p.evaluate("""async images=>{
          const canvas=document.createElement('canvas');
          canvas.width=60;canvas.height=48;
          const ctx=canvas.getContext('2d',{willReadFrequently:true});
          const values=[];
          for(const data of images){
            const img=new Image();
            img.src='data:image/jpeg;base64,'+data;await img.decode();
            const w=img.width,h=img.height;
            ctx.drawImage(img,.23*w,.32*h,.54*w,.28*h,0,0,60,48);
            const raw=ctx.getImageData(0,0,60,48).data;
            let lit=0;
            for(let i=0;i<raw.length;i+=4)if(Math.max(raw[i],raw[i+1],raw[i+2])>14)lit++;
            values.push(lit/(60*48));
          }
          return values;
        }""",frames)
        if dest:
            dest.mkdir(exist_ok=True,parents=True)
            for i,data in enumerate(frames):
                (dest/f'{w}-handoff-{i:02}.jpg').write_bytes(base64.b64decode(data))
            record(dest/f'{w}-handoff.json',dict(url=url,width=w,litFractions=levels))
        assert len(levels)>=2 and min(levels)>.25,levels
        assert not errors,errors
        print('PASS flight → street',w,'composited frames',len(levels),'min lit fraction',min(levels))
    finally:p.context.close()

def sweep(b,url,w,dest):
    """One uninterrupted 1x fly-through. Do not use this trace as phone FPS."""
    errors=[]
    dpr=2 if w==390 else 1
    p=new_page(b,url+'?place=spaceport',w,errors,dpr,MONITOR)
    try:
        ready(p,BLOCK)
        launch(p)
        press(p,'#flight-go')
        at(p,'orbit')
        press(p,'#flight-go')
        at(p,'docked')
        press(p,'#flight-go')
        at(p,'window')
        press(p,'#flight-back')
        at(p,'landed')
        data=p.evaluate('flights')
        a=[row for row in data if 0<=row[1]<=50 and not row[3]]
        assert len(a)>128 and a[-1][2]==400
        assert all(r[12]==1839 and not r[14] for r in data)
        assert all(r[2]>=prev[2] and 0<=r[1]-prev[1]<=.25001 for prev,r in zip(a,a[1:]))
        assert all(any(abs(r[2]-h)<(.08 if h<1 else 2.4) for r in a) for h in [0,.1,.5,3,10,50,100,200,300,400])
        assert all(abs(r[5]-math.degrees(math.acos(6371/(6371+r[2]))))<.00001 for r in a)
        down=[r[2] for r in data if r[3]]
        assert all(x>=y for x,y in zip(down,down[1:]))
        assert down[-1]==0
        gaps=[r[0]-prev[0] for prev,r in zip(a,a[1:])]
        stats=dict(browser=b.version,source=url,width=w,dpr=dpr,physicalDevice=None,
                   scope='Chromium simulated viewport, rendered-frame intervals, not handset performance',
                   frameCount=len(a),milliseconds=round(sum(gaps),1),
                   fps=round(len(gaps)*1000/sum(gaps),2),medianMs=statistics.median(gaps),
                   p95Ms=statistics.quantiles(gaps,n=20)[18],maxMs=max(gaps),
                   maxFovDelta=max(abs(a[6]-b[6]) for a,b in zip(a,a[1:])),
                   maxAltitudeDelta=max(r[2]-prev[2] for prev,r in zip(a,a[1:])))
        print('continuous',stats,flush=True)
        dest.mkdir(exist_ok=True,parents=True)
        columns='ms t km back eye dip fov paused ratio moving speed cockpit stars utcMs diagram'.split()
        rows=[json.dumps([round(v,5) if type(v)is float else [round(q,5) for q in v]
                         if type(v)is list else v for v in row],separators=(',',':')) for row in data]
        (dest/(str(w)+'-ascent.json')).write_text(json.dumps(dict(**stats,columns=columns),indent=2)[:-2]+
                                     ',\n  "samples":[\n'+',\n'.join(rows)+'\n  ]\n}\n')
        return_to_pad(p)
        assert not errors,errors
    except Exception:
        save(p,dest,'fail')
        print(errors,frame(p),p.evaluate('flights.length'))
        raise
    finally:p.context.close()


def perimeter(b,url,w,dest):
    """Use the real walk controls at eye level on both sides of the east glass."""
    errors=[]
    p=new_page(b,url+'?place=spaceport',w,errors,2 if w==390 else 1,INSTRUMENT)
    try:
        ready(p,BLOCK)
        view(p)
        world=p.locator('#world')
        original=pose(p)
        x,z=original['x'],original['z']
        def step(key,axis,offset,sign=1):
            limit=offset+(x if axis=='x' else z)
            result=p.evaluate('v=>stride(v)',dict(key=key,axis=axis,goal=limit,sign=sign))
            assert not result['blocked'],(key,result)
            settle(p)
            return pose(p)
        def fly():
            if w<600:press(p,'#city-flight-toggle')
            else:
                world.focus()
                p.keyboard.press('Space')
                p.keyboard.press('Space')
            settle(p)
        fly()
        assert pose(p)['flying']
        step('w','x',5.2)
        save(p,dest,'above')
        p.wait_for_timeout(400)
        fly()
        assert pose(p)==original,(original,pose(p))
        # Offset from the west entrance, compiled from the two real frames
        # in sites.js. Both thresholds and the glass use these same axes.
        step('w','x',7.0)
        save(p,dest,'from-hall')
        assert p.locator('#city-flight-toggle').is_hidden()
        offset=p.evaluate("""async()=>{
            const {spaceCentre:s}=await import('./city/architecture/sites.js');
            const {opening}=await import('./city/architecture/port-plan.js');
            return [s.hall[1]-s.entrances.spaceport[0],opening];
        }""")
        east,gap=offset
        step('a','z',-(gap+.24),-1)
        window=step('w','x',east-1.52)
        save(p,dest,'window')
        samples=[]
        def hold(key):
            world.focus()
            p.evaluate("""()=>{
                window.wallRun=[];
                function capture(t){
                    window.dispatchEvent(new PageTransitionEvent('pagehide'));
                    const {x,z}=JSON.parse(sessionStorage.getItem('knowledge-city-place-v1'));
                    wallRun.push([t,x,z]);
                    window.wallFrame=requestAnimationFrame(capture);
                }
                window.wallFrame=requestAnimationFrame(capture);
            }""")
            p.keyboard.down(key)
            p.wait_for_function("wallRun.length>=10&&wallRun.at(-1)[0]-wallRun[0][0]>=1200")
            p.keyboard.up(key)
            settle(p)
            end=pose(p)
            run=p.evaluate("()=>{cancelAnimationFrame(window.wallFrame);return wallRun}")
            sign=1 if key=='w' else -1
            gap1=[sign*(x+east-v[1]) for v in run]+[sign*(x+east-end['x'])]
            samples.append(dict(side='inside' if key=='w' else 'outside',minGap=min(gap1),final=gap1[-1],samples=run))
            record(dest/(str(w)+'-glass.json'),dict(wallX=x+east,minimum=.26,passes=samples))
            # All positions are on the correct side of the .26 collision plane,
            # including repeated holds at low frame rates. The saved pose rounds
            # to 5 decimals. One accepted walking substep is at most 45ms * 3.9.
            assert min(gap1)>=.26-.00001 and gap1[-1]<.26+.045*3.9+.00001,(key,min(gap1),gap1[-1])
            print('glass',w,key,len(run),end['x'],round(gap1[-1],5),flush=True)
            return end
        wall=hold('w')
        assert window['x']<wall['x'],(window,wall)
        save(p,dest,'window-close')
        for _ in range(2):
            follow=hold('w')
            assert follow['x']>=wall['x'] and follow['z']==wall['z']
        step('d','z',-.53)
        after=step('w','x',east+.83)
        assert after['x']>x+east
        save(p,dest,'through-door')
        step('a','z',-(gap+.26),-1)
        outside=hold('s')
        for _ in range(2):
            follow=hold('s')
            assert follow['x']<=outside['x'] and follow['z']==outside['z']
        step('d','z',-.5)
        step('s','x',.43,-1)
        save(p,dest,'street')
        print('PASS exterior, overhead, interior glass and doorway',w,x+east,window['x'],wall['x'],outside['x'],flush=True)
        assert not errors,errors
    except Exception:
        save(p,dest,'failed-perimeter')
        print('perimeter failure',pose(p),errors)
        raise
    finally:p.context.close()


def layouts(b,url,w,dest):
    errors=[]
    p=new_page(b,url+'?place=spaceport',w,errors,2 if w==390 else 1,MONITOR)
    try:
        ready(p,BLOCK)
        view(p)
        press(p,'#scene-fullscreen')
        p.wait_for_function("!!document.fullscreenElement||!!document.querySelector('.scene-expanded')")
        launch(p)
        jump(p,28)
        for x,y in [(w,844),(844,w),(320,568),(568,320),(390,740),(812,375)]:
            p.set_viewport_size(dict(width=x,height=y))
            shot(p,dest,'horizontal-'+str(y))
            assert frame(p)['h']==100
            assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
            press(p,'#flight-info')
            assert p.locator('#flight-panel').is_visible()
            box=p.locator('#flight-close').bounding_box()
            assert box['height']>=40 and box['y']>0
            press(p,'#flight-close')
        p.set_viewport_size(dict(width=w,height=844))
        press(p,'#scene-fullscreen')
        p.wait_for_function("!document.fullscreenElement&&!document.querySelector('.scene-expanded')")
        shot(p,dest,'vertical-resume')
        assert frame(p)['h']==100
        press(p,'#flight-back')
        at(p,'return')
        press(p,'#flight-back')
        p.locator('#mission').wait_for(state='detached')
        assert not frame(p)
        assert not errors,errors
        print('PASS fullscreen, rotation, return',w,flush=True)
    except Exception:
        print('rotation failure',errors)
        save(p,dest,'rotation-error')
        raise
    finally:p.context.close()


def fallback(b,url,w,dest,cases=None):
    errors=[]
    for case in cases or ['flat','catalogue','module','style','cancel','context','software']:
        print('loss',case,flush=True)
        p=make_page(b,w,errors,controlled=True)
        q=p.locator
        try:
            if case=='flat':
                p.route('**/city/{walk,walk.min}.js*',lambda r:r.abort())
            elif case=='software':
                p.add_init_script("""const get=HTMLCanvasElement.prototype.getContext;
                    HTMLCanvasElement.prototype.getContext=function(type,...args){
                      return type.includes('webgl')?null:get.call(this,type,...args)}""")
            elif case=='catalogue':
                p.route('**/hyg-v41-*',lambda r:r.abort())
                p.route('**/orbit/earth.webp',lambda r:r.abort())
            elif case=='module':p.route('**/city/flight/mission.min.js*',lambda r:r.abort())
            elif case=='style':p.route('**/city/flight/flight.min.css*',lambda r:r.abort())
            elif case=='cancel':
                pending=[]
                p.route('**/city/flight/mission.min.js*',lambda r:pending.append(r))
            p.goto(url+'?place=spaceport',wait_until='domcontentloaded')
            if case=='flat':
                q('#city-place-action').wait_for()
                assert '平面備援' in q('#city-place-action').inner_text()
                press(p,'#city-place-action')
            else:
                ready(p,BLOCK)
                view(p)
                act(p,'e')
            if case in ['module','style']:
                q('#flight-missing').wait_for()
                assert '100' in q('#flight-missing').inner_text()
                assert q('#flight-missing p').evaluate("""e=>{
                    const r=e.getBoundingClientRect();
                    return r.top>=0&&r.bottom<=innerHeight;
                }""")
                save(p,dest,'missing-'+case)
                press(p,'#flight-missing button:first-of-type')
                q('#exhibit[open]').wait_for()
                save(p,dest,'reader-'+case)
                press(p,'#close-exhibit')
                press(p,LEAVE)
                ready(p,BLOCK)
                plaza(p)
            elif case=='cancel':
                p.wait_for_function("document.querySelector('.city-study-loading')?.innerText.includes('準備展項')&&document.querySelector('.city-study-return').getClientRects().length")
                with p.expect_request_finished(lambda r:'mission.min.js' in r.url):
                    press(p,LEAVE)
                    ready(p,BLOCK)
                    assert len(pending)==1
                    pending.pop().continue_()
                p.wait_for_load_state('networkidle')
                assert not frame(p) and q('#mission').count()==0
                launch(p,True)
                press(p,'#plaza')
                p.wait_for_function("document.querySelector('#location').innerText==='中央廣場'")
                assert not frame(p)
            else:
                at(p,'ready')
                jump(p,28)
                if case=='context':
                    assert q('#mission').get_attribute('data-view')=='3d'
                    p.evaluate("""document.querySelector('#world').getContext('webgl2')
                        .getExtension('WEBGL_lose_context').loseContext()""")
                    q('#mission[data-view="flat"]').wait_for()
                    settle(p)
                    assert frame(p)['h']==100
                if case=='catalogue':
                    assert q('#mission').get_attribute('data-view')=='3d'
                    assert frame(p)['stars']==0
                    assert '星表未載入' in q('.mission-reading').inner_text()
                else:
                    assert frame(p)['flat'] and '平面備援' in q('#mission').inner_text()
                    assert q('#mission > canvas').is_visible()
                shot(p,dest,case)
                if case in ('flat','catalogue','software') and w<600:
                    tag='星表未載入' if case=='catalogue' else '平面備援'
                    for x,y in [(568,320),(844,390),(w,844)]:
                        p.set_viewport_size(dict(width=x,height=y))
                        shot(p,dest,case+'-rotate')
                        assert q('.mission-reading span').is_visible()
                        assert q('.mission-reading span').inner_text()==tag
                jump(p,61)
                shot(p,dest,case+'-window')
                if frame(p).get('flat'):
                    q('#mission').focus()
                    p.keyboard.press('ArrowLeft')
                    settle(p)
                    assert q('.mission-horizon').is_visible()
                    assert q('#flight-go').inner_text()=='收起直線'
                    for _ in range(2):press(p,'#flight-go')
                    q('.mission-horizon').wait_for(state='visible')
                    if w<600 and case=='software':
                        for x,y in [(320,568),(568,320),(844,390),(390,844),(w,844)]:
                            p.set_viewport_size(dict(width=x,height=y))
                            settle(p)
                            hit_check(p)
                            first_tap(p)
                press(p,'#flight-back')
                at(p,'return')
                press(p,'#flight-back')
                q('#mission').wait_for(state='detached')
                assert not frame(p)
                assert q('#location').inner_text()=='太空中心'
                press(p,'#plaza')
                p.wait_for_function("document.querySelector('#location').innerText==='中央廣場'")
            assert not errors,errors
            print('PASS flight fallback',case,w,flush=True)
        except Exception:
            print('failure',case,p.url,errors,p.locator('body').inner_text()[:420])
            save(p,dest,'failure-'+case)
            raise
        finally:p.context.close()


if __name__=='__main__':
    cases={fn.__name__:fn for fn in [sizes,tour,perimeter,layouts,fallback,handoff,sweep,memory]}
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--width',type=int,default=390)
    parser.add_argument('--url',help='Deployed URL ending in knowledge-city.html')
    parser.add_argument('--only',choices=list(cases))
    parser.add_argument('--cycles',type=int,default=3)
    parser.add_argument('--out',type=Path,required=True)
    args=parser.parse_args()
    flags=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']
    with (nullcontext(args.url) if args.url else server()) as src,sync_playwright() as pw:
        with pw.chromium.launch(executable_path=shutil.which('chromium'),headless=True,args=flags) as browser:
            for name,fn in cases.items():
                if args.only and name!=args.only:continue
                if name=='layouts' and args.width>=600:continue
                extra=(args.cycles,) if name=='memory' else ()
                fn(browser,src,args.width,args.out/name,*extra)
