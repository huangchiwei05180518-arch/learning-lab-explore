"""Z01 01. Ride the shared lane. Walk behind the stopped car to the red door.
No changes to arrival times, saved pose or the vehicle schedule.
"""
from math import pi
from browser import pose
from field_walk import go,at
from line2.foot import look,along,done
from window_route import start,capture
from visit_receipt import test_visit
from frame_samples import PROBE,collect
from metro import button,ACTION

def inspect(v):
    p=v.page
    v.weight('plaza')
    start(p)
    go(p,'shuttle-plaza')
    p.set_default_timeout(180000)
    p.evaluate(PROBE)
    capture(v,'stop')
    v.weight('stop')
    if p.locator(ACTION).inner_text()=='候車':
        button(p,'候車')
    for tag,where in [('shops','商圈'),('plaza-bus','中央廣場')]:
        p.evaluate('s=>window.sampleLeg=s',tag)
        button(p,'搭接駁車')
        button(p,'下車')
        at(p)
        assert where in capture(v,tag)['where']
        v.weight(tag)
    assert abs(pose(p)['x']+18.15)<.1
    # Walk around the tree and the stationary shuttle, not through them.
    along(v,'x',-17.04,-pi/2)
    along(v,'z',14.1,pi)
    along(v,'x',-25,pi/2)
    look(p,0,.045)
    capture(v,'outpatient')
    v.weight('clinic')
    along(v,'x',-35.974,pi/2)
    along(v,'z',12.67,0)
    look(p,0,.03)
    assert '急診' in capture(v,'canopy')['text']
    along(v,'z',6.2,0)
    look(p,pi/2)
    step=capture(v,'triage')
    assert '急診' in step['where'] and step['control']=='studyCare'
    v.weight('inside')
    along(v,'z',12.74,pi)
    look(p,0,.02)
    assert '急診' in capture(v,'return')['text']
    v.weight('outside')
    go(p,'shuttle-plaza')
    v.weight('return-stop')
    done(v)
    frames=v.data['frames']=collect(p)
    assert frames and all(row[2]>=27 for row in frames)

if __name__=='__main__':test_visit(inspect)
