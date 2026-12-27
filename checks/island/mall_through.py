"""Enter from the original mall, walk across the arcade, take the stairs to the film and walk all the way back.
Only the original street arrival uses a city-map choice. No positioning API or manual save writes.
"""
from math import pi
from browser import USE,act,exercise,pose
from campus import press
from crossings import transitions
from fire_walk import level
from gallery_sill import step
from moving_camera import motion
from open_aisles import travel
from visit_receipt import test_visit
from window_route import enter,next_stop,capture,face


def walk_to(v,tag,axis,goal,tolerance=.40):
    p=v.page
    delta=goal-pose(p)[axis]
    if abs(delta)<=tolerance:return pose(p)
    heading=(0 if delta<0 else pi) if axis=='z' else (pi/2 if delta<0 else -pi/2)
    if abs(delta)>1.17:
        travel(v,tag,axis,goal,heading)
    else:
        face(p,heading)
    for n in range(6):
        now=pose(p)
        if abs(goal-now[axis])<=tolerance:return now
        motion(v,tag+'-trim-'+str(n),lambda:step(v,(goal-now[axis])*delta<0))
    raise AssertionError((tag,goal,pose(p)))

def promenade(v):
    p=v.page
    v.weight('plaza')
    press(p,'#scene-fullscreen')
    p.locator('#scene-fullscreen[aria-pressed=true]').wait_for()
    p.evaluate('islandMotion.watch()')
    enter(p,'shopping-centre','mall')
    url=p.url
    def look(tag,floor=0):
        s=capture(v,tag)
        assert s['near']==['mall'] and abs(pose(p)['elevation']-floor)<.001,(tag,s,pose(p))
        assert p.url==url,(tag,p.url,url)
        help_text=p.locator('#view-help').text_content()
        assert '紫門' not in help_text
        if tag in ('junction','arcade-down','screen'):
            assert 'view-help' in p.locator('#world').get_attribute('aria-describedby').split()
            assert '電扶梯' in help_text and '電梯' in help_text,(tag,help_text)
            v.data['steps'][-1]['directions']=help_text
        return s
    def guide(place,n,tag,y):
        motion(v,'go-'+tag,lambda:next_stop(p,place,n,timeout=210000))
        return look(tag,y)
    def device(key):
        assert p.locator(USE).get_attribute('data-equipment')==key
        prev=p.locator(USE).inner_text()
        if key=='projector':
            act(p,'e')
            p.wait_for_function('t=>document.querySelector("#building-use").innerText!==t',arg=prev)
            assert look(key+'-off',2.55)['text']!=prev
            assert not p.evaluate('live.sounds')
            act(p,'e')
            p.wait_for_function('t=>document.querySelector("#building-use").innerText===t',arg=prev)
            assert look(key+'-on',2.55)['text']==prev
        else:
            exercise(p,key)
            assert look(key+'-on',2.55)['text']!=prev
    assert '購物中心' in look('street')['where']
    v.weight('mall')
    guide('shopping-centre',1,'atrium',0)
    level(v)
    walk_to(v,'arcade-in','z',31.35)
    face(p,-pi/2)
    look('arcade')
    walk_to(v,'toward-cinema','x',-4.073,.29)
    face(p,pi)
    before=look('junction')
    assert '二樓' in before['next'],before
    for i,(tag,key) in enumerate((('tickets','ticket'),('snack','corn'),('foyer',None),
              ('door',None),('projection','projector'),('screen','music'),('arcade-down',None)),1):
        s=guide('cinema',i,tag,2.55 if i!=7 else 0)
        assert not p.evaluate('live.sounds')
        if key:device(key)
    assert '走廊' in s['where']
    level(v)
    walk_to(v,'toward-clock','z',31.35)
    face(p,pi/2)
    look('to-atrium')
    walk_to(v,'cross-arcade','x',-12,.32)
    face(p,pi)
    look('atrium-back')
    walk_to(v,'to-entrance','z',36.72)
    look('inside-sill')
    # Stop clear of the outer canopy (39.737) and before the bus catchment
    # (42.217). Leave headroom for a late touch release on a busy GPU.
    walk_to(v,'out-of-mall','z',40.534)
    assert 39.737 < pose(p)['z'] < 42.217
    face(p,0)
    look('outside')
    v.weight('return')
    press(p,'#plaza')
    p.wait_for_function("document.querySelector('#location').innerText==='中央廣場' && !document.querySelector('#viewer[data-glide]')",timeout=80000)
    assert not capture(v,'home')['near']
    v.weight('home')
    v.peak()
    ev=p.evaluate('crossings')
    transitions(ev)
    assert [r['id'] for r in ev if r['phase']=='ready']==['mall']
    assert p.evaluate("performance.getEntriesByType('navigation').length===1 && !assets.overlap && !live.sounds")
if __name__=='__main__':test_visit(promenade)
