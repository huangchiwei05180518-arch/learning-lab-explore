"""Use the adjacent moving stairs in both directions without a map or elevator in between."""
from math import pi
from browser import pose
from campus import press
from crossings import transitions
from fire_walk import level
from gallery_sill import step
from mall_through import walk_to
from moving_camera import motion
from visit_receipt import test_visit
from window_route import capture,enter,face

def check(v):
    p=v.page
    v.weight('plaza')
    press(p,'#scene-fullscreen')
    p.locator('#scene-fullscreen[aria-pressed=true]').wait_for()
    p.evaluate('islandMotion.watch()')
    enter(p,'cinema','mall')
    assert capture(v,'arcade')['near']==['mall']
    v.weight('mall')
    level(v)
    walk_to(v,'locate-belt','x',-5.015,.226)
    face(p,pi)
    capture(v,'base')
    def ride(tag,sign):
        for _ in range(18):
            u=step(v)
            if 0<u['elevation']<2.55:break
        else:raise AssertionError(('no boarding',u))
        capture(v,tag+'-boarded')
        # No key, pointer, pose adjustment or simulated elapsed time after boarding.
        p.wait_for_function("""sign=>{
          dispatchEvent(new PageTransitionEvent('pagehide'));
          const {z,elevation:y}=JSON.parse(sessionStorage.getItem('knowledge-city-place-v1'));
          return sign>0 ? z>=36.68 && y===2.55 : z<33.06 && y===0;
        }""",arg=sign,timeout=85000)
    for tag,sgn in [('rise',1),('descend',-1)]:
        if sgn<0:
            walk_to(v,'landing','z',37.13,.20)
            face(p,0)
            capture(v,'top')
        m=motion(v,tag,lambda:ride(tag,sgn))
        h=[r['y'] for r in m['samples']]
        assert len(h)>=14 and sgn*(h[-1]-h[0])>2.48
        assert all((y-x)*sgn>-.001 for x,y in zip(h,h[1:]))
        assert capture(v,tag+'-end')['near']==['mall']
        assert abs(m['end']['x']-m['begin']['x'])<.025
    v.weight('down')
    press(p,'#plaza')
    p.wait_for_function("document.querySelector('#location').innerText==='中央廣場' && !document.querySelector('#viewer[data-glide]')",timeout=80000)
    assert not capture(v,'home')['near']
    v.weight('home')
    v.peak()
    transitions(p.evaluate('crossings'))
    assert p.evaluate("performance.getEntriesByType('navigation').length===1")
if __name__=='__main__':test_visit(check)
