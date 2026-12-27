"""Walk the shopping arcade, shared fire crossing, lift, cinema and staircase.
Use physical controls in Chromium. Only the first location uses the map.
"""
from math import pi
from browser import TOURS, USE, act, exercise, pose, settle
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
    enter(p,'shopping-centre','mall')
    assert sample(v,'arrival')['near']==['mall']
    v.weight('mall')
    level(v)
    p.evaluate(PROBE)
    for i,(x,block,label) in enumerate([(-12,'mall','購物中心'),
                                       (-24,'fire','防災教育室'),(-12,'mall','購物中心')]):
        if i:
            segment(v,'exit-'+str(i),'z',39.92,0,True)
            segment(v,'walk-'+str(i),'x',x,pi/2 if i==1 else -pi/2)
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
    segment(v,'to-window','x',-10.55,-pi/2)
    face(p,-2.818)
    sample(v,'window-1')
    face(p,pi)
    start=pose(p)
    # The last stride can approach in centimetre increments in the
    # software renderer. Check every position against the actual collision
    # line (37.90 - 0.11 wall half-depth - 0.13 pedestrian clearance).
    taps=v.data['windowTaps']=[start['z']]
    for _ in range(12):
        before=pose(p)
        if v.touch:press(p,'.pad [data-key="up"]')
        else:
            p.locator('#world').focus()
            p.keyboard.press('w')
        settle(p)
        end=pose(p)
        taps.append(end['z'])
        assert before['z']<=end['z']<=37.66001 and abs(end['x']-start['x'])<.016,end
        if abs(end['z']-before['z'])<.001:break
    else:raise AssertionError(('no full stop at window',taps))
    assert end['z']>start['z']
    face(p,-2.818)
    sample(v,'window-2')
    face(p,0)
    _,count,devices=TOURS['shopping-centre']
    for i in range(1,count+1):
        next_stop(p,'shopping-centre',i)
        record=sample(v,'stop-'+str(i))
        if i not in devices:continue
        key=devices[i]
        assert record['control']==key,record
        if key=='projector':
            act(p,'e')
            p.wait_for_function('old=>document.querySelector("#building-use").innerText!==old',arg=record['text'])
            sample(v,'used-'+str(i))
            act(p,'e')
            p.wait_for_function('old=>document.querySelector("#building-use").innerText===old',arg=record['text'])
            assert p.locator(USE).is_visible()
        else:
            exercise(p,key)
            assert sample(v,'used-'+str(i))['text']!=record['text']
    next_stop(p,'cinema',7)
    assert sample(v,'down')['where']=='商場共用走廊'
    assert not p.evaluate('live.sounds')
    v.weight('shops')
    press(p,'#plaza')
    p.wait_for_function("document.querySelector('#location').innerText==='中央廣場' && !document.querySelector('#viewer[data-glide]')",timeout=80000)
    assert not capture(v,'home')['near']
    v.weight('home')
    events=p.evaluate('crossings')
    transitions(events)
    assert [r['id'] for r in events if r['phase']=='ready']==['mall','fire','mall']
    # Cross-check the install guard. At this instant the new detail is
    # not on screen, so also budget it on top of the outgoing silhouette.
    gates=[]
    for a,b in zip(events,events[1:]):
        if a['phase']!='admit':continue
        assert a['id']==b['id'] and b['phase']=='ready' and a['near']==0
        gates.append(dict(id=a['id'],ms=a['ms'],previous=a['total'],new=b['near'],
                          upper=a['total']+b['near']))
    assert len(gates)==3 and max(r['upper'] for r in gates)<=24*1024**2
    v.data['admission']=gates
    assert not p.evaluate('!!assets.overlap')
    v.peak()


if __name__=='__main__':test_visit(check)
