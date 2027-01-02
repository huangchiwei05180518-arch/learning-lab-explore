"""Try the sports hall turnstiles without a card, with one, and after a swipe.
Keys or touches only. Nothing writes to the position or the equipment.
"""
from math import pi
from browser import USE,GUIDE,act,pose,settle
from field_walk import go,at
from line2.foot import look,walk
from pool_walls import local,toX,xleg,zleg
from visit_receipt import test_visit
from window_route import capture,next_stop,start

LINE=25.2

def save(v,tag):
    capture(v,tag)
    r=v.data['steps'][-1]
    r['local']=local(r['pose'])
    r['guide']=v.page.locator(GUIDE).is_visible()
    print(tag,r['local'],r['cue'],'|',r['text'],'|',r['next'] if r['guide'] else '-',flush=True)
    return r

def push(v,tag):
    """Hold forward at the flaps until the body stops."""
    p=v.page
    look(p,pi/2,-.1)
    walk(v,'x',toX(22),wall=True)
    r=save(v,tag)
    assert LINE+.85<=r['local'][1]<LINE+1.2,r
    assert '閘門關著' in r['cue'] and '刷卡閘門' in r['where'],r
    return r

def through(v,tag,z):
    p=v.page
    zleg(v,z)
    r=save(v,tag)
    assert abs(r['local'][1]-z)<.5,r
    return r

def visit(v):
    p=v.page
    p.set_default_timeout(85000)
    v.weight('plaza')
    start(p);go(p,'sports')
    v.weight('gym')
    zleg(v,27.82);at(p)
    v.weight('lobby')
    # Straight from the door, no card.
    a=push(v,'no-card')
    assert '領卡' in a['cue'] and not a['control'] and a['next']=='回服務臺領卡' and a['guide'],a
    next_stop(p,'sports',2)
    assert save(v,'desk')['text']=='領示範號碼牌'
    act(p,'e');settle(p)
    assert save(v,'card')['text']=='交還號碼牌'
    # A card in the pocket is not a swipe: neither F nor walking gets in.
    act(p,'f')
    p.locator(USE+'[data-equipment=gymGate]').wait_for()
    settle(p)
    b=push(v,'not-swiped')
    assert '刷卡進場' in b['cue'] and b['text']=='刷卡進場' and not b['guide'],b
    act(p,'e');settle(p)
    c=save(v,'swiped')
    assert '閘門關著' not in c['cue'] and c['guide'] and c['next']=='到分析儀前',c
    through(v,'inside',23.2)
    v.weight('hall')
    # Out again. The swipe is used up in the foyer, the card is still held.
    look(p,-pi/2)
    through(v,'foyer',28)
    d=push(v,'second-visit')
    assert d['text']=='刷卡進場',d
    act(p,'e');settle(p)
    through(v,'inside-again',24.3)
    # Swipe out at the reader. Leaving needs no green light.
    assert p.locator(USE).inner_text()=='刷卡離場'
    act(p,'e');settle(p)
    e=save(v,'signed-out')
    assert not e['control'] and '閘門關著' not in e['cue'],e
    through(v,'street-side',28)
    # The guide still finds its way from the foyer to the gate.
    next_stop(p,'sports',3)
    assert save(v,'guided')['text']=='刷卡進場'
    act(p,'e');settle(p)
    act(p,'f')
    p.wait_for_function("document.querySelector('#building-visit').innerText==='看羽球網'",timeout=120000)
    assert save(v,'analyser')['local'][1]<LINE
    v.weight('home')
    v.peak()

if __name__=='__main__':test_visit(visit)
