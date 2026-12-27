"""Ride every leg in both directions. Distinguish route label, motion and arrival."""
from foot import *
from visit_receipt import test_visit
from shuttle import wait_stop,wait_area,viewpoint,CAMERA
from metro import ACTION,button
from curb import layout

def pan(p,radians,delta=0):
    # During a trip the site records the last safe landing, not a seat pose.
    # Move the actual canvas. Do not inject a camera transform.
    a=p.locator('#world').bounding_box()
    x=a['x']+a['width']*.5;y=a['y']+a['height']*.48
    dx=-radians/.0065;dy=-delta/.005
    n=max(1,ceil(abs(dx)/(a['width']*.58)),ceil(abs(dy)/(a['height']*.51)))
    dx/=n;dy/=n
    c=p.context.new_cdp_session(p) if touch(p) else None
    try:
        for _ in range(n):
            if c:
                for kind,t in [('Start',-.5),('Move',0),('Move',.5),('End',None)]:
                    c.send('Input.dispatchTouchEvent',dict(type='touch'+kind,touchPoints=[] if t is None else [dict(x=x+dx*t,y=y+dy*t)]))
            else:
                p.mouse.move(x-dx/2,y-dy/2);p.mouse.down()
                p.mouse.move(x+dx/2,y+dy/2,steps=4);p.mouse.up()
    finally:
        if c:c.detach()
    settle(p)

def check(v):
    p=v.page
    v.weight('plaza')
    start(p)
    p.wait_for_function("crossings.some(e=>e.phase==='scene'&&e.base>0)")
    settle(p);v.weight('street')
    press(p,'#city-map-toggle')
    press(p,'#city-map-content [data-place-id="shuttle-old"]')
    wait_area(p,'shuttle')
    wait_stop(p,'車站前')
    data=v.data['layout']=layout()
    first=capture(v,'01-gate')
    assert first['near']==['shuttle'] and p.locator(ACTION).inner_text()=='搭接駁車'
    v.weight('arrival')
    def events():
        return p.evaluate("crossings.filter(e=>e.phase.startsWith('bus-')).map(({phase,ms,x,z})=>({phase,ms,x,z}))")
    def change_view(inside):
        desired='看車外' if inside else '到車內'
        assert p.locator(CAMERA).inner_text()!=desired
        for attempt in [1,2]:
            viewpoint(p)
            try:
                p.wait_for_function("name=>document.querySelector('#shuttle-view').innerText===name",arg=desired,timeout=8500)
                v.data.setdefault('viewTaps',[]).append(dict(label=desired,attempts=attempt))
                return
            except Exception:
                # Touch load can swallow a click just after a drag. Retry
                # only if both the stop and the previous state are stable.
                if attempt==2 or events()[-1]['phase']!='bus-arrive':raise
                settle(p)
                if p.locator(CAMERA).inner_text()==desired:
                    v.data.setdefault('viewTaps',[]).append(dict(label=desired,attempts=attempt))
                    return
    def sample(tag,inside=False,arrived=False):
        settle(p)
        visible_controls(p)
        assert p.locator(CAMERA).is_visible() and p.locator(GUIDE).is_hidden()
        assert p.locator('#city-map-toggle').is_hidden()
        assert p.locator(CAMERA).inner_text()==('看車外' if inside else '到車內')
        state=events()[-1]
        action=p.locator(ACTION).inner_text()
        if arrived:
            assert action=='下車' and state['phase']=='bus-arrive',(tag,state,action)
        else:
            assert state['phase']=='bus-board' and action!='下車',(tag,state,action)
        v.shot(tag)
        v.data.setdefault('rides',[]).append(dict(tag=tag,action=action,inside=inside,arrived=arrived,state=state))
        print(v.w,tag,state['phase'],action,flush=True)
    for i,destination in enumerate([1,2,1,0],1):
        prefix='leg%d-'%i
        name=data[destination]['name']
        actn=p.locator(ACTION)
        assert actn.get_attribute('data-to')=='往'+name,(i,actn.get_attribute('data-to'),name)
        button(p,'搭接駁車')
        p.locator(CAMERA).wait_for()
        sample(prefix+'out')
        # The next stop name is already displayed in motion. The action and
        # the arrival event are only available after both doors have settled.
        p.wait_for_function("document.querySelector('#rail-action:not([hidden])')?.innerText==='下車'",timeout=420000)
        wait_stop(p,name)
        sample(prefix+'arrived',arrived=True)
        if i==1 or i==4:
            pan(p,.794,-.169)
            sample(prefix+'corner',arrived=True)
        if i==1:
            pan(p,.541,.117)
            sample(prefix+'broadside',arrived=True)
        change_view(True)
        sample(prefix+'cabin',True,True)
        # Look through the open doorway and then the closed opposite leaf.
        # The body reverses at the bend. The platform is on the right
        # when looking in the current direction of travel in either leg.
        pan(p,-pi/2,-.161)
        sample(prefix+'side',True,True)
        if i in (1,2):
            pan(p,pi,.104)
            sample(prefix+'opposite',True,True)
        change_view(False)
        button(p,'下車')
        wait_area(p,'shuttle');wait_stop(p,name)
        assert p.locator(CAMERA).is_hidden() and p.locator('#plaza').is_visible()
        r=capture(v,prefix+'alight')
        x,z=data[destination]['entry'];q=r['pose']
        assert r['near']==['shuttle'] and q['mode']=='walk' and not q['flying'] and not q['room']
        assert hypot(q['x']-x,q['z']-z)<.002,(q,x,z)
        v.weight('leg%d'%i)
    trace=v.data['busEvents']=events()
    assert [e['phase'] for e in trace]==['bus-board','bus-arrive','bus-exit']*4,trace
    assert all(a['ms']<b['ms'] for a,b in zip(trace,trace[1:]))
    assert p.evaluate("crossings.filter(e=>e.phase==='request'&&e.id==='shuttle').length===1")
    assert abs(q['x']-first['pose']['x'])<.001 and abs(q['z']-first['pose']['z'])<.001
    done(v)
if __name__=='__main__':test_visit(check)
