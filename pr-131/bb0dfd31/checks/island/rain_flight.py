"""Approach the planted roof from camp, refuse a blocked landing, use the grass."""
from math import pi, hypot

from browser import pose, settle
from campus import press
from field_walk import go, at
from line2.foot import look
from visit_receipt import test_visit
from window_route import start, capture
from camp_flight import TOGGLE, key_move


def inspect(v):
    p=v.page
    v.weight('plaza')
    start(p)
    go(p,'camp-visitor')
    v.weight('camp')
    capture(v,'entry')
    press(p,TOGGLE)
    p.wait_for_timeout(880)
    look(p,-pi/2,-.43)
    capture(v,'aloft')
    roof=key_move(p,'w','x',24)
    print('roof',roof)
    p.locator(TOGGLE+':disabled').wait_for(timeout=3700)
    v.weight('roof')
    assert '移至空地' in p.locator('#location').inner_text()
    p.locator('#world').focus()
    p.keyboard.press('Space')
    p.keyboard.press('Space')
    p.keyboard.down('Shift')
    p.wait_for_timeout(780)
    p.keyboard.up('Shift')
    settle(p)
    look(p,pi,-.91)
    capture(v,'blocked')
    blocked=pose(p)
    print('blocked',blocked)
    assert blocked['flying'] and blocked['lift']>3.5
    assert hypot(blocked['x']-roof['x'],blocked['z']-roof['z'])<.05
    over=key_move(p,'w','z',60.93)
    print('grass',over)
    p.locator(TOGGLE+':enabled').wait_for(timeout=3400)
    landing=key_move(p,'Shift','land',0)
    p.wait_for_timeout(770)
    look(p,0,-.03)
    record=capture(v,'landed')
    print('ground',landing)
    assert not landing['flying'] and not landing['lift']
    assert hypot(landing['x']-over['x'],landing['z']-over['z'])<.1
    assert '飛行' not in record['where'] and landing['x']>=24
    press(p,'#plaza')
    at(p)
    v.weight('back')
    v.peak()


if __name__=='__main__':
    test_visit(inspect)
