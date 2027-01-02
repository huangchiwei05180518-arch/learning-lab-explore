"""Reusable viewport, traffic and public version checks for a real island visit."""
import argparse
import datetime
import json
import shutil
from contextlib import nullcontext
from pathlib import Path

from browser import new_page,server,sync_playwright
from crossings import INSTRUMENT


class Visit:
    def __init__(self,browser,url,width,args,phones=None):
        self.w=width
        heights={390:844,320:568,**(phones or {})}
        self.touch=width<600 or width in heights
        self.dest=args.out/str(width)
        self.dest.mkdir(exist_ok=True,parents=True)
        self.seen=0
        errors=[]
        p=new_page(browser,url,width,errors,2 if self.touch else 1,INSTRUMENT,
                   height=heights.get(width,900),touch=self.touch)
        p.set_default_timeout(55000)
        self.page=p
        src=p.locator('#island-version').get_attribute('href')
        if args.source: assert src.endswith(args.source)
        self.data=dict(url=p.url,source=src,width=width,height=p.viewport_size["height"],physical=False,touch=self.touch,
          dpr=2 if self.touch else 1,software=args.software,steps=[],traffic=[],browser=browser.version,
          errors=errors,fixture=False,utc=datetime.datetime.now(datetime.timezone.utc).isoformat())

    def shot(self,tag):
        self.page.screenshot(path=self.dest/(tag+'.png'),scale='css')

    def weight(self,phase,*,media=()):
        p=self.page
        p.wait_for_load_state('networkidle')
        files=p.evaluate("""()=>[...performance.getEntriesByType('navigation'),
          ...performance.getEntriesByType('resource')].filter(e=>e.name.startsWith('http'))
          .map(e=>({url:e.name,encoded:e.encodedBodySize,decoded:e.decodedBodySize,transfer:e.transferSize}))""")
        part=files[self.seen:]
        self.seen=len(files)
        fresh=[x for x in part if x['transfer']]
        body=sum(x['encoded'] for x in fresh)
        entry=dict(phase=phase,encoded=body,
           decoded=sum(x['decoded'] for x in fresh),requests=len(fresh),files=part)
        self.data['traffic'].append(entry)
        print(self.w,phase,body,len(fresh),flush=True)
        # Keep total traffic, including every byte of an explicitly requested
        # movie. Only the named movie and captions use the separate media cap.
        if media:
            assert phase!='plaza' and all(u.endswith(('.mp4','.vtt')) for u in media)
            entry['media']=sum(x['encoded'] for x in fresh if x['url'] in media)
            assert entry['media']<=1024**2
        assert body-entry.get('media',0)<(896 if phase=='plaza' else 96)*1024
        return part

    def peak(self):
        records=self.page.evaluate('crossings')
        top=self.data['peak']=max(records,key=lambda t:t['total'])
        (self.dest/'events.json').write_text(json.dumps(records,ensure_ascii=False))
        assert top['total']<=24*1024**2

    def run(self,check):
        try:
            check(self)
            assert self.page.locator('#island-version').get_attribute('href')==self.data['source']
            assert not self.data['errors'],self.data['errors']
            self.data['passed']=True
        except Exception:
            self.shot('failure')
            raise
        finally:
            (self.dest/'walk.json').write_text(json.dumps(self.data,ensure_ascii=False,indent=2))
            self.page.context.close()


def test_visit(check,*,phones=None):
    ap=argparse.ArgumentParser()
    ap.add_argument('--url')
    ap.add_argument('--out',type=Path,required=True)
    ap.add_argument('--source')
    ap.add_argument('--width',nargs='+',type=int,default=list(phones) if phones else [390,1280,320])
    ap.add_argument('--software',action='store_true')
    args=ap.parse_args()
    flags=['--disable-webgl'] if args.software else ['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']
    with (nullcontext(args.url) if args.url else server()) as url,sync_playwright() as pw, \
            pw.chromium.launch(executable_path=shutil.which('chromium'),args=flags) as b:
        for width in args.width:
            Visit(b,url,width,args,phones).run(check)
