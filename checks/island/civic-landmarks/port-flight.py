"""Fly from the promenade. The folded roof is not a landing pad."""
from pathlib import Path
from math import pi,hypot
import os
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from browser import STREETS, GUIDE,pose,settle,visible_controls
from campus import press
from footpath import follow,rotate
from window_route import enter
from visit_receipt import test_visit

def check(v):
    p=v.page
    held=bool(os.getenv('HOLD_TO_RACK'))
    v.data['held']=held
    p.evaluate("""()=>{
      window.civicClicks=[];
      document.addEventListener('click',e=>{
        const b=e.target.closest('button');
        if(b)civicClicks.push({ms:performance.now(),button:b.id||b.dataset.key||b.dataset.placeId});
      },true)
    }""")
    p.set_default_timeout(120000)
    toggle='#city-flight-toggle'
    v.weight('plaza')
    press(p,'#scene-fullscreen')
    p.locator('#scene-fullscreen[aria-pressed=true]').wait_for()
    enter(p,STREETS['port'],'port')
    p.wait_for_function("!document.querySelector('#viewer[data-glide]')")
    entry=pose(p)
    assert p.locator(toggle).is_hidden()
    guide=p.locator(GUIDE).inner_text()
    v.weight('pier')

    def photo(tag):
        settle(p)
        visible_controls(p)
        v.shot(tag)
        q=pose(p)
        v.data['steps'].append(dict(tag=tag,pose=q))
        print(v.w,tag,round(q['x'],3),round(q['z'],3),q['lift'],flush=True)
        return q
    def walk(tag,x):
        q=pose(p)
        if held:
            follow(v,'walk',tag,[(q['x'],q['z']),(x,entry['z'])])
            rotate(p,-pi/2)
            return
        # A long touch can release over the cycle button as the HUD changes.
        # Short taps keep the experiment separate from the bicycle lesson.
        rotate(p,-pi/2)
        for _ in range(32):
            q=pose(p)
            if abs(q['x']-x)<.29:break
            forward=q['x']<x
            if v.touch:
                p.locator('[data-key='+('up' if forward else 'down')+']').tap()
            else:
                p.locator('#world').focus()
                p.keyboard.press('w' if forward else 's')
            settle(p)
        assert abs(pose(p)['x']-x)<.29

    def adjust(direction):
        key=p.locator('[data-key='+direction+']')
        if v.touch:key.tap()
        else:key.press('Enter')
        settle(p)

    def frames():
        p.evaluate("""()=>new Promise(ok=>{let n=14;function tick(){
            if(--n>0)requestAnimationFrame(tick);else ok();
        }requestAnimationFrame(tick)})""")
    walk('outside',85.3)
    p.locator(toggle).wait_for()
    origin=photo('outside')
    press(p,toggle)
    frames()
    above=photo('air')
    assert above['flying'] and above['lift']==5
    # Tilt down with the same public drag as a visitor. No camera assignment.
    r=p.locator('#world').bounding_box()
    x=r['x']+r['width']*.47
    y=r['y']+r['height']*.39
    if v.touch:
        session=p.context.new_cdp_session(p)
        for kind,d in [('touchStart',0),('touchMove',45),('touchMove',96),('touchEnd',None)]:
            session.send('Input.dispatchTouchEvent',dict(type=kind,
                touchPoints=[] if d is None else [dict(x=x,y=y+d,id=1)]))
        session.detach()
    else:
        p.mouse.move(x,y)
        p.mouse.down()
        p.mouse.move(x,y+96,steps=5)
        p.mouse.up()
    assert photo('canopy')['pitch']<-.61
    for _ in range(7):
        if pose(p)['x']>89.25:break
        adjust('up')
    over=photo('above-roof')
    assert 88.55<over['x']<96.12 and 53.98<over['z']<62.45 and over['flying']
    adjust('sink')
    adjust('sink')
    frames()
    low=photo('flight-floor')
    assert low['flying'] and low['lift']==3 and low['x']==over['x']
    adjust('rise')
    frames()
    assert photo('raised')['lift']>low['lift']
    press(p,toggle)
    frames()
    assert photo('restored')==origin
    walk('entry',entry['x'])
    rotate(p,entry['yaw'])
    back=photo('home-pier')
    assert not back['flying'] and hypot(back['x']-entry['x'],back['z']-entry['z'])<.30
    assert p.locator(toggle).is_hidden() and p.locator(GUIDE).inner_text()==guide
    v.weight('back')
    v.data['clicks']=p.evaluate('civicClicks')
    if not held:
        assert not any(x.get('button')=='ride-cycle' for x in v.data['clicks'])
        assert not v.data['traffic'][-1]['encoded']
    press(p,'#plaza')
    p.wait_for_function("""()=>!document.querySelector('#viewer[data-glide]') &&
        !performance.getEntriesByName('island:residency').at(-1).detail.some(r=>r.lod==='near')""")
    v.weight('home')
    v.peak()
    assert not v.data['traffic'][-1]['encoded'] and not p.evaluate('assets.overlap||assets.maps')
    print('PASS air return to the promenade',v.w,v.data['peak']['total'],flush=True)

if __name__=='__main__':
    test_visit(check)
