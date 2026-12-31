"""Regression fixture for the centred fire lookout. For real travel use lookout_walk.py."""
import json
import shutil
import subprocess
from pathlib import Path

from browser import new_page, pose, server, settle, sync_playwright
from campus import press, view
from sign_reading import WATCH


def reading_point():
    # A few hundredths of a metre either way can make a width-only fit
    # pass. Keep this check on the panel's own axis if the station moves.
    program = """
    import {fire} from './city/architecture/sites.js';
    const {x,z}=fire.lookout;
    const [u,v]=fire.world(x,z+.27);
    console.log(JSON.stringify({x:u,z:v,yaw:fire.heading,pitch:-.45}));
    """
    return json.loads(subprocess.check_output(
        ['node', '--input-type=module', '-e', program], cwd=Path(__file__).resolve().parents[2]))


def check(browser, url, point, large):
    errors = []
    init = f"""
    sessionStorage.setItem('knowledge-city-place-v1', JSON.stringify({{mode:'walk',...{json.dumps(point)}}}));
    localStorage.setItem('knowledge-island:display:1', JSON.stringify({{large:{json.dumps(large)}}}));
    """
    page = new_page(browser, url, 390, errors, 2, init, height=844)
    try:
        page.set_default_timeout(60000)
        page.evaluate(WATCH)
        page.set_viewport_size({'width': 390, 'height': 850})
        settle(page)
        page.wait_for_function("document.querySelector('#street-load').hidden")
        assert page.evaluate("document.documentElement.hasAttribute('data-large-hud')") == large
        for width, height in ((390, 844), (320, 568), (430, 932)):
            page.set_viewport_size({'width': width, 'height': height})
            view(page)
            # Opening and closing the map also gives a still camera a fresh frame.
            corners = None
            for opened in (True, False):
                press(page, '#nearby-map')
                settle(page)
                assert page.locator('#location').inner_text() == '消防局'
                data = page.evaluate('readDiagram()')
                assert data['expanded'] == str(opened).lower()
                current = pose(page)
                assert all(abs(current[key] - value) < 1e-5 for key, value in point.items())
                assert corners is None or data['corners'] == corners
                corners = data['corners']
                assert all(-1 < c[2] < 1 for c in corners)
                gap = min(data[k] for k in ('insetGap', 'frameGap', 'buttonGap'))
                print('lookout', width, 'large', large, 'map', opened, 'gap', round(gap, 2), flush=True)
                assert gap >= 2 and data['box'][2] - data['box'][0] > .42 * data['width'], data
        assert not errors, errors
    finally:
        page.context.close()


if __name__ == '__main__':
    target = reading_point()
    with server() as link, sync_playwright() as pw, pw.chromium.launch(
            executable_path=shutil.which('chromium'),
            args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader',
                  '--disable-dev-shm-usage']) as driver:
        for big in (False, True):
            check(driver, link, target, big)
