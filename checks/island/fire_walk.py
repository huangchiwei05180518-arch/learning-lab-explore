"""Street-level walk, cumulative traffic and material release across the two blocks.

Only the first stop uses the map. The next stops are reached with ordinary
swipes and short forward/backward taps (keyboard on desktop). The canvas
probe samples changing frames, never the HUD. No poses or clocks are injected.
"""
from math import hypot, pi, remainder
from browser import USE, act, pose, settle
from campus import press
from crossings import transitions
from landmarks import check_scene
from visit_receipt import test_visit
from window_route import capture, enter, face, next_stop
from frame_samples import PROBE, collect


def sample(v,tag):
    result=capture(v,tag)
    v.data['steps'][-1].update(check_scene(v.page,v.dest/(tag+'.png')))
    return result


def level(v):
    p=v.page
    box=p.locator('#world').bounding_box()
    x,y=box['x']+.5*box['width'],box['y']+.5*box['height']
    shift=(pose(p)['pitch']-.067)/.005
    if v.touch:
        c=p.context.new_cdp_session(p)
        for event,dy in [('touchStart',0),('touchMove',shift/2),('touchMove',shift),('touchEnd',0)]:
            c.send('Input.dispatchTouchEvent',dict(type=event,touchPoints=[] if event=='touchEnd' else [dict(x=x,y=y+dy,id=1)]))
        c.detach()
    else:
        p.mouse.move(x,y)
        p.mouse.down()
        p.mouse.move(x,y+shift,steps=4)
        p.mouse.up()
    settle(p)
    assert abs(pose(p)['pitch']-.067)<.05


def segment(v,name,axis,goal,yaw,reverse=False,crossing=-18):
    p=v.page
    p.evaluate('leg=>window.sampleLeg=leg',name)
    face(p,yaw)
    settle(p)
    before=pose(p)
    points=v.data.setdefault('stepsOnStreet',{})[name]=[before]
    negative=goal<before[axis]
    key='down' if reverse else 'up'
    if v.touch:
        button=p.locator('.pad [data-key="'+key+'"]')
        b=button.bounding_box()
        point=(b['x']+b['width']/2,b['y']+b['height']/2)
        v.data.setdefault('padCentres',{})[name]=point
    else:p.locator('#world').focus()
    for _ in range(42):
        if abs(goal-before[axis])<.266:break
        if v.touch:
            b=button.bounding_box()
            # One fixed fingertip for the whole segment. A guide appearing
            # or disappearing must not shift the button out from under it.
            if name.startswith('walk-'):
                assert abs(point[1]-b['y']-b['height']/2)<1,(name,point,b,before)
            assert button.evaluate('(e,[x,y])=>e.contains(document.elementFromPoint(x,y))',point)
            p.touchscreen.tap(*point)
        else:p.keyboard.press('s' if reverse else 'w')
        settle(p)
        current=pose(p)
        dist=hypot(current['x']-before['x'],current['z']-before['z'])
        assert 0<dist<=.56 and (current[axis]<before[axis])==negative,(name,before,current)
        assert not current['room'] and abs(remainder(current['yaw']-before['yaw'],2*pi))<.015
        assert current['pitch']==before['pitch'] and current['elevation']==0
        points.append(current)
        if axis=='x' and (current['x']-crossing)*(before['x']-crossing)<=0:
            sample(v,name+'-crossing')
        if axis=='z' and (current['z']-37.54)*(before['z']-37.54)<=0:
            sample(v,name+'-sill')
        before=current
    assert abs(goal-before[axis])<.266,(name,goal,before)


def check(v):
    p=v.page
    v.weight('plaza')
    press(p,'#scene-fullscreen')
    p.locator('#scene-fullscreen[aria-pressed=true]').wait_for(timeout=5000)
    enter(p,'fire-station','fire')
    assert sample(v,'arrival')['near']==['fire']
    v.weight('fire')
    level(v)
    p.evaluate(PROBE)
    segment(v,'approach','z',40.18,0)
    segment(v,'apron','x',-24,-pi/2)
    for i,(destination,block,label) in enumerate([(-24,'fire','防災教育室'),(-12,'mall','購物中心'),(-24,'fire','防災教育室')]):
        if i:
            segment(v,'exit-'+str(i),'z',39.92,0,True)
            segment(v,'walk-'+str(i),'x',destination,-pi/2 if i==1 else pi/2)
        segment(v,'enter-'+str(i),'z',36.51 if i==1 else 36.85,0)
        p.wait_for_function("""b=>performance.getEntriesByName('island:residency').at(-1)
            .detail.some(r=>r.id===b&&r.lod==='near')""",arg=block)
        record=sample(v,'inside-'+str(i))
        assert label in record['where'] and record['near']==[block],record
        v.weight(block+'-'+str(i))
    frames=v.data['samples']=collect(p)
    print(v.w,len(frames),'frames, lowest mean',min(row[3] for row in frames),flush=True)
    assert all(any(row[0]==name for row in frames) for name in v.data['stepsOnStreet'])
    # Look through the reception window at eye level from two positions.
    # A partial stride can use the remaining space up to the counter.
    face(p,-2.05)
    sample(v,'window-1')
    look=pose(p)
    face(p,-pi/2)
    for _ in range(7):
        before=pose(p)
        if v.touch:press(p,'.pad [data-key="up"]')
        else:
            p.locator('#world').focus()
            p.keyboard.press('w')
        settle(p)
        end=pose(p)
        assert end['x'] < -22.9 and abs(end['z']-look['z'])<.01,end
        if abs(end['x']-before['x'])<.001:break
    else:raise AssertionError(('walked through reception',before,end))
    assert look['x']<end['x']
    face(p,-2.05)
    sample(v,'window-2')
    face(p,0)
    # Exercise the equipment at its real stop after the old model retired.
    for i in range(1,7):
        next_stop(p,'fire-station',i)
        if i in [1,3,4,5,6]:
            record=sample(v,'stop-'+str(i))
            if i in [1,3,4,5]:
                assert record['control']=={1:'studyIntake',3:'studyDrive',4:'water',5:'shutter'}[i],record
        if i in (4,5):
            first=p.locator(USE).inner_text()
            for attempt in range(2):
                previous=p.locator(USE).inner_text()
                act(p,'e')
                p.wait_for_function("""prev=>{const b=document.querySelector('#building-use');
                  return !b.hidden&&b.innerText!==prev}""",arg=previous)
                settle(p)
                sample(v,f'device-{i}-{attempt}')
            assert p.locator(USE).inner_text()==first
    v.weight('garage')
    press(p,'#plaza')
    assert not capture(v,'home')['near']
    v.weight('home')
    events=p.evaluate('crossings')
    transitions(events)
    assert [r['id'] for r in events if r['phase']=='ready']==['fire','mall','fire']
    assert not p.evaluate('!!assets.overlap')
    v.peak()


if __name__=='__main__':test_visit(check)
