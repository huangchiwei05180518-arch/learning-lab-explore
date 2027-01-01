"""Enter the west porch from the camp, inspect all cases, leave by the
same door, rejoin the regular guide and return. No coordinate writes.
"""
from math import pi
from browser import pose
from campus import press
from field_walk import go,at,forward
from line2.foot import look,along,walk
from window_route import start,capture
from visit_receipt import test_visit


def inspect(v):
    p=v.page
    v.weight('plaza')
    start(p)
    go(p,'camp-visitor')
    v.weight('camp')
    capture(v,'start')
    east=-pi/2
    # Reuse the original approach. The return trip checks the previously
    # impassable strip aligned with the camp's map landing at z=58.5.
    along(v,'z',59.21,pi,tol=.27)
    look(p,east)
    capture(v,'across')
    along(v,'x',8.54,east)
    at(p)
    capture(v,'side')
    v.weight('street')
    along(v,'x',10.43,east)
    door=capture(v,'door')
    assert '綠坡展廊' in door['where'] and door['next']=='進綠坡展廊'
    assert p.locator('#building-visit').is_visible()
    assert not p.locator('.lesson-trail:visible').count()
    along(v,'x',11.88,east,tol=.285)
    capture(v,'threshold')
    along(v,'x',13.34,east)
    inside=capture(v,'walkway')
    assert '綠坡展廊' in inside['where'] and inside['near']==['grid']
    v.weight('inside')
    for tag,z in [('rain',61.96),('slope',56.16)]:
        along(v,'z',z,pi if tag=='rain' else 0)
        look(p,east)
        capture(v,tag)
        look(p,-east)
        capture(v,tag+'-pane')
        q=walk(v,'x',11.1,wall=True)
        assert 12.18<q['x']<12.62,q
        capture(v,tag+'-glass')
        along(v,'x',13.39,east)
    along(v,'z',59.01,pi,tol=.31)
    look(p,-east,.28)
    capture(v,'exit')
    look(p,-east,.02)
    along(v,'x',9.07,-east)
    capture(v,'outside')
    along(v,'x',6.28,-east)
    along(v,'z',58.5,0,tol=.274)
    along(v,'x',1,-east)
    look(p,pi)
    back=capture(v,'returned')
    assert '軍營' in back['where'] and back['next']=='走到展示中庭'
    assert abs(pose(p)['z']-58.5)<.29
    v.weight('camp-return')
    along(v,'x',9.05,east)
    at(p)
    assert capture(v,'rejoin')['next']=='進綠坡展廊'
    for i,z in enumerate([56.16,59.01,61.96]):
        forward(v,'guided-'+str(i+1))
        q=pose(p)
        assert abs(q['z']-z)<.14 and q['x']>12.6,q
    v.weight('again')
    press(p,'#plaza')
    at(p)
    capture(v,'home')
    v.weight('back')
    v.peak()


if __name__=='__main__':
    test_visit(inspect)
