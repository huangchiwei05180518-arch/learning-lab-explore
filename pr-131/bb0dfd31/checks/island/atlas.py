"""Ensure the shared county reader still draws all layers in the existing atlas."""
import argparse
import os
import shutil
from pathlib import Path
from browser import server, settle, sync_playwright


def atlas(browser,url,width=390,dest=None):
    page=browser.new_page(viewport={'width':width,'height':844},is_mobile=width<600,has_touch=width<600,
                          device_scale_factor=2 if width==390 else 1)
    errors=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 else None)
    page.goto(url.rsplit('/',1)[0]+'/knowledge-island/world.html')
    page.wait_for_load_state('networkidle')
    menu=page.locator('#world-county')
    canvas=page.locator('#world-canvas')
    for county in ['','B','N','']:
        if county:
            menu.select_option(county)
        elif menu.input_value():
            page.locator('#world-atlas').click()
        page.wait_for_function("code=>document.querySelector('#world-county').value===code",arg=county)
        settle(page)
        assert not errors,errors
        assert canvas.is_visible() and page.locator('#world-fallback').is_hidden()
        if county:
            assert {'B':'臺中','N':'彰化'}[county] in page.locator('#world-title').inner_text()
        # The old fallback failed silently on simple mesh records. Read a
        # subsample of its colour buffer rather than trusting an empty canvas.
        colours=canvas.evaluate("""c=>{
          const ctx=c.getContext('2d');
          if(!ctx)return null;
          const set=new Set(),rgba=ctx.getImageData(0,0,c.width,c.height).data;
          for(let i=0;i<rgba.length;i+=80)set.add(rgba[i]*65536+rgba[i+1]*256+rgba[i+2]);
          return set.size;
        }""")
        if colours is not None:
            assert colours>10,(county,colours)
        if dest:
            dest.mkdir(parents=True,exist_ok=True)
            page.screenshot(path=dest/f'{width}-atlas-{county or "island"}.png')
        assert not errors,errors
    print('OK',width,'county atlas, Taichung, Changhua and atlas return',flush=True)
    page.close()


if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--width',type=int,default=390)
    cli.add_argument('--captures',type=Path)
    cli.add_argument('--software',action='store_true')
    args=cli.parse_args()
    flags=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']
    if args.software:
        flags.append('--disable-webgl')
    with server() as base,sync_playwright() as driver:
        with driver.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'),args=flags) as browser:
            atlas(browser,base,args.width,args.captures)
