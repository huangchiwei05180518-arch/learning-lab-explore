"""Walk to the first screen. Alternate F, E and free walking without moving the camera by script."""
from math import pi
from campus import press
from field_walk import at
from line2.foot import look
from pool_walls import approach,save,switch,point,show,xleg,zleg,rinse,bayWidth,gate
from visit_receipt import test_visit
from window_route import next_stop

def visit(v):
    p=v.page
    approach(v)
    next_stop(p,'sports',9,120000)
    switch(v,'locker','置物櫃','locker')
    for i,q in enumerate(show[:3]):
        point(v,q,i==1)
    # Leave the normal route and enter the far side of the first cubicle.
    xleg(v,rinse[0]-bayWidth)
    zleg(v,rinse[1]+.38)
    look(p,-pi/2,-.31)
    switch(v,'shower0','淋浴','left')
    next_stop(p,'sports',10,120000)
    deck=save(v,'deck')
    assert '泳池' in deck['where'] and deck['local'][1]<14,deck
    v.weight('pool')
    # Turn back before the trial swim. The next action must point out.
    xleg(v,gate[0][0])
    zleg(v,15.51)
    turn=save(v,'return')
    assert '感應沖身' in turn['where'] and '回正門' in turn['next'],turn
    next_stop(p,'sports',14,120000)
    assert '入口外' in save(v,'out')['where']
    v.weight('out')
    press(p,'#plaza')
    at(p)
    assert not save(v,'home')['near']
    v.weight('back')
    v.peak()

if __name__=='__main__':test_visit(visit)
