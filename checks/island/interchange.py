"""Use the shopping street in both directions. Leave each metro at street level."""
import argparse
import os
import shutil
from pathlib import Path

from browser import (capture, check_arrival, choose, follow, new_page, plaza, pose, server,
                     settle, sync_playwright, visible_controls, GUIDE)
from crossings import (INSTRUMENT, compact_trace, process_peak,
                       rail_trip, station_to_shuttle, transitions)
from metro import ACTION, button, push
from shuttle import wait_area

CHANGE='#rail-direction'


def transfer(page, key, dest):
    width=page.viewport_size['width']
    expected={'rail':'步行轉火車','shuttle':'步行轉公車','metro':'步行轉捷運'}[key]
    assert page.locator(CHANGE).inner_text()==expected
    assert page.locator(CHANGE).get_attribute('aria-keyshortcuts')=='E'
    if key=='shuttle':
        assert page.locator(ACTION).is_hidden()
    visible_controls(page)
    before=pose(page)
    capture(page,dest,str(width)+'-'+key+'-departure')
    if width<600:
        push(page,CHANGE)
    else:
        page.locator('#world').focus()
        page.keyboard.press('e')
    page.wait_for_function("document.querySelector('#building-visit').innerText==='停下來'")
    across=page.evaluate("""()=>new Promise(done=>{
        let steps=0,prev=null,gap=0,y=0;
        const start=performance.now();
        function sample(){
            window.dispatchEvent(new PageTransitionEvent('pagehide'));
            const p=JSON.parse(sessionStorage.getItem('knowledge-city-place-v1'));
            y=Math.max(y,Math.abs(p.elevation));
            if(prev)gap=Math.max(gap,Math.hypot(p.x-prev.x,p.z-prev.z));
            prev=p;
            const walk=document.querySelector('#building-visit');
            if(walk.innerText==='停下來'&&performance.now()-start<39000){
                steps++;requestAnimationFrame(sample);
            }else done({steps,gap,y});
        }sample();
    })""")
    wait_area(page,key)
    assert across['steps']>=10 and across['gap']<2 and across['y']==0,across
    after=pose(page)
    assert abs(after['x']-before['x'])>23 and not after['flying']
    check_arrival(page,key,expected)
    visible_controls(page)
    capture(page,dest,str(width)+'-'+key+'-arrival')
    print(width,expected,across,flush=True)


def gate_to_gate(page, origin, destination, dest=None):
    assert origin in page.locator('#location').inner_text()
    assert page.locator(ACTION).is_hidden() and pose(page)['elevation']==0
    name=str(page.viewport_size['width'])+('-m1' if origin=='市中心站' else '-m2')
    capture(page,dest,name+'-street')
    for _ in range(8):
        if page.locator(ACTION).is_visible():
            break
        follow(page)
    assert pose(page)['elevation']==-4.32 and 'B1' in page.locator('#location').inner_text()
    capture(page,dest,name+'-platform')
    if page.locator(ACTION).inner_text()=='候車':
        button(page,'候車')
    rail_trip(page,destination)
    assert pose(page)['elevation']==-4.32 and 'B1' in page.locator('#location').inner_text()
    follow(page)
    follow(page)
    assert pose(page)['elevation']==0
    assert page.locator(ACTION).is_hidden()
    assert destination in page.locator('#location').inner_text()
    print(page.viewport_size['width'],origin,'B1 ride and surface at',destination,flush=True)


def bookmarks(browser,url,width,dest=None):
    for key,origin,other in [('metro-centre','市中心站','校園站'),('metro-campus','校園站','市中心站')]:
        errors=[]
        page=new_page(browser,url+'?place='+key,width,errors,2 if width==390 else 1,INSTRUMENT)
        wait_area(page,'metro')
        page.locator(GUIDE).wait_for()
        page.locator('#viewer').scroll_into_view_if_needed()
        before=pose(page)
        gate_to_gate(page,origin,other,dest)
        gate_to_gate(page,other,origin,dest)
        assert pose(page)==before
        plaza(page)
        settle(page)
        transitions(page.evaluate('crossings'))
        assert page.evaluate('!assets.overlap&&!assets.maps')
        assert not errors,errors
        page.close()
        print('OK',width,key,'bookmark to the same street entrance',flush=True)


def through(browser,url,width,dest=None,proof=None):
    # One page, one initial map choice. No direct arrivals between the
    # railway, bus and tube. The return must find each vehicle where we left it.
    errors=[]
    dpr=2 if width==390 else 1
    page=new_page(browser,url,width,errors,dpr,INSTRUMENT)
    choose(page,'island-station','rail')
    page.locator('#viewer').scroll_into_view_if_needed()
    page.evaluate('window.journeyStarted=performance.now()')
    here=pose(page)
    station_to_shuttle(page)
    print('rail to curb',width,flush=True)
    for stop in ('中央廣場','商圈'):
        rail_trip(page,stop,shuttle=True)
    transfer(page,'metro',dest)
    gate_to_gate(page,'市中心站','校園站')
    gate_to_gate(page,'校園站','市中心站')
    transfer(page,'shuttle',dest)
    for stop in ('中央廣場','車站前'):
        rail_trip(page,stop,shuttle=True)
    transfer(page,'rail',dest)
    assert pose(page)==here,(pose(page),here)
    assert page.evaluate('window.journeyStarted>0 && performance.getEntriesByType("navigation").length===1')
    plaza(page)
    settle(page)
    trace=page.evaluate('crossings')
    transitions(trace)
    phases=[r['phase'] for r in trace if r['phase'].startswith(('ride-','bus-'))]
    train=['ride-'+key for key in ('board','depart','arrive','exit')]*2
    bus=['bus-'+key for key in ('board','arrive','exit')]*2
    assert phases==train+bus+train+bus,phases
    ready=[r['id'] for r in trace if r['phase']=='ready']
    assert ready==['rail','shuttle','metro','shuttle','rail'],ready
    assets=page.evaluate('assets')
    assert not assets.get('overlap') and not assets['maps'] and assets['maxMaps']
    assert not errors,errors
    limit=24*1024**2
    peak=max(r['total'] for r in trace)
    assert peak<=limit
    if proof:
        assets['linuxRendererPeakRSS']=process_peak(browser)
        summary=dict(browser=browser.version,width=width,dpr=dpr,software=False,route='interchange',
                     cycles=1,events=len(trace),limit=limit,allocations=assets)
        proof.parent.mkdir(parents=True,exist_ok=True)
        proof.write_text(compact_trace(summary,trace))
    print('OK',width,'through trip and return, 8 rides on one page, peak',peak,'ready',ready,flush=True)
    page.close()


def roundtrip(browser,url,width,dest=None,walk_only=False):
    errors=[]
    page=new_page(browser,url,width,errors,2 if width==390 else 1,INSTRUMENT)
    choose(page,'metro-centre','metro')
    page.locator('#viewer').scroll_into_view_if_needed()
    here=pose(page)
    transfer(page,'shuttle',dest)
    transfer(page,'metro',dest)
    assert pose(page)==here
    assert page.evaluate(r'''!performance.getEntriesByType("resource").some(r=>
        /\/(power|wafer)-studio\.js/.test(r.name))'''), 'Transfer streamed a gallery'
    if not walk_only:
        gate_to_gate(page,'市中心站','校園站')
        gate_to_gate(page,'校園站','市中心站')
        assert pose(page)==here
        plaza(page)
        choose(page,'metro-campus','metro')
        here=pose(page)
        gate_to_gate(page,'校園站','市中心站')
        gate_to_gate(page,'市中心站','校園站')
        assert pose(page)==here
    plaza(page)
    settle(page)
    trace=page.evaluate('crossings')
    transitions(trace)
    assert page.evaluate('!assets.overlap&&!assets.maps')
    assert not errors,errors
    peak=max(r['total'] for r in trace)
    assert peak<=24*1024**2
    print('OK',width,'curb and metro, same door, one owner, peak',peak,
          'ready',[r['id'] for r in trace if r['phase']=='ready'],flush=True)
    page.close()


if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--width',type=int,default=390)
    cli.add_argument('--captures',type=Path)
    modes=cli.add_mutually_exclusive_group()
    modes.add_argument('--walk-only',action='store_true')
    modes.add_argument('--bookmarks',action='store_true')
    modes.add_argument('--through',action='store_true')
    cli.add_argument('--proof',type=Path,help='Record the through trip')
    args=cli.parse_args()
    if args.proof and not args.through:
        cli.error('--proof requires --through')
    flags=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']
    with server() as base,sync_playwright() as driver:
        with driver.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'),args=flags) as b:
            if args.bookmarks:
                bookmarks(b,base,args.width,args.captures)
            elif args.through:
                through(b,base,args.width,args.captures,args.proof)
            else:
                roundtrip(b,base,args.width,args.captures,args.walk_only)
