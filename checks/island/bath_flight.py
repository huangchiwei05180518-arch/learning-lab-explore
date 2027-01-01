"""From the street fly above the gym, look down and return to the same apron."""
from math import pi,hypot
from browser import pose,settle
from campus import press
from camp_flight import TOGGLE,key_move
from field_walk import go,at
from line2.foot import look
from visit_receipt import test_visit
from window_route import capture,start
from pool_walls import toX,toZ

def visit(v):
    p=v.page
    v.weight('plaza')
    start(p)
    go(p,'sports')
    capture(v,'street')
    v.weight('arena')
    foot=pose(p)
    press(p,TOGGLE)
    p.locator(TOGGLE+'[aria-pressed="true"]').wait_for()
    top=key_move(p,'Space','lift',31)
    print('height',top)
    # Cross the main portal, inspect the closed roof, then try descending.
    look(p,pi/2,-.28)
    key_move(p,'w','x',toX(24.6),-1)
    look(p,0,-.45)
    key_move(p,'w','z',toZ(17.6),-1)
    look(p,0,-1.02)
    capture(v,'overhead')
    roof=v.data['steps'][-1]
    print('over',roof['pose'])
    assert roof['pose']['flying'] and roof['pose']['lift']>=30
    v.weight('overhead')
    assert p.evaluate("""()=>!performance.getEntriesByName('island:residency').at(-1).detail
        .some(r=>r.id==='gym/inside'&&r.lod==='local')""")
    assert '移至空地' in roof['where'] and p.locator(TOGGLE).is_disabled()
    p.locator('#world').focus()
    p.keyboard.press('Space')
    p.keyboard.press('Space')
    p.keyboard.down('Shift')
    p.wait_for_timeout(1900)
    p.keyboard.up('Shift')
    settle(p)
    held=pose(p)
    assert held['flying'] and held['lift']<top['lift'] and held['lift']>3,held
    assert hypot(held['x']-roof['pose']['x'],held['z']-roof['pose']['z'])<.05
    capture(v,'blocked')
    # Return via the outer apron. This used to hit an empty strip of air.
    key_move(p,'Space','lift',31)
    look(p,-pi/2,-.48)
    key_move(p,'w','x',foot['x']-.39,1)
    look(p,pi,-.68)
    key_move(p,'w','z',foot['z']-.39,1)
    p.locator(TOGGLE+':enabled').wait_for()
    key_move(p,'Shift','land',0)
    p.locator(TOGGLE+'[aria-pressed="false"]').wait_for()
    at(p)
    look(p,pi/2,.06)
    capture(v,'landed')
    now=pose(p)
    print('returned',now)
    assert not now['flying'] and not now['lift']
    assert hypot(now['x']-foot['x'],now['z']-foot['z'])<1.3
    press(p,'#plaza')
    at(p)
    assert not capture(v,'home')['near']
    v.weight('back')
    v.peak()

if __name__=='__main__':test_visit(visit)
