"""Load the body from inside the occupied teaching hall, not the street.
Use the real viewer, walk all four circulation stops, and check GPU release.
"""
from pathlib import Path
import argparse,shutil,json
from contextlib import nullcontext
from campus import press
from browser import server,new_page,sync_playwright,settle,pose
from field_walk import go,at
from window_route import start,next_stop
from crossings import INSTRUMENT
from health import PROBE,STATUS,STAGE,CLOSE,walk_to_model
parser=argparse.ArgumentParser()
parser.add_argument('--url')
parser.add_argument('--width',nargs='+',type=int,default=[390])
parser.add_argument('--source')
parser.add_argument('--from-stand',action='store_true',help='Take the full 10-stop walk instead of the guided walk straight to the same stand')
parser.add_argument('--out',type=Path,required=True)
args=parser.parse_args()
def check(b,url,w,d):
    errors=[]
    p=new_page(b,url,w,errors,2 if w<600 else 1, INSTRUMENT+';'+PROBE,height={390:844,320:568}.get(w,900),touch=w<600)
    p.set_default_timeout(95000)
    href=p.locator('#island-version').get_attribute('href')
    if args.source:assert href.endswith(args.source)
    dest=d/str(w);dest.mkdir(parents=True,exist_ok=True)
    def shot(k):p.screenshot(path=dest/(k+'.png'),scale='css')
    def res():return p.evaluate("""()=>performance.getEntriesByType('resource').filter(e=>e.name.startsWith('http')).map(e=>({url:e.name,body:e.encodedBodySize,transfer:e.transferSize}))""")
    try:
        start(p);go(p,'hospital')
        shot('gate')
        if args.from_stand:
            press(p,'#building-visit')
            p.locator('#building-visit').filter(has_text='走到報到櫃台').wait_for()
            at(p)
            assert p.locator('#building-use').is_hidden()
            assert p.locator('#location').inner_text()=='教學醫院・衛教大廳'
            shot('inside')
            for i in range(2,11):
                next_stop(p,'hospital',i)
                if i in (2,8,9,10):shot('walk-'+str(i))
        else:
            walk_to_model(p)
        assert p.locator('#location').inner_text()=='教學醫院・衛教操作區'
        assert p.locator('#building-use').get_attribute('data-equipment')=='studyBody'
        assert p.locator('#building-use').inner_text()=='操作人體模型'
        pr=pose(p)
        assert pr['x']>-24 and pr['z']<0
        shot('model')
        assert not any('assets/human/' in x['url'] for x in res())
        t=len(res())
        press(p,'#building-use')
        p.wait_for_function("s=>document.querySelector(s)?.textContent.includes('拖曳')",arg=STATUS,timeout=45000)
        settle(p)
        assert p.locator(STAGE).get_attribute('data-renderer')=='webgl'
        def tap(name):
            b=p.locator('.city-study-controls').get_by_text(name,exact=True)
            if w<600:b.tap()
            else:b.click()
            settle(p)
        tap('跟著血液走一圈')
        p.wait_for_function("s=>document.querySelector(s)?.textContent.includes('拖曳')",arg=STATUS)
        p.wait_for_load_state('networkidle')
        tap('看血流方向')
        tap('暫停血流')
        steps=[]
        for i in range(1,5):
            h=p.locator('.city-study-detail h3').inner_text()
            assert f'第 {i}／4 站'in h
            steps.append(h)
            if i==2:
                p.locator(STAGE).focus()
                p.keyboard.press('ArrowLeft')
                settle(p)
                shot('circulation')
            if i==4:shot('last')
            tap('下一站' if i<4 else '完成並看全身')
        assert p.locator(STAGE).get_attribute('data-renderer')=='webgl'
        traffic=res()[t:]
        press(p,CLOSE)
        p.locator('#building-use').wait_for();at(p)
        assert pose(p)==pr
        shot('back')
        buffers=p.evaluate('studyBuffers')
        assert not buffers['bytes'] and buffers['created']==buffers['deleted'] and buffers['created']
        assert not errors
        press(p,'#return-to-entry')
        p.locator('#building-use').filter(has_text='選院內路線').wait_for()
        at(p);shot('gate-return')
        press(p,'#plaza');at(p)
        p.wait_for_function("()=>!performance.getEntriesByName('island:residency').at(-1)?.detail.some(r=>r.lod==='near')")
        visits=p.evaluate('crossings')
        assert not visits[-1]['near'] and not visits[-1]['study'] and not visits[-1]['glStudy']
        (dest/'events.json').write_text(json.dumps(visits,ensure_ascii=False))
        peak=max(visits,key=lambda r:r['total'])
        assert peak['total']<=24*1024**2 and any(r['local']and r['study']for r in visits)
        print('PASS',w,peak['total'],sum(t['body']for t in traffic if t['transfer']),buffers,flush=True)
        ans=dict(fromStand=args.from_stand,physical=False,width=w,url=p.url,href=href,passed=True,original=pr,peak=peak,steps=steps,traffic=traffic,buffers=buffers)
        (dest/'body.json').write_text(json.dumps(ans,indent=1,ensure_ascii=False))
    except Exception:
        print('errors',errors)
        shot('failed')
        raise
    finally:
        visits=p.evaluate('crossings')
        print('max',max(visits,key=lambda r:r['total']),flush=True)
        (dest/'events.json').write_text(json.dumps(visits))
        p.context.close()
with (nullcontext(args.url)if args.url else server())as url,sync_playwright()as api,api.chromium.launch(executable_path=shutil.which("chromium"),args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage'])as b:
    for w in args.width:check(b,url,w,args.out)
