"""Verify that the occupied rear bays can be reached on foot, via visitor input."""
from math import atan2, pi
import os
from browser import pose
from campus import press
from crossings import transitions
from gallery_sill import step
from moving_camera import motion
from open_aisles import travel
from visit_receipt import test_visit
from window_route import capture,enter,face,next_stop,start

# Independent paths through the furniture. No saved-position override.
routes={
    'museum':('雙耳彩陶',[(-6.08,-1.62),(-6.08,-9.06),(-2.46,-9.06),(-2.46,-12.15)],-10.452),
    'art-gallery':('疊色光屏',[(0,-3.56),(8.02,-3.56),(8.02,-16.68)],-14.92),
    'physics':('相位與疊加',[(-11.74,-1.05),(-11.74,-12.0),(-11.74,-20.69)],-18.86)
}
def check(v):
    p=v.page
    v.weight('plaza')
    start(p)
    p.evaluate('islandMotion.watch()')
    for room in os.getenv('SPACES','museum art-gallery physics').split():
        title,via,front=routes[room]
        enter(p,room,room)
        capture(v,room+'-front')
        v.weight(room)
        for i,(x,z) in enumerate(via,1):
            tag=f'{room}-leg-{i}'
            here=pose(p)
            dx,dz=here['x']-x,here['z']-z
            axis,target=('x',x) if abs(dx)>abs(dz) else ('z',z)
            s=travel(v,tag,axis,target,atan2(dx,dz))
            if abs(s[axis]-target)>.29:
                back=(s[axis]-target)*(here[axis]-target)<0
                s=motion(v,tag+'-step',lambda:step(v,back))['end']
            assert s['room']==room and s['elevation']==0
            if i==len(via)-1:
                face(p,0)
                capture(v,room+'-gate')
        inbay=capture(v,room+'-inside')
        assert title in inbay['where'] and title in inbay['next'],inbay
        motion(v,room+'-to-work',lambda:next_stop(p,room,1))
        look=capture(v,room+'-observe')
        assert title in look['where'] and '回到展廳' in look['next'] and look['cue']
        motion(v,room+'-return',lambda:next_stop(p,room,2))
        out=capture(v,room+'-returned')
        after=pose(p)
        assert after['z']>front and after['room']==room and title not in out['where'],out
        v.weight(room+'-returned')
    press(p,'#plaza')
    assert not capture(v,'home')['near']
    v.weight('home')
    v.peak()
    transitions(p.evaluate('crossings'))
    assert p.evaluate('performance.getEntriesByType("navigation").length')==1
if __name__=='__main__':test_visit(check)
