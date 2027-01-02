"""Representative predictions from both shared links and the actual island.
Use --url .../knowledge-city.html to sample the deployed modules.
"""
import argparse
from contextlib import nullcontext
from pathlib import Path
import shutil
from browser import act, new_page, server, settle, sync_playwright
from campus import press, save, view
from campus_recheck import ready
from mission_labs import key
import flight
import lunar
import observatory as sky


def panel(p, kind):
    root=f'details[data-compare="{kind}"]'
    p.locator(root+'>summary').wait_for()
    if not p.locator(root).evaluate('n=>n.open'):
        press(p,root+'>summary')
    p.locator(root+' '+key('run')).wait_for()
    return root+' '


def predict(p,root,answer,correct,contains):
    press(p, root+f'[data-pick="{answer}"]')
    press(p, root+key('run'))
    verdict=p.locator(root+key('verdict'))
    verdict.wait_for()
    assert verdict.evaluate("n=>getComputedStyle(n).backgroundColor==='rgb(23, 54, 78)'")
    copy=verdict.inner_text()
    assert verdict.get_attribute('data-correct')==str(correct).lower(),copy
    assert contains in copy,copy
    return copy


def inspect(p,dest,root,tag):
    history=p.locator(root+key('history'))
    history.scroll_into_view_if_needed()
    settle(p)
    save(p,dest,tag)
    bad=p.locator(root+'.ki-station-exp').evaluate("""el=>{
      const r=[el,...el.querySelectorAll('button,select,input,article')];
      return r.filter(n=>{
        const b=n.getBoundingClientRect();
        if(!b.width||!b.height)return false;
        return b.left<-.5 || b.right>innerWidth+1 || n.scrollWidth>n.clientWidth+2 ||
         (n.matches('button,input,select') && (b.width<43.9 || b.height<43.9));
      }).map(n=>[n.tagName,n.dataset.kse,n.clientWidth,n.scrollWidth,n.innerText.slice(0,25)]);
    }""")
    assert not bad,(tag,bad)
    rows=history.locator('article').all_inner_texts()
    assert len(rows)==2 and rows[0]!=rows[1],rows
    print('PASS',tag,rows)
    return rows


def model(p,dest,tag,kind):
    sky.models_ready(p)
    if kind=='phase':
        press(p,'[data-angle="180"]')
        assert '滿月' in p.locator('.city-phase-dial').inner_text()
        root=panel(p,kind)
        predict(p,root,0,False,'月球 100%')
        p.locator(root+key('other')).select_option('1')
        predict(p,root,0,True,'地球 0%')
    else:
        press(p,'[data-radio="side"][data-value="far"]')
        root=panel(p,kind)
        predict(p,root,0,False,'太陽可直達')
        press(p,'[data-radio="time"][data-value="night"]')
        predict(p,root,0,True,'太陽受遮蔽')
    rows=inspect(p,dest,root,tag)
    press(p,root+key('log'))
    assert '觀月台' in p.locator(root+'.kse-log').inner_text()
    press(p,root+key('back'))
    if kind=='phase':
        press(p,'[data-angle="90"]')
        assert '上弦' in p.locator('.city-phase-dial').inner_text()
        assert '50%' in p.locator(root+key('result')).inner_text()
    return rows


def run(b,url,w,dest,only):
    errors=[]
    report=dict(url=url,width=w,errors=errors)
    p=None
    try:
        if only in ('all','shared'):
            p=sky.make_page(b,w,errors)
            if w==320:p.set_viewport_size(dict(width=w,height=568))
            for name,kind in [('moon-phase','phase'),('radio','radio')]:
                p.goto(url.rsplit('/',1)[0]+'/'+name+'-experiment.html')
                tag='shared-'+kind
                report[tag]=model(p,dest,tag,kind)
            p.context.close()
        def visit(place):
            return new_page(b,url+'?place='+place,w,errors,2 if w==390 else 1,
                flight.MONITOR+lunar.MONITOR,height={320:568,390:844}.get(w,900))
        if only in ('all','island'):
            p=visit('observatory')
            ready(p,'sky')
            view(p)
            act(p,'e')
            sky.stage(p)
            before=sky.sky_frame(p)
            press(p,'#sky-phase')
            report['island-phase']=model(p,dest,'island-phase','phase')
            press(p,'button:has-text("月背電波實驗")')
            report['island-radio']=model(p,dest,'island-radio','radio')
            sky.return_to_scope(p)
            assert before==sky.sky_frame(p)
            press(p,sky.LEAVE)
            sky.street(p)
            p.context.close()
        if only in ('all','lunar'):
            p=visit('spaceport')
            ready(p,'spaceport')
            report['version']=p.locator('#island-version').get_attribute('href')
            flight.launch(p)
            flight.jump(p,61)
            lunar.begin(p)
            lunar.hop(p,36)
            lunar.button(p,'call')
            lunar.button(p,'send')
            p.locator('[data-signal="reply"]').wait_for()
            root=panel(p,'call')
            predict(p,root,2,False,'訊號還在路上')
            p.locator(root+key('route')).select_option('2')
            p.locator(root+key('limit')).fill('3')
            predict(p,root,2,True,'中繼站')
            report['relay']=inspect(p,dest,root,'relay')
            lunar.button(p,'close')
            lunar.hop(p,46)
            lunar.button(p,'call')
            lunar.button(p,'send')
            p.locator('[data-signal="blocked"]').wait_for()
            report['signals']=p.evaluate('signals')
            assert [s['phase'] for s in report['signals']]==['sent','earth','reply','blocked']
            root=panel(p,'call')
            p.locator(root+key('route')).select_option('1')
            predict(p,root,0,True,'等得再久')
            assert lunar.frame(p)['blackout']
            save(p,dest,'blocked')
            lunar.button(p,'close')
            lunar.hop(p,68)
            lunar.button(p,'phase')
            disks=p.locator('.lunar-disks b')
            measured=disks.all_inner_texts()
            assert sum(int(s.rsplit(' ',1)[-1].rstrip('%')) for s in measured)==100,measured
            root=panel(p,'pair')
            predict(p,root,1,True,'月球 50%')
            p.locator(root+key('angle')).fill('0')
            p.locator(root+key('other')).select_option('1')
            predict(p,root,2,True,'地球 100%')
            report['pair']=inspect(p,dest,root,'pair')
            assert disks.all_inner_texts()==measured
            report['actual']=measured
            lunar.button(p,'close')
            assert lunar.frame(p)['t']==68
        assert not errors,errors
        report['status']='PASS'
    except Exception:
        print(errors)
        if p and not p.is_closed():save(p,dest,'trial-error')
        report['status']='FAIL'
        raise
    finally:
        dest.mkdir(exist_ok=True,parents=True)
        flight.record(dest/f'{w}-{only}-trials.json',report)
        if p and not p.is_closed():p.context.close()


if __name__=='__main__':
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--url')
    ap.add_argument('--out',type=Path,required=True)
    ap.add_argument('--width',type=int,default=390)
    ap.add_argument('--only',default='all',choices=['all','shared','island','lunar'])
    args=ap.parse_args()
    with (nullcontext(args.url) if args.url else server()) as site,sync_playwright() as pw:
        with pw.chromium.launch(executable_path=shutil.which('chromium'),
             args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']) as browser:
            run(browser,site,args.width,args.out,args.only)
