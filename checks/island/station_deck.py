"""Visitor controls, memory, cold traffic and failure paths on the actual island.

Use --url for the deployed knowledge-city.html. Desktop and touch are
Chromium contexts, never a substitute for a physical phone or GPU profile.
"""
import argparse
from contextlib import nullcontext
from pathlib import Path
import shutil
import subprocess

import flight
import lunar
from browser import ROOT as ROOT_DIR, new_page, server, sync_playwright, settle
from campus import press, save
from crossings import INSTRUMENT

ROOT = '.station-tour'
DECK = ROOT + '[data-position]'
EXIT = '.station-exit'
CLOSE = '.station-card-head button'
ACTION = '.station-room-actions button:first-child'
EXPERIMENT = '.ki-station-exp'
LOOK = '#station-look-equipment'


def check_controls(p):
    """No clicks delegated to an element behind a button, even after rotation."""
    problems = p.evaluate("""() => {
      const bad=[],seen=[];
      for (const node of document.querySelectorAll('.station-tour button,#plaza,#scene-fullscreen')) {
        const r=node.getBoundingClientRect();
        if(!r.width||!r.height||node.closest('.ki-station-exp'))continue;
        const label=node.getAttribute('aria-label')||node.innerText;
        if (r.left<-1||r.top<-1||r.right>innerWidth+1||r.bottom>innerHeight+1||
            r.height<43.9||r.width<43.9||node.scrollWidth>node.clientWidth+1)bad.push([label,r.toJSON()]);
        for (const [u,v] of [[.5,.5],[.18,.18],[.82,.82]]) {
          const hit=document.elementFromPoint(r.x+r.width*u,r.y+r.height*v);
          if(!node.contains(hit))bad.push([label,'covered',hit?.className]);
        }
        for(const [id,b] of seen)if(Math.min(b.right,r.right)-Math.max(b.left,r.left)>1&&
          Math.min(b.bottom,r.bottom)-Math.max(b.top,r.top)>1)bad.push([label,'overlap',id]);
        seen.push([label,r]);
      }
      const scroll=[document.documentElement,...document.querySelectorAll('.station-tour, .station-card, .ki-station-exp')];
      for(const node of scroll)if(node.clientWidth&&node.scrollWidth>node.clientWidth+1)
        bad.push([node.className,'horizontal overflow',node.scrollWidth,node.clientWidth]);
      return bad;
    }""")
    assert not problems, problems


def pose(p):
    return p.locator(ROOT).evaluate('e=>({...e.dataset})')


def aim_forward(p, touch):
    # A drag across the actual viewport. Only read displayed coordinates
    # to compensate for the distance travelled during the last held frame.
    for _ in range(6):
        r = pose(p)
        yaw, pitch = float(r['yaw']), float(r['pitch'])
        if abs(yaw)<.012 and abs(pitch)<.012:
            return
        box = p.locator('.station-pan').bounding_box()
        w, h = box['width'], box['height']
        dx = max(-w*.69, min(w*.69, yaw/.006))
        dy = max(-h*.28, min(h*.28, pitch/.005))
        x, y = box['x']+w*.5-dx/2, box['y']+h*.48-dy/2
        if touch:
            c = p.context.new_cdp_session(p)
            for event, n in [('touchStart',0), ('touchMove',.5), ('touchMove',1), ('touchEnd',None)]:
                pts = [] if n is None else [dict(x=x+dx*n,y=y+dy*n)]
                c.send('Input.dispatchTouchEvent',dict(type=event,touchPoints=pts))
            c.detach()
        else:
            p.mouse.move(x,y)
            p.mouse.down()
            p.mouse.move(x+dx,y+dy,steps=3)
            p.mouse.up()
        settle(p)
    raise AssertionError(('could not face along corridor',pose(p)))


def move(p,key,target,touch):
    axis = 0 if key in 'ad' else 1
    sign = 1 if key in 'ds' else -1
    if touch:
        button = p.locator('.station-movement button').nth('wsadqe'.index(key))
        r = button.bounding_box()
        c = p.context.new_cdp_session(p)
        c.send('Input.dispatchTouchEvent',dict(type='touchStart',
               touchPoints=[dict(x=r['x']+r['width']/2,y=r['y']+r['height']/2)]))
    else:
        p.locator(ROOT).focus()
        p.keyboard.down(key)
    try:
        p.wait_for_function("""([axis,v,s])=>{
          const r=document.querySelector('.station-tour').dataset.position;
          return s*(Number(r.split(',')[axis])-v)>=0;
        }""",arg=[axis,target,sign],timeout=45000)
    finally:
        if touch:
            c.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
            c.detach()
        else:
            p.keyboard.up(key)
    settle(p)
    assert not p.locator('.station-movement [data-held]').count()
    assert not p.locator(EXPERIMENT).count(), 'Movement ended on a newly revealed interaction'


def approach_air(p, touch):
    """Line up with the air rack from either side, leaving room to release a key."""
    script = """
      import {deckPlan} from './city/flight/deck-route.js';
      console.log(deckPlan.air[2]);
    """
    target = float(subprocess.check_output(['node', '--input-type=module', '-e', script], cwd=ROOT_DIR))
    z = float(pose(p)['position'].split(',')[1])
    if abs(z-target) > .1:
        move(p, 's' if z < target else 'w', target, touch)
    here = pose(p)
    assert here['station'] == 'air', here
    return here


def inspect(p, which, snap):
    before = pose(p)
    assert before['room']==which
    press(p,ACTION)
    p.locator(EXPERIMENT).wait_for()
    p.keyboard.press('w')
    assert pose(p)==before
    if which=='microgravity':
        key, value, expected = 'elapsed', '0.3', '0.441 m'
    else:
        key, value, expected = 'height', '600', '23.9°'
        p.locator('[data-kse=height]').fill('100')
        assert '10.1°' in p.locator('[data-kse=result]').inner_text()
        p.locator('[data-kse=minute]').fill('45')
    control = p.locator('[data-kse='+key+']')
    control.fill(value)
    result = p.locator('[data-kse=result]').inner_text()
    assert expected in result and ('夜' if key=='height' else '0.000 m') in result, result
    snap(which+'-test')
    if key=='height':
        control.focus()
        p.keyboard.press('Escape')
    else:
        press(p,CLOSE)
    assert pose(p)==before and p.locator(ROOT).evaluate('e=>document.activeElement===e')
    snap(which+'-retained')
    press(p,ACTION)
    p.locator(EXPERIMENT).wait_for()
    assert float(control.input_value())==float(value)
    assert p.locator('[data-kse=result]').inner_text()==result
    p.locator('[data-kse=reset]').click()
    assert float(control.input_value())==(400 if key=='height' else 0)
    press(p,CLOSE)
    assert pose(p)==before
    return result


def deck_walk(p,snap,touch):
    p.locator(DECK).wait_for()
    start=pose(p)
    assert start['room']=='corridor'
    snap('entrance')
    if touch:
        press(p,'.station-quiet')
    else:
        p.keyboard.press('h')
    assert not p.locator('.station-movement').is_visible()
    snap('clear-view')
    press(p,'.station-quiet')
    assert pose(p)==start
    move(p,'w',-.84,touch)
    snap('junction')
    move(p,'d',4.98 if p.viewport_size['width']==320 else 4.17,touch)
    snap('lab')
    before=pose(p)
    press(p,LOOK)
    p.wait_for_function("Number(document.querySelector('.station-tour').dataset.yaw)<-1")
    assert pose(p)['position']==before['position']
    snap('columns')
    if touch:
        # The sign over the two columns used to be covered in landscape.
        portrait, at_rack = p.viewport_size, pose(p)
        p.set_viewport_size(dict(width=568,height=320))
        snap('wide-columns')
        for on in ['true','false']:
            p.locator('#scene-fullscreen').tap()
            p.locator('#scene-fullscreen[aria-pressed='+on+']').wait_for()
            snap('wide-full' if on=='true' else 'wide-inline')
        p.set_viewport_size(portrait)
        settle(p)
        assert pose(p)==at_rack
    free=inspect(p,'microgravity',snap)
    aim_forward(p,touch)
    move(p,'a',.19,touch)
    move(p,'w',-9.15,touch)
    snap('observation')
    press(p,LOOK)
    snap('horizon')
    earth=inspect(p,'observation',snap)
    aim_forward(p,touch)
    move(p,'w',-11.39,touch)
    press(p,LOOK)
    snap('window')
    return dict(elapsed=free,earth=earth)


def sample(p):
    return p.evaluate("""()=>{
      const m=performance.getEntriesByName('island:memory').at(-1).detail;
      const s=performance.getEntriesByName('island:residency').at(-1).detail;
      return {t:performance.now(),total:m.total,study:s.find(d=>d.id==='flight-study')?.total,
          atlas:assets.maps,buffers:assets.buffers,attachments:flightStorage.bytes};
    }""")


def released(p,before,during):
    p.locator(ROOT).wait_for(state='detached')
    flight.at(p,'docked')
    p.wait_for_function("performance.getEntriesByName('island:flight').at(-1).detail.held")
    after=sample(p)
    assert during['study']>before['study']==after['study'],[before,during,after]
    for k in ['atlas','buffers','attachments']:
        assert after[k]==before[k],(k,before,during,after)
    return after


def memory_stop(p,i,dest):
    # Repeat the same walk across the observatory/spaceport boundary as
    # flight.py. Visit both instruments on the first crossing, then check
    # two further allocations and evictions before the Moon leg.
    before=sample(p)
    press(p,'#flight-station')
    p.locator(DECK).wait_for()
    settle(p)
    check_controls(p)
    entry=sample(p)
    log=[]
    if not i:
        save(p,dest,'station-entry')
        def observe(name):
            settle(p)
            check_controls(p)
            log.append(dict(view=name,pose=pose(p),memory=sample(p)))
        deck_walk(p,observe,p.viewport_size['width']<600)
    during=sample(p)
    assert during['atlas']==entry['atlas']>before['atlas']
    press(p,EXIT)
    after=released(p,before,during)
    flight.record(dest/(str(p.viewport_size['width'])+'-stop-'+str(i)+'.json'),
                  dict(before=before,entry=entry,walk=log,during=during,after=after))
    print('PASS released deck',i,before,during,after,flush=True)


def tour(browser,url,width,dest):
    touch=width<600
    dpr=2 if touch else 1
    errors=[]
    p=new_page(browser,url,width,errors,dpr,INSTRUMENT+flight.ATTACHMENTS,
               height=844 if width==390 else 568 if width==320 else 900)
    p.set_default_timeout(42000)
    steps=[]
    poses={}
    report=dict(browser=browser.version,renderer='WebGL 2 via ANGLE SwiftShader',
                url=url,width=width,viewport=p.viewport_size,dpr=dpr,
                physicalPhone=None,controls='emulated touch' if touch else 'keyboard',
                errors=errors,steps=steps,views=poses)
    seen=0
    def snap(name):
        settle(p)
        check_controls(p)
        poses[name]=dict(viewport=p.viewport_size,pose=pose(p),memory=sample(p))
        save(p,dest,name)
        print(name,poses[name]['pose'],flush=True)
    def measure(label):
        nonlocal seen
        p.wait_for_load_state('networkidle')
        rows=p.evaluate("""()=>[...performance.getEntriesByType('navigation'),
          ...performance.getEntriesByType('resource')].filter(e=>e.name.startsWith('http'))
          .map(e=>({url:e.name.split('/learning-lab-explore/').at(-1),encoded:e.encodedBodySize,
                     decoded:e.decodedBodySize,transfer:e.transferSize}))""")
        fresh=rows[seen:]
        seen=len(rows)
        active=[r for r in fresh if r['transfer']]
        assert all(r['encoded'] and r['decoded'] for r in active),active
        step=dict(step=label,requests=len(active),encoded=sum(r['encoded'] for r in active),
                  decoded=sum(r['decoded'] for r in active))
        print(step,flush=True)
        steps.append(dict(**step,files=fresh))
        return step
    try:
        report['source']=p.locator('#island-version').get_attribute('href')
        assert 0<measure('cold-plaza')['encoded']<=896*1024
        press(p,'#port-shortcut')
        from learner_desks import full_panel
        full_panel(p)
        flight.ready(p,'spaceport')
        port=measure('spaceport')
        press(p,'#building-use')
        flight.at(p,'ready')
        assert p.locator('#mission').get_attribute('data-view')=='3d'
        flight.jump(p,50)
        flight.shot(p,dest,'orbit')
        press(p,'#flight-mode')
        p.wait_for_function("performance.getEntriesByName('island:flight').at(-1).detail.cockpit===1")
        flight.shot(p,dest,'approach')
        press(p,'#flight-go')
        flight.at(p,'docked')
        assert flight.frame(p)['cockpit']==1
        flight.shot(p,dest,'forward')
        press(p,'#flight-mode')
        p.wait_for_function("performance.getEntriesByName('island:flight').at(-1).detail.cockpit===0")
        flight.shot(p,dest,'exterior')
        press(p,'#flight-mode')
        p.wait_for_function("performance.getEntriesByName('island:flight').at(-1).detail.cockpit===1")
        frozen=flight.frame(p)
        assert frozen['h']==400 and frozen['stars']==1839
        journey=measure('board-through-dock')
        assert not any('station-tour' in f['url'] or 'station-experiments' in f['url']
                       for row in steps for f in row['files'])
        before=sample(p)
        press(p,'#flight-station')
        p.locator(DECK).wait_for()
        tour=measure('enter-deck')
        assert not any('station-experiments' in row['url'] for row in steps[-1]['files'])
        if touch:
            for w,h in [(568,320),(844,390),(width,report['viewport']['height'])]:
                p.set_viewport_size(dict(width=w,height=h))
                snap('rotate-'+str(w))
                assert pose(p)['position']=='0.00,3.60'
        else:
            # Click (focus returns to the shared canvas), then move without
            # a synthetic refocus. Repeat using the keyboard to exit.
            btn=p.locator('#scene-fullscreen')
            btn.click()
            p.locator('#scene-fullscreen[aria-pressed=true]').wait_for()
            snap('fullscreen')
            p.keyboard.press('w')
            p.wait_for_function("document.querySelector('.station-tour').dataset.position!=='0.00,3.60'")
            btn.focus()
            p.keyboard.press('Enter')
            p.locator('#scene-fullscreen[aria-pressed=false]').wait_for()
            settle(p)
            earlier=pose(p)
            p.keyboard.press('s')
            p.wait_for_function("a=>document.querySelector('.station-tour').dataset.position!==a",
                                arg=earlier['position'])
            report['fullscreenWalk']=[poses['fullscreen']['pose'],earlier,pose(p)]
            print('PASS fullscreen keys', [r['position'] for r in report['fullscreenWalk']],flush=True)
        report['results']=deck_walk(p,snap,touch)
        lab=measure('experiments')
        during=sample(p)
        if touch:
            press(p,EXIT)
        else:
            p.keyboard.press('Escape')
        after=released(p,before,during)
        report['release']=[before,during,after]
        for k in ['eye','pitch','azimuth','h','elapsed','t','cockpit','epoch']:
            assert frozen[k]==flight.frame(p)[k],(k,frozen,flight.frame(p))
        flight.shot(p,dest,'restored')
        press(p,'#flight-station')
        p.locator(DECK).wait_for()
        check_controls(p)
        press(p,EXIT)
        flight.at(p,'docked')
        assert not measure('return-visit')['encoded']
        press(p,'#flight-go')
        flight.at(p,'window')
        flight.shot(p,dest,'guided')
        assert p.locator('.mission-horizon').is_visible()
        for name,limit in [('encoded',96*1024),('decoded',320*1024)]:
            assert 0<port[name]+journey[name]<=limit
            assert 0<tour[name]+lab[name]<=limit
        assert not errors,errors
        assert max(r['total'] for r in p.evaluate('crossings'))<=flight.LIMIT
        report['status']='PASS'
    except Exception:
        report['status']='FAIL'
        save(p,dest,'failure')
        raise
    finally:
        report['peak']=max(p.evaluate('crossings'),key=lambda v:v['total'])
        flight.record(dest/f'{width}-visit.json',report)
        p.context.close()


def resilience(browser,url,width,dest):
    """Only with explicit --only resilience: fail controlled loads locally."""
    errors=[]
    p=flight.make_page(browser,width,errors,controlled=True)
    p.set_default_timeout(50000)
    waiting=[]
    def hold(route):
        waiting.append(route)
    try:
        p.goto(url+'?place=spaceport',wait_until='domcontentloaded')
        flight.ready(p,flight.BLOCK)
        flight.view(p)
        flight.launch(p)
        flight.jump(p,57)
        # Reject the deck itself, then change plans before its retry ends.
        p.route('**/station-tour.min.js*',hold)
        with p.expect_request('**/station-tour.min.js*'):
            press(p,'#flight-station')
        p.wait_for_function("document.querySelector('#flight-station').disabled")
        waiting.pop().abort()
        p.get_by_role('button',name='重試太空站參觀').wait_for()
        save(p,dest,'retry')
        with p.expect_request('**/station-tour.min.js*retry=*'):
            press(p,'#flight-station')
        press(p,'#flight-info')
        p.locator('#flight-panel').wait_for()
        with p.expect_request_finished(lambda r:'station-tour.min.js' in r.url):
            waiting.pop().continue_()
        press(p,'#flight-close')
        settle(p)
        assert not p.locator(ROOT).count(), 'Cancelled visit reopened after import'
        p.unroute('**/station-tour.min.js*',hold)
        press(p,'#flight-station')
        p.locator(DECK).wait_for()
        check_controls(p)
        print('PASS cancelled import, delayed response, retry',width,flush=True)
        p.evaluate("""document.querySelector('#world').getContext('webgl2')
                    .getExtension('WEBGL_lose_context').loseContext()""")
        p.locator('#mission[data-view=flat]').wait_for()
        assert not p.locator(ROOT).count()
        assert flight.frame(p)['h']==400
        for w,h in [(320,568),(568,320),(390,844),(844,390),(width,844)]:
            p.set_viewport_size(dict(width=w,height=h))
            settle(p)
            save(p,dest,'fallback-at-dock')
            flight.hit_check(p)
        press(p,'#flight-station')
        p.locator('.station-fallback').wait_for()
        assert '文字備援' in p.locator(ROOT).inner_text()
        check_controls(p)
        save(p,dest,'text')
        p.route('**/station-experiments.js*',lambda r:r.abort(),times=1)
        press(p,'.station-fallback button:last-child')
        p.get_by_text('實驗暫時無法載入',exact=False).wait_for()
        press(p,CLOSE)
        for which,name in [('last','elapsed'),('first','height')]:
            press(p,'.station-fallback button:'+which+'-of-type')
            p.locator(EXPERIMENT).wait_for()
            control=p.locator('[data-kse='+name+']')
            control.fill('0.3' if name=='elapsed' else '600')
            assert ('0.441' if which=='last' else '23.9') in p.locator('[data-kse=result]').inner_text()
            save(p,dest,'text-'+name)
            press(p,CLOSE)
        press(p,EXIT)
        flight.at(p,'docked')
        press(p,'#flight-go')
        flight.at(p,'window')
        assert flight.frame(p)['flat']
        press(p,'#flight-back')
        flight.at(p,'return')
        press(p,'#flight-back')
        p.locator('#mission').wait_for(state='detached')
        assert not errors,errors
        print('PASS context loss, marked text alternative, experiment retry, both sliders and return',width)
    except Exception:
        save(p,dest,'failure')
        print(errors)
        raise
    finally:
        for req in waiting:
            req.abort()
        p.context.close()


def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--url',help='URL ending in knowledge-city.html')
    ap.add_argument('--out',type=Path,required=True)
    ap.add_argument('--width',type=int,default=390)
    ap.add_argument('--cycles',type=int,default=3)
    ap.add_argument('--only',choices=['tour','memory','resilience'],default='tour')
    args=ap.parse_args()
    options=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']
    with (nullcontext(args.url) if args.url else server()) as url,sync_playwright() as pw:
        with pw.chromium.launch(executable_path=shutil.which('chromium'),args=options) as browser:
            if args.only=='memory':
                flight.memory(browser,url,args.width,args.out,args.cycles,lunar.memory_leg,at_dock=memory_stop)
            elif args.only=='resilience':
                resilience(browser,url,args.width,args.out)
            else:
                tour(browser,url,args.width,args.out)


if __name__=='__main__':
    main()
