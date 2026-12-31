"""Use the street crossing, roof, curb and both ways out. Do not set camera state."""
from math import pi
from browser import pose
from campus import press
from field_walk import go,at
from line2.foot import look,along,walk
from window_route import start,capture
from visit_receipt import test_visit

def run(v):
    p=v.page
    v.weight('plaza')
    start(p)
    go(p,'camp-visitor')
    v.weight('camp')
    capture(v,'entry')
    east,west=-pi/2,pi/2
    along(v,'z',59.21,pi,tol=.27)
    along(v,'x',13.34,east)
    assert capture(v,'walkway')['control']=='startRain'
    v.weight('porch')
    along(v,'x',18.31,east,tol=.292)
    look(p,pi,-.18)
    capture(v,'study')
    assert 59.86 < walk(v,'z',61.33,wall=True)['z'] < 60.24
    along(v,'z',59.003,0,tol=.302)
    along(v,'x',23.31,east)
    look(p,east,-.065)
    capture(v,'halfway')
    look(p,pi,-.33)
    assert 59.41 < walk(v,'z',61,wall=True)['z'] < 59.95
    along(v,'z',59.01,0,tol=.28)
    along(v,'x',28.4,east,tol=.3)
    look(p,0,-.19)
    assert capture(v,'high')['control']=='studyRain'
    look(p,east)
    assert 29.29 < walk(v,'x',31,wall=True)['x'] < 29.9
    look(p,west,-.278)
    capture(v,'overlook')
    along(v,'x',18.23,west,tol=.33)
    look(p,west,.028)
    capture(v,'backdoor')
    along(v,'z',56.17,0,tol=.28)
    look(p,east,-.18)
    capture(v,'selector')
    assert 18.83 < walk(v,'x',20.2,wall=True)['x'] < 19.56
    along(v,'x',18.23,west,tol=.32)
    along(v,'z',52.324,0,tol=.32)
    look(p,east,-.21)
    capture(v,'garden')
    assert 18.86 < walk(v,'x',20.4,wall=True)['x'] < 19.57
    along(v,'x',14.29,west,tol=.281)
    look(p,pi,.128)
    capture(v,'north')
    along(v,'z',59,pi,tol=.296)
    look(p,west,.134)
    capture(v,'west')
    along(v,'x',6.28,west)
    along(v,'z',58.5,0,tol=.291)
    along(v,'x',1,west,tol=.297)
    look(p,pi)
    assert '軍營'in capture(v,'returned')['where']
    v.weight('return')
    press(p,'#plaza');at(p)
    capture(v,'home');v.weight('back');v.peak()

if __name__=='__main__':test_visit(run)
