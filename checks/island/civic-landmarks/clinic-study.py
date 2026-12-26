"""Reuse the stock circulation / digestion / card / GPU-release assertions.
The island walk uses a shorter 320 x 568 screen and DPR 2 at both touch widths.
"""
import argparse
import shutil
import sys
from pathlib import Path

ap=argparse.ArgumentParser(description=__doc__)
ap.add_argument('--out',type=Path,required=True)
ap.add_argument('--tree',type=Path,default=Path(__file__).resolve().parents[3])
ap.add_argument('--width',nargs='+',type=int,default=[320,390,1280])
ap.add_argument('--full',action='store_true')
args=ap.parse_args()
sys.path.insert(0,str(args.tree.resolve()/'checks/island'))
import browser
import health
from campus import press

def viewport(b,url,width,errors,dpr,init):
    return browser.new_page(b,url,width,errors,2 if width<600 else 1,init,
                            height={320:568,390:844,1280:900}[width])

def from_map(page,place,block):
    browser.choose(page,place,block)
    press(page,'#scene-fullscreen')
    page.locator('#scene-fullscreen[aria-pressed=true]').wait_for()
    browser.settle(page)

health.new_page=viewport
if args.full:
    health.choose=from_map
args.out.mkdir(exist_ok=True,parents=True)
with browser.server() as url,browser.sync_playwright() as pw,pw.chromium.launch(
        executable_path=shutil.which('chromium'),args=['--use-angle=swiftshader',
        '--enable-unsafe-swiftshader','--disable-dev-shm-usage']) as b:
    for width in args.width:
        health.test(b,url,width,False,args.out)
