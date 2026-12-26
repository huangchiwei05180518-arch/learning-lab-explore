"""First-person approaches to four #62 frontages on the current island.

Test the guide, entry, sightline back to the street and in-mall shop.
The stair and lift loops are exercised separately by moving_camera.
"""
from math import pi, remainder
from browser import exercise, pose, settle
from campus import press
from fire_walk import sample, level
from moving_camera import motion
from open_aisles import travel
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
    p.evaluate('islandMotion.watch()')
    for place,zone,turn in [('fire-station','fire',pi),('police-station','civic',-2.88),
                              ('clothing-shop','mall',pi),('sports','gym',-pi/2)]:
        approach(v,place,zone,zone,v.w==390)
        before=pose(p)
        for i in range(1,3 if zone=='mall' else 2):
            motion(v,zone+'-in'+str(i),lambda:next_stop(p,place,i,timeout=135000))
            if zone=='gym':
                p.wait_for_function("""()=>performance.getEntriesByName('island:residency').at(-1)
                    .detail.some(r=>r.id==='gym/inside'&&r.lod==='local')""")
            r=sample(v,zone+'-'+str(i))
            assert r['near']==[zone]
        if zone=='fire':
            assert '防災教育室' in r['where'] and r['control']=='studyIntake'
        if zone=='mall':
            assert abs(before['x']-pose(p)['x'])<.02
            assert r['control']=='stitch'
            exercise(p,'stitch')
            assert sample(v,'stitch')['text']!=r['text']
        if zone=='gym':level(v)
        face(p,turn)
        assert abs(remainder(before['yaw']-pose(p)['yaw'],2*pi))>2.5
        sample(v,zone+'-outlook')
        v.weight(zone+'-inside')
        pair=v.data['traffic'][-2:]
        assert sum(t['encoded'] for t in pair)<=96*1024
        assert sum(t['decoded'] for t in pair)<=320*1024
        if zone in ['gym','mall']:
            axis='x' if zone=='gym' else 'z'
            back=travel(v,zone+'-out',axis,before[axis],turn)
            assert back['elevation']==0 and abs(back[axis]-before[axis])<1.08
            face(p,before['yaw'])
            outside=sample(v,zone+'-street')
            if zone=='gym':assert '入口外' in outside['where']
    press(p,'#plaza')
    p.wait_for_function("document.querySelector('#location').innerText==='中央廣場'")
    assert not sample(v,'home')['near']
    assert p.evaluate("performance.getEntriesByType('navigation').length===1")
    v.weight('home')
    v.peak()

if __name__=='__main__':test_visit(check)
