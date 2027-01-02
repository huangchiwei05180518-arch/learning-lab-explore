"""Real station door, ticket dialog, orientation changes, aborted and late requests.
Inject failures into this browser only. Keep the same page, including during a retry.
"""
from argparse import ArgumentParser
from contextlib import nullcontext
import json
from pathlib import Path
import shutil

from browser import GUIDE, act, new_page, pose, server, settle, sync_playwright, visible_controls
from campus import view
from crossings import INSTRUMENT
from landmarks import check_scene
from metro import push
from rail_ticket import SLIP, DIALOG, NOTE, open_station, stop
from terminal_door import walk, POSITION


def check(b,site,dest,case,version):
    out=dest/case
    out.mkdir(parents=True,exist_ok=True)
    errors,shots,held=[],[],[]
    settings="localStorage.setItem('knowledge-island:display:1',JSON.stringify({large:true,mode:'eco'}));"
    p=new_page(b,site,390,errors,2,INSTRUMENT+(settings if case=='turn' else ''),height=844)
    p.set_default_timeout(75000)
    actual=p.locator('#island-version').get_attribute('href')
    if version:
        assert actual.endswith(version)
    result=dict(url=p.url,source=actual,width=390,dpr=2,physical=False,touch=True,case=case,
                browser=b.version,consoleErrors=errors,steps=shots)
    failed_requests=[]
    result['requestFailures']=failed_requests
    p.on('requestfailed',lambda req:failed_requests.append([req.url,req.failure]))
    def check_errors():
        expected=[r.request.url for r in held] if case=='retry' else []
        assert all(u in expected and code=='net::ERR_FAILED' for u,code in failed_requests),failed_requests
        assert len(errors)<=len(expected) and all(msg=='Failed to load resource: net::ERR_FAILED' for msg in errors),errors
    def snap(tag):
        settle(p)
        path=out/(tag+'.png')
        state=p.evaluate("""()=>{
          const modal=document.querySelector('#exhibit[open]'), issues=[];
          const text=s=>{const t=document.querySelector(s);return t?.getClientRects().length?t.innerText.trim():''};
          const selector=modal?'#close-exhibit,.rail-note button,.rail-note input,.rail-slip':
            '#viewer button,#rail-ticket';
          for(const button of document.querySelectorAll(selector)){
            if(!button.getClientRects().length||getComputedStyle(button).visibility==='hidden')continue;
            const r=button.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
            if(!button.contains(hit)||r.left<0||r.top<0||r.right>innerWidth+1||r.bottom>innerHeight+1||
               button.scrollWidth>button.clientWidth+1)issues.push([button.id||button.className||button.textContent,r,hit?.id]);
          }
          return {issues,where:text('#location'),load:text('#street-load'),dialog:text('.rail-note'),guide:text('#building-visit'),
             use:text('#building-use'),slip:text('#rail-ticket'),memo:document.querySelector('.rail-note input')?.value,
             stamps:document.querySelectorAll('.rail-stamps li[data-ok]').length,overflow:document.documentElement.scrollWidth-innerWidth};
        }""")
        state.update(tag=tag,pose=pose(p),size=p.viewport_size)
        shots.append(state)
        p.screenshot(path=path,scale='css')
        print(case,tag,state['issues'],state['load'],flush=True)
        if not state['dialog']:
            visible_controls(p)
            state['paint']=check_scene(p,path)
        assert not state['issues'] and state['overflow']<=1,state
        check_errors()
        return state

    def abort(r):
        held.append(r)
        r.abort()
    def ready():
        p.wait_for_function(POSITION+".some(r=>r.id==='rail/inside'&&r.lod==='local')")
        p.locator('#street-load').wait_for(state='hidden')
    def rotate(w,h):
        p.set_viewport_size(dict(width=w,height=h))
        settle(p)

    try:
        if case in ('retry','late'):
            p.route('**/city/architecture/rail-hall.js*',abort if case=='retry' else lambda r:held.append(r),times=1)
        open_station(p)
        if case in ('retry','late'):
            walk(p,'w','z',49.69,-1)
            banner=p.locator('#street-load')
            banner.wait_for()
            if case=='retry':
                banner.locator('button').wait_for()
                failed=snap('failed')
                assert '室內設備未載入' in failed['load'] and '原地重試' in failed['load']
                push(p,'#street-load button')
                ready()
                assert snap('restored')['pose']==failed['pose']
            else:
                pending=snap('pending')
                assert '正在載入站內設備' in pending['load'] and len(held)==1
                assert p.locator(GUIDE).is_disabled()
                walk(p,'s','z',51.4,1)
                banner.wait_for(state='hidden')
                outside=snap('outside')
                held[0].continue_()
                p.wait_for_load_state('networkidle')
                assert p.evaluate("crossings.some(r=>r.phase==='interior-cancel')&&!crossings.some(r=>r.phase==='interior-ready')")
                assert outside['pose']==snap('late')['pose']
                walk(p,'w','z',49.69,-1)
                ready()
                snap('again')
        if case=='retry':
            p.route('**/city/rail-note.js*',abort,times=1)
            push(p,SLIP)
            p.locator(DIALOG+' button').wait_for()
            failed=snap('note-failed')
            assert '重試' in failed['dialog'] and '大廳月台' in failed['dialog'] and len(held)==2
            push(p,DIALOG+' button')
            p.locator(DIALOG+' input').wait_for()
            assert snap('note-restored')['pose']==failed['pose']
            push(p,'#close-exhibit')
        if case=='turn':
            stop(p,1)
            before=snap('desk')
            push(p,SLIP)
            p.locator(DIALOG+' input').fill(NOTE)
            p.locator('#close-exhibit').focus()
            for w,h in [(390,844),(844,390),(568,320),(320,568)]:
                rotate(w,h)
                tag='note-'+str(w)
                message=snap(tag)
                assert message['memo']==NOTE and message['pose']==before['pose']
            push(p,'[data-station=isle-west]')
            push(p,'#close-exhibit')
            view(p)
            assert snap('narrow')['pose']==before['pose']
            stop(p,2)
            act(p,'e')
            assert snap('printer')['slip']=='車票'
            push(p,SLIP)
            assert snap('issued')['stamps']==1
            push(p,'[data-station=island-sports]')
            changed=snap('changed')
            assert changed['stamps']==0 and changed['memo']==NOTE
            push(p,'#close-exhibit')
            view(p)
            reset=snap('reset')
            assert reset['slip']=='查路線' and reset['use']=='列印車票'
            act(p,'e')
            rotate(568,320)
            view(p)
            snap('landscape')
            rotate(390,844)
            stop(p,3)
            act(p,'e')
            p.locator(DIALOG+' input').wait_for()
            assert snap('board')['stamps']==1
            push(p,'#close-exhibit')
            stop(p,4)
            act(p,'e')
            snap('gate')
            push(p,'#city-map-toggle')
            push(p,'#city-map-content [data-place-id="island-sports"]')
            p.wait_for_function("document.querySelector('#location').innerText.includes('體育館站')")
            view(p)
            if not p.locator(SLIP).is_visible():
                stop(p,1)
            push(p,SLIP)
            p.locator(DIALOG+' input').wait_for()
            jumped=snap('map-arrival')
            assert jumped['stamps']==2 and jumped['memo']==NOTE and '先搭車回大廳' in jumped['dialog']
            push(p,'#close-exhibit')
        push(p,'#plaza')
        p.wait_for_function("document.querySelector('#location').innerText==='中央廣場'")
        snap('plaza')
        assert p.evaluate('performance.getEntriesByType("navigation").length===1')
        check_errors()
        if case=='retry':
            assert len(failed_requests)==len(held)==2
        # Only errors from the two explicitly aborted requests were permitted above.
        result['errors']=[msg for msg in errors if msg!='Failed to load resource: net::ERR_FAILED']
        result['passed']=True
    except Exception:
        p.screenshot(path=out/'failure.png',scale='css')
        raise
    finally:
        result['events']=p.evaluate("crossings.filter(m=>m.id==='rail/inside')")
        (out/'result.json').write_text(json.dumps(result,ensure_ascii=False,indent=1))
        p.close()


if __name__=='__main__':
    cli=ArgumentParser()
    cli.add_argument('--captures',required=True,type=Path)
    cli.add_argument('--case',choices=['turn','late','retry'],nargs='+',default=['turn','late','retry'])
    cli.add_argument('--url')
    cli.add_argument('--source')
    args=cli.parse_args()
    flags=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']
    with (nullcontext(args.url) if args.url else server()) as url,sync_playwright() as pw:
        with pw.chromium.launch(executable_path=shutil.which('chromium'),args=flags) as browser:
            for which in args.case:
                check(browser,url,args.captures,which,args.source)
