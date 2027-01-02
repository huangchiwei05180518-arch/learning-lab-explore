"""Use the ship controls on the unmodified island. No injected clocks or poses."""
import argparse
import json
import math
import shutil
import statistics
from contextlib import nullcontext
from pathlib import Path
import flight
from browser import (server, sync_playwright, new_page, choose, settle, act, plaza, pose, follow,
                     visible_controls, USE)
from campus import press, view, save, touch
from campus_recheck import ready
from flight_brief import entry
from observatory import date, stage, street, LEAVE

READ = 'performance.getEntriesByName("island:lunar").at(-1)?.detail'
STOPS = [(36,'near'),(46,'far'),(58,'rise'),(68,'land')]
MONITOR = """{
  const mark=performance.mark.bind(performance);
  const rows=window.lunarFrames=[],signal=window.signals=[];
  performance.mark=(name,options)=>{
    const m=mark(name,options);
    if(name==='island:lunar'){
      const v=m.detail;
      rows.push([m.startTime,v.t,v.epoch,v.odometer,v.distance,v.back,v.blackout,v.height,
                 v.light,v.moving,v.paused,v.closeup,v.zoom,v.fov,v.ratio,v.speed,v.skip,v.flat]);
    }
    if(name==='island:lunar-signal')signal.push({ms:m.startTime,...m.detail});
    return m;
  };
}"""
COLUMNS = 'ms t epoch odometer distance back blackout height light moving paused closeup zoom fov ratio speed skip flat'.split()

def frame(p):
    return p.evaluate(READ)

def button(p,tag):
    q='#lunar-'+tag
    p.locator(q).wait_for(state='visible')
    press(p,q)

def at(p,status):
    p.locator('#lunar[data-stage="'+status+'"]').wait_for(timeout=97000)
    settle(p)
    v=frame(p)
    assert v and v['held'] and not v['back'] and v['blackout']==(status=='far'),v
    assert v['odometer']==384400
    return v

def hop(p,n):
    button(p,'jump')
    press(p,f'#lunar-panel [data-lunar="{n}"]')
    return at(p,dict(STOPS)[n])

def window_menu(p,dest):
    # No scrolling, keyboard focus transfer or Playwright auto-scroll
    # before the hit tests. Otherwise the last row can be out of view.
    press(p,'#flight-jump')
    settle(p)
    report=p.evaluate("""()=>{const drawer=document.querySelector('#flight-panel');
       const frame=drawer.getBoundingClientRect(),header=drawer.querySelector('header').getBoundingClientRect();
       return {scroll:drawer.scrollTop,items:Array.from(drawer.querySelectorAll('[data-station]'),node=>{
         const b=node.getBoundingClientRect(),hit=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);
         return {label:node.innerText,live:node.contains(hit),y:b.y,bottom:b.bottom,
          fits:b.top>=header.bottom-1&&b.bottom<=frame.bottom+1&&b.left>=frame.left-1&&b.right<=frame.right+1&&
           b.width>=43&&b.height>=43&&b.bottom<innerHeight&&node.scrollWidth<=node.clientWidth+1};
       })};
    }""")
    save(p,dest,'station-menu')
    assert report['scroll']==0 and len(report['items'])==7,report
    assert all(v['fits'] and v['live'] for v in report['items']),report
    press(p,'#flight-panel [data-station="61"]')
    flight.at(p,'window')
    return report

def begin(p):
    press(p,'#flight-moon')
    p.locator('#lunar').wait_for(timeout=37000)
    p.wait_for_function(READ+'?.t>=0')
    assert p.locator('#mission').get_attribute('data-view')=='3d'
    assert frame(p)['stars']==1839

def direct(p):
    begin(p)
    hop(p,68)

def memory_leg(p,iteration,dest):
    def sample(where):
        return p.evaluate("""tag=>{
          const row=performance.getEntriesByName("island:residency").at(-1)?.detail.find(x=>x.id==='flight-study');
          const data={iteration:%d,step:tag,ms:performance.now(),bytes:row?.total,
                      weather:performance.getEntriesByName('island:flight').at(-1)?.detail.weatherBytes||0,
                      glBuffers:assets.buffers,glTextures:flightStorage.bytes,live:!!document.querySelector('#lunar')};
          (window.legs||=[]).push(data);
          return data;
        }"""%iteration,where)
    start=sample('cupola')
    direct(p)
    bottom=sample('surface')
    assert bottom['bytes']>start['bytes'] and bottom['live'],[start,bottom]
    if not iteration:
        button(p,'info')
        assert '格林威治' in p.locator('#lunar-panel').inner_text()
        save(p,dest,'lunar-utc')
        button(p,'close')
    button(p,'go')
    button(p,'back')
    flight.at(p,'return')
    # The sky colour target belongs to the moving return flight. Confirm
    # the GL storage delta, then compare stationary views at both ends.
    moving=sample('return-moving')
    assert not moving['live'] and not frame(p)
    assert moving['glTextures']-start['glTextures']==moving['weather'],[start,moving]
    assert moving['bytes']-start['bytes']==moving['weather'],[start,moving]
    press(p,'#flight-go')
    p.locator('#mission[data-state=return][data-paused=true]').wait_for()
    end=sample('released')
    assert not end['live'] and end['bytes']<=start['bytes'] and end['glTextures']<=start['glTextures'],[start,end]
    assert not end['weather'] and not frame(p)
    press(p,'#flight-go')
    p.locator('#mission[data-state=return][data-paused=false]').wait_for()
    print('Released lunar leg',iteration,bottom,end,flush=True)

def sizes(b,url,width,dest):
    flight.sizes(b,url,width,dest,direct)

def memory(b,url,width,dest,cycles=3):
    flight.memory(b,url,width,dest,cycles,memory_leg)


def check(p):
    # Corner buttons, screen-level controls and readouts must be disjoint
    # and have a real touch target. A manual intentionally covers the view.
    result=p.evaluate("""()=>{
      const root=document.querySelector('#lunar');
      const menu=root.querySelector('.mission-drawer:not([hidden])');
      const sel='.mission-reading,.mission-text,.lunar-link span,#plaza,#scene-fullscreen,'+
        '#lunar button,#lunar-controls button';
      const rects=[],bad=[];
      if(document.documentElement.scrollWidth>innerWidth+1)bad.push('horizontal overflow');
      for(const node of document.querySelectorAll(sel)){
        if(!node.getClientRects().length||node.closest('.mission-drawer'))continue;
        const tip=node.classList.contains('mission-text');
        const r=(tip?node.firstChild:node).getBoundingClientRect(),name=node.id||node.className||node.textContent.slice(0,12);
        if(r.bottom>innerHeight+1||r.y<-.75||r.x<-.75||r.right>innerWidth+1||
           node.scrollWidth>node.clientWidth+1)bad.push(['clip',name,r.toJSON()]);
        if(node.tagName==='BUTTON'&&!(menu&&root.contains(node))){
          const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
          if(!node.contains(hit)||r.width<43||r.height<43)bad.push(['hit',name,r.toJSON(),hit?.id]);
        }
        for(const [n,s] of rects)if(Math.min(r.right,s.right)-Math.max(r.x,s.x)>1.1&&
          Math.min(r.bottom,s.bottom)-Math.max(r.y,s.y)>1.1)bad.push(['overlap',n,name]);
        rects.push([name,r]);
      }
      if(menu){
        if(menu.scrollWidth>menu.clientWidth+1)bad.push('drawer overflow');
        for(const node of menu.querySelectorAll('button:not(#lunar-exit)')){
          const r=node.getBoundingClientRect();
          if(!r.width)continue;
          if(!node.contains(document.elementFromPoint(r.x+r.width*.5,r.y+r.height*.5))||
              r.width<43||r.height<43)bad.push(['panel',node.id,node.innerText,r.toJSON()]);
        }
      }
      return {bad,controls:rects.map(r=>r[0])};
    }""")
    assert not result['bad'],result
    return result['controls']

def snap(p,dest,trace,tag):
    settle(p)
    state=frame(p)
    assert state and (state.get('flat') or state['stars']==1839),state
    controls=check(p)
    save(p,dest,tag)
    summary={k:state[k] for k in ['t','epoch','odometer','distance','blackout','light','height','speed','back','zoom']}
    trace['shots'].append(dict(name=tag,buttons=controls,**summary))
    print('SHOT',tag,round(state['t'],2),state['blackout'],round(state['odometer']),flush=True)

def call(p,dest,trace,where,blocked=False):
    button(p,'call')
    before=frame(p)
    buttons=check(p)
    i=p.evaluate('signals.length')
    button(p,'send')
    box=p.locator('.lunar-radio')
    if blocked:
        p.locator('[data-signal="blocked"]').wait_for()
        assert '無法送達' in box.inner_text()
    else:
        p.locator('[data-signal="reply"]').wait_for(timeout=8300)
        assert '收到！' in box.inner_text()
    after=frame(p)
    assert before['t']==after['t'] and before['epoch']==after['epoch']
    signals=p.evaluate('signals')[i:]
    expected=['blocked'] if blocked else ['sent','earth','reply']
    assert [r['phase'] for r in signals]==expected,signals
    timings=[round((s['at']-signals[0]['stamp'])/1000,4) for s in signals]
    assert signals[0]['delay']>1282 and signals[0]['delay']<1283
    if not blocked:
        assert 1.282<=timings[1]<=1.49 and 2.564<=timings[2]<=2.77,timings
    trace['calls'].append(dict(where=where,blocked=blocked,events=signals,seconds=timings,controls=buttons))
    print('SIGNAL',where,timings,flush=True)
    snap(p,dest,trace,where+'-reply')
    button(p,'close')

def set_zoom(p,zoom):
    button(p,'zoom')
    p.wait_for_function(READ+'?.zoom==='+('1' if zoom else '0'))
    assert frame(p)['closeup']==zoom

def tour(b,url,w,dest,height=0):
    errors=[]
    dpr=2 if w==390 else 1
    trace=dict(browser=b.version,width=w,height=height or 844,dpr=dpr,touch=w<600,realPhone=None,
               source=url,shots=[],calls=[])
    p=new_page(b,url,w,errors,dpr,flight.MONITOR+MONITOR,height=height or 844)
    try:
        g=p.locator
        before=p.evaluate('performance.timeOrigin')
        entry(p,dest,trace)
        assert '登月' in trace['shortcuts'][1]['label']
        assert p.evaluate('performance.timeOrigin')==before
        from_port=pose(p)
        flight.launch(p)
        trace['stationMenu']=window_menu(p,dest)
        flight.shot(p,dest,'cupola')
        v=flight.frame(p)
        begin(p)
        assert frame(p)['departure']==v['epoch']+round(v['elapsed']*1000)
        p.wait_for_function(READ+'?.t>1')
        if touch(p):button(p,'go')
        else:
            g('#mission').focus()
            p.keyboard.press('Space')
        p.wait_for_function(READ+'?.paused')
        frozen=frame(p)
        button(p,'info')
        assert f"{round(frozen['distance']):,}" in g('#lunar-panel').inner_text()
        snap(p,dest,trace,'manual')
        p.keyboard.press('Escape')
        assert g('#lunar-panel').is_hidden()
        assert frame(p)['t']==frozen['t']
        button(p,'speed')
        settle(p)
        assert frame(p)['speed']==2
        button(p,'jump')
        snap(p,dest,trace,'stops')
        press(p,'#lunar-panel [data-lunar="36"]')
        at(p,'near')
        snap(p,dest,trace,'near')
        call(p,dest,trace,'near')
        button(p,'go')
        at(p,'far')
        snap(p,dest,trace,'far')
        call(p,dest,trace,'far',True)
        button(p,'go')
        at(p,'rise')
        snap(p,dest,trace,'rise')
        set_zoom(p,True)
        snap(p,dest,trace,'rise-zoom')
        set_zoom(p,False)
        button(p,'speed');settle(p)
        assert frame(p)['speed']==5
        button(p,'go')
        at(p,'land')
        snap(p,dest,trace,'surface')
        if touch(p):flight.drag_window(p)
        else:
            g('#mission').focus()
            p.keyboard.press('ArrowRight')
        p.wait_for_function(READ+'?.moved')
        snap(p,dest,trace,'turn')
        if touch(p):button(p,'reset')
        else:p.keyboard.press('Home')
        p.wait_for_function(READ+'?.moved===false && '+READ+'?.moving===false')
        assert not frame(p)['moved']
        set_zoom(p,True)
        snap(p,dest,trace,'earth')
        button(p,'phase')
        lit=round(frame(p)['light']*100)
        got=g('.lunar-disks b').all_inner_texts()
        assert got==[f'亮面約 {lit}%',f'亮面約 {100-lit}%'],got
        trace['phases']=got
        snap(p,dest,trace,'phases')
        button(p,'close')
        assert frame(p)['zoom']==1
        call(p,dest,trace,'surface')
        button(p,'go')
        p.wait_for_function(READ+'?.back')
        snap(p,dest,trace,'return')
        p.wait_for_function(READ+'?.blackout',timeout=52000)
        p.wait_for_function(READ+'?.t<30')
        flight.at(p,'return')
        assert not frame(p)
        assert flight.frame(p)['speed']==5
        flight.at(p,'landed')
        flight.shot(p,dest,'landed')
        flight.return_to_pad(p)
        save(p,dest,'back')
        trace['pad']=pose(p)
        assert trace['pad']!=from_port and g(USE).get_attribute('data-equipment')=='studyFlight'
        follow(p)
        assert pose(p)==from_port,(pose(p),from_port)
        trace['lobby']=from_port
        assert p.evaluate('performance.timeOrigin')==before
        plaza(p)
        save(p,dest,'plaza')
        assert not errors,errors
        rows=p.evaluate('lunarFrames')
        flight.record(dest/f'{w}-frames.json',dict(columns=COLUMNS,samples=rows))
        assert all(y[2]>=x[2] for x,y in zip(rows,rows[1:]))
        trace['samples']=len(rows)
        trace['maxStep']=max(abs(y[1]-x[1]) for x,y in zip(rows,rows[1:]))
        assert trace['maxStep']<=1.351
        trace['signals']=[y[6] for x,y in zip(rows,rows[1:]) if x[6]!=y[6]]
        assert trace['signals']==[True,False,True,False]
        trace['passed']=True
        print('PASS',w,trace['signals'],trace['phases'],trace['samples'],flush=True)
    except Exception:
        save(p,dest,'fail')
        print('ERROR',errors)
        raise
    finally:
        flight.record(dest/f'{w}-tour.json',trace)
        p.context.close()


def fallback(b,url,w,dest,*cases):
    from observatory import make_page
    for index in cases or range(6):
        case=('module','style','late','texture','lost','flat')[index]
        print('LOSS',case,flush=True)
        errors=[]
        p=make_page(b,w,errors,controlled=True)
        q=p.locator
        trace=dict(case=case,steps=[],status=False)
        try:
            failed=[]
            pending=[]
            def block(route):
                failed.append(route.request.url)
                route.abort()
            if case in ('module','style'):
                ext='js' if case=='module' else 'css'
                p.route('**/flight/lunar.min.'+ext+'*',block,times=1)
            if case=='late':p.route('**/flight/lunar.min.js*',lambda r:pending.append(r),times=1)
            if case=='texture':p.route('**/orbit/moon.webp',block)
            if case=='flat':p.route('**/city/{walk,walk.min}.js*',block)
            p.goto(url+'?place=spaceport',wait_until='domcontentloaded')
            if case=='flat':
                q('#city-place-action').wait_for()
                press(p,'#city-place-action')
                flight.at(p,'ready')
                assert flight.frame(p)['flat']
            else:
                ready(p,flight.BLOCK)
                view(p)
                flight.launch(p)
            flight.jump(p,61)
            if case=='late':
                with p.expect_request(lambda r:'lunar.min.js' in r.url):
                    press(p,'#flight-moon')
                assert q('#flight-moon').is_disabled()
                assert '載入' in q('#flight-moon').inner_text()
                save(p,dest,'waiting')
                press(p,'#flight-back')
                flight.at(p,'return')
                assert len(pending)==1
                with p.expect_request_finished(lambda req:'lunar.min.js' in req.url):
                    pending.pop().continue_()
                p.wait_for_load_state('networkidle')
                assert q('#lunar').count()==0 and flight.frame(p)['back']
                press(p,'#flight-back')
                ready(p,flight.BLOCK)
                trace['status']=True
                continue
            if case in ('module','style'):
                press(p,'#flight-moon')
                p.get_by_role('button',name='重試月球').wait_for()
                assert len(failed)==1 and q('#mission').get_attribute('data-state')=='window'
                save(p,dest,'retry-'+case)
            press(p,'#flight-moon')
            q('#lunar').wait_for()
            if case=='lost':
                near=hop(p,36)
                p.evaluate("""document.querySelector('#world').getContext('webgl2')
                    .getExtension('WEBGL_lose_context').loseContext()""")
                q('#mission[data-view="flat"]').wait_for()
                settle(p)
                assert frame(p)['epoch']==near['epoch'] and frame(p)['t']==near['t']
            if case in ('lost','flat'):
                assert '平面備援' in q('#lunar').inner_text()
                assert q('#mission > canvas').is_visible()
                hop(p,46)
                save(p,dest,'failover-'+case+'-far')
                button(p,'call')
                button(p,'send')
                assert '無法送達' in q('.lunar-radio').inner_text()
                button(p,'close')
            if case=='texture':
                assert len(failed)==1
                assert '圖資未載入' in q('#lunar .mission-caption small').inner_text()
            hop(p,68)
            assert bool(frame(p).get('flat'))==(case in ('lost','flat'))
            check(p)
            save(p,dest,'failover-'+case)
            button(p,'phase')
            assert q('.lunar-disks b').count()==2
            button(p,'close')
            button(p,'go')
            button(p,'back')
            flight.at(p,'return')
            assert not frame(p)
            press(p,'#flight-back')
            q('#mission').wait_for(state='detached')
            assert not errors,errors
            trace['status']=True
        except Exception:
            print('ERROR',case,errors)
            save(p,dest,'fail-'+case)
            raise
        finally:
            trace.update(failed=failed,errors=errors)
            flight.record(dest/f'{w}-{case}.json',trace)
            p.context.close()
        print('PASS',case,flush=True)


def phases(b,url,w,dest):
    """Carry dates and sites through the actual telescope and the shared street."""
    from datetime import datetime
    errors=[]
    p=new_page(b,url,w,errors,2 if w==390 else 1)
    runs=[]
    try:
        choose(p,'observatory','sky')
        view(p)
        original=pose(p)
        for instant,site,name,want in [
                ('2024-04-05T19:28','sydney','雪梨',0),
                ('2024-04-21T01:00','north','北極',1)]:
            act(p,'e')
            stage(p)
            p.locator('#sky-site').select_option(site)
            date(p,instant)
            save(p,dest,site+'-scope')
            press(p,LEAVE)
            street(p)
            flight.cross(p,True)
            flight.launch(p)
            flight.jump(p,61)
            direct(p)
            v=frame(p)
            utc=round(datetime.fromisoformat(instant+':00+00:00').timestamp()*1000)
            assert v['departure']==utc+71000
            assert v['epoch']==utc+254951000
            assert abs(v['light']-want)<.001,v
            button(p,'info')
            text=p.locator('#lunar-panel').inner_text()
            assert name in text and instant.replace('T',' ') in text,text
            save(p,dest,site+'-utc')
            button(p,'close')
            set_zoom(p,True)
            save(p,dest,site+'-earth')
            button(p,'phase')
            values=p.locator('.lunar-disks b').all_inner_texts()
            assert values==[f'亮面約 {100*want}%',f'亮面約 {100*(1-want)}%']
            save(p,dest,site+'-phases')
            runs.append(dict(site=site,source=instant,phase=v['light'],labels=values,utc=v['epoch'],distance=v['distance']))
            print('PHASE',runs[-1],flush=True)
            button(p,'close')
            p.locator('#mission').focus()
            p.keyboard.press('Escape')
            ready(p,flight.BLOCK)
            assert not frame(p) and not flight.frame(p)
            follow(p)
            flight.cross(p,False)
            assert pose(p)==original
        assert not errors,errors
        flight.record(dest/f'{w}-phases.json',runs)
    except Exception:
        print('ERROR',errors)
        save(p,dest,'fail')
        raise
    finally:p.context.close()

def reverse(b,url,w,dest):
    """Actual early reversals, phone rotations and cancellation of a live call."""
    errors=[]
    p=new_page(b,url,w,errors,2 if w==390 else 1,MONITOR)
    runs=[]
    try:
        choose(p,flight.BLOCK,flight.BLOCK)
        view(p)
        for iteration,checkpoint in enumerate([4,46,58]):
            flight.launch(p,iteration>0)
            flight.jump(p,61)
            begin(p)
            if checkpoint<36:
                p.wait_for_function(READ+'?.t>=4')
                button(p,'go')
                p.wait_for_function(READ+'?.paused')
            else:hop(p,checkpoint)
            if checkpoint==58:
                set_zoom(p,True)
                for width,height in [(320,568),(844,390),(568,320),(w,844)]:
                    p.set_viewport_size(dict(width=width,height=height))
                    settle(p)
                    check(p)
                    save(p,dest,'rotate-'+str(checkpoint))
                    assert frame(p)['zoom']==1 and frame(p)['t']==checkpoint
            v=frame(p)
            if checkpoint!=46:
                button(p,'call')
                button(p,'send')
            button(p,'back')
            p.wait_for_function(READ+'?.back')
            assert p.locator('#lunar-panel').is_hidden()
            assert p.evaluate("performance.getEntriesByName('island:lunar-signal').length===0")
            button(p,'back')
            flight.at(p,'return')
            flight.at(p,'landed')
            end=flight.frame(p)
            assert not frame(p)
            flight.return_to_pad(p)
            save(p,dest,'returned-'+str(checkpoint))
            runs.append(dict(turn=v['t'],epoch=v['epoch'],clock=end['epoch']+round(1000*end['elapsed'])))
            print('BACK',runs[-1],flush=True)
        assert not errors,errors
        flight.record(dest/f'{w}-reverse.json',runs)
    except Exception:
        print('ERROR',errors)
        save(p,dest,'fail')
        raise
    finally:p.context.close()


def pace(b,url,w,dest):
    """One unscreened pass at playback 1x. Keep timestamps for every render."""
    errors=[]
    p=new_page(b,url,w,errors,2 if w==390 else 1,MONITOR)
    try:
        choose(p,flight.BLOCK,flight.BLOCK)
        view(p)
        flight.launch(p)
        flight.jump(p,61)
        begin(p)
        for _,status in STOPS:
            v=at(p,status)
            print('PACE',status,v['epoch'],v['height'],flush=True)
            button(p,'go')
        flight.at(p,'return')
        flight.at(p,'landed')
        rows=p.evaluate('lunarFrames')
        segments={'out':[],'back':[]}
        for x,y in zip(rows,rows[1:]):
            assert not y[-1] and y[16]==0 and y[15]==1
            assert y[2]>=x[2]
            if x[9] and x[5]==y[5] and x[1]!=y[1]:
                delta=y[1]-x[1]
                assert abs(delta)<=.1500001 and (delta<0)==x[5]
                segments['back' if x[5] else 'out'].append(y[0]-x[0])
        def stats(deltas):
            assert deltas
            return dict(frames=len(deltas),durationMs=round(sum(deltas)),fps=round(1000/statistics.mean(deltas),2),
                        medianMs=round(statistics.median(deltas),3),p95Ms=round(sorted(deltas)[int(.95*len(deltas))],3),
                        longestMs=round(max(deltas),3),over100=sum(t>100 for t in deltas))
        summary={k:stats(spans) for k,spans in segments.items()}
        summary['both']=stats(segments['out']+segments['back'])
        print('RATE',summary,flush=True)
        flight.return_to_pad(p)
        assert not errors,errors
        flight.record(dest/f'{w}-pace.json',dict(width=w,dpr=p.evaluate('devicePixelRatio'),realPhone=None,
            route='station to the surface and back at 1x, excluding held stops',source=p.url,
            renderer=p.evaluate("""()=>{const g=document.getElementById('world').getContext('webgl2');
             return g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)}"""),
            stats=summary,columns=COLUMNS,samples=rows))
    finally:p.context.close()

if __name__=='__main__':
    args=argparse.ArgumentParser(description=__doc__)
    args.add_argument('--url')
    args.add_argument('--out',type=Path,required=True)
    args.add_argument('--width',type=int,default=390)
    args.add_argument('--height',type=int,default=844)
    args.add_argument('--task',choices=['tour','memory','sizes','phases','reverse','fallback','pace'],default='tour')
    a=args.parse_args()
    with (nullcontext(a.url) if a.url else server()) as base,sync_playwright() as r:
        with r.chromium.launch(executable_path=shutil.which('chromium'),headless=True,
               args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']) as browser:
            if a.task=='tour':tour(browser,base,a.width,a.out,a.height)
            else:globals()[a.task](browser,base,a.width,a.out)
