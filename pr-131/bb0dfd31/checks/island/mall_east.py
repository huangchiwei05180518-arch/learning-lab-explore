"""From the shopfront to the screens via the café and the mall's own staircase."""
from browser import TOURS, exercise, pose, settle
from campus import press
from fire_walk import sample
from visit_receipt import test_visit
from window_route import enter, next_stop


def check(v):
    p=v.page
    v.weight('plaza')
    press(p,'#scene-fullscreen')
    enter(p,'clothing-shop','mall')
    sample(v,'shopfront')
    v.weight('mall')
    for place,count in [('clothing-shop',5),('cinema',2)]:
        for i in range(1,count+1):
            tag=place+'-'+str(i)
            next_stop(p,place,i)
            step=sample(v,tag)
            assert step['near']==['mall'] and not p.evaluate('live.sounds')
            assert pose(p)['elevation']==(2.55 if place=='cinema' else 0)
            if v.w==390 and place=='cinema' and i==1:
                before=pose(p)
                p.set_viewport_size({'width':844,'height':390})
                settle(p)
                assert sample(v,'landscape')['control']=='startSale'
                p.set_viewport_size({'width':390,'height':844})
                settle(p)
                assert pose(p)==before
            key=TOURS[place][2].get(i)
            if key:
                assert step['control']==key,step
                exercise(p,key)
                assert sample(v,tag+'-used')['text']!=step['text']
    v.weight('corridor')
    press(p,'#plaza')
    p.wait_for_function("document.querySelector('#location').innerText==='中央廣場' && !document.querySelector('#viewer[data-glide]')",timeout=80000)
    assert not sample(v,'home')['near']
    assert [e['id'] for e in p.evaluate('crossings') if e['phase']=='ready']==['mall']
    v.peak()


if __name__=='__main__':test_visit(check)
