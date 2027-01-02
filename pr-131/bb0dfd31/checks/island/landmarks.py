"""Walk a block at street level and match the facades to both public maps.

Example: python checks/island/landmarks.py --width 390 --out /tmp/wayfinding
Pass --url to repeat against Pages. Restores a saved street position once;
all subsequent movement uses the keyboard or the on-screen arrow buttons.
Use --webkit to verify idle frames with Playwright WebKit. Requires Pillow.
"""
import argparse
from contextlib import nullcontext
import json
from pathlib import Path
import shutil

from PIL import Image, ImageChops, ImageStat

from browser import new_page, pose, server, settle, sync_playwright, visible_controls
from campus import press, save, view
from crossings import INSTRUMENT


def check_scene(p, path, *, doorway=False):
    # Labels can still be visible over a cleared GL buffer. Check the actual
    # composited view and use the median to ignore small, bright HUD buttons.
    box = p.locator('#world').bounding_box()
    x, y, w, h = (box[k] for k in ('x', 'y', 'width', 'height'))
    with Image.open(path) as image:
        scale = image.width / p.viewport_size['width']
        # The library preview is a solid, dark door. Once the nearby room
        # loads the same fixed view must show the lit floor and shelves.
        bounds = (.32, .456, .68, .654) if doorway else (.22, .34, .78, .59)
        left, top, right, bottom = bounds
        center = image.crop(tuple(round(n * scale) for n in
                                  (x + left*w, y + top*h, x + right*w, y + bottom*h)))
        stats = ImageStat.Stat(center.convert('L'))
    level, contrast = stats.median[0], round(stats.stddev[0], 2)
    if doorway:
        assert level > 60 and contrast > 15, ('library preview still visible', path.name, level, contrast)
    else:
        assert level > 12 and contrast > 6, (path.name, level, contrast)
    return dict(median=level, contrast=contrast)


def walk(browser, url, width, out, software):
    mobile = width < 600
    webkit = browser.browser_type.name == 'webkit'
    errors = []
    start = dict(mode='walk', room='', x=-44.48, z=44.75, yaw=-1.194, pitch=.115, elevation=0)
    init = "sessionStorage.setItem('knowledge-city-place-v1',JSON.stringify("+json.dumps(start)+"));"
    p = new_page(browser, url, width, errors, 2 if width == 390 else 1, INSTRUMENT + init,
                 height={320:568, 390:844}.get(width, 900))
    p.set_default_timeout(35000)
    view(p)
    data = dict(url=p.url, version=p.locator('#island-version').get_attribute('href'),
                width=width, engine=browser.browser_type.name, browser=browser.version, touch=mobile,
                movement='keyboard' if not mobile else 'mouse' if webkit else 'touch',
                physical=False, software=software, errors=errors)
    fire = '.sky-tag[data-id="fire-station"]'
    mini = '#nearby-map'
    out.mkdir(parents=True, exist_ok=True)

    def capture(key):
        settle(p)
        save(p, out, key)
        info = p.evaluate("""()=>{
          const tags=[...document.querySelectorAll('.sky-tag')].filter(t=>t.offsetWidth);
          const inset=document.querySelector('#nearby-map'),bad=[];
          const list=[...document.querySelectorAll('#viewer button,.trail-pin')].filter(t=>t.offsetWidth);
          for(const tag of tags){
            const a=tag.getBoundingClientRect();
            if(a.left<0||a.right>innerWidth+1||a.top<0)bad.push(tag.dataset.id+' clipped');
            for(const b of list){
              const r=b.getBoundingClientRect();
              if(Math.min(r.right,a.right)-Math.max(r.left,a.left)>1 &&
                 Math.min(r.bottom,a.bottom)-Math.max(r.top,a.top)>1)
                bad.push([tag.dataset.id,b.id||b.dataset.id||b.className]);
            }
            list.push(tag);
          }
          const frame=inset.getBoundingClientRect();
          for(const text of inset.querySelectorAll('text')){
            const r=text.getBoundingClientRect();
            if(r.width&&(r.top<frame.top-1||r.left<frame.left-1||r.right>frame.right+1||r.bottom>frame.bottom+1))
              bad.push(text.textContent+' outside map');
          }
          return {bad,tags:tags.map(t=>[t.dataset.id,t.innerText.trim()]),
             focus:inset.dataset.id,title:inset.querySelector('span').innerText,
             names:[...inset.querySelectorAll('text')].filter(t=>t.getClientRects().length).map(t=>t.textContent),
             expanded:inset.ariaExpanded,visible:!!inset.offsetWidth};
        }""")
        info['position'] = pose(p)
        data[key] = info
        if key in ('street', 'far', 'held', 'closer', 'back', 'windowed', 'library-door', 'inside', 'overview'):
            info['paint'] = check_scene(p, out / f'{width}-{key}.png')
        if key == 'library-door':
            info['entrance'] = check_scene(p, out / f'{width}-{key}.png', doorway=True)
        print(width, key, info['tags'], info['focus'], info['names'], flush=True)
        assert not info['bad'], info
        visible_controls(p)
        return info

    def move(key, target, *, via=()):
        if mobile:
            rect = p.locator('.pad [data-key="'+key+'"]').bounding_box()
            x, y = rect['x'] + rect['width']/2, rect['y'] + rect['height']/2
            if webkit:  # No CDP in WebKit. Hold the same arrow with a pointer.
                p.mouse.move(x, y)
                p.mouse.down()
            else:
                cdp = p.context.new_cdp_session(p)
                cdp.send('Input.dispatchTouchEvent', dict(type='touchStart', touchPoints=[dict(x=x, y=y)]))
        else:
            p.locator('#world').focus()
            p.keyboard.down('w' if key=='up' else 's')
        try:
            for destination in via:
                p.locator(mini+'[data-id="'+destination+'"]').wait_for(timeout=24000)
            p.locator(fire + target).wait_for(timeout=24000)
        finally:
            if webkit and mobile:
                p.mouse.up()
            elif mobile:
                cdp.send('Input.dispatchTouchEvent', dict(type='touchEnd',touchPoints=[]))
                cdp.detach()
            else:
                p.keyboard.up('w' if key=='up' else 's')
        settle(p)

    try:
        p.locator(mini).wait_for()
        capture('street')
        if width==320:
            assert p.locator(mini+' svg').is_hidden()
            press(p,mini)
            p.locator(mini+' svg').wait_for()
            capture('compact-open')
            press(p,mini)
            p.locator(mini+' svg').wait_for(state='hidden')
        press(p, '#scene-fullscreen')
        p.locator('#scene-fullscreen[aria-pressed=true]').wait_for()
        p.locator(fire+':not([data-name]):visible').wait_for()
        far = capture('far')
        assert ['fire-station',''] in far['tags'] and far['focus']=='fire-station', far
        if webkit:
            p.wait_for_timeout(1000)  # Stay idle with no control to trigger a redraw.
            capture('held')
        press(p, mini)
        p.locator(mini+'[aria-expanded=true]').wait_for()
        opened = capture('nearby')
        assert '消防局' in opened['names'] and '警察局' in opened['names'], opened
        if mobile:
            press(p, mini)
        else:
            p.keyboard.press('Escape')
        p.locator(mini+'[aria-expanded=false]').wait_for()
        # The street label can be read while still on the police side
        # of the lookout. Keep walking to the fire side before asserting
        # that both the heading and the on-foot inset belong to the station.
        move('up','[data-name]:visible',via=('police-station','fire-station'))
        close=capture('closer')
        assert ['fire-station','消防局'] in close['tags'], close
        assert close['position']['x']>start['x']+2.5 and close['title']=='消防局', close
        move('down',':not([data-name]):visible')
        back=capture('back')
        assert ['fire-station',''] in back['tags'] and back['position']['x']<close['position']['x']-1.5, back
        if webkit:
            press(p, '#scene-fullscreen')
            p.locator('#scene-fullscreen[aria-pressed=false]').wait_for()
            view(p)
            capture('windowed')
            press(p, '#scene-fullscreen')
            p.locator('#scene-fullscreen[aria-pressed=true]').wait_for()
        press(p, '#city-map-toggle')
        p.locator('#city-map').wait_for()
        assert p.locator(mini).is_hidden()
        assert not p.locator('.sky-tag:visible').count()
        data['directory']=p.evaluate("""async()=>{
          const {waymarks}=await import('./city/landmarks.js');
          return waymarks.map(d=>{
            const item=document.querySelector('#city-map-content [data-place-id="'+d.id+'"]');
            return [d.name,item?.innerText.trim(),item?.querySelector('svg path')?.getAttribute('d')===d.path,
              item?.style.getPropertyValue('--badge')===d.color,item?.scrollWidth<=item?.clientWidth+1];
          });
        }""")
        for name,title,*checks in data['directory']:
            assert title and name in title and all(checks),(name,title,checks)
        save(p,out,'map')
        if width==390 and not software:
            press(p,'#city-map-content [data-place-id=shopping-centre]')
            p.locator(mini+'[data-id=shopping-centre]').wait_for()
            press(p,mini)
            p.locator(mini+'[aria-expanded=true]').wait_for()
            shops=capture('shops')
            assert {'購物中心','電影院','服飾店'} <= set(shops['names']),shops
            press(p,'#city-map-toggle')
            press(p,'#city-map-content [data-place-id=cinema]')
            p.locator('#building-visit').wait_for()
            p.locator(mini).wait_for(state='hidden')
            cinema=capture('cinema')
            assert not cinema['tags'] and not cinema['visible']
            press(p,'#city-map-toggle')
        destination='#city-map-content [data-place-id=library]'
        p.locator(destination).scroll_into_view_if_needed()
        settle(p)
        save(p,out,'map-library')
        press(p,destination)
        p.wait_for_function("""()=>performance.getEntriesByName('island:residency').at(-1)
          ?.detail.some(r=>r.id==='library'&&r.lod==='near')""")
        p.locator('#building-visit').wait_for()
        capture('library-door')
        press(p,'#building-visit')
        p.wait_for_function("""()=>document.querySelector('#building-visit').innerText.includes('取')
             || document.querySelector('#building-use')?.offsetWidth>0""",timeout=25000)
        p.wait_for_function("()=>!document.querySelector('#nearby-map').offsetWidth",timeout=15000)
        inside=capture('inside')
        assert not inside['tags'] and not inside['visible'],inside
        press(p,'#plaza')
        p.locator('#markers').wait_for()
        p.wait_for_function("()=>!performance.getEntriesByName('island:residency').at(-1).detail.some(r=>r.lod==='near')")
        assert p.locator('#markers [data-go] svg').count()==6
        assert p.locator('#markers [data-go="green-roof"] svg').count()==1
        assert p.locator('#markers [data-go="library"] svg').count()==1
        overview=capture('overview')
        assert not overview['tags'] and not overview['visible'], overview
        data['gl']=p.evaluate('assets')
        if not software:
            assert data['gl']['sheets']==1 and data['gl']['signs'] and not data['gl']['maps'],data['gl']
        assert not errors,errors
        data['pass']=True
        print('PASS',width,len(data['directory']),data['gl'],flush=True)
    except Exception:
        save(p,out,'error')
        raise
    finally:
        (out/f'{width}-landmarks.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
        p.context.close()


def direct_library(browser, url, width, out):
    """Visit the legacy door URL cold. A map arrival might already have a warm canvas."""
    errors = []
    out.mkdir(parents=True, exist_ok=True)
    p = new_page(browser, url.split('?')[0]+'?place=library', width, errors,
                 2 if width == 390 else 1, height={320:568, 390:844}.get(width, 900))
    p.set_default_timeout(45000)
    frames = {}
    centers = {}
    data = dict(engine=browser.browser_type.name, browser=browser.version, width=width,
                url=p.url, version=p.locator('#island-version').get_attribute('href'),
                physical=False, frames=frames, errors=errors)

    def shot(name):
        settle(p)
        tag = 'link-' + name
        save(p, out, tag)
        path = out / f'{width}-{tag}.png'
        frames[name] = check_scene(p, path, doorway=True)
        # Compare only the building, excluding HUD labels and the compass.
        with Image.open(path) as image:
            w, h = image.size
            centers[name] = image.crop((.3*w, .4*h, .7*w, .64*h)).convert('L')
        if 'idle' in centers:
            diff = ImageChops.difference(centers[name], centers['idle'])
            frames[name]['change'] = round(ImageStat.Stat(diff).mean[0], 2)
        print(width, tag, frames[name], flush=True)

    try:
        p.locator('#building-visit').wait_for()
        view(p)
        press(p, '#scene-fullscreen')
        p.locator('#scene-fullscreen[aria-pressed=true]').wait_for()
        settle(p)
        shot('door')
        p.wait_for_timeout(1000)
        shot('idle')
        box = p.locator('#world').bounding_box()
        x, y = box['x'] + box['width']*.5, box['y'] + box['height']*.46
        for start, end, name in [(x, x+26, 'look'), (x+26, x, 'return')]:
            p.mouse.move(start, y)
            p.mouse.down()
            p.mouse.move(end, y, steps=4)
            p.mouse.up()
            shot(name)
        assert frames['look']['change'] > 5, ('view did not turn', frames)
        assert frames['return']['change'] < frames['look']['change']*.5, ('view did not return', frames)
        for expanded in ('true', 'false'):
            press(p, '#nearby-map')
            p.locator(f'#nearby-map[aria-expanded={expanded}]').wait_for()
            shot('open' if expanded=='true' else 'closed')
        assert not errors, errors
        data['pass'] = True
    finally:
        (out / f'{width}-library-link.json').write_text(json.dumps(data, ensure_ascii=False, indent=2)+'\n')
        p.context.close()


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--width',type=int,default=390)
    parser.add_argument('--out',type=Path,required=True)
    mode=parser.add_mutually_exclusive_group()
    mode.add_argument('--software',action='store_true')
    mode.add_argument('--webkit',action='store_true')
    parser.add_argument('--library-link', action='store_true', help='Check a cold direct link instead of the map route')
    parser.add_argument('--url')
    args=parser.parse_args()
    flags=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']
    if args.software:
        flags.append('--disable-webgl')
    with (nullcontext(args.url) if args.url else server()) as site,sync_playwright() as pw:
        with (pw.webkit.launch() if args.webkit else
              pw.chromium.launch(executable_path=shutil.which('chromium'),args=flags)) as b:
            if args.library_link:
                direct_library(b,site,args.width,args.out)
            else:
                walk(b,site,args.width,args.out,args.software)
