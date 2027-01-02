"""Local-only, deliberately fail optional downloads and retain a plain fallback."""
from pathlib import Path
import argparse,json,shutil
from browser import server,sync_playwright,settle
from campus import press,view
from field_walk import button,stamps,DIALOG

def check(browser,site,out,source):
    out.mkdir(exist_ok=True,parents=True)
    errors=[]
    p=browser.new_page(viewport={'width':320,'height':568},device_scale_factor=2,is_mobile=True,has_touch=True,locale='zh-TW')
    p.set_default_timeout(20000)
    res={'errors':errors,'width':320,'physical':False,'browser':browser.version,'blocked':[],'fixture':True,'url':site}
    def shot(tag):
        settle(p);p.screenshot(path=out/(tag+'.png'),scale='css')
    def open_card():
        if not p.locator('#field-card').is_visible():press(p,'#city-place-toggle')
        press(p,'#field-card')
    def fail(route):
        res['blocked'].append(route.request.url)
        route.abort()
    g=p.locator
    try:
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.on('response',lambda r:errors.append((r.status,r.url))if r.status>=400 else None)
        p.route('**/city/walk.min.js*',fail)
        p.goto(site+'?place=camp-visitor',wait_until='networkidle')
        res['source']=g('#island-version').get_attribute('href')
        if source:assert res['source'].endswith(source)
        view(p)
        assert g('#world').is_hidden() and g('#viewer .poster').is_visible()
        if not g('#field-card').is_visible():press(p,'#city-place-toggle')
        assert '圖文備援' in g('#city-place-controls').inner_text()
        shot('poster')
        p.route('**/city/careers/field.min.js*',fail,times=1)
        open_card()
        repeat='#career-loading button:has-text("重試")'
        g(repeat).wait_for()
        shot('retry-field')
        press(p,repeat)
        g(DIALOG+'[data-page="gate"]').wait_for()
        shot('field')
        p.route('**/city/careers/cadet.min.js*',fail,times=1)
        button(p,'visit','camp-day')
        g(DIALOG+'[data-page="unavailable"]').wait_for()
        shot('retry-task')
        button(p,'retry-load')
        g(DIALOG+'[data-page="issue"]').wait_for()
        shot('cadet')
        button(p,'menu')
        requests=[]
        p.route('**/city/careers/tokens.min.js*',lambda r:requests.append(r),times=1)
        button(p,'visit','camp-command')
        g(DIALOG+'[data-page="loading"]').wait_for()
        shot('held')
        assert len(requests)==1
        button(p,'menu')
        button(p,'visit','camp-compare')
        button(p,'flip')
        with p.expect_response(lambda r:r.url==requests[0].request.url) as done:requests[0].continue_()
        assert done.value.status==200 and done.value.body()
        res['late']=requests[0].request.url
        p.wait_for_load_state('networkidle')
        assert g(DIALOG).get_attribute('data-desk')=='camp-compare'
        assert '亮斑跟著' in g(DIALOG+' main').inner_text()
        shot('retained')
        # No WebGL and no film. The readable transcript and interactive
        # figure must still work, including retry and the first Escape.
        p.route('**/*.mp4*',fail,times=2)
        assert not g('#field-film').count()
        button(p,'film')
        retry='#field-film [data-do=toggle]:has-text("重試")'
        g(retry).wait_for()
        shot('no-movie')
        press(p,'#field-film [data-do=script]')
        assert g('#field-film .script li').count()==9
        shot('captions')
        press(p,'#field-film [data-do=script]')
        press(p,retry)
        g(retry).wait_for()
        shot('movie-retry')
        p.keyboard.press('Escape')
        g('#field-film').wait_for(state='detached')
        assert '亮斑跟著' in g(DIALOG+' main').inner_text() and not stamps(p)
        assert len(res['blocked'])==5 and res['blocked'][-2]==res['blocked'][-1]
        shot('after-movie')
        p.keyboard.press('Escape')
        g(DIALOG).wait_for(state='detached')
        assert g('#world').is_hidden()
        open_card()
        button(p,'visit','camp-compare')
        assert '亮斑跟著' in g(DIALOG+' main').inner_text()
        button(p,'pair');button(p,'flip');button(p,'quiz')
        assert not stamps(p)
        button(p,'answer',1)
        assert stamps(p)==['camp-compare']
        shot('complete')
        button(p,'close')
        assert g('#viewer .poster').is_visible()
        assert len(res['blocked'])==5 and not errors
        res['passed']=True
        print('PASS 320px poster, field retry, film retry and transcript, independent game retry, late import, Escape and one earned seal')
    except Exception:
        shot('failure')
        raise
    finally:
        (out/'result.json').write_text(json.dumps(res,ensure_ascii=False,indent=2))
        p.context.close()

if __name__=='__main__':
    args=argparse.ArgumentParser()
    args.add_argument('--out',required=True,type=Path)
    args.add_argument('--source')
    opts=args.parse_args()
    with server() as site,sync_playwright() as pw,pw.chromium.launch(executable_path=shutil.which('chromium'))as b:
        check(b,site,opts.out,opts.source)
