"""Fallback, a late cancelled import and keyboard exit. No visits grant a seal."""
import argparse
from contextlib import nullcontext
import json
from pathlib import Path
import shutil

from browser import server, settle, sync_playwright
from campus import press, save, view
from career import ROLES


def check(browser,site,dest,version,role):
    dest.mkdir(exist_ok=True,parents=True)
    place,block=ROLES[role][:2]
    task='#'+block+'-challenge'
    section,word,button=('消防局接報桌','119','體驗消防接報') if role=='intake' else ('交通棋盤','行人','體驗路口棋盤')
    url=site+'?place='+place
    result=dict(url=site,physical=False,touch=True,width=390,browser=browser.version,role=role,errors=[])
    errors=result['errors']
    try:
        plain=browser.new_page(java_script_enabled=False,viewport=dict(width=390,height=844),
            is_mobile=True,has_touch=True,locale='zh-TW')
        plain.goto(site,wait_until='networkidle')
        region=plain.locator('section.city-local-note').filter(has_text=section)
        region.wait_for()
        result['static']=region.inner_text()
        assert word in result['static'] and region.locator('a[href^="https://"]').count()
        assert not region.locator('button').count()
        region.scroll_into_view_if_needed()
        save(plain,dest,'static')
        plain.context.close()
        print('PASS static',flush=True)
        p=browser.new_page(viewport=dict(width=390,height=844),is_mobile=True,has_touch=True,locale='zh-TW')
        p.set_default_timeout(30000)
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.on('response',lambda r:errors.append([r.status,r.url]) if r.status>=400 else None)
        def engine_failure(route):
            result['blocked']=route.request.url
            route.abort()
        p.route('**/city/walk.min.js*',engine_failure)
        p.goto(url,wait_until='networkidle')
        g=p.locator
        view(p)
        result['source']=g('#island-version').get_attribute('href')
        assert not version or result['source'].endswith(version)
        assert g('#world').is_hidden() and g('#viewer .poster').is_visible()
        assert result.get('blocked')
        key='#city-place-controls button:has-text("'+button+' · 平面備援")'
        if not g(key).is_visible():
            press(p,'#city-place-toggle')
        g(key).wait_for()
        g(key).scroll_into_view_if_needed()
        save(p,dest,'entry')
        pending=[]
        p.route('**/city/careers/'+role+'.min.js*',lambda r:pending.append(r),times=1)
        press(p,key)
        g('#career-loading[open]').wait_for()
        settle(p)
        assert len(pending)==1
        save(p,dest,'loading')
        press(p,'#career-loading button:has-text("回原處")')
        assert not g(task).count()
        with p.expect_response(lambda r:r.url==pending[0].request.url) as response:
            pending[0].continue_()
        assert response.value.status==200
        assert response.value.body()
        p.wait_for_load_state('networkidle')
        settle(p)
        assert not g(task).count() and not g('#career-loading').count()
        result['cancelled']=pending[0].request.url
        save(p,dest,'late')
        if not g(key).is_visible():
            press(p,'#city-place-toggle')
        press(p,key)
        g(task+'[open]').wait_for()
        result['flat']=g(task+' main').inner_text()
        save(p,dest,'flat')
        press(p,task+' [data-do=close]')
        g(task).wait_for(state='detached')
        assert g('#world').is_hidden() and g('#viewer .poster').is_visible()
        assert not p.evaluate("localStorage.getItem('knowledge-island:learned:1')")
        assert not errors,errors
        p.context.close()
        result['passed']=True
        print('PASS flat, cancelled import, reopen, unchanged passport',flush=True)
    except Exception:
        live=p if 'p' in locals() else plain
        print(live.url,live.locator('body').inner_text()[:285],errors,flush=True)
        save(live,dest,'failure')
        raise
    finally:
        (dest/'result.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))


if __name__=='__main__':
    cli=argparse.ArgumentParser()
    cli.add_argument('output',type=Path)
    cli.add_argument('--url')
    cli.add_argument('--version',default='')
    cli.add_argument('--role',choices=ROLES,default='intake')
    args=cli.parse_args()
    with (nullcontext(args.url) if args.url else server()) as site, sync_playwright() as pw:
        with pw.chromium.launch(executable_path=shutil.which('chromium'),args=[
            '--disable-webgl','--disable-dev-shm-usage']) as browser:
            check(browser,site,args.output,args.version,args.role)
