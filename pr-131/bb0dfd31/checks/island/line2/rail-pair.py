"""Use both railways without emergency relocation, shortcuts or saved positions."""
from math import pi
from foot import act,along,capture,done,gate,guide,pose,press,settle
from metro import ACTION,button
from visit_receipt import test_visit

def station(v,key):
    press(v.page,'#city-map-toggle')
    press(v.page,f'#city-map-content [data-place-id="{key}"]')
    v.page.wait_for_function("document.querySelector('#city-map').hidden&&!document.querySelector('#viewer[data-glide]')&&document.querySelector('#street-load').hidden")
    settle(v.page)

def check(v):
    p=v.page
    gate(v,'island-station')
    p.set_default_timeout(240000)
    def observe(tag,service):
        snap=capture(v,tag)
        snap['line']=service
        snap['live']=p.locator('#rail-live').inner_text()
        snap['action']=p.locator(ACTION).inner_text()
        assert service in snap['near']
        return snap
    def aboard(label,line):
        button(p,'上車')
        assert p.locator('#plaza').is_hidden()
        assert p.locator('#world').get_attribute('aria-label').startswith(label)
        return observe(line+'-cabin',line)
    def ride(line,target):
        button(p,'發車')
        p.wait_for_function("document.querySelector('#rail-live').innerText.includes('行駛中')")
        observe(line+'-moving',line)
        p.wait_for_function("document.querySelector('#rail-action').innerText==='下車'")
        assert target in p.locator('#location').inner_text()
        observe(line+'-stop',line)
        button(p,'下車')
        snap=observe(line+'-alight',line)
        assert target in snap['where']
        return snap['pose']
    for i,key in enumerate(['isleOffice','isleTicket',None,'isleGate0',None,None],1):
        snap=guide(v,'station-'+str(i))
        assert 'rail' in snap['near']
        if key:
            assert snap['control']==key
            act(p,'e')
            capture(v,'station-used-'+str(i))
    rail=observe('rail-platform','rail')
    assert rail['action']=='上車'
    v.weight('terminal')
    aboard('島內線','rail')
    arrival=ride('rail','體育館站')
    assert abs(arrival['z']-4.19)<.01 and abs(arrival['x']+45.185)<.01
    v.weight('rail-ride')
    station(v,'metro-centre')
    entry=observe('metro-entry','metro')
    assert abs(entry['pose']['x']-13)<.01
    v.weight('metro')
    def allowed(y):
        return -4.33<y<.002
    along(v,'x',17.85,-pi/2,height=allowed)
    stair=observe('metro-stair','metro')
    assert -3.25<stair['pose']['elevation']<-1.67
    along(v,'x',25.54,-pi/2,tol=.232,height=allowed)
    platform=observe('metro-platform','metro')
    assert abs(platform['pose']['elevation']+4.32)<.001
    # Normal map arrivals keep both services' current positions. An
    # exhibit deep link may instead start the metro at the other station.
    assert platform['action'] in ('候車','上車')
    if platform['action']=='候車':
        button(p,'候車')
    p.wait_for_function("document.querySelector('#rail-live').innerText.includes('停靠')")
    observe('metro-train','metro')
    v.weight('platform')
    aboard('捷運','metro')
    point=ride('metro','校園站')
    assert abs(point['z']-21)<.01
    v.weight('metro-ride')
    for i in (1,2):guide(v,'metro-exit-'+str(i))
    assert abs(pose(p)['z']-10.79)<.002
    done(v)
if __name__=='__main__':test_visit(check)
