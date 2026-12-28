"""Enter the original firehouse, drive the actual tender, then walk on.
Controls and screenshots use the public UI. The render hook only reads pixels,
camera and the vehicle transform. Never award a stamp or set the simulation."""
import json
import math

from browser import pose, settle, visible_controls, act, check_arrival
from campus import press, view
from landing_walk import WATCH as SCENE_PROBE, FIT as CONTROL_CHECK, stamp
from visit_receipt import test_visit
from window_route import start, enter, next_stop, capture

SITE = 'fire-station'
ENTRY = '#building-use[data-equipment=studyDrive]'
SEAL = 'fire-drive'
WATCH = SCENE_PROBE.replace('.jet','.drive').replace('finishLandingProbe','finishDriveProbe').replace(
    'if(now>=next)', 'if(now>=next||entry.leg!==frames.at(-1)?.leg)').replace(
    '    frames.push(entry);',"""    const t=this.getObjectByName('driver-view')?.parent.parent;
    if(t?.name==='water'){
      const {hubs}=t.rig;
      entry.truck=[t.position.x,t.position.z,t.rotation.y,...hubs.filter(h=>h.steers)
        .map(h=>h.knuckle.rotation.y),hubs[0].hub.rotation.x].map(x=>+x.toFixed(4));
      entry.beacon=t.rig.beacon.visible;
    }
    entry.rot=c.quaternion.toArray().map(x=>+x.toFixed(5));
    entry.road=!!this.getObjectByName('drive-practice');
    frames.push(entry);""")
FIT = CONTROL_CHECK.replace('.jet-copy,.jet-note,output,.jet-wind,.jet-alt',
    '.drive-speed,.drive-tip,output,.drive-tip strong,.drive-tip small')


def record(v,name):
    p=v.page
    visible_controls(p)
    ui=p.locator('.drive')
    state=dict(tag=name,earned=stamp(p),ui=ui.inner_text(),leg=ui.get_attribute('data-leg'),
               exterior=ui.get_attribute('data-outside') is not None, **ui.evaluate(FIT))
    v.data['steps'].append(state)
    print(v.w,name,state['ui'][:95].replace('\n',' '),flush=True)
    v.shot(name)
    assert not state['issues'],state
    return state


def probe(v):
    rows=v.page.evaluate('finishDriveProbe()')
    (v.dest/'frames.json').write_text(json.dumps(rows))
    lit=[r for r in rows if 'mean' in r]
    assert lit and all(r['mean']>7 and r['span']>26 for r in lit)
    assert all(r['draws'] and r['triangles'] for r in rows)
    assert {'ready','run','done'}<={r['leg'] for r in lit}
    step=max(math.dist(a['eye'],b['eye']) for a,b in zip(rows,rows[1:]))
    assert step<2.65,step
    steering=[r for r in rows if r['leg']=='run' and r.get('beacon')]
    initial,final=rows[0],rows[-1]
    assert initial['truck']==final['truck'] and not final['road']
    anchor=initial['truck']
    sign=1 if v.data['side']=='left' else -1
    assert any(r['truck'][2]*sign>1.57 and sign*(r['truck'][0]-anchor[0])>8 for r in steering)
    assert any(min(h*sign for h in r['truck'][3:5])>.45 and
               abs(r['truck'][3]-r['truck'][4])>.1 for r in steering)
    assert max(r['truck'][5] for r in steering)>30
    # Only include rolling frames. Exclude static screenshots and the replay.
    dt=[b['time']-a['time'] for a,b in zip(rows,rows[1:])
        if a['leg']==b['leg']=='run' and a['truck']!=b['truck']]
    assert len(dt)>36
    v.data['frames']=dict(renders=len(rows),samples=len(lit),darkest=min(r['mean'] for r in lit),
        minRange=min(r['span'] for r in lit),largestStep=round(step,3),
        driveIntervals=len(dt),meanHz=round(1000*len(dt)/sum(dt),1),
        start=initial['truck'],end=final['truck'],parked=steering[-1]['truck'])
    print(v.w,v.data['frames'],flush=True)


def check(v):
    p=v.page
    g=p.locator
    ui=g('.drive')
    side=v.data['side']='right' if v.w==320 else 'left'
    field=v.w!=320
    def tap(button,key):
        if v.touch:press(p,'.drive [data-'+button+']')
        else:p.keyboard.press(key)
    def wait(selector):
        g('.drive'+selector).wait_for(timeout=91000)
    def note(tag):return record(v,tag)
    assert not any('/play/' in f['url'] for f in v.weight('plaza'))
    if field:start(p)
    else:view(p)
    enter(p,SITE,'fire')
    if not field:view(p)
    assert capture(v,'arrival')['near']==['fire']
    for i,key in enumerate(('studyIntake','','studyDrive'),1):
        next_stop(p,SITE,i)
        assert capture(v,['desk','coat','cab'][i-1])['control']==key
    assert '看水帶和幫浦' in g('#building-visit').inner_text()
    initial=v.data['stand']=pose(p)
    assert not stamp(p)
    assert not any('/play/' in f['url'] for f in v.weight('fire'))
    if not v.data['software']:p.evaluate(WATCH)
    act(p,'e')
    wait('[data-leg=ready][data-steady]')
    assert '後輪' in note('seat')['ui']
    files=v.weight('drive')
    assert [f['url'].split('/play/')[-1].split('?')[0] for f in files if '/play/' in f['url']]==['drive.min.js']
    if v.w==390:
        tap('view','c');wait('[data-outside][data-steady]')
        note('garage')
        tap('view','c');wait(':not([data-outside])[data-steady]')
    tap('act=go','ArrowUp')
    wait('[data-leg=run]')
    p.wait_for_timeout(1250)
    note('forward')
    wait('[data-turn]')
    # The UI's timing cues are public and reflect the current rear axle
    # position and braking distance. Never inject a speed or yaw.
    tap('act='+side,'ArrowLeft' if side=='left' else 'ArrowRight')
    p.wait_for_timeout(950)
    note('bend')
    assert not stamp(p)
    wait('[data-cue]')
    tap('act=brake','Space')
    wait(':is([data-leg=done],[data-leg=miss])')
    assert ui.get_attribute('data-leg')=='done',ui.inner_text()
    assert note('award')['earned']==[SEAL]
    tap('view','c');wait('[data-outside][data-steady]')
    note('park')
    tap('act=trace','t');wait('[data-trace][data-steady]')
    trace=note('trace')
    assert '內輪差 1.0 公尺' in trace['ui'] and '後輪' in trace['ui']
    assert g('#city-map-content [data-place-id=fire-station]').first.get_attribute('data-lamp')=='1'
    tap('leave','Escape')
    ui.wait_for(state='detached',timeout=95000)
    settle(p)
    assert pose(p)==initial and p.evaluate("document.activeElement.id==='building-use'")
    v.data['restored']=pose(p)
    if not v.data['software']:probe(v)
    assert capture(v,'restored')['control']=='studyDrive'
    v.weight('exit')
    events=p.evaluate('crossings')
    assert next(x['study']for x in events if x['phase']=='study' and x['id']=='drive')>0
    assert any(x['phase']=='study-close' and x['id']=='drive' and x['study']==0 for x in events)
    for i,tag in enumerate(['pump','shutter','hydrant'],4):
        if i==4 and not v.touch:
            # Esc restores the entry's focus. Do not use act(), which
            # focuses the canvas first and can mask a lost F shortcut.
            assert p.evaluate("document.activeElement.id==='building-use'")
            p.keyboard.press('f')
            g('#building-use[data-equipment=water]').wait_for(timeout=60000)
            p.wait_for_function("!['停下來','看水帶和幫浦'].includes(document.querySelector('#building-visit').innerText)")
            settle(p)
            check_arrival(p,SITE,i)
            v.data['unassistedF']=True
        else:
            next_stop(p,SITE,i)
        data=capture(v,tag)
        if i==4:
            assert data['control']=='water'
            act(p,'e');settle(p)
            assert '收起供水路線' in g('#building-use').inner_text()
            capture(v,'hose')
            act(p,'e')
        if i==5:assert '關車庫門' in data['text']
    for place,zone in [('police-station','civic'),('shopping-centre','mall'),(SITE,'fire')]:
        enter(p,place,zone)
        assert capture(v,'neighbor-'+zone)['near']==[zone]
        v.weight('neighbor-'+zone)
    press(p,'#plaza')
    p.wait_for_function("""()=>document.querySelector('#location').innerText==='中央廣場'
      && !document.querySelector('#viewer[data-glide]')
      && !performance.getEntriesByName('island:residency').at(-1).detail.some(r=>r.lod==='near')""",timeout=95000)
    settle(p)
    assert not capture(v,'home')['near']
    v.weight('return')
    if field:
        press(p,'#city-map-toggle')
        press(p,'#city-map [data-passport]')
    else:press(p,'.island-tools [data-passport]')
    g('[data-seal="'+SEAL+'"]').wait_for()
    v.data['seals']=g('[data-seal]').all_inner_texts()
    assert v.data['seals']==['✓ 消防駕駛 · 水箱車出庫']
    v.shot('passport')
    press(p,'.pp-book')
    back='.pp-go[data-return="'+SEAL+'"]'
    g(back).wait_for()
    assert '水箱車駕駛座' in g(back).get_attribute('aria-label')
    v.shot('stamp');press(p,back)
    g(ENTRY).wait_for(timeout=94000)
    settle(p)
    assert pose(p)==initial and not ui.count() and stamp(p)==[SEAL]
    capture(v,'revisit')
    assert not any(f['transfer']for f in v.weight('passport') if '/play/' in f['url'])
    v.peak()


if __name__=='__main__':test_visit(check)
