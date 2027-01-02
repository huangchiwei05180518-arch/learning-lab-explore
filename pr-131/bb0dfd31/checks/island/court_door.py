"""Visit the gym, borrow a cutaway from the street and test a failed or late court.
The held/aborted request applies only to the test browser, including with --url.
"""
import argparse
from contextlib import nullcontext
import json
from pathlib import Path
import shutil
from browser import (sync_playwright, server, new_page, choose, follow, pose, settle,
                     visible_controls, plaza, GUIDE)
from campus import view, press
from crossings import INSTRUMENT, compact_trace, transitions
from terminal_door import walk, POSITION
from landmarks import check_scene

ROOM='gym/inside'
HELD='**/city/architecture/gym-interior.js*'


def run(browser, url, dest, case, version, width):
    errors, photos, held = [], [], []
    p = new_page(browser, url, width, errors, 2 if width==390 else 1, INSTRUMENT,
                 height={390:844,320:568}.get(width,900))
    p.set_default_timeout(64000)
    folder=dest / (str(width)+'-'+case)
    folder.mkdir(parents=True, exist_ok=True)
    loading=p.locator('#street-load')
    guide=p.locator(GUIDE)
    ready=POSITION+".some(r=>r.id==='gym/inside'&&r.lod==='local')"

    def snap(tag):
        settle(p)
        visible_controls(p)
        path=folder/(tag+'.png')
        p.screenshot(path=path,scale='css')
        state=dict(tag=tag,place=pose(p),guide=guide.inner_text(),stats=check_scene(p,path),
                   notice=loading.inner_text() if loading.is_visible() else '',
                   rows=p.evaluate(POSITION+".filter(r=>r.id.startsWith('gym'))"))
        photos.append(state)
        print(case,tag,state['notice'],[r['id'] for r in state['rows']])
        return state

    def arrived():
        p.wait_for_function(ready)
        loading.wait_for(state='hidden')

    def released():
        p.wait_for_function('!'+ready)
        loading.wait_for(state='hidden')

    def interrupt(route):
        held.append(route)
        if case=='retry':
            route.abort('failed')

    try:
        source=p.locator('#island-version').get_attribute('href')
        assert not version or source.endswith(version)
        view(p)
        if case!='roof':
            p.route(HELD,interrupt,times=1)
        choose(p,'sports','gym')
        view(p)
        outside=snap('outside')
        assert len(outside['rows'])==1 and not held
        assert not p.evaluate(r"""performance.getEntriesByType('resource')
            .some(r=>/\/(gym-interior\.js|table-tennis\.js|sports-world\.mjs|geometry\.mjs)/.test(r.name))""")
        if case=='roof':
            press(p,'#city-place-toggle')
            press(p,'#building-view')
            assert snap('roof')['rows']==outside['rows']
            press(p,'#building-roof')
            arrived()
            cut=snap('open')
            assert cut['place']==outside['place'] and len(cut['rows'])==2
            press(p,'#building-resume')
            released()
            back=snap('resumed')
            assert (back['rows'],back['place'])==(outside['rows'],outside['place'])
            follow(p)
        else:
            # The request must start on the approach. The door and the
            # same three-dimensional stair stay visible while it is held.
            walk(p,'w','x',-48.01,-1)
            p.wait_for_function("crossings.some(m=>m.phase==='interior-request')")
            assert len(held)==1
            early=snap('approach')
            assert early['place']['x']> -52 and not early['notice']
            follow(p)
            if case=='late':
                loading.wait_for()
                assert '正在載入體育館場地' in snap('waiting')['notice'] and len(held)==1
                walk(p,'s','x',-44.32,1)
                released()
                assert len(snap('cancelled')['rows'])==1
                held[0].continue_()
                p.wait_for_load_state('networkidle')
                assert not p.evaluate("crossings.some(m=>m.phase==='interior-ready')")
                assert p.evaluate("crossings.some(m=>m.phase==='interior-cancel')")
                walk(p,'w','x',-52.676,-1)
            else:
                loading.locator('button').wait_for()
                stopped=snap('failed')
                assert '原地重試' in stopped['notice'] and len(held)==1
                press(p,'#street-load button')
        arrived()
        inside=snap('inside')
        assert len(inside['rows'])==2 and guide.is_enabled()
        if case=='retry':
            assert stopped['place']==inside['place'] and stopped['guide']==inside['guide']
            assert p.evaluate("crossings.some(m=>m.phase==='interior-failed')")
            errors[:]=[e for e in errors if 'net::ERR_FAILED' not in e]
        walk(p,'s','x',-51.465,1)
        at_door=snap('threshold')
        assert len(at_door['rows'])==2 and p.evaluate(ready)
        walk(p,'s','x',-44.32,1)
        released()
        assert snap('street')['rows']==outside['rows']
        walk(p,'w','x',-52.593,-1)
        arrived()
        assert snap('return')['rows']==inside['rows']
        assert p.evaluate("""performance.getEntriesByType('resource')
            .filter(e=>e.name.includes('/gym-interior.js')&&e.transferSize).length""")==1
        plaza(p)
        distant=snap('plaza')['rows']
        assert all(row['id']=='gym' and row['lod']=='far' for row in distant), distant
        marks=p.evaluate('crossings')
        transitions(marks)
        phases=[r['phase'] for r in marks if r['id']==ROOM]
        assert phases.count('interior-ready')==phases.count('interior-release')==(3 if case=='roof' else 2)
        assert phases[-1]=='interior-release'
        assert not p.evaluate('assets.overlap || assets.maps')
        peak=max(m['total'] for m in marks)
        assert not errors and peak<=24*1024**2
        assert p.evaluate("performance.getEntriesByType('navigation').length")==1
        result=dict(url=url,source=source,browser=browser.version,width=width,scenario=case,errors=errors,
                    frames=photos,phases=phases,peak=peak,physical=False,passed=True)
        (folder/'result.json').write_text(json.dumps(result,ensure_ascii=False,indent=1))
        stats=dict(browser=browser.version,width=width,dpr=p.evaluate('devicePixelRatio'),
                   software=False,events=len(marks),route=case,cycles=phases.count('interior-ready'),
                   limit=24*1024**2,allocations=p.evaluate('assets'))
        (folder/'marks.json').write_text(compact_trace(stats,marks))
        print('PASS',width,case,peak)
    except Exception:
        p.screenshot(path=folder/'error.png',scale='css')
        print('failed',errors,pose(p))
        raise
    finally:
        p.context.close()


if __name__=='__main__':
    arg=argparse.ArgumentParser(description=__doc__)
    arg.add_argument('out',type=Path)
    arg.add_argument('--width',type=int,default=390)
    arg.add_argument('--url')
    arg.add_argument('--version')
    arg.add_argument('--cases',nargs='+',choices=['late','retry','roof'],default=['late','retry','roof'])
    a=arg.parse_args()
    with (nullcontext(a.url) if a.url else server()) as url,sync_playwright() as pw:
        with pw.chromium.launch(executable_path=shutil.which('chromium'),
            args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']) as b:
            for case in a.cases:
                run(b,url,a.out,case,a.version,a.width)
