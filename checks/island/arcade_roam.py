"""Free walk from the south entrance. No aisle destinations or F before checkout."""
from math import pi
from browser import pose
from campus import press
from field_walk import at,go
from line2.foot import along,look
from window_route import start,capture
from visit_receipt import test_visit
from arcade_shop import shelf,take
from cinema_visit import action,card,choose,desk


def shop(v):
    p=v.page
    v.weight('plaza')
    start(p)
    go(p,'shopping-centre')
    v.weight('mall')
    door=pose(p)
    capture(v,'entry')
    along(v,'z',35.36,0,tol=.27)
    capture(v,'floor')
    along(v,'x',-14.49,pi/2,tol=.27)
    look(p,pi/2,-.23)
    shelf(v,0,'found')
    take(v,0,'first')
    v.weight('counter')
    look(p,0,-.32)
    shelf(v,1,'table')
    assert '300' in take(v,1,'second',tap=True)['cue']
    look(p,pi,-.24)
    at(p)
    sale=capture(v,'turn')
    assert sale['control']=='studySale' and '結帳' in sale['text'],sale
    action(v)
    before=card(v,'both','scan','300')
    press(p,desk+' header button')
    p.locator(desk).wait_for(state='detached')
    action(v)
    assert card(v,'restored','scan','觀察筆記')['pose']==before['pose']
    choose(v,'scan')
    card(v,'bill','change','付 500')
    choose(v,'change',200)
    assert '海岸手帳' in card(v,'paid','receipt','找 200')['copy']
    choose(v,'out')
    p.locator('#building-use[data-equipment=startSale]').wait_for(timeout=65000)
    at(p)
    assert pose(p)==door
    capture(v,'return')
    press(p,'#plaza')
    at(p)
    assert not capture(v,'home')['near']
    v.weight('release')
    v.peak()


if __name__=='__main__':
    test_visit(shop)
