"""Ride the island train and the metro with the actual keyboard or touch controls.
The initial map choice for each line is deliberate. All subsequent stops are reached by foot or vehicle.
"""
from browser import pose,settle,GUIDE,USE,act,follow
from campus import press
from crossings import transitions
from metro import button, ACTION, along
from visit_receipt import test_visit
from window_route import enter,start,next_stop,capture
from station import retired

def passenger(v):
    p=v.page
    v.weight('plaza')
    start(p)
    def snapshot(tag):
        r=capture(v,tag)
        t=v.data['steps'][-1]
        for selector,key in (('#world','world'),('#rail-live','notice'),('#rail-action','action')):
            el=p.locator(selector)
            t[key]=el.get_attribute('aria-label') if key=='world' else el.inner_text()
        return r
    def look(tag):
        stage=p.locator('#world')
        settle(p)
        before=stage.screenshot()
        if v.touch:
            r=stage.bounding_box()
            c=p.context.new_cdp_session(p)
            try:
                for i in range(6):
                    pt={'x':r['x']+r['width']*(.82-.116*i),'y':r['y']+r['height']*.46,'id':7}
                    c.send('Input.dispatchTouchEvent',{'type':'touchStart' if i==0 else 'touchMove','touchPoints':[pt]})
                c.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
            finally:
                c.detach()
        else:
            stage.focus()
            for _ in range(7):p.keyboard.press('ArrowLeft')
        snapshot(tag)
        assert stage.screenshot()!=before
    def ride(line,target,kind):
        if p.locator(ACTION).inner_text()=='候車':
            button(p,'候車')
        p.wait_for_function("document.querySelector('#rail-action').innerText==='上車'")
        snapshot(line+'-open')
        button(p,'上車')
        assert p.locator(GUIDE).is_hidden() and p.locator('#plaza').is_hidden()
        assert p.locator('#world').get_attribute('aria-label').startswith(kind)
        snapshot(line+'-seat')
        if not line.endswith('-back'):
            look(line+'-side')
        button(p,'發車')
        p.wait_for_function("document.querySelector('#rail-live').innerText.includes('行駛中')")
        p.wait_for_timeout(790)
        snapshot(line+'-journey')
        button(p,'下車')
        assert target in snapshot(line+'-arrival')['where']
        v.weight(line+'-ride')
    enter(p,'island-station','rail')
    assert '知識島嶼站' in snapshot('station')['where']
    v.weight('rail')
    for i in range(1,7):
        next_stop(p,'island-station',i,timeout=120000)
        if i==2:
            assert p.locator(USE).get_attribute('data-equipment')=='isleTicket'
            act(p,'e')
            snapshot('ticket')
        if i==4:snapshot('gate')
    start_x=pose(p)['x']
    assert p.locator(ACTION).is_visible()
    ride('coach','體育館站','島內線')
    assert abs(pose(p)['z']-4.19)<.01 and abs(pose(p)['x']+45.185)<.01
    ride('coach-back','大廳月台','島內線')
    assert abs(pose(p)['x']-start_x)<.01
    retired(p)
    enter(p,'metro-centre','metro')
    assert '市中心站' in snapshot('metro-entry')['where']
    v.weight('metro')
    along(p,'x',17.85)
    assert -3.1<pose(p)['elevation']<-1.7
    snapshot('metro-stairs')
    along(p,'x',25.52)
    assert abs(pose(p)['elevation']+4.32)<.001
    snapshot('metro-wait')
    ride('metro','校園站','捷運')
    assert pose(p)['elevation']==-4.32
    follow(p)
    follow(p)
    assert pose(p)['elevation']==0
    assert '校園站' in snapshot('campus-street')['where']
    if v.w==390:
        for _ in range(8):
            if p.locator(ACTION).is_visible():break
            follow(p)
        assert pose(p)['elevation']==-4.32
        ride('metro-back','市中心站','捷運')
        assert pose(p)['elevation']==-4.32
        follow(p)
        follow(p)
        assert pose(p)['elevation']==0
        assert '市中心站' in snapshot('metro-street')['where']
    press(p,'#plaza')
    assert not snapshot('home')['near']
    v.weight('home')
    v.peak()
    transitions(p.evaluate('crossings'))
    assert p.evaluate('performance.getEntriesByType("navigation").length')==1
    assert p.evaluate('!assets.overlap&&!assets.maps')
if __name__=='__main__':test_visit(passenger)
