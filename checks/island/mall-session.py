"""Check the lazy mall import across a deployment. Run from a clone with the
pre-canopy commit (09eccd563) available. No network or installed site needed.
"""
import json
import re
import shutil
import subprocess
from urllib.parse import urljoin

from browser import ROOT, server, sync_playwright

PRE_CANOPY = '09eccd56381e69c943e3a1f3f1f99f8babb77837'
STREET = './city/architecture/street-forms.js'
MALL = './city/mall-world.js'
MARKET = './city/neighborhood-market.js?v=city-neighborhood-market-1'


def previous(path):
    return subprocess.check_output(['git', 'show', PRE_CANOPY + ':' + path], cwd=ROOT)


def imports(html):
    return json.loads(re.search(r'<script type="importmap">(.*?)</script>', html, re.S)[1])


def probe(browser, url, old, current, case):
    page = browser.new_page(viewport={'width': 390, 'height': 844})
    manifest = old if case == 'open-tab' else current
    # Load only the actual import map, so the app cannot have constructed a
    # mall in advance. Keep the same URL base as the island entry page.
    page.route(url, lambda route: route.fulfill(content_type='text/html',
        body='<script type="importmap">' + json.dumps(manifest) + '</script>'))
    served = []

    def cached(route):
        path = route.request.url.removeprefix(url.rsplit('/', 1)[0] + '/').split('?')[0]
        served.append(path)
        route.fulfill(content_type='text/javascript', body=previous(path))

    keys = {'cold': [], 'open-tab': [STREET], 'refresh': [STREET, MALL, MARKET]}[case]
    for key in keys:
        page.route(urljoin(url, old['imports'][key]), cached)
    page.goto(url)
    # In an open tab the street module is already linked by the time the
    # visitor approaches the mall. Its exports do not include shadeReach.
    result = page.evaluate("""async ([street, mall, market]) => {
        const front = await import(street);
        const parts = [];
        (await import(mall)).buildMall(parts);
        const stalls = await import(market);
        return [typeof front.shadeReach, parts.length, typeof stalls.buildNeighborhoodMarket];
    }""", [STREET, MALL, MARKET])
    page.context.close()
    assert len(served) == int(case == 'open-tab'), (case, served)
    assert result[0] == ('undefined' if case == 'open-tab' else 'function'), result
    assert result[1] > 0 and result[2] == 'function', result
    print('OK', case, result[1], 'mall parts, prior modules:', served)


if __name__ == '__main__':
    old = imports(previous('knowledge-city.html').decode())
    current = imports((ROOT / 'knowledge-city.html').read_text(encoding='utf-8'))
    with server() as url, sync_playwright() as pw, pw.chromium.launch(
            executable_path=shutil.which('chromium')) as browser:
        for condition in ('cold', 'open-tab', 'refresh'):
            probe(browser, url, old, current, condition)
