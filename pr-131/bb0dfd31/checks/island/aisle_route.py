"""Read the two approaches to the library and the harbour with production controls."""
from math import atan2,pi
from browser import tour_order,USE,pose,settle,exercise
from campus import press
from window_route import start,enter,capture,next_stop
from visit_receipt import test_visit
from crossings import transitions
from line2.foot import look


def check(v):
    p=v.page
    p.set_default_timeout(210000)
    v.weight('plaza')
    start(p)
    def wait():
        p.wait_for_function("!document.querySelector('#viewer[data-glide]')")
        settle(p)
    def move(site,name):
        enter(p,site,name)
        wait()
        v.weight(name if name!='library' or not v.data['steps'] else 'revisit')
        state=capture(v,'return' if name=='library' and v.data['steps'] else name)
        assert state['near']==[name]
        return pose(p)
    def turn(tag,x,z,pitch):
        q=pose(p)
        look(p,atan2(q['x']-x,q['z']-z),pitch)
        r=capture(v,tag)
        look(p,q['yaw'],q['pitch'])
        return r
    def use(tag,key):
        q=pose(p)
        assert p.locator(USE).get_attribute('data-equipment')==key
        exercise(p,key)
        assert pose(p)==q
        return capture(v,tag)
    def measure(tag):
        # Measure the actual map placement at both arrivals. The angle is
        # part of the scene, no viewport-specific placement is injected.
        rect=p.locator('#nearby-map').bounding_box()
        v.data.setdefault('maps',{})[tag]=rect

    origin=move('library','library')
    for i,key in enumerate(['bookQuery','studyC03','scanLoan','libraryShade','bookReturn',None],1):
        next_stop(p,'library',i,210000)
        here=capture(v,'l'+str(i))
        if i==1:
            v.weight('shelves')
            turn('outside',4.32,16.86,.45)
        if key:
            assert here['control']==key
            if i==2:continue
            used=use('l'+str(i)+'-use',key)
            assert used['text']!=here['text']
            if i==3:
                assert used['control']=='studyC03' and 'C03' in used['text']
            if i==5:
                assert used['control']=='sortBooks'
                turn('exit',4.32,16.86,.31)
    assert pose(p)==origin
    v.weight('loan')
    first=move('passenger-pier','port')
    measure('arrival')
    turn('shore',88.773,60.3,.163)
    controls={3:'ferryTicket',4:'ferryMap',5:'rudder',9:'deckLight'}
    for i in tour_order('passenger-pier',12):
        next_stop(p,'passenger-pier',i,210000)
        if i not in (1,2,3,4,5,6,9,10,12):continue
        here=capture(v,'p'+str(i))
        if i==1:turn('shelter',95.761,60.3,.193)
        if i==2:turn('west',88.773,60.3,.229)
        if i==10:turn('back',95.761,60.3,.03)
        if i in controls:
            used=use('p'+str(i)+'-use',controls[i])
            assert used['text']!=here['text']
    measure('return')
    assert pose(p)==first
    v.weight('pier')
    assert move('library','library')==origin
    press(p,'#plaza')
    p.wait_for_function("document.querySelector('#location').innerText==='中央廣場'")
    wait()
    assert not capture(v,'home')['near']
    v.weight('home')
    assert not any(d['encoded'] for d in v.data['traffic'] if d['phase'] in ('home','revisit'))
    assert all(d['decoded']<=320*1024 for d in v.data['traffic'][1:])
    assert p.evaluate("performance.getEntriesByType('navigation').length===1&&!assets.overlap")
    transitions(p.evaluate('crossings'))
    v.peak()
    print('PASS',v.w,v.data['peak']['total'],flush=True)


if __name__=='__main__':test_visit(check)
