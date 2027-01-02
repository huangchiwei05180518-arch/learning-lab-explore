"""Exercise the on-demand body exhibit inside the hospital and on its own page."""
import argparse
import json
import os
import shutil
from pathlib import Path
from browser import (retry_in_place, GUIDE, USE, sync_playwright, server, new_page, act, settle, pose,
                     follow, capture, choose, plaza, resources, transferred)

PROBE = """{
 const tracked=new WeakMap(),handles=new WeakMap();
 const gl=WebGL2RenderingContext.prototype;
 const hi=window.studyBuffers={created:0,deleted:0,peak:0,bytes:0};
 for(const operation of ['createBuffer','bindBuffer','bufferData','deleteBuffer']){
   const orig=gl[operation];
   gl[operation]=function(...args){
     const result=orig.apply(this,args);
     if(!this.canvas.closest('.city-body-stage'))return result;
     if(operation==='createBuffer')hi.created++;
     else if(operation==='bindBuffer'){
       const map=handles.get(this)||new Map();map.set(args[0],args[1]);handles.set(this,map);
     }else if(operation==='deleteBuffer'){
       hi.bytes-=tracked.get(args[0])||0;tracked.delete(args[0]);hi.deleted++;
     }else{
       const binding=handles.get(this)?.get(args[0]);
       if(!binding)return result;
       const n=typeof args[1]==='number'?args[1]:args[1]?.byteLength||0;
       hi.bytes+=n-(tracked.get(binding)||0);tracked.set(binding,n);hi.peak=Math.max(hi.peak,hi.bytes);
     }
     return result;
   };
 }
}
{
  window.studySamples=[];
  const mark=performance.mark.bind(performance);
  performance.mark=(name,options)=>{
    const m=mark(name,options);
    if(name==='island:memory'){
      const row=performance.getEntriesByName('island:residency')[0]?.detail.find(v=>v.id==='human-study');
      studySamples.push({...m.detail,study:row?.total||0});
    }
    return m;
  };
}"""
STAGE='.city-body-stage'
CLOSE='.city-study-return'
STATUS='.city-study-controls [role=status]'
DETAIL='.city-study-detail'


def walk_to_model(page):
    from campus import press
    gate=page.locator(USE)
    gate.filter(has_text='選院內路線').wait_for()
    assert gate.get_attribute('data-equipment')=='studyCare'
    act(page,'e')
    press(page,'#clinic-shift [data-do="model"]')
    gate.filter(has_text='操作人體模型').wait_for(timeout=95000)
    settle(page)
    assert page.locator('#location').inner_text()=='教學醫院・衛教操作區'
    assert not page.locator(STAGE).is_visible()
    assert not any('assets/human/' in f['url'] or 'human-study.js' in f['url'] for f in resources(page))


def test(b,url,width,software,dest,early_frame=False):
    errors=[]
    page=new_page(b,url,width,errors,2 if width==390 else 1,PROBE)
    choose(page,'hospital','clinic')
    walk_to_model(page)
    page.locator('#viewer').scroll_into_view_if_needed()
    header=page.locator(GUIDE)
    button=page.locator(USE)
    detail=page.locator(DETAIL)
    stage=page.locator(STAGE)
    assert not any('assets/human/' in f['url'] for f in resources(page))
    assert button.get_attribute('data-equipment')=='studyBody'
    original=pose(page),header.inner_text()
    home=page.url

    def press(target):
        if width<600:
            target.tap()
        else:
            target.focus()
            page.keyboard.press('Enter')
        settle(page)

    def click(title):
        press(page.locator('.city-study-controls').get_by_text(title,exact=True))

    def ready():
        page.wait_for_function("s=>document.querySelector(s)?.textContent.includes('拖曳')",arg=STATUS)
        settle(page)
        assert stage.is_visible() and stage.locator('canvas').count()==1
        assert stage.get_attribute('data-renderer')==('canvas' if software else 'webgl')
        assert not button.is_visible() and not header.is_visible()
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert not errors,errors

    def leave():
        press(page.locator(CLOSE))
        button.wait_for(state='visible')
        assert header.is_visible(), 'Street guidance must return after leaving the model'
        assert (pose(page),header.inner_text())==original
        assert page.url==home and not stage.is_visible()
        assert stage.locator('canvas').count()==0
        assert not page.locator('.city-body-preview').get_attribute('src')
        assert page.evaluate('studyBuffers.bytes===0 && studyBuffers.created===studyBuffers.deleted'),page.evaluate('studyBuffers')
        assert page.evaluate('studySamples.at(-1).study===0')

    def article():
        label=detail.locator('h3').inner_text()
        click('看這一站的圖解')
        page.frame_locator('.city-diagram-frame').locator('main#diagram h1').wait_for()
        assert page.url==home and stage.is_visible()
        assert label==detail.locator('h3').inner_text()
        press(page.locator('#close-exhibit'))
        assert label==detail.locator('h3').inner_text()
        assert page.evaluate("document.activeElement.innerText==='看這一站的圖解'")
        assert pose(page)==original[0]

    def start():
        act(page,'e')
        ready()

    before=len(resources(page))
    start()
    page.wait_for_load_state('networkidle')
    cold=transferred(resources(page)[before:])
    assert not page.locator('.city-body-preview').get_attribute('src')
    click('跟著血液走一圈')
    ready()
    if early_frame:
        # A click can land after the rendering frame has already begun. Only
        # replace the timestamp for callbacks requested in this click task.
        play=page.locator('.city-study-controls').get_by_text('看血流方向',exact=True)
        invoked=play.evaluate("""button=>{
            const request=window.requestAnimationFrame;
            const start=performance.now()-12;
            let calls=0;
            window.requestAnimationFrame=callback=>{
                calls++;
                return request.call(window,()=>callback(start));
            };
            try { button.click(); } finally { window.requestAnimationFrame=request; }
            return calls;
        }""")
        assert invoked>0
        settle(page)
        assert not errors,errors
    else:
        click('看血流方向')
    page.wait_for_timeout(180)
    click('暫停血流')
    click('下一站')
    article()
    stage.focus()
    page.keyboard.press('ArrowLeft')
    page.keyboard.press('+')
    settle(page)
    # A saved camera must give the same rendered pixels after the GPU assets
    # have been reclaimed. Hash the canvas via the browser screenshot API.
    from PIL import Image, ImageChops, ImageStat
    import io
    def image():
        return Image.open(io.BytesIO(stage.screenshot())).convert('RGB')
    first=image()
    capture(page,dest,f'{width}-hospital-circulation')
    leave()
    capture(page,dest,f'{width}-hospital-exit')
    start()
    assert '第 2／4 站' in detail.inner_text()
    capture(page,dest,f'{width}-hospital-reopen')
    diff=ImageStat.Stat(ImageChops.difference(first,image()))
    assert max(diff.mean)<1.4,diff.mean
    for i in [3,4]:
        click('下一站')
        assert f'第 {i}／4 站' in detail.inner_text()
    click('完成並看全身')
    click('消化系統')
    ready()
    click('跟著食物走一趟')
    ready()
    for i in range(1,5):
        assert f'第 {i}／4 站' in detail.inner_text()
        if i==3:
            article()
            capture(page,dest,f'{width}-hospital-digestion')
        click('下一站' if i<4 else '完成並看全身')
    leave()
    start()
    click('小腸')
    click('讀知識卡')
    page.locator('#exhibit[open] .city-resources').wait_for()
    press(page.locator('#close-exhibit'))
    assert page.locator('[data-organ][aria-pressed=true]').inner_text()=='小腸'
    leave()
    assert header.inner_text()=='走到衛教區中央'
    follow(page)
    assert page.locator('#location').inner_text()=='教學醫院・衛教操作區'
    assert header.inner_text().startswith('看髖')
    plaza(page)
    assert not errors,errors
    data=page.evaluate("""()=>({buffers:studyBuffers,peak:Math.max(...studySamples.map(s=>s.total)),
      study:Math.max(...studySamples.map(s=>s.study)), releases:studySamples.filter(s=>s.phase==='study-close').length})""")
    assert data['peak']<=24*1024**2 and data['releases']==3,data
    if not software:assert data['buffers']['created']>0
    print(json.dumps({'width':width,'software':software,'cold':cold,'cameraMeanDelta':diff.mean,**data}),flush=True)
    page.close()


def slow_controls(b,url,width):
    errors=[]
    page=new_page(b,url,width,errors,2 if width==390 else 1)
    choose(page,'hospital','clinic')
    walk_to_model(page)
    page.locator('#viewer').scroll_into_view_if_needed()
    original=pose(page)
    before=[]
    def measure():
        return page.evaluate("""()=>{
           const node=document.querySelector('#city-study-controls');
           const box=node.getBoundingClientRect();
           const next=document.querySelector('.hall-directory').getBoundingClientRect();
           return [box.height,next.top+scrollY];
        }""")
    def delay_module(req):
        # Delay long enough that unexpected movement counts as a layout shift.
        page.wait_for_timeout(750)
        before.append(measure())
        req.continue_()
    page.route('**/city/human-study.js*',delay_module)
    act(page,'e')
    page.wait_for_function("s=>document.querySelector(s)?.textContent.includes('拖曳')",arg=STATUS)
    settle(page)
    after=measure()
    assert len(before)==1 and before[0][0]>200
    assert all(abs(x-y)<1 for x,y in zip(before[0],after)),(width,before,after)
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    page.locator(CLOSE).click()
    assert page.locator('#city-study-controls').is_hidden() and pose(page)==original
    assert not errors,errors
    print('OK delayed controls, space reserved',width,before[0],after,flush=True)
    page.close()


def interruption(b,url,width,software):
    errors=[]
    page=new_page(b,url,width,errors,2 if width==390 else 1,PROBE)
    choose(page,'hospital','clinic')
    walk_to_model(page)
    here=pose(page)
    outline='**/model-outline.glb'
    page.evaluate("""()=>{
        const fetch=window.fetch;
        window.fetch=(path,opts)=>{
          if(!String(path).endsWith('model-outline.glb'))return fetch(path,opts);
          window.fetch=fetch;
          window.delayed='loading';
          return new Promise((resolve,reject)=>opts.signal.addEventListener('abort',()=>{
            window.delayed='aborted';
            reject(opts.signal.reason);
          }));
        };
    }""")
    act(page,'e')
    page.wait_for_function("window.delayed==='loading'")
    page.locator('.city-body-stage canvas').wait_for()
    page.locator(CLOSE).click()
    assert pose(page)==here and page.locator('.city-body-stage canvas').count()==0
    assert page.evaluate("studyBuffers.bytes===0&&window.delayed==='aborted'")
    assert not errors,errors
    # A corrupt response must not reopen the closed model or block the fallback.
    page.route(outline,lambda route:route.fulfill(status=200,body=b'bad'))
    act(page,'e')
    page.wait_for_function("s=>document.querySelector(s)?.textContent.includes('平面圖')",arg=STATUS)
    preview=page.locator('.city-body-preview')
    preview.evaluate('i=>i.decode()')
    assert preview.is_visible() and preview.get_attribute('src').endswith('body-front.webp')
    page.locator(DETAIL).get_by_text('跟著血液走一圈').click()
    preview.evaluate('i=>i.decode()')
    assert preview.get_attribute('src').endswith('body-circulation-front.webp')
    page.locator(DETAIL).get_by_text('下一站').click()
    page.locator(CLOSE).click()
    page.unroute(outline)
    act(page,'e')
    page.wait_for_function("s=>document.querySelector(s)?.textContent.includes('拖曳')",arg=STATUS)
    assert '第 2／4 站' in page.locator(DETAIL).inner_text()
    if not software:
        page.locator(STAGE+' canvas').evaluate("c=>c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()")
        page.wait_for_function("s=>document.querySelector(s)?.textContent.includes('平面圖')",arg=STATUS)
        preview.evaluate('i=>i.decode()')
        assert preview.is_visible() and not page.locator(STAGE+' canvas').count()
    page.locator(CLOSE).click()
    assert pose(page)==here and page.locator(USE).is_visible()
    assert not page.locator('.city-body-preview').get_attribute('src')
    assert not errors,errors
    plaza(page)
    page.close()
    print('OK interrupted loading, flat fallback, original pose, retry',width,flush=True)


def lost_district(b,url,width):
    for place,block in [('hospital','clinic'),('garden','farm')]:
        errors=[]
        page=new_page(b,url,width,errors,2 if width==390 else 1)
        pattern='**/city/architecture/'+block+'.js*'
        page.route(pattern,lambda route:route.abort())
        choose(page,place)
        retry=page.locator('#street-load button')
        retry.wait_for()
        assert page.locator(GUIDE).is_hidden() and page.locator(USE).is_hidden()
        assert len(errors)==1 and 'net::ERR_FAILED' in errors[0],errors
        errors.clear()
        here=pose(page)
        page.locator('#city-place-toggle').click()
        panel=page.locator('#city-place-controls')
        if place=='hospital':
            page.locator('#city-place-action').click()
            page.wait_for_function("s=>document.querySelector(s)?.textContent.includes('拖曳')",arg=STATUS)
            page.locator(DETAIL).get_by_text('跟著血液走一圈').click()
            page.locator(CLOSE).click()
        else:
            panel.get_by_text('看番茄葉上的線索',exact=True).click()
            page.locator('#exhibit[open] img[src*="city/pesticide-"]').first.wait_for()
            page.locator('#close-exhibit').click()
        if panel.is_visible():
            page.locator('button[aria-label="關閉觀察選單"]').click()
        assert pose(page)==here and retry.is_visible()
        page.unroute(pattern)
        retry_in_place(page, retry)
        page.locator(GUIDE).wait_for()
        assert page.locator(USE).is_visible() and not retry.is_visible()
        assert not errors,errors
        page.close()
        print('OK lost district, study, restore and retry',place,width,flush=True)


def original_body(b,url,width):
    page=b.new_page(viewport={'width':width,'height':844},is_mobile=width<600,has_touch=width<600)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(url.replace('knowledge-city.html','human-body.html'))
    page.locator('#body-viewport[data-view="3d"]').wait_for()
    page.locator('#start-body-tour').click()
    page.locator('#next-step').click()
    assert '左心' in page.locator('#tour-step').inner_text()
    page.locator('#end-tour').click()
    page.locator('#body-systems').get_by_text('消化系統').click()
    page.locator('#organ-choices').get_by_text('胃',exact=True).click()
    assert page.locator('#organ-name').inner_text()=='胃'
    assert not errors,errors
    page.close()
    print('OK original body page, tour and organ choice',width,flush=True)


def field_photos(b,url,width):
    errors=[]
    page=new_page(b,url,width,errors,2 if width==390 else 1)
    choose(page,'garden','farm')
    assert page.locator(USE).get_attribute('data-equipment')=='studyLeaf'
    here=pose(page)
    start=len(resources(page))
    act(page,'e')
    dialog=page.locator('#exhibit[open]')
    photos=dialog.locator('.city-article figure img[src*="city/pesticide-"]')
    photos.first.wait_for()
    n=photos.count()
    assert n==3,n
    assert all(name in dialog.inner_text() for name in ('Bruce Dupree','Lcstrite','Ivan Timov'))
    for i in range(n):
        img=photos.nth(i)
        img.scroll_into_view_if_needed()
        img.evaluate('i=>i.decode()')
        assert img.evaluate('i=>i.naturalWidth===512&&i.getAttribute("height")&&i.getAttribute("width")')
    assert not any(f['url'].startswith('assets/pesticide-') for f in resources(page)[start:])
    shots=transferred([f for f in resources(page)[start:] if f['url'].endswith('.webp')])
    assert shots['requests']==3 and shots['gzip']<=64*1024,shots
    for i in range(n):
        img=photos.nth(i)
        img.scroll_into_view_if_needed()
        link=img.locator('..')
        link.focus()
        y=dialog.evaluate('d=>d.scrollTop')
        link.press('Enter')
        original=dialog.locator('img[src^="assets/pesticide-"]')
        original.wait_for()
        original.evaluate('i=>i.decode()')
        assert original.evaluate('i=>i.naturalWidth===1400')
        assert len(page.context.pages)==1
        page.locator('#city-reader-back').click()
        settle(page)
        assert link.evaluate("a=>a===document.activeElement")
        assert abs(dialog.evaluate('d=>d.scrollTop')-y)<3
    page.locator('#close-exhibit').click()
    assert pose(page)==here and page.locator(USE).is_visible()
    assert not errors,errors
    print('OK article, three previews, full images, credits and return',width,shots,flush=True)
    page.close()


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--width',type=int,default=390)
    parser.add_argument('--software',action='store_true')
    parser.add_argument('--captures',type=Path)
    parser.add_argument('--extra',action='store_true')
    parser.add_argument('--early-frame',action='store_true',help='Start blood flow in a frame already 12 ms old')
    parser.add_argument('--slow',action='store_true',help='Check a delayed first study module')
    args=parser.parse_args()
    with server() as url,sync_playwright() as driver:
        flags=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']
        if args.software:flags.append('--disable-webgl')
        with driver.chromium.launch(headless=True,executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'),args=flags) as b:
            if args.slow:
                slow_controls(b,url,args.width)
            elif args.extra:
                lost_district(b,url,args.width)
                interruption(b,url,args.width,args.software)
                original_body(b,url,args.width)
                field_photos(b,url,args.width)
            else:
                test(b,url,args.width,args.software,args.captures,args.early_frame)
