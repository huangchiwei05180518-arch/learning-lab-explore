"""Walk in off the street, try a shirt and back out through the same opening."""
from math import pi
from browser import pose,GUIDE
from window_route import start,capture,enter
from arcade_shop import shelf,take
from line2.foot import along,look,done
from visit_receipt import test_visit


def browse(v):
    p=v.page
    v.shot=lambda tag:p.screenshot(path=v.dest/(tag+'.jpg'),quality=83,scale='css')
    v.weight('plaza')
    start(p)
    v.weight('walk-entry')
    enter(p,'clothing-shop','mall')
    door=pose(p)
    capture(v,'front')
    v.weight('mall')
    along(v,'z',34.83,0)
    look(p,pi/2,-.14)
    shelf(v,2,'shirt')
    assert p.locator(GUIDE).inner_text()=='看縫紉機'
    assert '185' in take(v,2,'choose')['cue']
    v.weight('basket')
    assert '185' in take(v,2,'replace',remove=True)['cue']
    along(v,'z',door['z'],0,direction=-1)
    out=capture(v,'street')
    assert p.locator(GUIDE).inner_text()=='進店看衣架'
    assert out['control']=='marketWalk' and '服飾店' in out['where']
    assert abs(door['x']-pose(p)['x'])<.12
    done(v)


if __name__=='__main__':test_visit(browse)
