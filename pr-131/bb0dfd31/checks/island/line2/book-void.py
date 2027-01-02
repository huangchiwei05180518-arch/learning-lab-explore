"""Reach the shop through the west entrance and inspect the opening on foot."""
from foot import *
from browser import check_arrival
from visit_receipt import test_visit
from math import atan2

def check(v):
    p=v.page
    origin=gate(v,'shopping-centre')
    for i in range(1,6):
        key='stop-%d'%i
        rec=guide(v,key)
        check_arrival(p,'shopping-centre',i)
        assert rec['near']==['mall']
        if i in [1,3]:
            x=rec['pose']['x'];z=rec['pose']['z']
            look(p,atan2(x+13.72,z-35.077),.229)
            capture(v,key+'-plaque')
            look(p,atan2(x+12.512,z-34.941),1.061)
            capture(v,key+'-glass')
        if i==2:assert rec['control']=='studyShelf'
        if i==4:assert rec['control']=='lift'
    along(v,'x',origin['x'],pi/2)
    along(v,'z',origin['z'],pi)
    look(p,origin['yaw'],origin['pitch'])
    capture(v,'99-leave')
    done(v)
if __name__=='__main__':test_visit(check)
