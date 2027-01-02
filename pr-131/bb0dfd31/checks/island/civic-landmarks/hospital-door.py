"""Hold only the new, lazy room response. Verify a real walk can pause,
back out, come back, resume and retry without switching scenes or cameras."""
import argparse
from contextlib import nullcontext
import base64
import json
from pathlib import Path
import shutil
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from browser import act,new_page,pose,settle,GUIDE,sync_playwright,server
from campus import press
from crossings import INSTRUMENT
from moving_camera import MOTION
from window_route import enter

parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--out',type=Path,required=True)
parser.add_argument('--width',type=int,nargs='+',default=[1280,320,390])
parser.add_argument('--url',help='Run the same doorway test against a deployed island')
parser.add_argument('--source',help='Commit linked by the deployed footer')
args=parser.parse_args()
if args.url and not args.source:parser.error('Use --source to pin the deployed build')

def key(p,name,down,touch):
    if touch:
        box=p.locator('[data-key='+name+']').bounding_box()
        assert box
        touch.send('Input.dispatchTouchEvent',dict(type='touchStart' if down else 'touchEnd',
            touchPoints=[dict(x=box['x']+box['width']/2,y=box['y']+box['height']/2,id=1)] if down else []))
    else:
        p.locator('#world').focus()
        fn=p.keyboard.down if down else p.keyboard.up
        fn('w' if name=='up' else 's')

def test(b,url,w):
    dest=args.out/str(w)
    dest.mkdir(parents=True,exist_ok=True)
    errors=[]
    # Use the existing passive camera sampler, at a finer spacing just for
    # the two short door passages. This test is separate from budget runs.
    assert MOTION.count('<.98&&')==1
    watch=MOTION.replace('<.98&&','<.001&&')
    p=new_page(b,url,w,errors,2 if w<600 else 1,INSTRUMENT+'\n'+watch,
               height={320:568,390:844,1280:900}[w])
    p.set_default_timeout(105000)
    source=p.locator('#island-version').get_attribute('href')
    if args.source:assert source.endswith(args.source),source
    session=p.context.new_cdp_session(p) if w<600 else None
    press(p,'#scene-fullscreen')
    p.locator('#scene-fullscreen[aria-pressed=true]').wait_for()
    stalled=[]
    p.route(lambda url:'/hospital-inside.js' in url and 'retry=' not in url,
            lambda request:stalled.append(request))
    p.on('request',lambda req:print('room',req.url,flush=True) if 'hospital-inside.js' in req.url else None)
    enter(p,'hospital','clinic')
    p.wait_for_function("!document.querySelector('#viewer[data-glide]')")
    settle(p)
    assert not stalled
    p.evaluate('islandMotion.watch()')
    start=pose(p)
    # Read the two physical sills from the active import map, never set a pose.
    front,back=p.evaluate("""async()=>{
      const {hospitalPlan:h}=await import('./city/architecture/civic-landmarks/hospital-plan.js');
      const {clinic}=await import('./city/architecture/sites.js');
      return [h.outer,h.inner].map(z=>clinic.world(0,z)[1]);
    }""")
    rows=[]
    def record(tag):
        pos=pose(p)
        info=p.evaluate("""()=>{
          const c=document.querySelector('#world'),s=getComputedStyle(c);
          const load=document.querySelector('#street-load');
          const a=performance.getEntriesByName('island:residency').at(-1).detail;
          return {active:a.filter(r=>r.lod==='near'||r.lod==='local').map(r=>r.id),
            live:!c.hidden&&s.visibility==='visible'&&Number(s.opacity)>.98&&c.width*c.height>0,
            mask:!load.hidden&&load.classList.contains('landing'),busy:!load.hidden,
            page:performance.getEntriesByType('navigation').length};
        }""")
        assert info['page']==1 and info['live'] and not info['mask'] and 'clinic' in info['active'],info
        p.screenshot(path=dest/(tag+'.png'),scale='css')
        rows.append(dict(name=tag,pose=pos,**info))
        return pos
    def wait_at_lock():
        p.locator('#street-load.pending').wait_for()
        p.wait_for_function("""([front,back])=>{
          window.dispatchEvent(new PageTransitionEvent('pagehide'));
          const {z}=JSON.parse(sessionStorage.getItem('knowledge-city-place-v1'));
          return z<(front+back)/2+.157;
        }""",arg=[front,back])
        settle(p)
        a=pose(p)
        p.wait_for_timeout(825)
        assert pose(p)==a and back+.28<a['z']<front-.28,(a,pose(p))
    passages={}
    def capture(tag):
        rows,photos=p.evaluate("""()=>{
          islandMotion.active=false;
          return [islandMotion.samples,islandMotion.photos];
        }""")
        samples=[r for r in rows if 'photo' in r]
        assert len(samples)==len(photos)>5
        assert min(r['light'] for r in samples)>4 and max(r['delta'] for r in rows)<.56
        folder=dest/tag
        folder.mkdir(exist_ok=True)
        for i,pic in enumerate(photos):
            (folder/f'{i}.jpg').write_bytes(base64.b64decode(pic))
        (folder/'path.json').write_text(json.dumps(dict(samples=rows)))
        passages[tag]=dict(count=len(samples),minLight=min(r['light'] for r in samples),
                           largestStep=max(r['delta'] for r in rows))
        return samples
    record('street')
    p.evaluate('islandMotion.begin()')
    key(p,'up',True,session)
    try:
        wait_at_lock()
        record('waiting')
        assert len(stalled)==1
    finally:
        key(p,'up',False,session)
    # With a frame readback on every step, releasing a long press can take
    # the pedestrian right past the last pavement tile with a guide button.
    # Retreat one key/touch tap at a time until clear of the outer door.
    def back_to_lane():
        for _ in range(40):
            if pose(p)['z']>front+.82:break
            if session:p.locator('[data-key=down]').tap()
            else:
                p.locator('#world').focus()
                p.keyboard.press('s')
            settle(p)
        assert pose(p)['z']>front+.82 and p.locator(GUIDE).is_visible()
    back_to_lane()
    record('back-out')
    assert not rows[-1]['busy'] and 'clinic/inside' not in rows[-1]['active']
    capture('cancel')
    assert p.locator(GUIDE).inner_text()=='沿青綠線進大廳'
    p.evaluate('islandMotion.begin()')
    act(p,'f')
    wait_at_lock()
    waiting=record('guided')
    assert len(stalled)==1
    if w==390:
        # The real return control must work even while the guided entry
        # is held in the lock. A retry must not be necessary for leaving.
        press(p,'#return-to-entry')
        p.wait_for_function("document.querySelector('#building-visit').innerText==='沿青綠線進大廳'")
        assert record('guided-back-out')==start
        assert not rows[-1]['busy'] and 'clinic/inside' not in rows[-1]['active']
        transit=capture('guided-cancel')
        assert sum(back<r['z']<front for r in transit)>=4
        p.evaluate('islandMotion.begin()')
        act(p,'f')
        wait_at_lock()
        record('second-wait')
        assert len(stalled)==1
    if w==320:
        # A deliberately rejected local import must keep the street alive.
        stalled[0].abort('failed')
        p.locator('#street-load button').wait_for()
        assert record('retry')==waiting
        press(p,'#street-load button')
        p.locator('#street-load').wait_for(state='hidden')
        if p.locator(GUIDE).inner_text()=='沿青綠線進大廳':
            assert record('recovered')==waiting
            act(p,'f')
    else:
        stalled[0].continue_()
    p.wait_for_function("document.querySelector('#building-visit').innerText==='走到報到櫃台'")
    p.locator('#street-load').wait_for(state='hidden')
    assert record('inside')['z']<back and 'clinic/inside' in rows[-1]['active']
    transit=capture('in')
    assert transit[0]['z']>front and transit[-1]['z']<back
    assert p.evaluate("""crossings.filter(m=>m.phase==='interior-ready'&&m.id==='clinic/inside').length""")==1
    # Now back out by hand from the lobby, crossing both sills.
    p.evaluate('islandMotion.begin()')
    back_to_lane()
    record('street-again')
    transit=capture('out')
    assert transit[0]['z']<back and transit[-1]['z']>front
    assert not rows[-1]['busy'] and 'clinic/inside' not in rows[-1]['active']
    marks=p.evaluate('crossings')
    assert sum(e['phase']=='interior-release' for e in marks)==1
    assert any(e['phase']=='interior-cancel' for e in marks)
    assert sum(e['phase']=='interior-failed' for e in marks)==(1 if w==320 else 0)
    if w==320:
        assert p.evaluate("performance.getEntriesByType('resource').some(f=>f.name.includes('hospital-inside.js?retry=1'))")
    assert all(w==320 and 'ERR_FAILED' in e for e in errors),errors
    assert p.locator('#island-version').get_attribute('href')==source
    (dest/'steps.json').write_text(json.dumps(dict(url=p.url,source=source,start=start,rows=rows,events=marks,
        physical=False,width=w,passages=passages,errorsDuringForcedFailure=errors),ensure_ascii=False,indent=1))
    if session:session.detach()
    p.close()
    print('PASS door',w,'retreat, hold and '+('failure/retry' if w==320 else 'resume'),flush=True)

with (nullcontext(args.url) if args.url else server()) as url,sync_playwright() as pw,pw.chromium.launch(
        executable_path=shutil.which('chromium'),args=['--use-angle=swiftshader',
        '--enable-unsafe-swiftshader','--disable-dev-shm-usage']) as b:
    for width in args.width:test(b,url,width)
