"""Z01 01. Ordinary keyboard and touch input around the north loop and
red bay. No pose injection, fixtures or fast-forwarded animation clocks.
"""
from math import atan2,hypot,pi
from browser import pose
from field_walk import go,at
from line2.foot import look,walk,done
from window_route import start,capture
from visit_receipt import test_visit
from frame_samples import PROBE,collect

def inspect(v):
    p=v.page
    v.weight('plaza')
    start(p)
    p.evaluate(PROBE)
    def shot(tag,yaw,pitch=.18,where=None):
        look(p,yaw,pitch)
        at(p)
        step=capture(v,tag)
        p.evaluate('s=>window.sampleLeg=s',tag)
        if where:
            assert where in step['where'],step
            assert where in p.locator('#nearby-map:visible').get_attribute('aria-label'),step
        return step
    def point(x,z,margin=.35):
        for _ in range(3):
            a=pose(p)
            dx=x-a['x'];dz=z-a['z']
            if hypot(dx,dz)<margin:return
            look(p,atan2(-dx,-dz))
            lateral=abs(dx)>abs(dz)
            q=walk(v,'x' if lateral else 'z',x if lateral else z,margin=.155)
            if hypot(q['x']-x,q['z']-z)<margin:return
        raise AssertionError((x,z,q))
    # The south ends of the two paths are outside the planted boxes.
    # Stop on both original cut-offs, then cross them in the same scene.
    point(-15.48,7.6)
    shot('west-approach',0,.09)
    point(-15.44,1.04)
    shot('west-marker',-.225,0,'公園西口')
    point(-15.43,-9.5)
    shot('west',-.35,.20,'公園西口')
    point(-14.82,-11.33)
    shot('west-stop',-.6,.2,'公園西口')
    point(-12.8,-17.5)
    shot('west-turn',-pi/2,.28)
    v.weight('west')
    point(0,-18.5)
    shot('north',0,-.065,'北側分流')
    shot('return-view',2.665,-.156)
    point(13.8,-17.5)
    shot('east-turn',3.026,.29)
    point(13.74,-13.63)
    point(14.8,-11.34)
    shot('east-stop',.6,.20,'公園東口')
    point(15.45,-9.5)
    shot('east',.35,.20,'公園東口')
    shot('east-marker',2.944,.15)
    point(15.45,7.69)
    shot('closing',pi/2,.085)
    point(-6.8,7.65)
    assert hypot(pose(p)['x']+6.8,pose(p)['z']-7.6)<.53
    v.weight('east')
    go(p,'hospital')
    shot('clinic',pi/2)
    v.weight('clinic')
    point(-35.974,12.739)
    assert '急診' in shot('red',0,.21)['text']
    shot('apron',-2,.21)
    point(-35.974,13.78)
    shot('edge',pi,.34)
    point(-40.445,13.98)
    point(-40.445,20.4)
    shot('turnaround',0,-.086,'急診迴車區')
    point(-40.445,12.65)
    point(-35.974,12.73)
    shot('return-red',0,.13)
    v.weight('turn')
    go(p,'fire-station')
    shot('garage',0,.21)
    v.weight('fire')
    go(p,'shuttle-plaza')
    shot('bus',pi,.26)
    v.weight('stop')
    go(p,'hospital')
    v.weight('back')
    done(v)
    frames=v.data['frames']=collect(p)
    assert frames and not any(frame[2]<27 for frame in frames)
    assert max(f['gap'] for f in v.data['legs'])<.65

if __name__=='__main__':test_visit(inspect)
