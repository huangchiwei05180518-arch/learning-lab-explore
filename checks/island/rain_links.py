"""Use the site home, not an injected visitor position or a precomputed index."""
import argparse
import json
import shutil
from contextlib import nullcontext
from pathlib import Path
from urllib.parse import urljoin

from browser import PROBE, pose, server, settle, sync_playwright, visible_controls
from campus import press
from field_walk import at


def visit(browser, url, w, args):
    h = {320: 568, 390: 844}.get(w, 900)
    small = w < 600
    out = args.out / str(w)
    out.mkdir(exist_ok=True, parents=True)
    home = urljoin(url, './' if args.url else 'index.html')
    errors = []
    result = dict(home=home, width=w, height=h, physical=False, errors=errors,
                  touch=small, browser=browser.version, terms={}, passed=False)

    def root():
        page = browser.new_page(viewport={'width': w, 'height': h}, locale='zh-TW',
                                device_scale_factor=2 if small else 1, has_touch=small, is_mobile=small)
        page.set_default_timeout(65000)
        page.on('pageerror', lambda exc: errors.append(str(exc)))
        page.on('response', lambda r: errors.append([r.status, r.url]) if r.status >= 400 else None)
        page.add_init_script(PROBE)
        page.goto(home, wait_until='networkidle')
        return page

    def shot(name):
        p.screenshot(path=out / (name + '.png'), scale='css')

    def ready():
        p.locator('#world').wait_for()
        p.wait_for_function("performance.getEntriesByName('island:residency').length>0")
        p.evaluate('document.fonts.ready')
        at(p)
        src = p.locator('#island-version').get_attribute('href')
        assert not args.source or src.endswith(args.source)
        assert result.setdefault('source', src) == src

    def west(tag):
        at(p)
        visible_controls(p)
        shot(tag)
        entry = p.locator('#building-visit')
        where = p.locator('#location').inner_text()
        row = dict(where=where, url=p.url, pose=pose(p), prompt=entry.inner_text(),
                   inset=p.locator('#nearby-map').get_attribute('data-id'), bounds=entry.bounding_box())
        assert row['inset'] == 'green-roof' and 'place=green-roof' in p.url, row
        assert where == '綠坡展廊・西門外' and row['prompt'] == '進綠坡展廊', row
        box = row['bounds']
        assert box['y'] >= -1 and box['y'] + box['height'] <= h + 1, row
        return row

    def lookup(term):
        field = p.locator('#q')
        field.fill('')
        field.press_sequentially(term, delay=65)
        field.press('Enter')
        p.wait_for_function("s=>document.querySelector('#count').innerText.includes(s)", arg=term)
        p.wait_for_load_state('networkidle')
        settle(p)
        rows = p.locator('#items li[data-key]').evaluate_all("""els=>els.map(el=>{
          const a=el.querySelector('h3 a');
          return {key:el.dataset.key, title:a.textContent, url:a.href, id:a.id};
        })""")
        count = p.locator('#count').inner_text()
        result['terms'][term] = dict(count=count, rows=rows, url=p.url)
        print(w, term, count, flush=True)
        assert field.input_value() == term
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
        matches = [r for r in rows if r['title']=='綠坡展廊' and 'place=green-roof' in r['url']]
        assert len(matches) == 1 and (term != '綠坡展廊' or len(rows) == 1), rows
        return matches[0]

    p = root()
    try:
        shot('home')
        press(p, 'a[href="knowledge-city.html"]')
        ready()
        assert p.locator('#location').inner_text() == '中央廣場'
        p.locator('#viewer').evaluate("el=>el.scrollIntoView({block:'center',behavior:'instant'})")
        shot('plaza')
        press(p, '#city-map-featured')
        p.locator('#city-map').wait_for()
        settle(p)
        result['map'] = p.locator('#city-map-content [data-place-id]').evaluate_all(
            'els=>els.map(b=>[b.dataset.placeId,b.innerText])')
        print(w, 'map', len(result['map']), result['map'][:2], flush=True)
        shot('map')
        ids = [key for key, title in result['map']]
        assert len(ids) == len(set(ids)) >= 50 and 'power-hall' in ids
        assert [key for key, title in result['map'] if '綠坡展廊' in title] == ['green-roof']
        press(p, '#city-map-content [data-place-id="green-roof"]')
        result['fromMap'] = west('from-map')
        # New context. A saved pose or warm model from the map must not
        # make a broken search result look as if it led to the gallery.
        p.context.close()
        p = root()
        press(p, 'nav a[href="articles.html"]')
        p.locator('#q').wait_for()
        if w == 390:
            for term in ['綠坡', '綠坡展覽', '綠斜坡', '绿坡展廊', '屋頂試雨', '草坡剖面', '雨水花園']:
                lookup(term)
        hit = lookup('綠坡展廊')
        p.locator('#count').evaluate("el=>el.scrollIntoView({block:'start',behavior:'instant'})")
        settle(p)
        shot('find')
        press(p, '#' + hit['id'])
        ready()
        result['fromSearch'] = west('from-search')
        assert result['fromMap']['pose'] == result['fromSearch']['pose']
        assert not errors, errors
        result['passed'] = True
    finally:
        if not result['passed'] and not p.is_closed():
            shot('failure')
        (out/'receipt.json').write_text(json.dumps(result, ensure_ascii=False, indent=2))
        p.context.close()


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', required=True, type=Path)
    ap.add_argument('--width', nargs='+', type=int, default=[1280,390,320])
    ap.add_argument('--source')
    ap.add_argument('--url')
    args = ap.parse_args()
    flags = ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--disable-dev-shm-usage']
    with (nullcontext(args.url) if args.url else server()) as url, sync_playwright() as api, \
            api.chromium.launch(executable_path=shutil.which('chromium'), args=flags) as browser:
        for width in args.width:
            visit(browser, url, width, args)
