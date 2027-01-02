"""Walk into the second auditorium without automatic directions, then leave through the ground-floor arcade."""
from math import pi
from browser import pose
from campus import press
from fire_walk import level
from mall_through import walk_to
from visit_receipt import test_visit
from window_route import capture,enter,face


def check(v):
    p=v.page
    v.weight('plaza')
    press(p,'#scene-fullscreen')
    p.locator('#scene-fullscreen[aria-pressed=true]').wait_for()
    p.evaluate('islandMotion.watch()')
    enter(p,'cinema','mall')
    url=p.url
    v.weight('arcade')
    level(v)

    def look(label,yaw,height=2.55):
        face(p,yaw)
        view=capture(v,label)
        pos=pose(p)
        assert url==p.url and abs(pos['elevation']-height)<.001 and view['near']==['mall'],(url,p.url,pos,view)
        print(label,'x,z',pos['x'],pos['z'],view['where'],flush=True)

    def move(tag,axis,target,tol=.246):
        return walk_to(v,tag,axis,target,tol)

    look('corridor',pi,0)
    move('find-stairs','x',-4.06)
    look('stairs',pi,0)
    move('rise','z',37.185)
    look('top',-pi/2)
    move('find-link','x',-1.752)
    look('opening',pi)
    move('pass','z',38.66)
    look('bridge',-pi/2)
    move('cross','x',5.663)
    look('door',0)
    move('enter','z',35.75)
    look('house',-.62)
    v.weight('hall')
    move('leave','z',38.66)
    look('return',pi/2)
    move('reverse','x',-1.752)
    move('through','z',37.14)
    look('landing',pi/2)
    move('find-down','x',-4.06)
    look('down',0)
    move('descend','z',31.31)
    look('arcade',pi/2,0)
    move('across','x',-12)
    move('toward-door','z',36.71)
    look('entrance',pi,0)
    move('out','z',40.534)
    look('street',0,0)
    v.weight('outside')
    press(p,'#plaza')
    p.wait_for_function("document.querySelector('#location').innerText==='中央廣場' && !document.querySelector('#viewer[data-glide]')",timeout=85000)
    assert not capture(v,'home')['near']
    v.weight('home')
    v.peak()
    assert p.evaluate("performance.getEntriesByType('navigation').length===1 && !assets.overlap&&!live.sounds")

if __name__=='__main__':test_visit(check,phones={390:844,320:568})
