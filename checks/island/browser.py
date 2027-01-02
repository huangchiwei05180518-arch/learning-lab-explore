"""Local integration and transfer checks. Run from any directory with Playwright installed."""
from __future__ import annotations

import argparse
import contextlib
import gzip
import http.server
import json
import mimetypes
import os
from pathlib import Path
import shutil
import subprocess
import threading
from urllib.parse import unquote, urlsplit

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
PREFIX = '/learning-lab-explore/'
RESOURCE = 'island:residency'
GUIDE = '#building-visit'
USE = '#building-use'
ROOMS = ('physics','museum','art-gallery')
STREETS = {'fire':'fire-station','mall':'shopping-centre','civic':'police-station','market':'market',
           'air':'aviation-terminal','port':'passenger-pier','clinic':'hospital','farm':'garden',
           'grid':'power-hall','wafer':'wafer-hall','metro':'metro-centre','rail':'island-station',
           'shuttle':'shuttle-old','rail-shuttle':'island-station',
           'school':'school','library':'library','gym':'sports','sky':'observatory',
           **{id:id for id in ROOMS}}


class LocalPages(http.server.BaseHTTPRequestHandler):
    """Apply the same deterministic gzip-6 budget to every branch."""
    def do_GET(self):
        name = unquote(urlsplit(self.path).path)
        if name == '/favicon.ico':
            self.send_response(204)
            self.end_headers()
            return
        path = (ROOT / name.removeprefix(PREFIX)).resolve()
        if (not name.startswith(PREFIX) or not path.is_relative_to(ROOT)
            or any(p.startswith('.') for p in path.relative_to(ROOT).parts)
            or not path.is_file()):
            self.send_error(404)
            return
        body = path.read_bytes()
        mime = mimetypes.guess_type(path)[0] or 'application/octet-stream'
        self.send_response(200)
        self.send_header('Content-Type', mime)
        if path.suffix in {'.js', '.mjs', '.html', '.css', '.svg', '.json'}:
            body = gzip.compress(body, compresslevel=6, mtime=0)
            self.send_header('Content-Encoding', 'gzip')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        try:
            self.wfile.write(body)
        except (ConnectionResetError, BrokenPipeError):
            pass  # browser abandoned the request

    def log_message(self, *args):
        pass


@contextlib.contextmanager
def server():
    with http.server.ThreadingHTTPServer(('127.0.0.1', 0), LocalPages) as httpd:
        thread = threading.Thread(target=httpd.serve_forever, daemon=True)
        thread.start()
        try:
            yield f'http://127.0.0.1:{httpd.server_port}{PREFIX}knowledge-city.html'
        finally:
            httpd.shutdown()
            thread.join()


# Count actual driver allocations and deletes as well as model bytes. Do not
# retain the objects. The production page is unmodified.
PROBE = """{
  const live=window.live={Buffer:0,Texture:0,sounds:0,frames:[],cls:0};
  const gl=WebGL2RenderingContext.prototype;
  for(const kind of ['Texture','Buffer'])for(const verb of ['create','delete']){
    const name=verb+kind,fn=gl[name];
    gl[name]=function(...args){
      const result=fn.apply(this,args);
      if(this.canvas.id==='world')live[kind]+=(verb==='create'?1:-1);
      return result;
    };
  }
  const audio=window.AudioContext;
  if(audio)window.AudioContext=class extends audio{
    constructor(...a){super(...a);live.sounds++}
    close(){live.sounds--;return super.close()}
  };
  if(PerformanceObserver.supportedEntryTypes.includes('layout-shift')){
    new PerformanceObserver(list=>{
      for(const r of list.getEntries())if(!r.hadRecentInput)live.cls+=r.value;
    }).observe({type:'layout-shift',buffered:true});
  }
  performance.setResourceTimingBufferSize(1500);
}"""


def new_page(browser, url, width, errors, dpr=1, init='', *, height=844, touch=None):
    if touch is None: touch=width<600
    page = browser.new_page(viewport={'width': width, 'height': height}, device_scale_factor=dpr,
                            is_mobile=touch, has_touch=touch, locale='zh-TW')
    page.set_default_timeout(20000)
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('response', lambda r: errors.append(f'{r.status} {r.url}') if r.status >= 400 else None)
    page.on('console', lambda m: errors.append(m.text[:500]) if m.type == 'error' else None)
    page.add_init_script(PROBE + init)
    page.goto(url, wait_until='domcontentloaded')
    page.locator('#world').wait_for(state='visible')
    page.wait_for_function("performance.getEntriesByName('island:residency').length>0")
    page.evaluate('document.fonts.ready')
    return page


def choose(page, place, block=None):
    if page.locator('#city-map').is_hidden():
        page.locator('#city-map-toggle').click()
    page.locator(f'#city-map-content [data-place-id="{place}"]').click()
    page.wait_for_function("!document.querySelector('#viewer[data-glide]')",timeout=80000)
    if block=='shuttle' and place=='island-station':
        transfer(page)
    if block:
        page.wait_for_function("""id=>performance.getEntriesByName('island:residency').at(-1)
            ?.detail.some(r=>r.id===id&&r.lod==='near')""", arg=block)
        if block not in ROOMS:
            page.locator(GUIDE).wait_for(state='visible')
    settle(page)


def retry_in_place(page, retry):
    """Recovery must not recreate the page, reset the pose or exit fullscreen."""
    origin = page.evaluate('performance.timeOrigin')
    here = pose(page)
    full = page.locator('#scene-fullscreen')
    previous = full.get_attribute('aria-pressed')
    assert retry.inner_text() == '原地重試'
    assert '重試載入室內' not in page.locator('#walking-cue').inner_text()
    if page.evaluate('navigator.maxTouchPoints'):
        retry.tap()
    else:
        retry.press('Enter')
    page.locator('#street-load').wait_for(state='hidden')
    assert page.evaluate('performance.timeOrigin') == origin
    assert full.get_attribute('aria-pressed') == previous
    assert pose(page) == here


def choose_walk(page, destination, switch=USE):
    """E or the same touch target changes the itinerary, only F moves."""
    control = page.locator(switch)
    guide = page.locator(GUIDE)
    assert control.get_attribute('aria-keyshortcuts') == 'E'
    assert guide.inner_text() != destination
    before = pose(page)
    if page.evaluate("matchMedia('(pointer:coarse)').matches"):
        control.tap()
    else:
        page.locator('#world').focus()
        page.keyboard.press('e')
    settle(page)
    assert pose(page) == before
    assert guide.inner_text() == destination, (destination, guide.inner_text())
    assert guide.get_attribute('aria-keyshortcuts') == 'F'
    act(page, 'f')


def transfer(page):
    page.locator(USE+'[data-equipment=toShuttle]').wait_for()
    choose_walk(page, '往接駁站')
    page.wait_for_function("""()=>{
      const b=document.querySelector('#building-visit');
      return !b.hidden&&b.innerText==='進休息棚';
    }""", timeout=40000)
    settle(page)
    check_arrival(page,'shuttle','往接駁站')


def arrive(page, place, block):
    if place == 'market':
        choose(page,'clothing-shop','mall')
        assert page.locator(USE).get_attribute('data-equipment')=='marketWalk'
        choose_walk(page, '沿街去市場')
        page.wait_for_function("document.querySelector('#building-visit').innerText==='到入口取籃'")
        assert '?place=clothing-shop' in page.url
        settle(page)
    else:
        choose(page,place,block)


def settle(page):
    page.evaluate("new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))")


def plaza(page):
    page.locator('#plaza').click()
    page.wait_for_function("""()=>document.querySelector('#location').innerText==='中央廣場'
      && !document.querySelector('#viewer[data-glide]')
      && !performance.getEntriesByName('island:residency').at(-1)?.detail.some(r=>r.lod==='near')""")
    settle(page)


def resources(page):
    return page.evaluate("""()=>[...performance.getEntriesByType('navigation'),
      ...performance.getEntriesByType('resource')].filter(r=>r.name.startsWith(location.origin+'/learning-lab-explore/'))
      .map(r=>({url:r.name.split('/learning-lab-explore/')[1],decoded:r.decodedBodySize,encoded:r.encodedBodySize}))""")


def transferred(files):
    assert all(r['encoded'] for r in files), [r for r in files if not r['encoded']]
    return {'requests': len(files), 'gzip': sum(r['encoded'] for r in files),
            'decoded': sum(r['decoded'] for r in files)}


def check_budget(browser, url, width, dpr=1, only=None):
    errors = []
    for route, place in STREETS.items():
        block = 'shuttle' if route=='rail-shuttle' else route
        if only and place not in only:
            continue
        page = new_page(browser, url, width, errors, dpr)
        page.wait_for_load_state('networkidle')
        limits = page.evaluate("import('./city/architecture/resources.js').then(m=>m.limits)")
        baseline = resources(page)
        start = transferred(baseline)
        assert start['gzip'] <= limits['initial'], start
        # The shared drawing kit is imported by the exhibition court. Street
        # silhouettes need the stop roofs. Bound these two dependencies by
        # their pre-packing decoded sizes and disallow duplicate versions.
        for name, size in [('studio', 5496), ('shuttle-crowns', 7264)]:
            used = [r for r in baseline if r['url'].split('?')[0].replace('.min.js','.js')
                    == 'city/architecture/'+name+'.js']
            assert len(used)<=1 and all(r['decoded']<=size for r in used), used
        terminal_inside = ('/air-interior.', '/air-fittings.', '/air-gallery.', '/cloud-garden.')
        assert not any('/terminal-batches.' in r['url'] or '/air-hall.' in r['url']
                       or any(part in r['url'] for part in terminal_inside) for r in baseline)
        assert not any('/firehouse.js' in r['url'] or '/mall.js' in r['url']
                       or '/civic.js' in r['url'] or '/market.js' in r['url']
                       or '/campus-room.js' in r['url'] or '/terminal.' in r['url'] or '/harbour.js' in r['url']
                       or '/clinic.js' in r['url'] or '/farm.js' in r['url']
                       or '/gallery-shell.js' in r['url'] or '/power-studio.js' in r['url']
                       or '/wafer-studio.js' in r['url'] or '/metro-studio.js' in r['url']
                       or '/metro-stop.js' in r['url'] or '/metro-train.js' in r['url']
                       or '/station-studio.js' in r['url'] or '/station-coach.js' in r['url']
                       or '/school.js' in r['url'] or '/library.js' in r['url'] or '/gym.js' in r['url']
                       or '/sports-world.mjs' in r['url'] or '/sports-hall/v2/geometry.mjs' in r['url']
                       or '/campus-fit.js' in r['url'] or '/sky-studio.' in r['url']
                       or '/taiwan-sky' in r['url'] or '/sky-ground.min' in r['url'] or '/orrery/' in r['url']
                       or '/sky-study.min' in r['url'] or '/astronomy-sky-' in r['url'] or '/hyg-v41-' in r['url']
                       or '/shuttle-' in r['url'] and r['url'].split('?')[0] not in
                           ('city/architecture/shuttle-plan.js','city/architecture/shuttle-crowns.js')
                       for r in baseline)
        assert not any(r['lod'] == 'near' for r in page.evaluate(
            "performance.getEntriesByName('island:residency').at(-1).detail"))
        before = page.evaluate('live.Texture')
        count = len(baseline)
        for i in range(3):
            # Also measure just the second leg. Keep the entire cold
            # route under the same district cap as a direct visit.
            if route=='rail-shuttle':
                choose(page, place, 'rail')
                split = len(resources(page))
                transfer(page)
            else:
                choose(page, place, block)
            current = resources(page)
            delta = transferred(current[count:])
            if block=='shuttle':
                assert not any(f in r['url'] for f in ('/counties.js','/world-scenes.js','/taichung-districts.js','/changhua-districts.js')
                               for r in current), 'Walking past a stop loaded the regional atlas'
            detail = page.evaluate("performance.getEntriesByName('island:residency').at(-1).detail")
            if block=='air':
                assert not any(part in r['url'] for r in current for part in terminal_inside)
                assert not any(r['id']=='air/inside' for r in detail)
            near = [r for r in detail if r.get('lod') == 'near']
            assert len(near) == 1, detail
            assert sum(r['total'] for r in detail) <= limits['active'], detail
            size = next(r for r in near if r['id'] == block)
            assert size['total'] <= limits['resident'], size
            assert delta['gzip'] <= limits['district'] and delta['decoded'] <= limits['decoded'], delta
            if not i:
                print(json.dumps({'width': width, 'dpr': dpr, 'block': route,
                     'initial': start, 'added': delta, 'resident': size,
                     **({'transfer':transferred(current[split:])} if route=='rail-shuttle' else {}),
                     'files': current[count:]}, ensure_ascii=False), flush=True)
            else:
                assert delta['gzip'] == 0, ('reloaded', current[count:])
            if block == 'mall':
                for door in ['cinema','clothing-shop']:
                    choose(page, door, block)
                    assert not resources(page)[len(current):], 'Shared mall fetched again'
            plaza(page)
            count = len(resources(page))
            probe = page.evaluate('live')
            assert probe['cls'] < .01, ('unexpected layout shift',probe)
            assert probe['Texture'] == before, ('texture leak', before, probe)
            if not i:
                buffers = probe['Buffer']
            assert probe['Buffer'] == buffers, ('buffer leak', buffers, probe)
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        print('three returns', route, 'revisit=0', probe, flush=True)
        page.close()
    assert not errors, errors



def pose(page):
    # Use the site's own navigation-away snapshot so the test also covers resume.
    return page.evaluate("""()=>{
        window.dispatchEvent(new PageTransitionEvent('pagehide'));
        return JSON.parse(sessionStorage.getItem('knowledge-city-place-v1'));
    }""")


def visible_controls(page):
    problems = page.evaluate("""()=>{
        const bad=[];
        if(document.documentElement.scrollWidth>innerWidth)bad.push('horizontal overflow');
        for(const b of document.querySelectorAll('#viewer button')){
            if(!b.getClientRects().length || getComputedStyle(b).visibility==='hidden')continue;
            const r=b.getBoundingClientRect();
            if(!r.width||!r.height)continue;
            const hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
            if(r.left<0||r.right>innerWidth+1||!b.contains(hit))bad.push([b.id||b.textContent.trim(),hit?.id]);
        }
        return bad;
    }""")
    assert not problems, problems


def act(page, key):
    control = page.locator(GUIDE if key == 'f' else USE)
    control.wait_for(state='visible')
    if page.viewport_size['width'] < 600:
        control.tap()
    else:
        page.locator('#world').focus()
        page.keyboard.press(key)


def card(page):
    """The sports hall stays shut until a card is taken and swiped."""
    use = page.locator(USE)
    if use.is_visible() and use.inner_text() in ('領示範號碼牌', '刷卡進場'):
        act(page, 'e')
        settle(page)


def card_in(page, entry, going=False):
    """Pick a game in the foyer: its button leads to the desk, then the gate."""
    button = page.locator(entry)
    for key in ('gymPass', 'gymGate'):
        if not going:
            button.tap() if page.evaluate('navigator.maxTouchPoints') else button.click()
        going = False
        page.locator(USE+'[data-equipment='+key+']').wait_for(timeout=90000)
        settle(page)
        card(page)


def follow(page):
    card(page)
    previous = page.locator(GUIDE).inner_text()
    act(page, 'f')
    page.wait_for_function("""label=>{
       const b=document.querySelector('#building-visit');
       return !b.hidden&&![label,'停下來'].includes(b.innerText)||
         b.hidden&&document.querySelector('#building-use:not([hidden]):is([data-equipment="waferAir"],[data-equipment="gymGate"])')!==null;
    }""", arg=previous, timeout=33000)
    settle(page)
    assert page.locator(GUIDE).inner_text() != '靠近走道再試', previous


def check_arrival(page, place, index):
    # The guidance is outside the canvas, so a viewer-only screenshot
    # cannot catch an off-screen sentence or a missing touch affordance.
    problems=page.evaluate("""()=>{
      const el=document.querySelector('#campus-wayfinding'),r=el.getBoundingClientRect();
      const bad=[];
      if(!el.classList.contains('arrived')||!/^[^。！？]+[。！？]$/.test(el.querySelector('#walking-cue').innerText)||
         r.height<12||r.top<0||r.bottom>innerHeight+1||el.scrollWidth>el.clientWidth||
         !el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))
        bad.push([el.innerText,r.top,r.bottom,innerHeight]);
      const touch=matchMedia('(pointer:coarse)').matches;
      for(const [id,verb,key] of [['visit','下一步','F'],['use','互動','E']]){
        const b=document.querySelector('#building-'+id);
        if(b.hidden)continue;
        const text=b.getAttribute('aria-label')||'';
        if(touch?(!text.startsWith(verb+'，')||!getComputedStyle(b,'::before').content.includes(verb)||
                     b.getBoundingClientRect().height<44):!text.endsWith('（'+key+'）'))
          bad.push([id,text,getComputedStyle(b,'::before').content]);
      }
      return bad;
    }""")
    assert not problems,(place,index,problems)


def capture(page, dest, name):
    if dest:
        dest.mkdir(parents=True, exist_ok=True)
        page.locator('#viewer').screenshot(path=dest / (name+'.png'))


# Expected public stops and equipment, independent from the runtime guide.
TOURS = {
    'island-station': ('rail',8,{1:'isleOffice',2:'isleTicket',4:'isleGate0'}),
    'island-sports': ('rail',2,{}),
    'metro-centre': ('metro',8,{2:'centreOffice',3:'centreTicket',4:'centreReader',5:'centreBoard'}),
    'metro-campus': ('metro',9,{3:'campusOffice',4:'campusTicket',5:'campusReader',6:'campusBoard'}),
    'power-hall': ('grid',10,{2:'studyGrid',3:'studyGrid/0',4:'studyGrid/1',5:'gridCall',
                              6:'studyGrid/2',7:'studyGrid/3',8:'studyGrid/4'}),
    'wafer-hall': ('wafer',14,{1:'waferGown',2:'waferAir',3:'waferBox',
                             **{i:'studyWafer' for i in range(4,11)},11:'studyYield',12:'waferCall'}),
    'hospital': ('clinic',13,{3:'checkIn',5:'wheelchair',7:'tracing',8:'film',9:'soap',11:'studyBody'}),
    'garden': ('farm',13,{3:'seedling',4:'drip',5:'studyLeaf',6:'studyInsects',7:'harvest',8:'drip',9:'rinse',
                         10:'studyWash',11:'pack',12:'cartLight'}),
    'fire-station': ('fire', 20, {1:'studyIntake', 3:'studyDrive', 4:'water', 5:'shutter'}),
    'police-station': ('civic', 16, {1:'queue',4:'parcel',5:'crossing',6:'studyTraffic',8:'dispatch',10:'kit',12:'communityLight'}),
    'aviation-terminal': ('air',18,{4:'airDesk',5:'airBelt',6:'airBoard',7:'airTray',8:'airGate',9:'airClaim',14:'cabinBin',16:'tug'}),
    'passenger-pier': ('port',12,{3:'ferryTicket',4:'ferryMap',5:'rudder',9:'deckLight'}),
    'market': ('market',8,{1:'basket',3:'bag',4:'weigh',5:'stock',6:'inlet'}),
    'shopping-centre': ('mall', 8, {2:'book', 4:'lift', 7:'projector', 8:'music'}),
    'cinema': ('mall', 7, {1:'ticket', 2:'corn', 5:'projector', 6:'music'}),
    'clothing-shop': ('mall', 5, {2:'stitch', 3:'brew', 4:'brew'}),
}


def align_wafer(page):
    slider = page.locator('.wf-line input[type=range]')
    offset = int(slider.input_value())
    for _ in range(abs(offset)):
        slider.press('ArrowRight' if offset < 0 else 'ArrowLeft')
    assert int(slider.input_value()) == 0


def operate_wafer(page):
    stage = page.locator('.wf-line').get_attribute('data-wafer-stage')
    expect = {'load':'blank','coat':'coated','expose':'exposed','etch':'etched','inspect':'probed',
              'dice':'die','pack':'package','test':'qualified'}
    if stage == 'expose':
        align_wafer(page)
    button = page.locator('.wf-line-main')
    assert button.is_enabled() and button.is_visible(), stage
    button.click()
    piece = page.locator('.wf-line-workpiece')
    if stage == 'inspect':
        assert piece.get_attribute('data-phase') == 'optical-pass'
        button.click()
        assert 'B2' in page.locator('.wf-probe-selection').inner_text()
    assert piece.get_attribute('data-phase') == expect[stage], stage
    if stage in ('dice','pack','test'):
        assert 'W001·B2' in page.locator('.wf-line-id').inner_text()


def exercise(page, key, *, on_reading=None):
    use = page.locator(USE)
    assert use.is_visible() and use.get_attribute('data-equipment') == key, key
    if key in ('waferAir','waferBox'):
        act(page,'e')
        if key=='waferAir':
            page.locator(GUIDE).wait_for()
            assert '進料' in page.locator(GUIDE).inner_text()
        else:
            page.locator(USE+'[data-equipment=studyWafer]').wait_for()
            exercise(page,'studyWafer')
        return
    if key.startswith('study'):
        state=pose(page),page.locator(GUIDE).inner_text(),page.url
        act(page,'e')
        if key in ('studyIntake','studyTraffic'):
            dialog='#fire-challenge' if key=='studyIntake' else '#civic-challenge'
            page.locator(dialog+'[open] [data-do=close]').click()
            page.locator(dialog).wait_for(state='detached')
        elif key=='studyYield':
            page.locator('.wf-yield .wy-run').wait_for()
            page.locator('#close-exhibit').click()
            page.locator('#viewer').scroll_into_view_if_needed()
        elif key=='studyDrive':
            page.locator('.drive[data-leg=ready],.drive[data-leg=locked]').wait_for()
            page.locator('.drive [data-leave]').click()
            page.locator('.drive').wait_for(state='detached')
        elif key.startswith('studyGrid') or key=='studyWafer':
            drawer = page.locator('#city-place-controls[data-city-open-exhibit]')
            drawer.wait_for()
            if key=='studyWafer':
                operate_wafer(page)
            else:
                page.locator('[data-city-power-next]').wait_for()
                if '/' in key:
                    number = int(key.split('/')[1])+1
                    assert page.locator('[data-city-power-step]').inner_text().startswith(str(number)+'/5')
            settle(page)
            assert drawer.evaluate('e=>e.scrollWidth<=e.clientWidth+1')
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            page.locator('[aria-label="關閉觀察選單"]').click()
            page.locator('#viewer').scroll_into_view_if_needed()
        elif key=='studyBody':
            page.wait_for_function("document.querySelector('.city-study-controls [role=status]')?.textContent.includes('拖曳')")
            page.locator('.city-study-return').click()
            assert not page.locator('.city-body-stage canvas').count()
        else:
            view=page.locator('#exhibit[open]')
            if key=='studyInsects':
                view.locator('.city-resources').wait_for()
                assert '天敵' in view.inner_text()
            else:
                anchor='page=8' if key=='studyWash' else 'page=1'
                section=view.locator(f'[id="city-article-{anchor}"]')
                section.wait_for()
                settle(page)
                assert section.evaluate('''s=>{
                    const d=s.closest('dialog'),r=s.getBoundingClientRect();
                    return r.top>=d.getBoundingClientRect().top-4&&r.top<d.getBoundingClientRect().bottom-20;
                }'''),anchor
            if on_reading is not None:
                on_reading(view)
            page.locator('#close-exhibit').click()
        settle(page)
        assert (pose(page),page.locator(GUIDE).inner_text(),page.url)==state
        assert use.get_attribute('data-equipment')==key and use.is_visible()
        return
    previous = use.inner_text()
    act(page, 'e')
    page.wait_for_function("""label=>{
        const b=document.querySelector('#building-use');
        return !b.hidden && b.innerText!==label;
    }""", arg=previous)
    settle(page)
    if key == 'music':
        assert page.evaluate('live.sounds') == 1
    if key == 'lift':
        assert abs(pose(page)['elevation'] - 2.55) < .001
    if key in ('shutter', 'projector'):
        act(page, 'e')
        page.wait_for_function("""label=>{
           const b=document.querySelector('#building-use');
           return !b.hidden&&b.innerText===label;
        }""", arg=previous)
    settle(page)


def tour_order(place, count):
    # Stable station numbers, including the exterior on the way back.
    if place in ('hospital','passenger-pier'):
        return [*range(2,count),1,count]
    return range(1,count+1)


def tour_length(place, minimum):
    # Equipment anchors use the fixed original tour. The attached galleries
    # add stops before the return to the street, including on empty lists.
    module={'fire-station':'visits','hospital':'clinic','wafer-hall':'wafer-studio',
            'power-hall':'power-studio'}.get(place)
    if not module:
        return minimum
    script="""const [id,module]=process.argv.slice(1);
        const {walks}=await import('./city/architecture/'+module+'.js');
        console.log(walks.find(w=>w.id===id).stops.length);"""
    value=int(subprocess.check_output(['node','--input-type=module','-e',script,place,module],cwd=ROOT))
    assert value>=minimum,(place,value)
    return value


def check_walks(browser, url, width, dpr, dest, only=None):
    errors = []
    page = new_page(browser,url,width,errors,dpr)
    for place,(block,count,devices) in TOURS.items():
        if only and place not in only:
            continue
        count=tour_length(place,count)
        arrive(page, place, block)
        page.locator('#viewer').scroll_into_view_if_needed()
        capture(page,dest,f'{width}-{place}-00')
        visible_controls(page)
        retreat=page.locator('#return-to-entry')
        anchor=retreat.bounding_box()
        assert anchor,place
        for i in tour_order(place,count):
            follow(page)
            current=retreat.bounding_box()
            assert current and abs(current['x']-anchor['x'])<.5,(place,i,anchor,current)
            visible_controls(page)
            check_arrival(page,place,i)
            name=f'{width}-{place}-{i:02}'
            capture(page,dest,name)
            if i in devices:
                key=devices[i]
                exercise(page,key)
                capture(page,dest,name+'-used')
            assert not errors, errors
        if place == 'cinema':
            assert page.evaluate('live.sounds') == 0, 'audio escaped the theatre'
            assert page.locator('#location').inner_text() == '商場共用走廊'
        if place == 'market':
            assert 6.5 < pose(page)['x'] < 9.72 and page.url.endswith('?place=clothing-shop')
        if place == 'police-station':
            assert page.locator('#location').inner_text()=='警察局'
        if place == 'fire-station':
            assert pose(page)['z'] > 39
        plaza(page)
        assert page.evaluate('live.sounds') == 0
        print(width,place,count,'stops',list(devices.values()),'OK',flush=True)
    assert not errors,errors
    page.close()


def check_recovery(browser, url, width, dpr, dest):
    errors = []
    page = new_page(browser, url+'?place=cinema', width, errors, dpr)
    page.locator(GUIDE).wait_for(state='visible')
    assert page.locator('#location').inner_text() == '商場共用走廊'
    entry = pose(page)
    follow(page)
    exercise(page, 'ticket')
    label = page.locator(USE).inner_text()
    seat = pose(page)
    page.locator('#city-place-toggle').click()
    assert page.locator('#city-place-title').inner_text() == '電影院'
    page.locator('button[aria-label="關閉觀察選單"]').click()
    assert pose(page) == seat and page.locator(USE).inner_text() == label
    page.locator('#return-to-entry').click()
    assert pose(page) == entry and page.url.endswith('?place=cinema')
    page.locator('#city-place-toggle').click()
    assert page.locator('#city-place-title').inner_text() == '電影院'
    page.locator('button[aria-label="關閉觀察選單"]').click()
    print(width, 'shared door, observe, progress, return OK', flush=True)
    for place,title,key,stop,block in [
        ('market','鄰里市場','basket',1,'market'),('police-station','警察局','queue',1,'civic'),
        ('aviation-terminal','航空交通區','airDesk',4,'air'),('passenger-pier','客運棧橋','rudder',4,'port')
    ]:
        page.goto(url+'?place='+place)
        page.locator(GUIDE).wait_for(state='visible')
        settle(page)
        assert title in page.locator('#location').inner_text(), place
        entry=pose(page)
        for _ in range(stop):
            follow(page)
        exercise(page,key)
        saved=pose(page),page.locator(USE).inner_text()
        page.locator('#city-place-toggle').click()
        assert page.locator('#city-place-title').inner_text()==title,place
        page.locator('button[aria-label="關閉觀察選單"]').click()
        assert saved==(pose(page),page.locator(USE).inner_text()),place
        page.locator('#return-to-entry').click()
        assert entry==pose(page) and page.url.endswith('?place='+place)
        # Leave the street, free the module and return via the same map
        # without losing the previous device setting in this session.
        plaza(page)
        choose(page,place,block)
        for _ in range(stop):
            follow(page)
        assert saved==(pose(page),page.locator(USE).inner_text()),place
    print(width,'market shortcut, civic door, terminal, pier, retained equipment and reading OK',flush=True)
    page.goto(url+'?exhibit=fire-station')
    page.locator('#city-place-controls').wait_for(state='visible')
    assert '望火樓' in page.locator('#city-place-controls').inner_text()
    page.locator('button[aria-label="關閉觀察選單"]').click()
    page.locator(GUIDE).wait_for(state='visible')
    settle(page)
    takeoff = pose(page)
    page.locator('#world').focus()
    for flying in (True,False):
        page.keyboard.press('Space')
        page.keyboard.press('Space')
        page.wait_for_function("v=>document.querySelector('#city-flight-toggle').ariaPressed===String(v)",arg=flying)
        settle(page)
    assert takeoff == pose(page)
    act(page, 'f')
    page.keyboard.press('ArrowUp')
    settle(page)
    assert page.locator(GUIDE).inner_text() == '進消防局看接報'
    print(width, 'legacy lookout, double space, cancel OK', flush=True)
    page.set_viewport_size({'width':844,'height':390})
    page.locator('#viewer').scroll_into_view_if_needed()
    settle(page)
    visible_controls(page)
    capture(page, dest, '844-landscape')
    page.set_viewport_size({'width':width,'height':844})
    settle(page)
    assert not errors,errors
    # Force the renderer out of service after a successful visit.
    page.evaluate("""() => {
        const gl=document.querySelector('#world').getContext('webgl2');
        gl.getExtension('WEBGL_lose_context').loseContext();
    }""")
    page.locator('#world').wait_for(state='hidden')
    assert page.locator('#viewer .poster').is_visible()
    assert page.locator(GUIDE).is_hidden() and page.locator(USE).is_hidden()
    page.locator('#city-place-toggle').click()
    assert '望火樓' in page.locator('#city-place-controls').inner_text()
    page.locator('button[aria-label="關閉觀察選單"]').click()
    choose(page,'cinema')
    assert '電影院' in page.locator('#location').inner_text()
    page.locator('#city-place-toggle').click()
    assert '圖文' in page.locator('#city-place-controls').inner_text()
    print(width, 'context loss and flat reading OK', flush=True)
    page.close()
    assert not errors,errors

    page = new_page(browser,url,width,errors,dpr)
    blocked = '**/city/architecture/firehouse.js*'
    page.route(blocked, lambda route:route.abort())
    choose(page,'fire-station')
    retry = page.locator('#street-load button')
    retry.wait_for(state='visible')
    stamp='#city-map-content [data-place-id="fire-station"]'
    assert page.locator(stamp).get_attribute('data-visited') is None
    assert page.locator(GUIDE).is_hidden()
    assert len(errors)==1 and 'net::ERR_FAILED' in errors[0], errors
    errors.clear()
    visible_controls(page)
    capture(page,dest,'failure')
    page.locator('#city-place-toggle').click()
    assert '望火樓' in page.locator('#city-place-controls').inner_text()
    page.locator('button[aria-label="關閉觀察選單"]').click()
    page.unroute(blocked)
    retry_in_place(page, retry)
    page.locator(GUIDE).wait_for(state='visible')
    assert page.locator('#street-load').is_hidden()
    assert page.locator('#location').inner_text()=='消防局'
    assert page.locator(stamp).get_attribute('data-visited')=='true'
    plaza(page)
    # No stale model or guide after immediately leaving during a load.
    page.evaluate("""()=>{
      document.querySelector('#city-map-toggle').click();
      document.querySelector('[data-place-id="clothing-shop"]').click();
      document.querySelector('#plaza').click();
    }""")
    page.wait_for_load_state('networkidle')
    settle(page)
    assert page.locator(GUIDE).is_hidden()
    assert not page.evaluate("performance.getEntriesByName('island:residency').at(-1).detail.some(r=>r.lod==='near')")
    assert not errors,errors
    assert page.locator('#city-map-content [data-place-id="clothing-shop"]').get_attribute('data-visited') is None
    print(width, 'failed import, reading, retry, cancellation OK',flush=True)
    page.close()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('suite', choices=['budget','walks','recovery'])
    parser.add_argument('--width', type=int, default=390)
    parser.add_argument('--dpr', type=float, default=1)
    parser.add_argument('--software', action='store_true')
    parser.add_argument('--captures',type=Path)
    parser.add_argument('--only',nargs='+')
    args = parser.parse_args()
    with server() as url, sync_playwright() as p:
        flags = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage']
        if args.software:
            flags.append('--disable-webgl')
        executable = os.getenv('CHROMIUM') or shutil.which('chromium')
        with p.chromium.launch(headless=True, executable_path=executable, args=flags) as browser:
            if args.suite=='budget':
                check_budget(browser, url, args.width, args.dpr, args.only)
            elif args.suite=='recovery':
                check_recovery(browser,url,args.width,args.dpr,args.captures)
            elif args.suite=='walks':
                check_walks(browser,url,args.width,args.dpr,args.captures,args.only)


if __name__ == '__main__':
    main()
