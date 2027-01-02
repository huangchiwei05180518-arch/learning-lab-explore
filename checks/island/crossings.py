"""Walk across an actual street. Never use a map jump between the doors.

Usage from repository root
    python checks/island/crossings.py --width 390 --dpr 2 --cycles 3
"""
from __future__ import annotations

import argparse
import json
import os
from pathlib import Path
import shutil
from playwright.sync_api import sync_playwright
from browser import server, new_page, choose, plaza, visible_controls, settle, pose, GUIDE, USE, act, follow, transfer


# Every memory event is retained in this test page only. Recording marks instead
# of polling once per animation frame catches a release AND a request in one tick.
# No camera assignment, test-only collision mode or production source rewriting.
INSTRUMENT = """{
 const records=window.crossings=[];
 const changes=window.assets={buffers:0,maxBuffers:0,maps:0,maxMaps:0,signs:0,sheets:0,peak:0,heap:0};
 const gl=WebGL2RenderingContext.prototype;
 const memory=new WeakMap(),bindings=new WeakMap(),streets=new WeakSet();
 const study=gl=>gl.canvas.parentElement?.classList.contains('city-body-stage')||
   gl.canvas.classList.contains('city-solar-buffer');
 let studyBytes=0;
 function bound(ctx){
    if(!bindings.has(ctx))bindings.set(ctx,new Map());
    return bindings.get(ctx);
 }
 function trace(name,fn){
    const before=gl[name];
    gl[name]=function(...args){
      const result=before.apply(this,args);
      if(this.canvas.id==='world'||study(this))fn(this,...args);
      return result;
    }
 }
 function size(obj,key,n){
    if(!obj)return;
    changes[key]+=n-(memory.get(obj)||0);
    memory.set(obj,n);
    changes.maxBuffers=Math.max(changes.maxBuffers,changes.buffers);
    changes.maxMaps=Math.max(changes.maxMaps,changes.maps);
    changes.peak=Math.max(changes.peak,changes.buffers+changes.maps+changes.signs);
 }
 trace('bindBuffer',(ctx,target,obj)=>bound(ctx).set(target,obj));
 trace('bufferData',(ctx,target,src,usage,offset=0,len=0)=>{
    const bytes=typeof src==='number'?src:len?len*(src.BYTES_PER_ELEMENT||1):
      src.byteLength-offset*(src.BYTES_PER_ELEMENT||1);
    const buffer=bound(ctx).get(target);
    if(buffer&&study(ctx))studyBytes+=bytes-(memory.get(buffer)||0);
    size(buffer,'buffers',bytes);
 });
 trace('deleteBuffer',(ctx,obj)=>{
    if(study(ctx))studyBytes-=memory.get(obj)||0;
    size(obj,'buffers',0);
    for(const [target,b] of bound(ctx))if(b===obj)bound(ctx).delete(target);
 });
 // Keep the one permanent R8 street sheet separate from every disposable
 // RGB5_A1 room. No retained GL objects. Count all allocated mip levels.
 trace('texStorage2D',(ctx,target,levels,format,w,h)=>{
    const street=format===ctx.R8&&ctx.canvas.id==='world';
    if((!street&&format!==ctx.RGB5_A1)||target!==ctx.TEXTURE_2D)return;
    const obj=ctx.getParameter(ctx.TEXTURE_BINDING_2D);
    if(street){
       streets.add(obj);changes.sheets++;
       changes.streetSize=[w,h];
    }
    let bytes=0;
    for(let i=0;i<levels;i++){bytes+=w*h*(street?1:2);w=Math.max(1,w>>1);h=Math.max(1,h>>1);}
    size(obj,street?'signs':'maps',bytes);
 });
 trace('deleteTexture',(_,obj)=>size(obj,streets.has(obj)?'signs':'maps',0));
 const probe=()=>{
    changes.heap=Math.max(changes.heap,performance.memory?.usedJSHeapSize||0);
    requestAnimationFrame(probe);
 };
 requestAnimationFrame(probe);
 // Read the GL counters synchronously at the mark, before the next
 // request in the same frame. Buffered observer delivery would be too late.
 const mark=performance.mark.bind(performance);
 performance.mark=(name,options)=>{
   const m=mark(name,options);
   if(name==='island:memory')records.push({ms:+m.startTime.toFixed(3),...m.detail,
     study:performance.getEntriesByName('island:residency').at(-1)?.detail.find(d=>d.id.endsWith('-study'))?.total||0,
     glStudy:studyBytes,glSigns:changes.signs,glAtlas:changes.maps,glBuffer:changes.buffers,js:performance.memory?.usedJSHeapSize??null});
   if(name==='island:residency'&&m.detail.filter(r=>r.lod==='near').length>1)changes.overlap=true;
   return m;
 };
 // Release keys on the target animation frame, not after a network round trip
 // to Playwright. Read the site's existing save-on-leave pose, never write it.
 window.stride=({key,axis,goal,sign})=>new Promise(resolve=>{
   const origin=performance.now();
   function sample(){
     window.dispatchEvent(new PageTransitionEvent('pagehide'));
     const p=JSON.parse(sessionStorage.getItem('knowledge-city-place-v1'));
     const blocked=performance.now()-origin>36000;
     if(!sign||(p[axis]-goal)*sign>=0||blocked){
       window.dispatchEvent(new KeyboardEvent('keyup',{key,bubbles:true}));
       resolve({x:p.x,z:p.z,blocked});return;
     }
     requestAnimationFrame(sample);
   }
   const canvas=document.querySelector('#world');
   canvas.focus({preventScroll:true});
   canvas.dispatchEvent(new KeyboardEvent('keydown',{key,code:'Key'+key.toUpperCase(),bubbles:true,cancelable:true}));
   requestAnimationFrame(sample);
 });
}"""


def stride(page, key, goal, heading=1):
    step = dict(key=key, axis='x' if key in 'ad' else 'z',
                sign=heading if key in 'sd' else -heading, goal=goal)
    result = page.evaluate('step=>stride(step)', step)
    assert not result['blocked'], (step, result)
    return result


def rail_trip(page, destination, shuttle=False, island=False):
    button=page.locator('#rail-action')
    actions=('搭接駁車','下車') if shuttle else ('上車','發車','下車')
    for label in actions:
        page.wait_for_function("t=>document.querySelector('#rail-action:not([hidden])')?.innerText===t",arg=label)
        visible_controls(page)
        if page.viewport_size['width']<600:
            button.tap()
        else:
            page.locator('#world').focus()
            page.keyboard.press('Enter')
        settle(page)
    entered(page,'shuttle' if shuttle else 'rail' if island else 'metro')
    assert destination in page.locator('#location').inner_text()
    if island:
        assert ('出站去體育館' if destination=='體育館站' else '回大廳') in page.locator(GUIDE).inner_text()
    elif not shuttle:
        assert '出口' in page.locator(GUIDE).inner_text()


def station_to_shuttle(page):
    for label in ('進站找服務臺','在售票機取票','找候車座位','到驗票口','確認行車方向','走到大廳月台'):
        assert label==page.locator(GUIDE).inner_text()
        follow(page)
    for stop in ('體育館站','大廳月台'):
        rail_trip(page,stop,island=True)
    follow(page)
    follow(page)
    transfer(page)
    entered(page,'shuttle')


def back_to_station(page):
    for label in ('進休息棚','到接駁值班臺','看接駁路線','試站牌燈','到橘色地標','回車站前'):
        assert label==page.locator(GUIDE).inner_text()
        follow(page)
    entered(page,'rail')
    assert '知識島嶼站' in page.locator('#location').inner_text()


def station_round_trip(page):
    station_to_shuttle(page)
    back_to_station(page)


def shuttle_approach(page):
    # Board only at the first stop, change direction on the plaza.
    transfer(page)
    entered(page,'shuttle')
    for dest in ('中央廣場','商圈'):
        rail_trip(page,dest,True)
    for label in ('看接駁路線','試站牌燈','往購物中心'):
        assert label==page.locator(GUIDE).inner_text()
        follow(page)
    entered(page,'mall')


def walk_course(page, plan, cycles, legs):
    # Evaluate both directions with real keyup frames. A deck endpoint
    # must remain above the water on every visit.
    points=plan['waypoints']
    heading=plan['heading']
    off_train=False
    for target in plan['approach']+[points[0]]+(points[1:]+points[-2::-1])*cycles:
        for axis,goal,pair in zip('xz',target,('ad','ws')):
            for _ in range(32):
                delta=goal-pose(page)[axis]
                # A tap in the straight gallery now walks .499 m. Do
                # not oscillate between adjacent footfalls. Each control
                # still has to be reachable from the actual recorded pose.
                gallery=axis=='z' and plan['place']=='power-hall' and 'wafer' in plan['blocks']
                workshop=plan['place']=='hospital'
                tolerance=.251 if gallery or workshop else .124
                if abs(delta)<tolerance:
                    break
                if off_train:
                    # Leaving on the west-facing side rotates the local
                    # controls by a quarter turn. Never patch the saved pose.
                    options='ws' if axis=='x' else 'da'
                    direction=1 if delta>0 else -1
                    continuous=abs(delta)>.57
                    move=dict(axis=axis,key=options[int(delta>0)],sign=direction if continuous else 0,
                              goal=goal-.42*direction)
                    result=page.evaluate('step=>stride(step)',move)
                    assert not result['blocked'],(move,result)
                    continue
                key=pair[int(heading*delta>0)]
                if abs(delta)>.57:
                    stride(page,key,goal-(.42 if delta>0 else -.42),heading)
                else:
                    stride(page,key,goal,0)
            else:
                raise AssertionError(('missed turn',target,pose(page)))
        current=pose(page)
        legs.append(current)
        if len(target)>2:
            entered(page,target[2],airlock=len(target)>4 and target[4]=='waferAir')
            actual=page.locator('#location').inner_text()
            assert target[3] in actual, (target,actual,current)
        if len(target)>4 and target[4]=='roundTrip':
            for destination in ('校園站','市中心站'):
                rail_trip(page,destination)
                legs.append(pose(page))
            off_train=True
        if len(target)>4 and target[4]=='clearAisle':
            assert not page.locator(USE).is_visible()
        if len(target)>4 and target[4]=='studyBody':
            from line2.foot import look
            from math import pi
            # The model now faces north across the teaching aisle.
            facing=current
            look(page,pi,-.15)
            current=pose(page)
            assert page.locator(USE).get_attribute('data-equipment')=='studyBody'
            before=page.locator(GUIDE).inner_text()
            act(page,'e')
            page.wait_for_function("document.querySelector('.city-study-controls [role=status]')?.textContent.includes('拖曳')")
            settle(page)
            assert page.evaluate("performance.getEntriesByName('island:residency').at(-1).detail.some(d=>d.id==='human-study'||d.id==='sky-study'||d.id==='flight-study'&&d.total>0)")
            page.locator('.city-study-return').click()
            settle(page)
            assert page.locator(GUIDE).inner_text()==before and pose(page)==current
            assert not page.locator('.city-body-stage canvas').count()
            look(page,facing['yaw'],facing['pitch'])
        if len(target)>4 and target[4]=='waferAir':
            if page.locator(USE).is_visible():
                assert page.locator(USE).get_attribute('data-equipment')=='waferAir'
                act(page,'e')
                page.locator(GUIDE).wait_for()
            assert pose(page)==current
        side=len(target)>4 and target[4] in ('admitWafer','studyWafer','waferGown')
        if side:
            from math import pi
            from line2.foot import look
            base=current
            look(page,pi/2)
            current=pose(page)
        if side and target[4]=='waferGown':
            assert page.locator(USE).get_attribute('data-equipment')=='waferGown'
            if '已穿好' not in page.locator(USE).inner_text():
                act(page,'e')
                settle(page)
            assert '已穿好' in page.locator(USE).inner_text()
        if len(target)>4 and target[4] in ('admitWafer','studyGrid','studyWafer'):
            if target[4]=='admitWafer':
                if page.locator(USE).get_attribute('data-equipment')=='waferBox':
                    act(page,'e')
                page.locator(USE+'[data-equipment=studyWafer]').wait_for()
                act(page,'e')
                page.locator('.wf-line[data-wafer-stage="load"]').wait_for()
                token=page.locator('.wf-line-workpiece')
                if token.get_attribute('data-phase')=='empty':
                    page.locator('.wf-line-main').click()
                assert token.get_attribute('data-phase')=='blank'
            else:
                assert page.locator(USE).get_attribute('data-equipment')==target[4]
                act(page,'e')
                if target[4]=='studyGrid':
                    page.locator('[data-city-power-next]').wait_for()
                else:
                    assert 'W001' in page.locator('.wf-line-id').inner_text()
            page.locator('[aria-label="關閉觀察選單"]').click()
            page.locator('#viewer').scroll_into_view_if_needed()
            settle(page)
            assert pose(page)==current
        if side:
            look(page,base['yaw'],base['pitch'])
            assert (pose(page)['x'],pose(page)['z'])==(base['x'],base['z'])
        if plan.get('deck') and target==points[-1]:
            assert current['elevation']>.5, current


def align(page,x):
    # Short keyboard presses center the camera between the two door jambs
    # on a slow frame. Each press moves through normal collision handling.
    for _ in range(20):
        dx=x-pose(page)['x']
        if abs(dx)<.175:
            return
        page.evaluate('''key=>new Promise(done=>{
          const world=document.querySelector('#world');
          world.dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true,cancelable:true}));
          requestAnimationFrame(()=>{
            window.dispatchEvent(new KeyboardEvent('keyup',{key,bubbles:true}));done();
          });
        })''','d' if dx>0 else 'a')
    raise AssertionError(('missed doorway',pose(page)))


def entered(page, expected, *, airlock=False):
    page.wait_for_function("""id=>performance.getEntriesByName('island:residency').at(-1)
        .detail.some(r=>r.lod==='near'&&r.id===id)""", arg=expected)
    if airlock and page.locator(GUIDE).is_hidden():
        page.locator(USE+'[data-equipment=waferAir]').wait_for()
    else:
        page.locator(GUIDE).wait_for(state='visible')
    settle(page)
    visible_controls(page)


def transitions(records):
    active = None
    requested = None
    for row in records:
        phase,block=row['phase'],row['id']
        if phase=='request':
            assert active is None and requested is None and not row['glAtlas'], ('old block alive',row)
            requested=block
        elif phase=='ready':
            assert active is None and requested==block, ('unmatched build',row)
            requested=None
            active=block
        elif phase=='release':
            assert active==block and requested is None and row['near']==0 and not row['glAtlas'], ('bad release',row)
            active=None
        elif phase=='cancel':
            assert requested==block and active is None and row['build']==0, ('bad cancellation',row)
            requested=None
    assert active is None and requested is None


def process_peak(browser):
    # One isolated browser, one test tab. VmHWM is the high-water RSS of the
    # largest single Linux renderer process, including the engine, page,
    # framebuffers, profiler and allocator slack. Do not add it to asset bytes.
    session=browser.new_browser_cdp_session()
    try:
        processes=session.send('SystemInfo.getProcessInfo')['processInfo']
    finally:
        session.detach()
    peaks=[]
    for proc in processes:
        if proc['type'].lower()!='renderer':
            continue
        try:
            status=Path('/proc',str(proc['id']),'status').read_text().splitlines()
        except OSError:
            continue
        peaks.extend(int(line.split()[1])*1024 for line in status if line.startswith('VmHWM:'))
    return max(peaks,default=None)


def compact_trace(summary,marks):
    # One line per event for PR review. --output preserves full precision
    # and the intermediate stride endpoints as well.
    fields="ms phase id x z total base local far near build glAtlas glBuffer js".split()
    if any(r.get('study') for r in marks):
        fields.extend(['study','glStudy'])  # subsets of local and glBuffer respectively
    meta=dict(scope="Chromium viewport simulation",physicalDevice=None,
              units="bytes, ms, island coordinates",columns=fields,
              **{k:summary[k] for k in ('browser','width','dpr','software','route','cycles','events','limit','allocations')})
    header=json.dumps(meta,indent=2)[:-2]
    rows=[json.dumps([round(r[k],4) if k in ('x','z') else r[k] for k in fields],separators=(',',':'))
          for r in marks]
    return header+',\n  "samples": [\n    '+',\n    '.join(rows)+'\n  ]\n}\n'


def traverse(browser,url,width,dpr,cycles,software,output,proof=None,route='fire'):
    errors=[]
    page=new_page(browser,url,width,errors,dpr,INSTRUMENT)
    page.wait_for_load_state('networkidle')
    limit=page.evaluate("import('./city/architecture/resources.js').then(m=>m.limits.active)")
    assert limit<=24*1024**2
    # All sample doors face the public lane. Enter each building to force
    # installation, and back out to the same sidewalk before going on.
    walks=json.loads(Path(__file__).with_name('frontage.json').read_text())
    doors,plan=walks['doors'],walks[route]
    sequence=plan['blocks']
    expected=[sequence[0]]+(sequence[1:]+sequence[-2::-1])*cycles
    legs=[]
    if route=='shuttle':
        choose(page,plan['place'],'rail')
        shuttle_approach(page)
        expected=['rail','shuttle']+expected
    else:
        choose(page,plan['place'],sequence[0])
    if route=='station':
        for _ in range(cycles):
            station_round_trip(page)
            legs.append(pose(page))
    elif 'waypoints' in plan:
        walk_course(page,plan,cycles,legs)
    else:
        for index,block in enumerate(expected):
            x,z,label=doors[block]
            if index:
                legs.append(stride(page,'s',plan['sidewalk']))
            elif 'approach' in plan:
                legs.append(stride(page,'w',plan['approach']))
            dx=x-pose(page)['x']
            if abs(dx)>.41:
                legs.append(stride(page,'d' if dx>0 else 'a',x+(-.41 if dx>0 else .41)))
            align(page,x)
            legs.append(stride(page,'w',z))
            entered(page,block)
            actual=page.locator('#location').inner_text()
            assert label in actual,(block,actual,pose(page))
    plaza(page)
    settle(page)
    marks=page.evaluate('crossings')
    assert marks and all(r['total']==sum(r[k] for k in ('base','local','near','far','build')) for r in marks)
    allocations=page.evaluate('assets')
    allocations['linuxRendererPeakRSS']=process_peak(browser)
    assert not errors,errors
    assert not allocations.get('overlap')
    assert not allocations['maps'],allocations
    if not software:
        assert allocations['maxMaps']>0 and allocations['maxBuffers']>0,allocations
        assert allocations['sheets']==1 and 0<allocations['signs']<=512*1024,allocations
    transitions(marks)
    for mark in marks:
        if mark['phase'] in ['study-close','release','request']:
            assert not mark['study'] and not mark['glStudy'],mark
    if route=='health':
        assert sum(r['phase']=='study-close' for r in marks)==cycles+1
        assert any(r['study'] and r['near'] for r in marks)
    if route=='shuttle':
        assert [r['phase'] for r in marks if r['phase'].startswith('bus-')]==['bus-board','bus-arrive','bus-exit']*2
    if route in ('metro','station'):
        for stage in ('board','depart','arrive','exit'):
            assert sum(r['phase']=='ride-'+stage and r['id']==('rail' if route=='station' else 'metro') for r in marks)==cycles*2
    if route=='gallery':
        for area in plan['blocks']:
            assert sum(r['phase']=='display' and r['id']==area for r in marks)>=cycles
    ready=[r['id'] for r in marks if r['phase']=='ready']
    assert ready==expected,ready
    assert all(r['base']>0 for r in marks)
    peak=max(marks,key=lambda r:r['total'])
    build=max((r for r in marks if r['phase']=='build'),key=lambda r:r['total'])
    assert peak['total']<=limit, peak
    report=dict(browser=browser.version,route=route,width=width,dpr=dpr,software=software,cycles=cycles,events=len(marks),limit=limit,
                peak=peak,construction=build,allocations=allocations,
                releases=[r for r in marks if r['phase']=='release'])
    print(json.dumps(report,ensure_ascii=False),flush=True)
    if output:
        output.parent.mkdir(parents=True,exist_ok=True)
        output.write_text(json.dumps(dict(summary=report,legs=legs,marks=marks),indent=2)+'\n')
    if proof:
        proof.parent.mkdir(parents=True,exist_ok=True)
        proof.write_text(compact_trace(report,marks))
    page.close()


if __name__=='__main__':
    args=argparse.ArgumentParser(description=__doc__)
    args.add_argument('--width',type=int,default=390)
    args.add_argument('--dpr',type=float,default=2)
    args.add_argument('--route',choices=[k for k,p in json.loads(Path(__file__).with_name('frontage.json').read_text()).items() if 'blocks' in p and 'guided' not in p],default='fire')
    args.add_argument('--cycles',type=int,default=3)
    args.add_argument('--software',action='store_true')
    args.add_argument('--output',type=Path)
    args.add_argument('--proof',type=Path)
    options=args.parse_args()
    with server() as url,sync_playwright() as driver:
        executable=os.getenv('CHROMIUM') or shutil.which('chromium')
        flags=['--use-angle=swiftshader','--enable-unsafe-swiftshader',
               '--enable-precise-memory-info','--disable-dev-shm-usage']
        if options.software:
            flags.append('--disable-webgl')
        with driver.chromium.launch(headless=True,executable_path=executable,args=flags) as b:
            traverse(b,url,options.width,options.dpr,options.cycles,options.software,options.output,options.proof,options.route)
