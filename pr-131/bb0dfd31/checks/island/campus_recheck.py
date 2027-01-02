"""First screen, walk and verify all six follow-ups on the published campus route."""
from argparse import ArgumentParser
from contextlib import nullcontext
import os
from pathlib import Path
import shutil
from browser import (new_page, settle, GUIDE, USE, act, follow, plaza, visible_controls, pose,
                     server, sync_playwright)
from campus import at, close, press, save, title, touch, view
from rooms import wait_area
from visitor import hit

OBS = '#city-place-toggle'
PANEL = '#city-place-controls'
NOTE = '#campus-wayfinding'


def ready(p, block):
    p.wait_for_function("""id=>performance.getEntriesByName('island:residency').at(-1)
      ?.detail.some(t=>t.lod==='near'&&t.id===id) && document.querySelector('#street-load').hidden
      && !document.querySelector('#viewer[data-glide]')""",
                        arg=block, timeout=60000)
    settle(p)


def jump(p, place):
    press(p, '#city-map-toggle')
    press(p, f'#city-map-content [data-place-id="{place}"]')


def layout(p, buttons, drawer=False):
    for sel in buttons:
        hit(p, sel)
    # Check the text and the keycap have separate columns at the actual font
    # size. Include the top and bottom edges in the drawer collision test.
    bounds = p.evaluate("""({buttons,drawer})=>{
        const panel=document.querySelector('#city-place-controls').getBoundingClientRect();
        return buttons.map(sel=>{
          const e=document.querySelector(sel),r=e.getBoundingClientRect();
          const range=document.createRange();range.selectNodeContents(e);
          const b=range.getBoundingClientRect(),sty=getComputedStyle(e,'::after');
          const gap=r.right-parseFloat(getComputedStyle(e).paddingRight)-parseFloat(sty.width)-b.right;
          const overlap=drawer&&r.left<panel.right&&r.right>panel.left&&r.top<panel.bottom&&r.bottom>panel.top;
          return [sel, b.left>=r.left&&b.right<=r.right&&b.top>=r.top&&b.bottom<=r.bottom,
            e.scrollWidth<=e.clientWidth,overlap,sty.content,gap]
        });
    }""", {'buttons': buttons, 'drawer': drawer})
    for key, inside, fits, overlap, cap, gap in bounds:
        assert inside and fits and not overlap, bounds
        if not touch(p):
            assert cap == ('"F"' if key == GUIDE else '"E"') and gap >= 10, bounds
    return bounds


def from_panel(p, dest, tag, *, keyboard=False):
    g = p.locator
    label = g(GUIDE).inner_text()
    press(p, OBS)
    settle(p)
    assert g(PANEL).is_visible()
    extra = USE if g(USE).is_visible() else '#rail-direction'
    print(tag, layout(p, [GUIDE, extra], True), flush=True)
    save(p, dest, tag)
    if touch(p):
        g(GUIDE).tap()
    elif keyboard:
        p.keyboard.press('f')
    else:
        g(GUIDE).click()
    g(PANEL).wait_for(state='hidden')
    p.wait_for_function("""s=>!document.querySelector('#building-visit').hidden&&
       ![s,'停下來','靠近走道再試'].includes(document.querySelector('#building-visit').innerText)""",
                        arg=label, timeout=45000)
    settle(p)


def rotate_with_loan(p, dest):
    """Hit the actual C03 card, not the entrance button above it, after rotating."""
    g = p.locator
    fullscreen = '#scene-fullscreen'
    initial = p.viewport_size
    width = initial['width']
    entry = pose(p)
    press(p, fullscreen)
    g(fullscreen + "[aria-pressed='true']").wait_for()
    press(p, OBS)
    settle(p)
    assert g(PANEL).is_visible()
    p.set_viewport_size({'width': 568 if width == 320 else 844, 'height': width})
    settle(p)
    for selector in (GUIDE, USE, '#plaza', fullscreen, OBS, '#return-to-entry',
                     '#city-map-toggle', '.pad button:first-child', '.pad button:last-child'):
        hit(p, selector)
    assert g(PANEL).evaluate("el=>el.scrollWidth<=el.clientWidth")
    save(p, dest, 'landscape-guide')
    g(USE).tap()
    title(p)
    close(p)
    p.set_viewport_size(initial)
    settle(p)
    if g(PANEL).is_visible():
        press(p, PANEL + ' button[aria-label="關閉觀察選單"]')
    press(p, fullscreen)
    g(fullscreen + "[aria-pressed='true']").wait_for(state='hidden')
    view(p)
    assert pose(p) == entry
    print('PASS', width, 'rotate, read C03, restore', flush=True)


def tour(browser, url, width, dest):
    errors = []
    p = new_page(browser, url, width, errors, 2 if width == 390 else 1)
    g = p.locator
    try:
        if width == 1920:
            p.set_viewport_size({'width': width, 'height': 1080})
        p.wait_for_load_state('networkidle')
        assert p.evaluate('scrollY===0&&document.documentElement.scrollWidth<=innerWidth')
        assert p.evaluate('live.cls') < .01
        hit(p, '#campus-shortcut')
        assert g('#city-map').is_hidden()
        save(p, dest, 'plaza-campus')
        press(p, '#campus-shortcut')
        at(p, 0)
        ready(p,'metro')
        assert 'metro-campus' in p.url
        assert g('#city-map').is_hidden()
        assert '步行到學校' in g(NOTE).inner_text()
        hit(p, NOTE)
        layout(p, [GUIDE, '#rail-direction'])
        assert p.evaluate("""()=>{
          const r=document.querySelector('#campus-wayfinding').getBoundingClientRect();
          return ['#walking-cue','#walk-next'].every(id=>{
            const e=document.querySelector(id);
            const t=document.createRange();t.selectNodeContents(e);const text=t.getBoundingClientRect();
            return text.height>12&&text.left-r.left>=10&&text.right<r.right&&text.top>r.top&&
              text.bottom<r.bottom&&text.bottom<=innerHeight&&e.scrollWidth<=e.clientWidth+1;
          });
        }""")
        save(p, dest, 'm2-arrival')
        print('M2', width, g(NOTE).inner_text(), flush=True)
        # Hold real module requests at their normal URLs, then let the
        # original response complete. No replacement body or mock geometry.
        for block, place, name in [('farm','garden','番茄田'), ('school','school','學校'),
                                   ('library','library','圖書館')]:
            held=[]
            pattern=f'**/architecture/{block}.js*'
            p.route(pattern, lambda route: held.append(route))
            jump(p,place)
            g('#street-load.pending').wait_for(state='visible')
            assert name in g('#street-load').inner_text()
            assert g('#world').evaluate("el=>getComputedStyle(el).opacity==='1'&&el.getAttribute('aria-busy')==='true'")
            assert g('#street-load').evaluate('el=>el.getBoundingClientRect().height>=42')
            before=g('#viewer').bounding_box()
            save(p,dest,block+'-loading')
            assert len(held)==1, (pattern,held)
            held[0].continue_()
            ready(p,block)
            p.unroute(pattern)
            assert g('#world').evaluate("el=>getComputedStyle(el).opacity==='1'&&el.getAttribute('aria-busy')==='false'")
            after=g('#viewer').bounding_box()
            assert all(abs(after[k]-before[k])<1 for k in ['width','height','x','y']), (before,after)
            visible_controls(p)
            save(p,dest,block+'-ready')
            print('slow import',block,after,flush=True)
        at(p,2)
        entry=pose(p)
        layout(p,[GUIDE,'#rail-direction'])
        press(p,OBS)
        press(p,'#building-view')
        settle(p)
        assert '戶外閱覽角' in g(NOTE).inner_text()
        save(p,dest,'library-outside')
        press(p,'#building-roof')
        settle(p)
        assert '館內閱覽席' in g(NOTE).inner_text()
        save(p,dest,'library-inside')
        press(p,'#building-resume')
        settle(p)
        assert pose(p)==entry
        from_panel(p,dest,'guide-with-map',keyboard=True)
        assert g(USE).get_attribute('data-equipment')=='bookQuery'
        act(p,'e')
        follow(p);follow(p)
        assert g(USE).get_attribute('data-equipment')=='scanLoan'
        act(p,'e')
        g('[data-equipment="studyC03"]').wait_for()
        assert '讀借來的 C03' in g(USE).inner_text()
        layout(p,[GUIDE,USE])
        save(p,dest,'borrowed')
        if touch(p):
            rotate_with_loan(p, dest)
        from_panel(p,dest,'loan-with-guide')
        assert g(USE).get_attribute('data-equipment')=='libraryShade'
        follow(p);act(p,'e')
        g('[data-equipment="sortBooks"]').wait_for()
        follow(p)
        plaza(p)
        press(p,'#markers [data-go="museum"]')
        wait_area(p,'museum')
        view(p)
        save(p,dest,'museum')
        press(p,'#return-to-entry')
        g('#near-action').wait_for()
        settle(p)
        pos=pose(p)
        assert not pos['room'] and pos['z']>=5.6, pos
        assert '博物館・門口外' in g('#location').inner_text()
        assert '博物館門外' in g(NOTE).inner_text()
        assert '進入博物館'==g('#near-action').inner_text()
        visible_controls(p)
        save(p,dest,'museum-outside')
        press(p,'#near-action')
        wait_area(p,'museum')
        assert pose(p)['room']=='museum'
        plaza(p)
        assert p.evaluate("performance.getEntriesByType('navigation').length===1")
        assert not errors,errors
        print('PASS campus revision',width,p.url,g('#island-version').inner_text(),flush=True)
    except Exception:
        print('FAILED',width,p.url,errors, g('#location').inner_text(),g(NOTE).inner_text(),
              g('#street-load').inner_text(),g(GUIDE).inner_text(),g(USE).inner_text(),flush=True)
        save(p,dest,'failure')
        raise
    finally:
        p.close()


if __name__=='__main__':
    parser=ArgumentParser(description=__doc__)
    parser.add_argument('--width',type=int,default=390)
    parser.add_argument('--url')
    parser.add_argument('--captures',type=Path)
    opts=parser.parse_args()
    with (nullcontext(opts.url) if opts.url else server()) as address,sync_playwright() as pw:
        flags=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'),
                                headless=True,args=flags) as browser:
            tour(browser,address,opts.width,opts.captures)
