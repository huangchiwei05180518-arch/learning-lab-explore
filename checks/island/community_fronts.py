"""The clinic entrance, market shortcut and west grandstand from the lobby.

Only uses map entries between districts. Check the visitor route, direction of
return and visible controls. Sport-specific play is covered by hoop_walk.py.
"""
import json
import os
from math import pi,atan2
from browser import card, choose_walk, tour_length, tour_order, act, exercise, pose, settle
from campus import press
from fire_walk import level
from frontage_walk import approach, night
from gallery_sill import step
from open_aisles import travel
from moving_camera import motion
from window_route import capture, enter, face, next_stop, start
from visit_receipt import test_visit


def station(v,place,id,i,key=None):
    p=v.page
    name=id+'-'+str(i)
    motion(v,name,lambda:next_stop(p,place,i,timeout=155000))
    s=capture(v,name)
    if key:
        assert s['control']==key,s
        exercise(p,key)
        settle(p)
        v.shot(name+'-used')
    return s


def hospital(v):
    p=v.page
    approach(v,'hospital','clinic','clinic')
    if v.w==390:
        night(v,True)
        capture(v,'clinic-night')
        night(v,False)
    station(v,'hospital','clinic',2)
    station(v,'hospital','clinic',3,'checkIn')
    v.weight('clinic-inside')
    if os.environ.get('CLINIC_LOOP'):
        for i in tour_order('hospital',tour_length('hospital',13))[2:]:
            station(v,'hospital','clinic',i,{5:'wheelchair',7:'tracing',8:'film',9:'soap'}.get(i))
        v.weight('clinic-loop')
    else:
        face(p,pi)
        capture(v,'clinic-return')


def market(v):
    p=v.page
    approach(v,'clothing-shop','mall','shop')
    assert p.locator('#building-use').get_attribute('data-equipment')=='marketWalk'
    def shortcut():
        choose_walk(p,'沿街去市場')
        p.wait_for_function("document.querySelector('#building-visit').innerText==='到入口取籃'",timeout=88000)
    motion(v,'along-street',shortcut)
    assert capture(v,'market')['near']==['market']
    v.weight('market')
    if v.w==390:
        night(v,True)
        capture(v,'market-night')
        night(v,False)
    for i in range(1,9):
        text=station(v,'market','market',i,{1:'basket',4:'weigh',6:'inlet'}.get(i))
    assert text['near']==['mall'] and text['control']=='marketWalk',text
    v.weight('market-loop')


def stands(v):
    p=v.page
    approach(v,'sports','gym','gym',v.w==390)
    station(v,'sports','gym',1)
    face(p,pi)
    capture(v,'gym-looking-west')
    v.weight('gym-inside')
    # Follow the painted aisle. Re-aim from each true release position.
    # Hard landmarks are deliberate: moving a post into this corridor fails QA.
    def walk(tag,x,z):
        old=pose(p)
        yaw=atan2(old['x']-x,old['z']-z)
        axis='x' if abs(x-old['x'])>abs(z-old['z']) else 'z'
        end=travel(v,tag,axis,x if axis=='x' else z,yaw)
        if tag in ('west-bend','stand-return','stand-climb','lane'):
            # One real key or pad step aligns with the painted turn.
            target=x if axis=='x' else z
            for i in range(2):
                if abs(target-end[axis])<.271:break
                backwards=(target-end[axis])*(target-old[axis])<0
                end=motion(v,tag+'-nudge'+str(i),lambda:step(v,backwards))['end']
        return end
    # Take and swipe a card, then follow the teal line from the middle lane.
    station(v,'sports','gym',2)
    station(v,'sports','gym',3)
    card(p)
    capture(v,'stand-sign')
    level(v)
    walk('gate-lane',-64.347,-8.35)
    walk('west-bend',-64.347,2.651)
    face(p,pi/2)
    capture(v,'court-side')
    walk('lane',-82.921,2.651)
    face(p,pi)
    capture(v,'stand-foot')
    high=walk('stand-climb',-82.921,7.78)
    assert 1.27<high['elevation']<1.29,high
    face(p,0)
    assert '第3排' in capture(v,'stand-view')['where']
    low=walk('stand-return',-82.921,2.65)
    assert low['elevation']==0,low
    for key in ['stand-climb','stand-return']:
        # Include tap adjustments on both landings. A slow initial draw
        # may already have cleared the bottom step.
        levels=[]
        for suffix in ('','-step','-nudge0','-nudge1'):
            path=v.dest/(key+suffix)/'path.json'
            if not path.exists():continue
            trace=json.loads(path.read_text())
            levels.append(trace['begin']['elevation'])
            levels.extend(t['y']-1.76 for t in trace['samples'])
        jumps=[abs(a-b) for a,b in zip(levels,levels[1:])]
        assert len(set(round(h,3) for h in levels))==10 and max(jumps)<.143,(key,levels)
    walk('lane-back',-64.347,2.651)
    walk('gate-turn',-64.347,-8.35)
    walk('gate-out',-53.4,-8.35)
    walk('street',-42.534,-8.35)
    face(p,pi/2)
    assert '入口外' in capture(v,'gym-out')['where']
    v.weight('gym-loop')


def check(v):
    p=v.page
    v.weight('plaza')
    start(p)
    p.evaluate('islandMotion.watch()')
    for area in os.getenv('AREAS','clinic market gym').split():
        {'clinic':hospital,'market':market,'gym':stands}[area](v)
    press(p,'#plaza')
    p.wait_for_function("document.querySelector('#location').innerText==='中央廣場'",timeout=80000)
    assert not capture(v,'home')['near']
    assert p.evaluate("performance.getEntriesByType('navigation').length===1")
    v.weight('home')
    v.peak()

if __name__=='__main__':test_visit(check)
