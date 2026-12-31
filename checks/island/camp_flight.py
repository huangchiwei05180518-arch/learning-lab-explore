"""Launch and land via public controls. The saved pose is read, never written."""
from math import pi, hypot
from browser import pose, settle
from campus import press
from field_walk import go, at
from line2.foot import look
from visit_receipt import test_visit
from window_route import start,capture

TOGGLE='#city-flight-toggle'
def key_move(p,key,axis,threshold,sign=1):
    p.locator('#world').focus()
    p.keyboard.down(key)
    try:
        p.wait_for_function("""([axis,n,sign,key])=>{
          window.dispatchEvent(new PageTransitionEvent('pagehide'));
          const f=JSON.parse(sessionStorage.getItem('knowledge-city-place-v1'));
          const ok=axis==='land'?!f.flying:(f[axis]-n)*sign>=0;
          if(ok)window.dispatchEvent(new KeyboardEvent('keyup',{key,bubbles:true}));
          return ok;
        }""",arg=[axis,threshold,sign,key],timeout=35000)
    finally:
        p.keyboard.up(key)
    settle(p)
    return pose(p)

def run(v):
    p=v.page
    v.weight('plaza')
    start(p)
    go(p,'camp-visitor')
    v.weight('camp')
    here=pose(p)
    print('start',here)
    capture(v,'entry')
    press(p,TOGGLE)
    p.wait_for_timeout(880)
    look(p,pi,-.75)
    capture(v,'aloft')
    print('up',pose(p))
    print('south',key_move(p,'w','z',85.55))
    print('west',key_move(p,'d','x',-5.45,-1))
    p.locator(TOGGLE+':disabled').wait_for(timeout=3000)
    v.weight('rear')
    assert '移至空地' in p.locator('#location').inner_text(),p.locator('#location').inner_text()
    roof=pose(p)
    p.locator('#world').focus()
    p.keyboard.press('Space')
    p.keyboard.press('Space')
    p.keyboard.down('Shift')
    p.wait_for_timeout(720)
    p.keyboard.up('Shift')
    settle(p)
    look(p,pi,-.38)
    capture(v,'blocked')
    blocked=pose(p)
    print('blocked',blocked)
    assert blocked['flying'] and blocked['lift']>2.5
    assert abs(blocked['x']-roof['x'])+abs(blocked['z']-roof['z'])<.05
    over=key_move(p,'w','z',95.1)
    print('track',over)
    p.locator(TOGGLE+':enabled').wait_for(timeout=3000)
    landing=key_move(p,'Shift','land',0)
    p.wait_for_timeout(900)
    look(p,-pi/2,-.12)
    record=capture(v,'landed')
    print('ground',landing)
    assert not landing['flying'] and not landing['lift']
    assert hypot(landing['x']-over['x'],landing['z']-over['z'])<.1
    assert '訓練場' in record['where'] and '飛行' not in record['where']
    press(p,'#plaza')
    at(p)
    v.weight('back')
    v.peak()
if __name__=='__main__':test_visit(run)
