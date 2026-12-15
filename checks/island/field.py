"""Replay the opt-in field check on Chromium. This never certifies a phone."""
from __future__ import annotations

import argparse
import json
import os
from pathlib import Path
import shutil
from playwright.sync_api import sync_playwright
from browser import server

routes = json.loads(Path(__file__).with_name('frontage.json').read_text())
available = [name for name, plan in routes.items() if 'blocks' in plan]
saved = "sessionStorage.getItem('knowledge-city-place-v1')"


def run(browser, url, route, width, dpr, smoke=False):
    errors = []
    page = browser.new_page(viewport={'width': width, 'height': 844}, is_mobile=True,
                            device_scale_factor=dpr, has_touch=True, locale='zh-TW')
    page.on('pageerror', lambda err: errors.append(str(err)))
    page.goto(url.rsplit('/', 1)[0]+'/checks/island/phone.html?route='+route)
    page.locator('#start:enabled').wait_for()
    assert page.locator('#title').inner_text() == routes[route]['title']
    links = page.locator('nav a').evaluate_all("rows=>rows.map(r=>r.search.split('=')[1])")
    assert sorted(links) == sorted(set(available)-{route})
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
    # Isolated context. Keep a known previous island pose on this tab only.
    page.evaluate("""sessionStorage.setItem('knowledge-city-place-v1',JSON.stringify(
        {mode:'walk',x:-6.8,z:7.6,elevation:0,yaw:0,pitch:0}))""")
    before = page.evaluate(saved)
    for stop in ([True] if smoke else [True, False]):
        page.locator('#start').tap()
        scene = page.frame_locator('iframe')
        scene.locator('#world').wait_for(state='visible')
        scene.locator('#building-visit').wait_for(state='visible')
        if stop:
            page.locator('#stop').tap()
        page.locator('#result').wait_for(state='visible', timeout=780000)
        result = json.loads(page.locator('textarea').input_value())
        assert result['physicalDevice'] is None and result['route'] == route
        if route in ('metro','station') and not stop:
            assert result.get('trips')==6,result
        if route=='campus' and not stop:
            assert result.get('roofViews')==9,result
        if route=='shuttle' and not stop:
            assert result.get('trips')==2,result
        assert page.locator('iframe').count() == 0
        assert page.evaluate(saved) == before, 'field check overwrote the last visit'
        assert not errors, errors
        if stop:
            assert not result['complete'] and '中止' in result['error']
            continue
        print(json.dumps({k:v for k,v in result.items() if k!='exchanges'},ensure_ascii=False),flush=True)
        if not result['complete']:
            print([(r['phase'],r['id'],r['x'],r['z']) for r in result['exchanges'] if r['phase'] in ('cancel','release')],flush=True)
        assert result['complete'] and result['turns']==3
        assert result['peak']<=24*1024**2 and not result.get('overlap')
        assert result['movement']['intervals']>0
        print('OK',route,'releases',sum(x['phase']=='release' for x in result['exchanges']))
    page.close()


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--route',choices=available,default='fire')
    cli.add_argument('--width',type=int,default=390)
    cli.add_argument('--dpr',type=float,default=2)
    cli.add_argument('--smoke',action='store_true',help='Open and stop every path')
    args = cli.parse_args()
    flags = ['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage',
             '--enable-precise-memory-info']
    with server() as base, sync_playwright() as driver:
        chromium = os.getenv('CHROMIUM') or shutil.which('chromium')
        with driver.chromium.launch(executable_path=chromium, headless=True, args=flags) as browser:
            for route in (available if args.smoke else [args.route]):
                run(browser, base, route, args.width, args.dpr, args.smoke)
                if args.smoke:
                    print('OK entry, stop and session restore',route)
