from foot import *
from visit_receipt import test_visit
def check(v):
    p=v.page
    origin=gate(v,'camp-visitor')
    assert abs(origin['x']-1)<.001 and abs(origin['z']-58.5)<.001
    along(v,'z',66.30,pi)
    capture(v,'02-square')
    for side,x,label in [('west',-5.77,'場地轉型'),('east',7.77,'公共空間')]:
        along(v,'x',x,pi/2 if side=='west' else -pi/2)
        look(p,pi,.112)
        capture(v,side+'-entry')
        along(v,'z',69.67,pi)
        first=capture(v,side+'-room')
        assert label in first['where'],first
        along(v,'z',71.585,pi)
        capture(v,side+'-work')
        rear=walk(v,'z',75,wall=True)
        assert 73.44<rear['z']<73.64 and abs(rear['x']-x)<.537
        capture(v,side+'-wall')
        along(v,'z',66.26,0)
        capture(v,side+'-exit')
    along(v,'x',1,pi/2)
    along(v,'z',58.5,0)
    look(p,pi,-.08)
    end=capture(v,'99-return')['pose']
    assert hypot(end['x']-1,end['z']-58.5)<.754
    done(v)
if __name__=='__main__':test_visit(check)
