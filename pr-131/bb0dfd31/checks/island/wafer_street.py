"""Walk between the two working galleries, then read the facade across the mall."""
from math import atan2,pi,hypot
from browser import pose,USE
from campus import press
from field_walk import go,at,forward
from frame_samples import PROBE,collect
from line2.foot import along,look
from street_bearings import toggle
from visit_receipt import test_visit
from window_route import start,capture

def street(v):
    p=v.page
    v.weight('plaza')
    start(p)
    go(p,'wafer-hall')
    orig=pose(p)
    v.weight('wafer')
    capture(v,'entrance')
    forward(v,'change')
    press(p,USE)
    capture(v,'worn')
    assert forward(v,'air')['control']=='waferAir'
    press(p,USE)
    p.locator(USE+'[aria-busy=true]').wait_for(state='detached')
    assert forward(v,'line1')['control']=='waferBox'
    press(p,'#return-to-entry')
    at(p)
    capture(v,'back')
    p.evaluate(PROBE)
    # Follow the same kerb and observation bearings as the baseline.
    for i,(axis,end,heading) in enumerate([('x',-1.031,-pi/2),('z',40.425,0),('x',-14.889,pi/2)]):
        tag='street'+str(i+1)
        p.evaluate("s=>window.sampleLeg=s",arg=tag)
        along(v,axis,end,heading)
        q=pose(p)
        dx,dz=q['x']+8,q['z']-44.796
        look(p,atan2(dx,dz),atan2(3.91-1.67,hypot(dx,dz)))
        capture(v,tag)
        toggle(v)
        capture(v,'shape'+str(i+1))
        toggle(v)
    v.weight('mall')
    # Return by the same opening between the bus shelter and the power hall.
    p.evaluate("sampleLeg='power'")
    along(v,'x',-1.031,-pi/2)
    along(v,'z',orig['z'],pi)
    along(v,'x',5.25,-pi/2)
    look(p,pi)
    at(p)
    power=capture(v,'power')
    assert '電力教學站' in power['where'] and power['near']==['grid'],power
    v.weight('power')
    p.evaluate("sampleLeg='wafer'")
    along(v,'x',orig['x'],pi/2)
    look(p,pi)
    at(p)
    back=capture(v,'wafer-return')
    assert '晶圓學習館' in back['where'] and back['near']==['wafer'],back
    v.weight('back')
    v.data['frames']=collect(p)
    press(p,'#plaza')
    at(p)
    assert not capture(v,'home')['near']
    v.weight('home')
    assert not p.evaluate("assets.overlap")
    v.peak()
if __name__=='__main__':test_visit(street)
