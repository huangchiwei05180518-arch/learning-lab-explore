"""Approach the orrery and operate the shared market service after a street move."""
from browser import choose_walk, act,pose,settle,TOURS
from campus import press
from field_walk import at
from line2.foot import capture
from window_route import start,enter,next_stop
from orrery import approach,tap_desk
from observatory import LEAVE,street
from visit_receipt import test_visit

def check(v):
    p=v.page
    p.set_default_timeout(90000)
    v.weight('plaza')
    start(p)
    enter(p,'observatory','sky')
    capture(v,'entrance')
    point=approach(p,v.dest)
    snap=capture(v,'dial')
    assert snap['control']=='studySolar'
    v.weight('sky')
    tap_desk(p)
    v.shot('planets')
    v.weight('solar')
    press(p,LEAVE)
    street(p)
    assert pose(p)==point
    capture(v,'same-dial')
    press(p,'#plaza')
    at(p)
    v.weight('home')
    enter(p,'clothing-shop','mall')
    assert capture(v,'awning')['control']=='marketWalk'
    v.weight('mall')
    choose_walk(p,'沿街去市場')
    p.wait_for_function("document.querySelector('#building-visit').innerText==='到入口取籃'")
    settle(p)
    assert capture(v,'arch')['near']==['market']
    v.weight('arch')
    _,count,actions=TOURS['market']
    for i in range(1,count+1):
        next_stop(p,'market',i)
        snap=capture(v,'stop-'+str(i))
        if i in actions:
            assert snap['control']==actions[i],snap
            act(p,'e')
            p.wait_for_function("s=>document.querySelector('#building-use').innerText!==s",arg=snap['text'])
            after=capture(v,'use-'+str(i))
            assert after['control']==actions[i] and after['text'] and after['pose']==snap['pose']
    assert '服飾店' in snap['where'] and snap['near']==['mall'],snap
    v.weight('shops')
    press(p,'#plaza')
    at(p)
    p.wait_for_function("!performance.getEntriesByName('island:residency').at(-1).detail.some(s=>s.lod==='near')")
    capture(v,'plaza')
    v.weight('plaza-back')
    v.peak()
if __name__=='__main__':test_visit(check)
