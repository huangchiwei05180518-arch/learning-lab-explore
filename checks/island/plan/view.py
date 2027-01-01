"""Browser checks for the standalone plan and its links to the running island."""
import argparse
from contextlib import nullcontext
from datetime import datetime, timezone
from hashlib import sha256
import json
from pathlib import Path
import shutil
import sys
from urllib.parse import urljoin

from playwright.sync_api import sync_playwright

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from browser import ROOT, server

READOUT = """() => {
  const rect = e => {
    const {x,y,width,height}=e.getBoundingClientRect();
    return [x,y,width,height];
  };
  const r=canvas.getBoundingClientRect();
  const covered=hits.filter(q=>document.elementFromPoint(r.x+q.x,r.y+q.y)!==canvas);
  const duplicate=hits.filter(({box:b},i)=>b&&hits.slice(i+1).some(h=>h.box&&intersect(b,h.box)));
  const overflow=[...document.querySelectorAll('header,.mapbar,#key,#levels,#flight,#reveal,#guide,body,main,#info,#pane')]
    .filter(el=>el.offsetWidth&&el.scrollWidth-el.clientWidth>2).map(el=>el.id||el.className||el.tagName);
  return {layer:state.layer,overlay:state.overlay,active:state.active,zoom:viewport.s,
    view:rect(canvas),points:hits.length,labels:hits.filter(q=>q.box).length,
    covered:covered.map(q=>q.id),overlap:duplicate.map(q=>q.id),overflow};
}"""


def run(browser, args, base, width):
    mobile = width < 600
    height = {320: 568, 390: 844}.get(width, 900)
    out = args.out / str(width)
    out.mkdir(exist_ok=True, parents=True)
    page = browser.new_page(viewport={'width': width, 'height': height}, locale='zh-TW',
                            has_touch=mobile, is_mobile=mobile, device_scale_factor=2 if mobile else 1)
    page.set_default_timeout(60000)
    url = urljoin(base, 'island-plan.html')
    record = dict(url=url, physical=False, width=width, height=height, touch=mobile,
                  browser=browser.version, utc=datetime.now(timezone.utc).isoformat(), checks=[], errors=[])
    errors = record['errors']
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('response', lambda r: errors.append([r.url, r.status]) if r.status >= 400 else None)

    def press(selector):
        locator = page.locator(selector)
        if mobile:
            locator.tap()
        else:
            locator.focus()
            page.keyboard.press('Space' if 'input' in selector else 'Enter')

    def stable():
        page.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))')

    def shot(tag):
        stable()
        result = page.evaluate(READOUT)
        record['checks'].append(dict(tag=tag, **result))
        page.screenshot(path=out/(tag+'.png'), scale='css')
        assert not result['overflow'] and not result['overlap'], (tag, result)
        assert not errors, errors
        assert result['view'][2] > 200 and result['view'][3] > 180
        return result

    def pin(key):
        stable()
        x, y = page.evaluate("""key=>{
          const q=hits.find(p=>p.id===key),r=canvas.getBoundingClientRect();
          if(!q||!q.box)throw Error('No readable label for '+key);
          const [l,t,b,d]=q.box;
          return [r.x+(l+b)/2,r.y+(t+d)/2];
        }""", key)
        if mobile:
            page.touchscreen.tap(x, y)
        else:
            page.mouse.click(x, y)
        assert page.evaluate('state.active') == key

    def find(term, key):
        if mobile:
            press('#reveal')
        if page.locator('#info').is_visible():
            press('#info [data-back]')
        page.locator('#q').fill(term)
        press('#results [data-id="'+key+'"]')
        assert page.evaluate('state.active') == key
        if mobile:
            press('#reveal')

    try:
        source = (ROOT/'island-plan.html').read_bytes()
        response = page.goto(url, wait_until='networkidle')
        assert response.ok and sha256(response.body()).digest() == sha256(source).digest()
        record['sha256'] = sha256(source).hexdigest()
        record['resource'] = page.evaluate("""()=>{
          const t=performance.getEntriesByType('navigation')[0];
          return {encoded:t.encodedBodySize,transfer:t.transferSize,decoded:t.decodedBodySize,
            extra:performance.getEntriesByType('resource').map(x=>x.name)};
        }""")
        assert record['resource']['decoded'] == len(source)
        assert not record['resource']['extra']
        icon = page.locator('link[rel~="icon"]').get_attribute('href')
        assert icon.startswith('data:image/svg+xml,') and icon in (ROOT/'knowledge-city.html').read_text()
        survey = json.loads(page.locator('#survey').text_content())
        record['version'] = survey['version']
        assert survey['version'] in page.locator('.edition').text_content()
        ids = [p['id'] for p in survey['entries']]
        side = [d['access']['id'] for d in survey['doors'] if d.get('access')]
        assert 'green-roof' in side and not set(side).intersection(ids)
        assert page.locator('#results [data-id]').count() == len(ids)
        overview = shot('01-overview')
        assert overview['points'] == len(ids) and overview['labels'] >= 5, overview
        # Selecting the first match should not also press the newly focused
        # Back button or reopen the mobile panel with the same Enter.
        if mobile:
            press('#reveal')
        search = page.locator('#q')
        search.fill('M1')
        search.press('Enter')
        stable()
        assert page.url.endswith('#ground/metro-centre')
        assert page.evaluate('state.active') == 'metro-centre'
        assert page.locator('#info').is_visible() == (not mobile)
        if mobile:
            press('#reveal')
        assert '市中心站' in page.locator('#info').inner_text()
        shot('01-enter')
        press('#info [data-back]')
        search.fill('')
        if mobile:
            press('#fold')
        press('#reset')
        press('#help')
        assert '座標' in page.locator('#guide-body').inner_text()
        press('#guide [data-close]')
        # Zoom at the focus of two real touch points; on desktop use the
        # keyboard, drag, wheel and Home. No direct writes to viewer state.
        b = page.locator('#atlas').bounding_box()
        x, y = b['x']+b['width']*.45, b['y']+b['height']*.48
        if mobile:
            cdp = page.context.new_cdp_session(page)
            for i, radius in enumerate((30, 43, 56, 69)):
                cdp.send('Input.dispatchTouchEvent', dict(type='touchStart' if i == 0 else 'touchMove',
                         touchPoints=[dict(x=x+sign*radius, y=y, id=j) for j, sign in enumerate([-1, 1])]))
            cdp.send('Input.dispatchTouchEvent', dict(type='touchEnd', touchPoints=[]))
            cdp.detach()
        else:
            page.locator('#atlas').focus()
            page.keyboard.press('+')
            page.mouse.move(x, y)
            page.mouse.wheel(0, -100)
            page.mouse.down()
            page.mouse.move(x+26, y-17, steps=3)
            page.mouse.up()
            page.keyboard.press('ArrowLeft')
        stable()
        assert page.evaluate('viewport.s') > overview['zoom']*1.2
        press('#reset') if mobile else page.keyboard.press('Home')
        stable()
        assert abs(page.evaluate('viewport.s')-overview['zoom']) < .001
        page.locator('#area').select_option('street')
        street = shot('02-street')
        if width in (320, 390):
            assert not street['covered'], street
            for place in ('sports', 'island-sports'):
                x, y = page.evaluate("""id=>{
                  const q=hits.find(p=>p.id===id),r=canvas.getBoundingClientRect();
                  return [r.left+q.x,r.top+q.y];
                }""", place)
                page.touchscreen.tap(x, y)
                stable()
                assert page.evaluate('state.active') == place
                page.locator('#area').select_option('street')
                stable()
        find('綠坡展廊', 'power-hall')
        assert page.locator('#info a[href$="?place=green-roof"]').inner_text().strip().startswith('到綠坡展廊西門')
        shot('02-west-door')
        if mobile:
            press('#fold')
        find('鄰里市場', 'market')
        assert 'market' in page.locator('#info').inner_text()
        assert page.locator('#info a.pill').get_attribute('href') == 'knowledge-city.html?place=market'
        shot('03-record')
        press('#info [data-route="start"]')
        assert page.evaluate('state.route.length') > 0
        shot('04-from-plaza')
        press('#reset')
        for key in ('network', 'gap', 'near', 'walk', 'base'):
            press('#layers')
            press('#choose input[value="'+key+'"]')
            press('#choose [data-apply]')
            assert shot('05-'+key)['overlay'] == key
        press('[data-level="basement"]')
        metro = shot('06-basement')
        assert metro['points'] == metro['labels'] == 2 and not metro['covered'], metro
        pin('metro-centre')
        if mobile:
            press('#reveal')
        assert '候車點' in page.locator('#info').inner_text()
        assert page.locator('#info').evaluate('el=>el.scrollTop') == 0
        shot('07-metro')
        # A wide dashed stroke with round caps can paint over every tread.
        # Read the actual pixels on one side of the walking line.
        record['stairOrange'] = page.evaluate("""()=>{
            const m = data.transit.subway.find(p=>p.id==='metro-centre');
            const [a,y] = pixel(m.stair), [b] = pixel(m.end);
            const r = viewport.dpr;
            const row = ctx.getImageData(Math.round((a+(b-a)*.1)*r),
                Math.round((y+viewport.s*.4)*r),Math.round((b-a)*.8*r),1);
            let orange=0;
            for(let i=0;i<row.data.length;i+=4)
                if(row.data[i]>180&&row.data[i+1]<175&&row.data[i+2]<105)orange++;
            return orange/row.width;
        }""")
        assert .3 < record['stairOrange'] < 1, record['stairOrange']
        press('[data-location="ground/metro-centre"]')
        assert page.evaluate('state.layer') == 'ground'
        press('[data-level="upper"]')
        upper = shot('08-upper')
        assert upper['points'] == upper['labels'] == 3 and not upper['covered'], upper
        pin('cinema')
        detail = shot('09-cinema')
        assert detail['active'] == 'cinema'
        # Both auditoriums must fit at entry. The extra screen and seats
        # widened the footprint: 2 zoom taps no longer reach the text
        # threshold on a phone. Use the real control until lettering appears.
        record['equipment'] = page.evaluate("""()=>{
          const tools=controls(),r=canvas.getBoundingClientRect();
          return data.parts.filter(q=>q.id==='cinema'&&q.layer==='upper'&&q.type!=='deck').map(q=>{
            const [l,h,t,b]=frame(q.poly.map(pixel));
            return [q.label,l>=0&&h<=r.width&&t>=0&&b<=r.height&&!tools.some(rect=>intersect(rect,[l,t,h,b]))];
          });
        }""")
        assert {'放映機','2 廳銀幕','2 廳座席'} <= {label for label, ok in record['equipment']}
        assert all(ok for label, ok in record['equipment']), record['equipment']
        levels = 0
        while levels < 2 or (levels < 5 and page.evaluate('viewport.s') <= 18):
            press('#plus-zoom')
            levels += 1
        record['zoomTaps'] = levels
        zoomed = shot('09-projector')
        assert zoomed['zoom'] > 18
        record['projector'] = page.evaluate("""()=>{
          const p=data.parts.find(p=>p.id==='cinema'&&p.label==='放映機');
          const [x,y]=pixel(mid(frame(p.poly)));
          const b=[x-19,y-8,x+19,y+8],r=canvas.getBoundingClientRect();
          const within=b[0]>=0&&b[2]<=r.width&&b[1]>=0&&b[3]<=r.height;
          const tools=controls();
          const uncovered=!tools.some(q=>intersect(q,b));
          const equipment=data.parts.filter(q=>q.id==='cinema'&&q.layer==='upper'&&q.type!=='deck');
          const coveredParts=equipment.filter(q=>{
            const [left,right,top,bottom]=frame(q.poly.map(pixel));
            return tools.some(t=>intersect(t,[left,top,right,bottom]));
          }).map(q=>q.label);
          const onMap=document.elementFromPoint(r.left+x,r.top+y)===canvas;
          // The white outline of the caption is visible on a dark fixture.
          const d=viewport.dpr;
          const pixels=ctx.getImageData((x-9)*d,(y-5)*d,18*d,10*d).data;
          let white=0;
          for(let i=0;i<pixels.length;i+=4)if(pixels[i]>225&&pixels[i+1]>225&&pixels[i+2]>225)white++;
          return {box:b,within,uncovered,onMap,white,coveredParts};
        }""")
        item = record['projector']
        assert not item['coveredParts'], item
        assert item['within'] and item['uncovered'] and item['onMap'] and item['white'] > 0, item
        # The controls should not cover the caption on a partly clipped
        # projector. Measure visible geometry independently of label placement.
        if width == 1280:
            press('#plus-zoom')
            # Since the extension put the projector near the middle of
            # the drawing, drag it to the edge to exercise clipping.
            stable()
            dx = page.evaluate("""()=>{
              const p=data.parts.find(q=>q.id==='cinema'&&q.label==='放映機');
              return viewport.w-3-pixel(mid(frame(p.poly)))[0];
            }""")
            b = page.locator('#atlas').bounding_box()
            x, y = b['x']+(b['width']-dx)*.5, b['y']+b['height']*.5
            page.mouse.move(x,y)
            page.mouse.down()
            page.mouse.move(x+dx,y,steps=6)
            page.mouse.up()
            close = shot('09-close')
            assert close['zoom'] > zoomed['zoom']
            record['close'] = page.evaluate("""()=>{
              const p=data.parts.find(q=>q.id==='cinema'&&q.label==='放映機');
              const [l,r,t,b]=frame(p.poly.map(pixel)),rect=canvas.getBoundingClientRect();
              const x=(l+Math.min(r,rect.width))*.5,y=(t+b)*.5;
              const box=[x-19,y-8,x+19,y+8],d=viewport.dpr;
              const pixels=ctx.getImageData((x-16)*d,(y-6)*d,32*d,12*d).data;
              let white=0;
              for(let i=0;i<pixels.length;i+=4)
                if(pixels[i]>225&&pixels[i+1]>225&&pixels[i+2]>225)white++;
              return {box,white,visible:r>rect.width&&box[0]>l&&box[2]<rect.width&&
                document.elementFromPoint(rect.x+x,rect.y+y)===canvas&&
                !controls().some(q=>intersect(q,box))};
            }""")
            assert record['close']['visible'] and record['close']['white'] > 0, record['close']
            press('#minus-zoom')
            stable()
            assert abs(page.evaluate('viewport.s') - zoomed['zoom']) < .001
        for _ in range(levels):
            press('#minus-zoom')
        stable()
        assert abs(page.evaluate('viewport.s') - detail['zoom']) < .001
        if mobile:
            press('#reveal')
        assert '放映室' in page.locator('#info').inner_text()
        assert page.locator('#info').evaluate('el=>el.scrollTop') == 0
        assert page.locator('#info ol li').count() == dict(survey['audit']['vertical'])['cinema']
        press('[data-location="ground/cinema"]')
        press('#reset')
        press('[data-level="roof"]')
        assert shot('10-roof')['layer'] == 'roof'
        press('[data-level="air"]')
        for n in (min(survey['lifts']), max(survey['lifts'])):
            press(f'#flight [data-lift="{n}"]')
            assert page.evaluate('state.lift') == n
            shot('11-lift-'+str(n))
        find('M2', 'metro-campus')
        if mobile:
            press('#fold')
        assert page.locator('#guide').is_hidden()
        assert page.evaluate("""()=>{
            const terrain=gridData.get('terrain');
            return terrain.some(v=>v<0)&&terrain.some(v=>v>0)&&
              terrain.length===data.fields.terrain.cols*data.fields.terrain.rows;
        }""")
        assert not errors, errors
        if args.game:
            # Compare all link IDs with the actual map allowlist, then
            # follow a real entry. IDs alone cannot prove a useful landing.
            find('鄰里市場', 'market')
            dest = urljoin(url, 'knowledge-city.html?place=market')
            press('#info a.pill')
            page.wait_for_url(dest, timeout=80000)
            page.wait_for_function("""()=>document.querySelector('#location').innerText.includes('鄰里市場')&&
                document.querySelector('#street-load').hidden&&
                performance.getEntriesByName('island:residency').at(-1)?.detail.some(d=>d.id==='market'&&d.lod==='near')""", timeout=110000)
            live = page.locator('#city-map-content [data-place-id]').evaluate_all('xs=>xs.map(x=>x.dataset.placeId)')
            assert len(live)==len(set(live))==len(ids+side)
            assert set(ids+side)==set(live), (set(ids+side)^set(live), live)
            src = page.locator('#island-version').get_attribute('href')
            assert not args.source or src.endswith(args.source)
            page.locator('#viewer').scroll_into_view_if_needed()
            page.screenshot(path=out/'12-market.png', scale='css')
            record['game'] = dict(url=page.url, source=src, ids=live, title=page.locator('#location').inner_text())
            assert not errors, errors
        record['passed'] = True
        print(width, len(record['checks']), record['resource'], record['sha256'][:12], flush=True)
    except Exception:
        page.screenshot(path=out/'failed.png', scale='css')
        raise
    finally:
        (out/'plan.json').write_text(json.dumps(record, ensure_ascii=False, indent=2))
        page.context.close()


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--game', action='store_true', help='Follow the market link and compare the live map')
    parser.add_argument('--source', help='Required island source when using --game')
    parser.add_argument('--url', help='Official game or plan URL')
    parser.add_argument('--out', type=Path, required=True)
    parser.add_argument('--width', nargs='+', type=int, default=[1280, 390, 320])
    args = parser.parse_args()
    with (nullcontext(args.url) if args.url else server()) as base, sync_playwright() as pw, \
            pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--disable-dev-shm-usage']) as browser:
        for w in args.width:
            run(browser, args, base, w)
