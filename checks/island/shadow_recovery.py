"""Loopback-only shadow lesson failure, interruption and old link checks."""
import argparse
import json
import shutil
from pathlib import Path
from browser import server, sync_playwright, pose, settle
from gallery_readings import SLIDER, reading
from shadow_room import READY

LINK='?exhibit=museum-shadow'
RETRY='重新載入操作'


def run(b,url,out,case):
    p=b.new_page(viewport={'width':390,'height':844},is_mobile=True,
                 has_touch=True,locale='zh-TW')
    g=p.locator
    p.set_default_timeout(15500)
    held=[]
    report={'case':case,'errors':[],'requests':[],'shots':[]}
    p.on('pageerror',lambda e:report['errors'].append(str(e)))
    p.on('request',lambda r:report['requests'].append(r.url.split('/city/')[-1])
         if '/shadow/' in r.url else None)

    def shot(tag):
        settle(p)
        name=case+'-'+tag+'.jpg'
        p.screenshot(path=out/name,quality=85,scale='css')
        report['shots'].append(name)

    def slide(d):
        g(SLIDER).focus()
        p.keyboard.press('End' if d==4 else 'Home')
        reading(p,d)

    def retry():
        button=p.get_by_role('button',name=RETRY)
        r=button.bounding_box()
        assert min(r['width'],r['height'])>=44
        button.tap()
        g(READY).wait_for()

    def flat():
        g('#exhibit-body>[role=status]').filter(has_text='平面備援').wait_for()
        g(SLIDER).wait_for()
        assert '皮影' in g('#exhibit-title').inner_text() and not g('.puppet-stage').count()

    try:
        if case=='unavailable':
            p.route('**/city/walk.min.js*',lambda route:route.abort(),times=1)
        if case in ('slide','drawing'):
            file='room' if case=='slide' else 'mount'
            p.route('**/city/shadow/'+file+'.mjs*',lambda r:r.abort(),times=1)
        if case in ('leave','porch'):
            pattern='shadow/room.mjs' if case=='leave' else 'architecture/museum-objects.js'
            p.route('**/city/'+pattern+'*',lambda r:held.append(r),times=1)
        p.goto(url+LINK,wait_until='domcontentloaded')
        if case=='porch':
            g('#street-load').wait_for()
            p.wait_for_timeout(350)
            assert held and g('#exhibit').is_hidden()
            shot('loading')
            held.pop().continue_()
            g(READY).wait_for()
            shot('approach')
            assert '門廊' in g('#exhibit-hall').inner_text()
            start=pose(p)
            g('#close-exhibit').tap()
            g('.viewing-work').wait_for(state='detached')
            p.wait_for_timeout(750)
            assert pose(p)==start
            report['pose']=start
            shot('exit')
            # Escape on the first keyboard turn, while the lens is still moving.
            p.keyboard.press('e')
            g('.puppet-stage').wait_for(state='attached')
            assert not g(READY).count()
            p.keyboard.press('Escape')
            g('.viewing-work').wait_for(state='detached')
            p.wait_for_timeout(760)
            assert pose(p)==start and g('#exhibit').is_hidden()
            shot('interrupt')
        elif case=='leave':
            g('#near-action').filter(has_text='準備影偶').wait_for()
            p.wait_for_timeout(240)
            assert held and g('#exhibit').is_hidden()
            shot('waiting')
            g('#plaza').tap()
            p.wait_for_function("document.querySelector('#location').innerText==='中央廣場'")
            held.pop().continue_()
            p.wait_for_load_state('networkidle')
            assert g('#exhibit').is_hidden() and not g('.viewing-work').count()
            shot('away')
        elif case=='software':
            g(READY).wait_for()
            assert not g('#world').evaluate("c=>!!c.getContext('webgl2')")
            slide(2)
            shot('big')
            slide(4)
            shot('small')
            g('#close-exhibit').tap()
            g('.viewing-work').wait_for(state='detached')
        elif case=='drawing':
            g('#exhibit-body>[role=status]').filter(has_text='圖文備援').wait_for()
            assert g('#city-shadow-static tbody tr').count()==3
            assert g('#city-shadow-static').is_visible()
            shot('fallback')
            retry()
            slide(2)
            shot('retry')
        else:
            if case=='unavailable':
                g('#view-poster').wait_for()
            flat()
            reading(p,3)
            g('[data-guess="4"]').tap()
            reading(p,3)
            assert '你猜靠幕' in g('.shadow-guess').inner_text()
            slide(4)
            assert '猜靠幕，實際靠燈大' in g('.shadow-guess').inner_text()
            shot('flat')
            if case=='slide':
                retry()
                reading(p,4)
                assert '猜靠幕，實際靠燈大' in g('.shadow-guess').inner_text()
                shot('retry')
                g('#world').evaluate("c=>c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()")
                flat()
                reading(p,4)
                assert '猜靠幕，實際靠燈大' in g('.shadow-guess').inner_text()
                slide(2)
                shot('lost')
            g('#close-exhibit').tap()
            g('#exhibit').wait_for(state='hidden')
        if case in ('drawing','slide'):
            assert any('?retry=' in u for u in report['requests']),report
        assert not report['errors'],report
        report['passed']=True
        print('PASS',case,report['shots'],flush=True)
    except Exception:
        shot('failure')
        print('FAIL',case,report,g('#location').inner_text(),
              g('#exhibit').inner_text()[:165],flush=True)
        raise
    finally:
        (out/(case+'.json')).write_text(json.dumps(report,ensure_ascii=False,indent=2))
        p.close()


if __name__=='__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('--out',type=Path,required=True)
    ap.add_argument('--cases',default='slide,drawing,porch,leave,software,unavailable')
    args=ap.parse_args()
    args.out.mkdir(parents=True,exist_ok=True)
    with server() as base, sync_playwright() as pw:
        for t in args.cases.split(','):
            flags=['--disable-3d-apis','--disable-webgl','--disable-webgl2'] if t=='software' else [
                '--enable-unsafe-swiftshader','--use-angle=swiftshader']
            with pw.chromium.launch(executable_path=shutil.which('chromium'),args=flags) as browser:
                run(browser,base,args.out,t)
