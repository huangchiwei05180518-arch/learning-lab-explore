"""Record the actual overview canvas as a WebP for the no-script / loading view.
Generation only. Do not use the preserved framebuffer to measure residency.
"""
from argparse import ArgumentParser
from base64 import b64decode
from io import BytesIO
from pathlib import Path
import shutil

from PIL import Image, ImageStat
from browser import server, settle, sync_playwright

if __name__ == '__main__':
    ap = ArgumentParser(description=__doc__)
    ap.add_argument('output', type=Path)
    args = ap.parse_args()
    flags = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage']
    with server() as url, sync_playwright() as pw, pw.chromium.launch(
        executable_path=shutil.which('chromium'), args=flags) as browser:
        p = browser.new_page(locale='zh-TW', viewport={'width': 1536, 'height': 1030})
        p.set_default_timeout(90000)
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.add_init_script("""{
          // Keep the completed frame available for the PNG/WebP encoder.
          const get=HTMLCanvasElement.prototype.getContext;
          HTMLCanvasElement.prototype.getContext=function(type,opts,...args){
            if(type==='webgl2'&&this.id==='world')opts={...opts,preserveDrawingBuffer:true};
            return get.call(this,type,opts,...args);
          };
        }""")
        p.goto(url, wait_until='domcontentloaded')
        p.add_style_tag(content='#viewer{width:1400px!important;height:720px!important;max-height:none!important}')
        p.wait_for_function("""()=>{
          const c=document.querySelector('#world');
          return c.width===1400 && c.height===720 && !c.hidden &&
            performance.getEntriesByName('island:residency').length>0 && document.querySelector('#view-poster').hidden;
        }""")
        p.evaluate('document.fonts.ready')
        settle(p)
        assert not errors, errors
        for quality in [.78,.74,.7,.66,.62,.58]:
            image = p.locator('#world').evaluate("(c,q)=>c.toDataURL('image/webp',q)", quality)
            assert image.startswith('data:image/webp;base64,')
            body = b64decode(image.split(',')[1])
            if len(body)<=50*1024:
                break
        frame = Image.open(BytesIO(body))
        assert frame.size==(1400,720) and max(ImageStat.Stat(frame).stddev)>20
        assert len(body)<=50*1024
        args.output.write_bytes(body)
        print('Overview', browser.version, quality, frame.size, len(body), 'B')
