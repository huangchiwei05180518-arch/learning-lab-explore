"""Walk the rear yard with the directional pad or keyboard, not the guide."""
from math import pi
from campus import press
from field_walk import go, at
from line2.foot import look, along
from window_route import start, capture
from visit_receipt import test_visit


def run(v):
    p=v.page
    v.weight('plaza')
    start(p)
    go(p,'camp-visitor')
    v.weight('camp')
    capture(v,'entry')
    east,west=-pi/2,pi/2

    def road(axis,target,yaw,tag='',angle=.02,zone=''):
        along(v,axis,target,yaw,tol=.265)
        if tag:
            look(p,yaw,angle)
            at(p)
            s=capture(v,tag)
            assert zone in s['where'] and '城市步道' not in s['where'],(tag,s)

    road('z',63.43,pi)
    look(p,east,.035)
    capture(v,'sentry')
    road('x',4.72,east,'booth',-.21,'哨所')
    road('x',1,west,'leave')
    road('z',66.2,pi,'court',.104)
    road('z',73.62,pi,'aisle')
    road('z',79.65,pi,'edge',-.09)
    v.weight('rear')
    road('z',86.13,pi,'yard',.02,'操場')
    road('x',-2.26,west,'lobby',.13)
    road('x',-5.96,west,'room',.02,'營舍')
    look(p,pi,-.07)
    capture(v,'beds')
    road('x',-8.43,west,'locker',-.12,'營舍')
    road('x',1,east,'office')
    road('x',9.12,east,'handover',-.09,'指揮所')
    road('z',96.13,pi,'watch',-.08,'警戒棚')
    road('x',1,west,'lanes',.02,'訓練場')
    road('z',86,0,'assembly',.02,'操場')
    road('z',58.5,0)
    at(p)
    assert capture(v,'gate')['control']=='studyField'
    v.weight('return')
    press(p,'#plaza')
    at(p)
    v.weight('back')
    v.peak()


if __name__=='__main__':
    test_visit(run)
