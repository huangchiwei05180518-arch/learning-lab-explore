"""Follow existing lessons without leaving the island or bypassing collision."""
import argparse
import os
import shutil
from pathlib import Path
from browser import (sync_playwright, server, new_page, GUIDE, USE, choose, plaza, settle,
                     pose, act, follow, align_wafer, resources, transferred, visible_controls)

PANEL='#city-place-controls'
CLOSE='button[aria-label="關閉觀察選單"]'
GRID='[data-city-power-next]'
STEP='[data-city-power-step]'
PART='.wf-line-workpiece'
WORK='.wf-line-main'
WALK='.wf-line-walk'


def trigger(page, selector):
    button=page.locator(selector)
    if page.viewport_size['width']<600:
        button.tap()
    else:
        button.focus()
        page.keyboard.press('Enter')


def arrive(page, selector, condition):
    trigger(page,selector)
    page.wait_for_function("""el=>document.querySelector(el)?.getAttribute('aria-disabled')==='true'""",
                           arg=selector)
    page.wait_for_function(condition,timeout=31500)
    settle(page)
    assert page.locator(PANEL).is_visible()
    assert page.locator(GUIDE).text_content() not in ('停下來','靠近走道再試')


def jump(page, station):
    arrive(page,WALK,f"document.querySelector('.wf-line').dataset.waferStage==='{station}'")
    assert page.locator(WORK).is_enabled() and page.locator(WORK).is_visible()


def enter_factory(page):
    for control in ('waferGown','waferAir','waferBox'):
        follow(page)
        assert page.locator(USE).get_attribute('data-equipment')==control
        act(page,'e')
        if control=='waferAir':
            page.locator(GUIDE).wait_for()
        elif control=='waferBox':
            page.locator(USE+'[data-equipment=studyWafer]').wait_for()
    settle(page)


def check(browser,url,width,captures=None,extra=False,software=False):
    errors=[]
    page=new_page(browser,url+'?place=power-hall',width,errors,2 if width==390 else 1)
    page.locator(GUIDE).wait_for()
    page.locator('#viewer').scroll_into_view_if_needed()
    page.wait_for_load_state('networkidle')
    def photo(label):
        settle(page)
        if captures:
            captures.mkdir(parents=True,exist_ok=True)
            page.screenshot(path=captures/f'{width}-{label}.png')
    def frame(selector):
        info=page.evaluate("""selector=>{
          const box=id=>document.querySelector(id).getBoundingClientRect();
          const v=box('#viewer'),p=box('#city-place-controls'),b=box(selector);
          const c=box('[aria-label="關閉觀察選單"]');
          return {part:Math.min(v.bottom,innerHeight)-Math.max(0,v.top),
             left:v.left,right:v.right,drawer:p.left,top:p.top,bottom:v.bottom,
             h:innerHeight,width:innerWidth,scroll:document.documentElement.scrollWidth,
             control:b.bottom,close:c.top,closeEnd:c.bottom};
        }""",selector)
        assert info['scroll']<=width and info['part']>=min(180,info['h']*.24),info
        assert info['close']>=-1 and info['closeEnd']<=info['h']+1,info
        assert info['bottom']<=info['top']+1 or info['right']<=info['drawer']+1,info
        assert info['control']<=info['h']+2,info

    count=len(resources(page))
    for _ in range(3):
        follow(page)
    assert page.locator(USE).get_attribute('data-equipment')=='studyGrid/0'
    act(page,'e')
    page.locator(GRID).wait_for()
    settle(page)
    frame(GRID)
    print('Power control',transferred(resources(page)[count:]),flush=True)
    for i in [2,3,4,5,1]:
        previous=pose(page)
        arrive(page,GRID,f"document.querySelector('{STEP}').textContent.startsWith('{i}/5')")
        assert previous!=pose(page)
        assert page.locator(USE).get_attribute('data-equipment')==f'studyGrid/{i-1}'
        photo('grid-'+str(i))
        frame(GRID)
    # Stop between two lesson stations, then finish using the normal walking control.
    trigger(page,GRID)
    page.wait_for_function(f"document.querySelector('{GRID}').getAttribute('aria-disabled')==='true'")
    trigger(page,CLOSE)
    settle(page)
    stopped=pose(page)
    for _ in range(5):
        settle(page)
    assert pose(page)==stopped and page.locator(PANEL).is_hidden()
    page.locator('#viewer').scroll_into_view_if_needed()
    assert '輸電' in page.locator(GUIDE).inner_text()
    follow(page)
    assert page.locator(USE).get_attribute('data-equipment')=='studyGrid/1'
    visible_controls(page)
    print('OK power, interrupted walk and restart',width,flush=True)

    choose(page,'wafer-hall','wafer')
    enter_factory(page)
    act(page,'e')
    page.locator(WORK).wait_for()
    settle(page)
    frame(WORK)
    def phase():
        return page.locator(PART).get_attribute('data-phase')
    def perform(expected,next_stage=None):
        trigger(page,WORK)
        settle(page)
        assert phase()==expected,(expected,phase())
        photo(expected)
        if next_stage:
            frame(WALK)
            jump(page,next_stage)
            if next_stage!='load':
                frame(WORK)

    def card():
        saved=pose(page),phase(),page.url,page.locator('.wf-line input').input_value()
        trigger(page,'.wf-line-expose-notes summary')
        trigger(page,'.wf-line-expose-notes .wf-line-card')
        dialog=page.locator('#exhibit[open]')
        dialog.wait_for()
        assert '曝光' in dialog.inner_text()
        photo('reading')
        trigger(page,'#close-exhibit')
        settle(page)
        assert saved==(pose(page),phase(),page.url,page.locator('.wf-line input').input_value())
        trigger(page,'.wf-line-expose-notes summary')
        page.locator(PANEL).evaluate("e=>e.scrollTop=0")

    if extra:
        perform('blank','coat')
        perform('coated','expose')
        assert page.locator('.wf-line input').input_value()=='-7'
        perform('exposed','etch')
        perform('etched','inspect')
        perform('reject','load')
        assert 'W001' in page.locator('.wf-line-id').inner_text()
        print('OK rejected wafer returns to intake',width,flush=True)
    lot,die=('W002','A2') if extra else ('W001','B2')
    perform('blank','coat')
    assert lot in page.locator('.wf-line-id').inner_text()
    perform('coated','expose')
    align_wafer(page)
    photo('alignment')
    card()
    if extra:
        saved=pose(page)
        trigger(page,CLOSE)
        choose(page,'power-hall','grid')
        choose(page,'wafer-hall','wafer')
        for _ in range(5):
            follow(page)
        assert saved==pose(page)
        act(page,'e')
        page.locator('.wf-line input').wait_for()
        assert page.locator('.wf-line input').input_value()=='0'
        assert phase()=='coated' and lot in page.locator('.wf-line-id').inner_text()
        print('OK workpiece and alignment survive release',width,flush=True)
    perform('exposed','etch')
    perform('etched','inspect')
    perform('optical-pass')
    assert page.locator(WALK).is_hidden()
    perform('probed')
    assert page.locator('.wf-probe-grid li').count()==9
    assert die in page.locator('.wf-probe-selection').inner_text()
    jump(page,'dice')
    perform('die','pack')
    perform('package','test')
    perform('qualified')
    assert lot+'·'+die in page.locator('.wf-line-id').inner_text()
    assert page.locator(WALK).is_hidden()
    assert not errors,errors
    print('OK in-place card and full line',width,lot+'·'+die,flush=True)
    trigger(page,CLOSE)
    page.locator('#viewer').scroll_into_view_if_needed()
    follow(page)
    assert page.locator(USE).get_attribute('data-equipment')=='studyYield'
    follow(page)
    assert page.locator(USE).get_attribute('data-equipment')=='waferCall'
    follow(page)
    follow(page)
    plaza(page)
    assert not errors,errors
    page.close()


def recovery(browser,url,width,captures):
    errors=[]
    for id,slug,stop in [('power-hall','power',3),('wafer-hall','wafer',3)]:
        page=new_page(browser,url,width,errors,2 if width==390 else 1)
        pattern='**/city/architecture/'+slug+'-studio.js*'
        page.route(pattern,lambda route:route.abort())
        choose(page,id)
        retry=page.locator('#street-load button')
        retry.wait_for()
        assert page.locator(GUIDE).is_hidden()
        assert len(errors)==1 and 'net::ERR_FAILED' in errors[0],errors
        errors.clear()
        original=pose(page)
        trigger(page,'#city-place-toggle')
        settle(page)
        assert '圖文' in page.locator(PANEL).inner_text()
        if slug=='wafer':
            trigger(page,WORK)
            assert page.locator(PART).get_attribute('data-phase')=='blank'
            assert page.locator(WALK).is_hidden()
        else:
            trigger(page,GRID)
            assert page.locator(STEP).inner_text().startswith('2/5')
        trigger(page,CLOSE)
        assert pose(page)==original
        page.unroute(pattern)
        with page.expect_navigation():
            retry.click()
        page.locator(GUIDE).wait_for()
        assert pose(page)==original
        print('OK missing module, flat fallback and retry',id,width,flush=True)
        page.emulate_media(reduced_motion='reduce')
        if slug=='wafer':
            enter_factory(page)
        else:
            for _ in range(stop):
                follow(page)
        page.locator('#viewer').scroll_into_view_if_needed()
        saved=pose(page)
        page.locator('#world').click()
        page.locator('#viewer.city-demo').wait_for()
        assert page.locator(PANEL).is_visible()
        trigger(page,'#scene-fullscreen')
        page.wait_for_function("document.querySelector('#scene-fullscreen').ariaPressed==='true'")
        if width<600:
            page.set_viewport_size({'width':width,'height':568 if width==320 else 700})
        settle(page)
        assert page.evaluate("""()=>{
          const view=document.querySelector('#viewer').getBoundingClientRect();
          const panel=document.querySelector('#city-place-controls').getBoundingClientRect();
          const c=document.querySelector('[aria-label="關閉觀察選單"]');
          const box=c.getBoundingClientRect();
          return view.height>=130 && (view.right<=panel.left+1 || view.bottom<=panel.top+1)
              && c.contains(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2));
        }""")
        if captures:
            captures.mkdir(parents=True,exist_ok=True)
            page.screenshot(path=captures/f'{width}-full-{slug}.png')
        trigger(page,CLOSE)
        trigger(page,'#scene-fullscreen')
        page.wait_for_function("document.querySelector('#scene-fullscreen').ariaPressed==='false'")
        page.set_viewport_size({'width':width,'height':844})
        settle(page)
        assert pose(page)==saved
        act(page,'e')
        if slug=='wafer':
            trigger(page,WORK)
        else:
            page.locator(GRID).wait_for()
        page.locator('#world').evaluate("c=>c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()")
        page.locator('#world').wait_for(state='hidden')
        assert page.locator(PANEL).is_visible()
        assert not page.locator('#viewer.city-demo').count()
        assert '圖文' in page.locator(PANEL).inner_text()
        if slug=='wafer':
            assert 'W001' in page.locator('.wf-line-id').inner_text()
            trigger(page,WORK)
            assert page.locator(PART).get_attribute('data-phase')=='coated'
        else:
            trigger(page,GRID)
            assert page.locator(STEP).inner_text().startswith('2/5')
        trigger(page,CLOSE)
        assert page.locator('#city-map-toggle').is_visible()
        trigger(page,'#plaza')
        assert page.locator('#location').inner_text()=='中央廣場'
        print('OK click, fullscreen, reduced motion, context loss, recovery',id,width,flush=True)
        assert not errors,errors
        page.close()

    base=url.rsplit('/',1)[0]
    page=new_page(browser,url+'?exhibit=wafer-hall',width,errors)
    page.locator(GUIDE).wait_for()
    assert '晶圓學習館' in page.locator('#location').inner_text()
    page.goto(base+'/wafer-experiment.html?from=bookmark#test')
    page.wait_for_url(base+'/knowledge-city.html?exhibit=wafer-hall&from=bookmark#test')
    page.locator(GUIDE).wait_for()
    assert '晶圓學習館' in page.locator('#location').inner_text()
    assert '無塵衣' in page.locator(GUIDE).inner_text()
    page.goto(base+'/city/power/index.html')
    for i,part in enumerate(('transmission','substation','distribution','fixture','generation')):
        trigger(page,'[data-power-next]')
        assert page.locator('[data-power-station]').get_attribute('data-stage')==part
    assert not errors,errors
    page.close()
    print('OK original exhibit ID, wafer bookmark and power experiment',width,flush=True)


if __name__=='__main__':
    args=argparse.ArgumentParser()
    args.add_argument('--width',type=int,default=390)
    args.add_argument('--captures',type=Path)
    args.add_argument('--recovery',action='store_true')
    args.add_argument('--extra',action='store_true')
    args.add_argument('--software',action='store_true')
    opt=args.parse_args()
    with server() as site,sync_playwright() as driver:
        flags=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']
        if opt.software:flags.append('--disable-webgl')
        with driver.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'),
                                    headless=True,args=flags) as b:
            if opt.recovery:recovery(b,site,opt.width,opt.captures)
            else:check(b,site,opt.width,opt.captures,opt.extra,opt.software)
