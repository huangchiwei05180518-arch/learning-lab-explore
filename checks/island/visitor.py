"""First-screen, all live map entries, number labels and real 3D taps.
Uses public controls, no patched model positions, simulated Chromium viewport.
"""
import argparse
import os
import shutil
from pathlib import Path
from browser import (new_page, settle, follow, exercise, choose, plaza, visible_controls, pose,
                     transferred, resources, sync_playwright, server, GUIDE, USE)
from metro import push

MAP='#city-map-content [data-place-id]'
NOTE='#campus-wayfinding'
STAMP='knowledge-island:first-route:visited'


def screen(page,dest,label):
    if dest:
        dest.mkdir(exist_ok=True,parents=True)
        page.screenshot(path=dest/f'{page.viewport_size["width"]}-{label}.png')


def hit(page,selector):
    point=page.locator(selector).evaluate("""el=>{
        const {x,y,width:w,height:h}=el.getBoundingClientRect(), cx=x+w/2, cy=y+h/2;
        return [x,y,w,h,el.contains(document.elementFromPoint(cx,cy)),innerWidth,innerHeight]
    }""")
    x,y,w,h,topmost,width,height=point
    assert topmost and x>=-1 and y>=-1 and x+w<=width+1 and y+h<=height+1,(selector,point)
    return point


def markers(page):
    ids=page.locator(MAP+'[data-visited]').evaluate_all("rows=>rows.map(el=>el.dataset.placeId)")
    saved=page.evaluate('key=>JSON.parse(sessionStorage.getItem(key)||"[]")',STAMP)
    assert sorted(set(saved))==sorted(ids),(saved,ids)
    return set(ids)


def first_screen(browser,url,width,dest,all_places=True):
    errors=[]
    page=new_page(browser,url,width,errors,2 if width==390 else 1)
    page.wait_for_load_state('networkidle')
    assert page.evaluate("scrollY===0 && document.documentElement.scrollWidth<=innerWidth")
    assert not markers(page)
    visible_controls(page)
    bounds=hit(page,'#city-map-toggle')
    hit(page,'#walk')
    hit(page,'#scene-fullscreen')
    for i in range(1,4):
        hit(page,f'#island-stops a:nth-of-type({i})')
    cls=page.evaluate('live.cls')
    assert cls<.01,cls
    screen(page,dest,'first')
    print('first-screen',width,'map bounds',bounds,'CLS',cls,transferred(resources(page)),flush=True)
    push(page,'#city-map-toggle')
    ids=page.locator(MAP).evaluate_all("els=>els.map(el=>el.dataset.placeId)")
    assert len(ids)==len(set(ids)) and len(ids)>=48,ids
    assert {'island-station','island-sports','metro-centre','metro-campus',
            'shuttle-old','shuttle-plaza','shuttle-shops','art-gallery','school','library','sports'}<=set(ids)
    assert page.locator('#city-map').is_visible()
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
    hit(page,'#city-map-close')
    # Both ground rail stations are actionable without scrolling the drawer.
    for stop in ('island-station','island-sports'):
        hit(page,f'{MAP}[data-place-id="{stop}"]')
    groups=page.locator('#city-map-content .city-map-group').evaluate_all(
        "rows=>rows.map(g=>g.querySelector('[data-place-id]')?.dataset.placeId)")
    assert groups[:4]==['plaza','island-station','metro-centre','shuttle-old'],groups
    screen(page,dest,'map')
    short={320:568,390:664,1280:720}.get(width)
    if short:
        original=page.viewport_size
        push(page,'#city-map-close')
        page.set_viewport_size({'width':width,'height':short})
        page.evaluate('window.scrollTo(0,0)')
        settle(page)
        for target in ('#campus-shortcut','#walk','#city-map-toggle','#scene-fullscreen'):
            hit(page,target)
        screen(page,dest,'first-short')
        push(page,'#city-map-toggle')
        for stop in ('island-station','island-sports'):
            bounds=hit(page,f'{MAP}[data-place-id="{stop}"]')
            drawer=page.locator('#city-map').bounding_box()
            assert bounds[1]+bounds[3]<=drawer['y']+drawer['height'],(stop,bounds,drawer)
        screen(page,dest,'map-short')
        push(page,'#city-map-close')
        page.set_viewport_size(original)
        settle(page)
        push(page,'#city-map-toggle')
    order=['market','power-hall','physics','museum','fire-station','hospital','metro-centre','metro-campus']
    if all_places:
        order.extend(k for k in ids if k not in order)
    seen=set()
    for index,key in enumerate(order):
        if page.locator('#city-map').is_hidden():
            push(page,'#city-map-toggle')
        button=f'{MAP}[data-place-id="{key}"]'
        page.locator(button).scroll_into_view_if_needed()
        page.wait_for_function("""q=>{
            const b=document.querySelector(q),r=b.getBoundingClientRect();
            return b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
        }""",arg=button)
        if key in ('fire-station','metro-campus') or index==len(order)-1:
            screen(page,dest,'map-'+key)
        push(page,button)
        page.wait_for_function("q=>document.querySelector(q).dataset.visited==='true'",arg=button)
        assert page.locator('#city-map').is_hidden()
        assert '?place='+('physics-lab' if key=='physics' else key) in page.url,(key,page.url)
        seen.add(key)
        assert markers(page)==seen,(key,markers(page)-seen)
        assert page.locator(button).text_content().count('已訪')==1
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        if key in ('physics','museum','power-hall'):
            assert '已訪' in page.locator(f'#island-stops a[href$="={("physics-lab" if key=="physics" else key)}"]').inner_text()
        print(width,index+1,key,page.locator('#location').inner_text(),flush=True)
        if key=='market':
            assert page.locator('#location').inner_text().startswith('鄰里市場')
            assert 'clothing-shop' not in markers(page)
            screen(page,dest,'market')
            pad='.pad [data-key]'
            assert page.locator(pad+'[aria-label] svg[aria-hidden=true] path').count()==4
            for key,sign in [('left',1),('right',-1)]:
                control=pad+f'[data-key="{key}"]'
                hit(page,control)
                before=pose(page)
                push(page,control)
                after=pose(page)
                assert sign*(after['yaw']-before['yaw'])>0,(key,before,after)
                assert (after['x'],after['z'])==(before['x'],before['z'])
        if key in ('physics','museum','sports'):
            card=page.locator(f'.hall-card[data-go="{key}"][data-visited]')
            assert card.count()==1 and card.inner_text().count('已訪')==1
        if key=='museum':
            assert '三站都逛過了' in page.locator('#island-stops').inner_text()
            screen(page,dest,'visited')
    # Re-enter the last place via a real reload. One marker per entry.
    page.reload()
    page.locator('#world').wait_for()
    page.wait_for_load_state('networkidle')
    assert markers(page)==seen
    assert page.locator(MAP).evaluate_all("els=>els.every(e=>e.textContent.split('已訪').length<3)")
    push(page,'#city-map-toggle')
    push(page,'#city-map-close')
    assert page.locator('#city-map').is_hidden()
    hit(page,'#scene-fullscreen')
    if all_places:
        # A return from the landing page in the same tab reuses the same three checks.
        page.goto(url.rsplit('/',1)[0]+'/index.html')
        page.locator('.first-route').wait_for()
        assert page.locator('.first-route a[data-visited]').count()==3
        assert '三站都逛過了' in page.locator('.first-route').inner_text()
    assert not errors,errors
    page.close()
    print('OK',width,len(seen),'independent entries, local progress after reload',flush=True)


def tap_object(page):
    stage=page.locator('#world')
    box=stage.bounding_box()
    point={'x':box['width']/2,'y':box['height']/2}
    if page.viewport_size['width']<600:
        stage.tap(position=point)
    else:
        stage.click(position=point)
    settle(page)


def drag_object(page):
    # Small incremental movements can each fall under the tap threshold.
    # A continuous drag must look around without toggling a fixture.
    stage=page.locator('#world')
    box=stage.bounding_box()
    x,y=box['x']+box['width']/2,box['y']+box['height']/2
    before=page.locator(USE).inner_text()
    heading=pose(page)['yaw']
    touch=page.viewport_size['width']<600
    if touch:
        session=page.context.new_cdp_session(page)
    for start,sign in [(0,1),(14,-1)]:
        if touch:
            for i in range(15):
                event={'type':'touchMove' if i else 'touchStart',
                       'touchPoints':[{'x':x+start+i*sign,'y':y,'id':7}]}
                session.send('Input.dispatchTouchEvent',event)
            session.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
        else:
            page.mouse.move(x+start,y)
            page.mouse.down()
            page.mouse.move(x+start+14*sign,y,steps=14)
            page.mouse.up()
        settle(page)
        angle=abs(pose(page)['yaw']-heading)
        assert (.05<angle<.135 if sign==1 else angle<.015),(sign,angle)
        assert page.locator(USE).inner_text()==before
    if touch:
        session.detach()


def stations(browser,url,width,dest):
    errors=[]
    page=new_page(browser,url,width,errors,2 if width==390 else 1)
    for key,offset in [('metro-centre',2),('metro-campus',3)]:
        choose(page,key,'metro')
        assert '開始漫步' not in page.locator('.city-title>p').inner_text()
        page.locator('#viewer').scroll_into_view_if_needed()
        if key=='metro-campus':
            push(page,'#scene-fullscreen')
            page.wait_for_function("!!document.fullscreenElement||!!document.querySelector('.scene-expanded')")
            settle(page)
        for j in range(offset-1):
            follow(page)
        for i,kind in enumerate(['Office','Ticket','Reader','Board']):
            follow(page)
            verb=page.locator(USE).inner_text()
            assert page.locator(USE).get_attribute('data-equipment').endswith(kind)
            assert page.locator(NOTE).is_visible() and page.locator(NOTE).inner_text()
            if i==0:
                drag_object(page)
            here=pose(page)
            before=page.locator(NOTE).inner_text()
            assert page.locator(NOTE).evaluate('el=>el.classList.contains("arrived")'), (key,kind,before)
            if width<600:
                assert page.locator(GUIDE).get_attribute('aria-label').startswith('下一步')
                assert page.locator(USE).get_attribute('aria-label').startswith('互動')
            visible_controls(page)
            tap_object(page)
            assert page.locator(USE).inner_text()!=verb,(key,kind,verb)
            assert pose(page)==here
            assert before==page.locator(NOTE).inner_text()
            hit(page,NOTE)
            screen(page,dest,key+'-'+kind)
            tap_object(page)
            assert page.locator(USE).inner_text()==verb
            if i==0:
                # Move with physical key events. A step can't cross the
                # counter, even when the user sprints at the operator.
                canvas=page.locator('#world')
                canvas.focus()
                page.keyboard.press('w')
                page.keyboard.down('w')
                page.wait_for_timeout(1260)
                page.keyboard.up('w')
                settle(page)
                distance=pose(page)['z']-here['z']
                assert .69<distance<1.092,(key,distance)
                screen(page,dest,key+'-barrier')
                assert not page.locator(NOTE).evaluate('el=>el.classList.contains("arrived")')
                print(key,'counter advance',round(distance,3),flush=True)
        if key=='metro-campus':
            push(page,'#scene-fullscreen')
            page.wait_for_function("!document.fullscreenElement&&!document.querySelector('.scene-expanded')")
        plaza(page)
    choose(page,'hospital','clinic')
    for _ in range(3):
        follow(page)
    assert 'B11' in page.locator(USE).inner_text()
    exercise(page,'checkIn')
    assert 'B11' in page.locator(USE).inner_text()
    screen(page,dest,'ticket')
    follow(page)
    screen(page,dest,'queue')
    plaza(page)
    assert not errors,errors
    page.close()
    print('OK',width,'8 devices, 2 operator collisions, B11',flush=True)


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--width',type=int,default=390)
    parser.add_argument('--captures',type=Path)
    parser.add_argument('--only',choices=['map','stations'])
    parser.add_argument('--quick',action='store_true')
    args=parser.parse_args()
    flags=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']
    with server() as base,sync_playwright() as driver:
        with driver.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'),args=flags) as browser:
            if args.only!='stations':
                first_screen(browser,base,args.width,args.captures,not args.quick)
            if args.only!='map':
                stations(browser,base,args.width,args.captures)
