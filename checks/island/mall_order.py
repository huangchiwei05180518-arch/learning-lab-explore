"""Goods before the till, a ticket before the seats. Public controls on foot, no state injection."""
from math import pi
from arcade_shop import chip,shelf,take
from browser import GUIDE,pose
from campus import press
from cinema_visit import action,arrival,card,choose,desk,returned
from field_walk import at,forward
from line2.foot import along,look
from visit_receipt import test_visit
from window_route import capture,enter,next_stop,start

H=2.55


def home(v,tag):
    press(v.page,'#plaza')
    at(v.page)
    assert not capture(v,tag)['near']


def shop(v):
    p=v.page
    enter(p,'shopping-centre','mall')
    door=capture(v,'shop-door')
    assert not door['control'] and '選貨' in door['cue'],door
    next_stop(p,'shopping-centre',1)
    assert not capture(v,'atrium')['control']
    next_stop(p,'shopping-centre',2)
    assert capture(v,'rack')['control']=='studyShelf'
    # Turn round to the till with nothing in the bag.
    look(p,pi,-.24)
    at(p)
    empty=capture(v,'till-empty')
    assert empty['text']=='結帳' and '提袋是空的' in empty['cue'],empty
    action(v)
    refused=card(v,'till-refused','empty','提袋是空的')
    assert [b['label'] for b in refused['buttons']][-1]=='去逛貨架',refused
    choose(v,'browse')
    shelf(v,0,'rack-again')
    take(v,0,'pick')
    bill=forward(v,'till')
    assert bill['control']=='studySale' and '結帳' in bill['text'],bill
    action(v)
    card(v,'bag','scan','135')
    choose(v,'scan')
    card(v,'change','change','付 200')
    choose(v,'change',65)
    card(v,'receipt','receipt','找 65')
    choose(v,'out')
    returned(p,door['next'])
    at(p)
    home(v,'home-shop')


def cinema(v):
    p=v.page
    enter(p,'cinema','mall')
    door=capture(v,'cinema-door')
    assert not door['control'] and '售票台' in door['cue'],door
    next_stop(p,'cinema',1)
    box=capture(v,'box-office')
    assert box['text']=='選片劃位' and '先選片' in box['cue'],box
    # Walk past the counter into both houses without a ticket.
    for i in range(2,7):next_stop(p,'cinema',i)
    def unticketed(tag):
        r=capture(v,tag)
        assert r['control'] in ('','music') and '還沒有票' in r['cue'],r
    unticketed('house-1')
    if v.w!=844:
        # The thumb stick replaces the arrow pad these strides need.
        for axis,goal,heading in [('z',37.17,pi),('x',-1.75,-pi/2),('z',38.71,pi),('x',5.66,-pi/2),('z',37.2,0)]:
            along(v,axis,goal,heading,height=H,tol=.25)
        unticketed('house-2')
    chip(v,'去售票台')
    arrival(v,'sent-back','二樓迴廊','選片劃位')
    action(v)
    card(v,'choose','choose','島上短片')
    choose(v,'film',1)
    choose(v,'house',0)
    card(v,'seats','chairs','雨後的列車')
    choose(v,'chair',4)
    card(v,'ticket','ticket','B2')
    choose(v,'show')
    arrival(v,'admitted','二樓電影院','入座看片')
    action(v)
    card(v,'seat','seat','B2')
    choose(v,'out')
    returned(p,door['next'])
    at(p)
    home(v,'home-cinema')


def check(v):
    v.weight('plaza')
    start(v.page)
    shop(v)
    v.weight('shop')
    cinema(v)
    v.weight('cinema')
    v.peak()


if __name__=='__main__':
    test_visit(check,phones={390:844,320:568,844:390})
