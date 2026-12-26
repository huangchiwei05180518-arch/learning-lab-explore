"""Explore both north doors and the two sales floors with visitor controls.
A single map arrival per walk. Use MALL_WING=east or west for a focused run.
"""
from math import pi
from os import environ
from browser import GUIDE,exercise,pose,settle
from campus import press
from crossings import transitions
from fire_walk import level
from mall_through import walk_to
from moving_camera import motion
from visit_receipt import test_visit
from window_route import capture,enter,face,next_stop


def tilt(v,pitch):
    p=v.page
    b=p.locator('#world').bounding_box()
    x=b['x']+.5*b['width']
    amount=(pose(p)['pitch']-pitch)/.005
    y=b['y']+.5*b['height']-amount/2
    if v.touch:
        c=p.context.new_cdp_session(p)
        for event,dy in [('touchStart',0),('touchMove',amount/2),('touchMove',amount),('touchEnd',0)]:
            c.send('Input.dispatchTouchEvent',dict(type=event,touchPoints=[] if event=='touchEnd' else [dict(x=x,y=y+dy,id=1)]))
        c.detach()
    else:
        p.mouse.move(x,y)
        p.mouse.down()
        p.mouse.move(x,y+amount,steps=4)
        p.mouse.up()
    settle(p)
    assert abs(pose(p)['pitch']-pitch)<.05,(pitch,pose(p))


def walk(v):
    p=v.page
    v.weight('plaza')
    press(p,'#scene-fullscreen')
    p.locator('#scene-fullscreen[aria-pressed=true]').wait_for()
    p.evaluate('islandMotion.watch()')
    east=environ.get('MALL_WING','east')=='east'
    enter(p,'clothing-shop' if east else 'shopping-centre','mall')
    url=p.url
    def look(tag,y=0):
        a=capture(v,tag)
        assert p.url==url and a['near']==['mall'] and abs(pose(p)['elevation']-y)<.001,(tag,a)
        return a
    def steps(section,labels,y=0):
        for i,(caption,tag) in enumerate(labels,1):
            assert caption in p.locator(GUIDE).inner_text(),(section,i,caption,p.locator(GUIDE).inner_text(),pose(p))
            motion(v,'visit-'+tag,lambda:next_stop(p,section,i,timeout=180000))
            s=look(tag,y)
            assert s['cue'].strip()
    def move(tag,axis,goal,tol=.36):
        return walk_to(v,tag,axis,goal,tol)
    look('arrival')
    v.weight('mall')
    if east:
        level(v)
        move('east-aisle','z',31.35)
        move('east-crossing','x',3.2)
        face(p,0)
        look('arcade')
        tilt(v,1.06)
        look('dome')
        level(v)
        move('enter-fashion','z',29.1,.23)
        steps('fashion-street',[('運動','sportswear'),('禮服','gown'),('棉麻','linen'),('拼花','mosaic')])
        level(v)
        move('to-campus','z',24.49,.31)
        move('cross-threshold','z',23.44,.27)
        face(p,pi/2)
        look('campus-path')
        face(p,pi)
        look('north-outside')
        move('between-doors','x',8.415,.28)
        face(p,pi)
        look('food-outside')
        move('enter-food','z',24.96,.31)
        steps('food-street',[('壽司','sushi'),('披薩','pizza'),('玉米餅','tacos'),('咖哩','curry'),('鐘','stools')])
        level(v)
        move('at-food','x',8.415,.28)
        face(p,0)
        look('kitchens-in')
        move('to-south','x',-2,.25)
        face(p,pi)
        look('south-passage')
        move('south-exit','z',41.034)
        face(p,0)
        look('south-outside')
        move('back-from-south','z',34.18,.24)
        move('into-perfume','x',-.53,.25)
        steps('beauty',[('香氛','fragrance'),('珠寶','jewelry'),('中庭','arcade-back')])
    else:
        steps('shopping-centre',[('中庭','atrium'),('書店','books')])
        exercise(p,'book')
        look('book-sale')
        face(p,2.272)
        tilt(v,-.062)
        look('literature')
        face(p,0)
        tilt(v,-.182)
        look('nature')
        for i,tag in enumerate(['lift-bank','in-lift'],3):
            motion(v,'visit-'+tag,lambda:next_stop(p,'shopping-centre',i,timeout=150000))
            look(tag)
        motion(v,'lift',lambda:exercise(p,'lift'))
        look('lift-open',2.55)
        level(v)
        move('leave-lift','x',-10.948,.25)
        move('to-landing','z',31.485,.24)
        move('to-books','x',-13.786,.251)
        move('back-for-books','z',32.04,.25)
        face(p,0)
        tilt(v,.054)
        look('children',2.55)
        move('off-carpet','z',31.37,.336)
        move('to-lounge','x',-14.963,.251)
        face(p,pi)
        look('reading-room',2.55)
        move('between-seats','z',34.274)
        face(p,pi)
        look('reading-bar',2.55)
        level(v)
        move('return-to-books','z',31.4,.26)
        move('to-home','x',-10.836,.32)
        face(p,0)
        steps('homeware',[('瓷器','porcelain'),('琺瑯','enamel'),('織品','textiles'),('電梯','lift-back')],2.55)
    v.weight('shops')
    press(p,'#plaza')
    p.wait_for_function("document.querySelector('#location').innerText==='中央廣場' && !document.querySelector('#viewer[data-glide]')",timeout=80000)
    assert not capture(v,'home')['near']
    v.weight('home')
    v.peak()
    events=p.evaluate('crossings')
    transitions(events)
    assert [e['id'] for e in events if e['phase']=='ready']==['mall']
    assert p.evaluate("performance.getEntriesByType('navigation').length===1 && !assets.overlap && !live.sounds")


if __name__=='__main__':test_visit(walk)
