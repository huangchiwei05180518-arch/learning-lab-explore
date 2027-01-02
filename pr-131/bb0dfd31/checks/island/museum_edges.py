"""Abort or hold a single museum request in one test browser, then navigate
using the actual room controls. Never substitute a successful model or inject a pose."""
from argparse import ArgumentParser
from pathlib import Path
from contextlib import nullcontext
import json,shutil
from browser import server, sync_playwright, new_page, pose, settle, visible_controls, GUIDE
from campus import view
from metro import push
from shuttle import wait_area
from crossings import INSTRUMENT
from landmarks import check_scene

def run(browser,url,width,out,version,case,room='museum'):
    out.mkdir(parents=True,exist_ok=True)
    errors,requests,held,shots=[],[],[],[]
    p=new_page(browser,url,width,errors,2 if width==390 else 1,INSTRUMENT,
        height={390:844,320:568}.get(width,900))
    p.set_default_timeout(65000)
    source=p.locator('#island-version').get_attribute('href')
    if version:assert source.endswith(version)
    result=dict(width=width,physical=False,source=source,version=browser.version,url=p.url,case=case,
                shots=shots,errors=errors,requests=requests)
    def snap(tag):
        view(p)
        path=out/(tag+'.png')
        p.screenshot(path=path,scale='css')
        here=pose(p)
        state=p.evaluate("""()=>({rooms:performance.getEntriesByName('island:residency').at(-1)
           .detail.filter(r=>r.lod==='near').map(r=>r.id),
           load:document.querySelector('#street-load').innerText,
           visible:!document.querySelector('#street-load').hidden,
           poster:!document.querySelector('#view-poster').hidden,
           title:document.querySelector('#location').innerText})""")
        if tag in ('restored','street','after-late'):state['paint']=check_scene(p,path)
        state.update(tag=tag,pose=here)
        shots.append(state)
        return state
    def intercept(route):
        requests.append(route.request.url)
        if len(requests)>1:route.continue_()
        elif case=='late':held.append(route)
        else:route.abort()
    try:
        p.wait_for_load_state('networkidle')
        asset='press-rig.mjs' if case=='rig' else 'museum-objects.js'
        if room=='art-gallery':asset='art-interior.js' if case=='rig' else 'art-objects.js'
        if room=='physics':asset='quantum-interior.js' if case=='rig' else 'quantum-objects.js'
        p.route('**/'+asset+'*',intercept)
        view(p)
        push(p,f'#markers [data-go="{room}"]')
        load=p.locator('#street-load')
        if case=='late':
            load.wait_for()
            p.wait_for_function("document.querySelector('#world').getAttribute('aria-busy')==='true'")
            for _ in range(32):
                if held:break
                p.wait_for_timeout(250)
            before=snap('pending')
            assert held and '載入' in before['load'] and before['visible']
            push(p,'#return-to-entry')
            load.wait_for(state='hidden')
            street=snap('street')
            held[0].continue_()
            p.wait_for_load_state('networkidle')
            after=snap('after-late')
            assert street['pose']==after['pose'] and not after['pose']['room']
            assert not p.evaluate("room=>crossings.some(r=>r.phase==='ready'&&r.id===room)",room)
            push(p,'#near-action')
        else:
            load.locator('button').wait_for()
            p.locator('#view-poster').wait_for()
            p.locator('#view-poster').evaluate('i=>i.decode()')
            before=snap('failed')
            assert before['poster'] and '原地重試' in before['load']
            assert len(errors)==1 and 'net::ERR_FAILED' in errors[0],errors
            result['expectedAbort']=errors.pop()
            push(p,'#near-action')
            if room=='physics':
                p.locator('#exhibit[open]').wait_for()
                assert '3D 未載入' in p.locator('#exhibit-title').inner_text()
                assert p.locator('#exhibit-body [data-city-article]').count()>=1
            else:
                p.locator('#city-shadow-distance' if room=='art-gallery' else '.ribbon-trace-action').wait_for()
            snap('reader')
            push(p,'#close-exhibit')
            push(p,'#street-load button')
        wait_area(p,room)
        load.wait_for(state='hidden')
        p.locator(GUIDE).wait_for()
        assert before['pose']==snap('restored')['pose']
        assert not p.locator('#view-poster').is_visible()
        visible_controls(p)
        assert p.evaluate("performance.getEntriesByType('navigation').length===1")
        if case!='late':assert len(requests)==2 and 'retry=1' in requests[-1]
        push(p,'#plaza')
        p.wait_for_function("document.querySelector('#location').innerText==='中央廣場'")
        p.wait_for_function("!assets.maps&&!performance.getEntriesByName('island:residency').at(-1).detail.some(r=>r.lod==='near')")
        snap('back')
        result['marks']=p.evaluate("room=>crossings.filter(r=>r.id===room)",room)
        assert [r['phase'] for r in result['marks']].count('ready')==1 and not errors
        assert any(r['phase']=='release' for r in result['marks'])
        result['passed']=True
        print('PASS',case,requests,flush=True)
    finally:
        if not result.get('passed'):p.screenshot(path=out/'failure.png',scale='css')
        (out/'result.json').write_text(json.dumps(result,ensure_ascii=False,indent=1))
        p.close()

if __name__=='__main__':
    ap=ArgumentParser(description=__doc__)
    ap.add_argument('out',type=Path)
    ap.add_argument('--version')
    ap.add_argument('--width',type=int,default=390)
    ap.add_argument('--url')
    ap.add_argument('--room',choices=['museum','art-gallery','physics'],default='museum')
    ap.add_argument('--cases',nargs='+',choices=['late','retry','rig'],default=['late','retry','rig'])
    args=ap.parse_args()
    flags=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']
    with (nullcontext(args.url) if args.url else server()) as base,sync_playwright() as pw:
        with pw.chromium.launch(executable_path=shutil.which('chromium'),args=flags) as browser:
            for case in args.cases:run(browser,base,args.width,args.out/case,args.version,case,args.room)
