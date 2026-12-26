"""Walk through both street doors, then follow the duty route to the patrol car.
Use physical controls in Chromium. Only the first location uses the map.
"""
from math import pi
from browser import TOURS, exercise, pose, settle
from campus import press
from crossings import transitions
from fire_walk import level, sample, segment
from frame_samples import PROBE, collect
from visit_receipt import test_visit
from window_route import capture, enter, face, next_stop


def check(v):
    p=v.page
    v.weight('plaza')
    press(p,'#scene-fullscreen')
    enter(p,'police-station','civic')
    assert sample(v,'arrival')['near']==['civic']
    v.weight('civic')
    level(v)
    p.evaluate(PROBE)
    for i,(x,block,label) in enumerate([(-38.17,'civic','市民資訊廳'),
                                       (-24,'fire','防災教育室'),(-38.17,'civic','市民資訊廳')]):
        if i:
            segment(v,'exit-'+str(i),'z',39.92,0,True)
            segment(v,'walk-'+str(i),'x',x,-pi/2 if i==1 else pi/2,crossing=-34.408)
        segment(v,'enter-'+str(i),'z',36.85 if i==1 else 36.51,0)
        p.wait_for_function("""b=>performance.getEntriesByName('island:residency').at(-1)
            .detail.some(r=>r.id===b&&r.lod==='near')""",arg=block)
        record=sample(v,'inside-'+str(i))
        assert label in record['where'] and record['near']==[block],record
        v.weight(block+'-'+str(i))
    frames=v.data['samples']=collect(p)
    assert all(any(row[0]==key for row in frames) for key in v.data['stepsOnStreet'])
    print(v.w,len(frames),'frames, lowest mean',min(row[3] for row in frames),flush=True)
    # Face the glass just east of the door. The front sill must stop a
    # forward stride and keep both eye positions in the public room.
    segment(v,'to-window','x',-36.95,-pi/2)
    face(p,-2.818)
    sample(v,'window-1')
    face(p,pi)
    start=pose(p)
    for _ in range(6):
        before=pose(p)
        if v.touch:press(p,'.pad [data-key="up"]')
        else:
            p.locator('#world').focus()
            p.keyboard.press('w')
        settle(p)
        end=pose(p)
        assert end['z']<37.239 and abs(end['x']-start['x'])<.016,end
        if abs(end['z']-before['z'])<.001:break
    else:raise AssertionError(('walked through the glass',before,end))
    assert end['z']>start['z']
    face(p,-2.818)
    sample(v,'window-2')
    face(p,0)
    _,count,devices=TOURS['police-station']
    for i in range(1,count+1):
        next_stop(p,'police-station',i)
        if i not in devices and i not in [7,11,13,15,16]:continue
        record=sample(v,'stop-'+str(i))
        if i in devices:
            key=devices[i]
            assert record['control']==key,record
            if i in (1,5,8,12):
                exercise(p,key)
                assert sample(v,'used-'+str(i))['text']!=record['text']
    v.weight('duty')
    press(p,'#plaza')
    assert not capture(v,'home')['near']
    v.weight('home')
    events=p.evaluate('crossings')
    transitions(events)
    assert [r['id'] for r in events if r['phase']=='ready']==['civic','fire','civic']
    assert not p.evaluate('!!assets.overlap')
    v.peak()


if __name__=='__main__':test_visit(check)
