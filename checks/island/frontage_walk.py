"""First-person approaches to four #62 frontages on the current island.

Test the guide, entry, sightline back to the street and in-mall shop.
The stair and lift loops are exercised separately by moving_camera.
"""
from math import pi
from browser import exercise, pose, settle
from campus import press
from fire_walk import sample
from window_route import start, enter, face, next_stop
from visit_receipt import test_visit


def night(v, enabled):
    p=v.page
    press(p,'#city-map-toggle')
    press(p,'#city-map [data-display]')
    modal='.island-display[open]'
    p.locator(modal).wait_for()
    control=p.locator(modal+' input[name=night]')
    if control.is_checked()!=enabled:
        if v.touch:press(p,modal+' label:has(input[name=night])')
        else:control.press('Space')
    assert control.is_checked()==enabled
    press(p,modal+' button')
    p.locator(modal).wait_for(state='detached')
    press(p,'#city-map-close')
    p.locator('#city-map').wait_for(state='hidden')
    settle(p)


def approach(v, place, block, tag, dark=False):
    p=v.page
    enter(p,place,block)
    p.wait_for_function("!document.querySelector('#viewer[data-glide]')",timeout=100000)
    before=pose(p)
    assert sample(v,tag)['near']==[block]
    v.weight(tag)
    if dark:
        night(v,True)
        assert sample(v,tag+'-night')['near']==[block]
        night(v,False)
        assert pose(p)==before


def check(v):
    p=v.page
    v.weight('plaza')
    start(p)
    for place,zone,steps,turn in [('fire-station','fire',1,pi),('police-station','civic',1,-2.88),
            ('clothing-shop','mall',2,pi),('sports','gym',1,pi/2)]:
        approach(v,place,zone,zone,v.w==390)
        for i in range(1,steps+1):
            next_stop(p,place,i,timeout=140000)
            if zone=='gym':
                p.wait_for_function("""()=>performance.getEntriesByName('island:residency').at(-1)
                   .detail.some(r=>r.id==='gym/inside'&&r.lod==='local')""")
            r=sample(v,zone+'-'+str(i))
            assert r['near']==[zone]
        if zone=='mall':
            assert r['control']=='stitch'
            exercise(p,'stitch')
            assert sample(v,'stitch')['text']!=r['text']
        yaw=pose(p)['yaw']
        face(p,turn)
        sample(v,zone+'-return')
        face(p,yaw)
        v.weight(zone+'-inside')
        pair=v.data['traffic'][-2:]
        assert sum(t['encoded'] for t in pair)<=96*1024
        assert sum(t['decoded'] for t in pair)<=320*1024
    press(p,'#plaza')
    p.wait_for_function("document.querySelector('#location').innerText==='中央廣場'")
    assert not sample(v,'home')['near']
    assert p.evaluate("performance.getEntriesByType('navigation').length===1")
    v.weight('home')
    v.peak()


if __name__=='__main__':test_visit(check)
