"""Compare a declared campus floor with and without its last exhibit."""
from foot import *
from visit_receipt import test_visit
from metro import push
from shuttle import wait_area
from campus import view
from pathlib import Path
import json
def check(v):
    p=v.page
    where=v.dest.parent
    plan=json.loads((where.parent/'append'/(where.name+'.json')).read_text())
    v.data['layout']=plan
    host=plan['host'];floor=plan['floor'];height=plan['y']
    cx=plan['cx'];front=plan['front'];end=plan['back']
    view(p)
    v.weight('plaza')
    push(p,'#markers [data-go="'+host+'"]')
    wait_area(p,host);view(p)
    assert p.locator('#return-to-entry').inner_text()=='出館'
    v.weight('arrival')
    q=capture(v,'entry')['pose']
    print(q,flush=True)
    assert q['room']==host
    if not p.locator('#scene-fullscreen[aria-pressed=true]').count():press(p,'#scene-fullscreen')
    settle(p)
    # Follow the regular museum ramps and the laboratory stairs first.
    reach={'museum':{2:6,3:10},'physics':{2:3,3:6}}
    n=0 if floor==1 else reach[host][floor]
    for i,stop in enumerate(plan['base'][:n],1):
        assert p.locator(GUIDE).inner_text()==stop[0],(stop,pose(p),p.locator(GUIDE).inner_text())
        reached=guide(v,'approach-%02d'%i)['pose']
        assert reached['room']==host and reached['mode']=='walk' and not reached['flying'],reached
        assert hypot(reached['x']-stop[1],reached['z']-stop[2])<.002,reached
    start=pose(p)
    assert abs(start['elevation']-height)<.001,start
    v.weight('approach')
    def goto(axis,target):
        along(v,axis,target,(pi/2 if axis=='x' else 0),1 if pose(p)[axis]>target else -1,tol=.334,height=height,room=host)
    def turn(angle,pitch=.036):
        look(p,angle,pitch)
    if host=='museum':
        if floor==1:goto('z',-2.68)
        turn(pi/2);capture(v,'turn');goto('x',-6.383)
        turn(0);capture(v,'side');goto('z',-8.845);goto('x',cx)
    elif host=='art-gallery':
        goto('z',-3.541);turn(-pi/2);capture(v,'turn');goto('x',cx)
        turn(0);capture(v,'side');goto('z',-12.32)
    else:
        if floor==1:goto('z',-2.064)
        if floor==2:goto('z',-7.585)
        turn(-pi/2 if floor==2 else pi/2);capture(v,'turn');goto('x',-12.075)
        turn(0);capture(v,'side');goto('z',-11.649);goto('x',cx)
        goto('z',-16.664)
    turn(0,.117);capture(v,'portal')
    if plan['items']:
        goto('z',front-.841)
        turn(0,.035);capture(v,'threshold')
        for i,item in enumerate(plan['items'],1):
            label=plan['stops'][i-1][0]
            assert p.locator(GUIDE).inner_text()==label,(label,p.locator(GUIDE).inner_text(),pose(p))
            r=guide(v,'work-%d'%i)
            stop=plan['stops'][i-1];pos=r['pose']
            assert pos['room']==host and abs(pos['elevation']-height)<.001 and hypot(pos['x']-stop[1],pos['z']-stop[2])<.001
            assert r['cue']==item['record']['note'],r
            turn(.019,.409);capture(v,'light-%d'%i)
            turn(0,.052)
        # Go around the final plinth and behind it. The side aisle and
        # closing cross-walk are collision-tested on both sides.
        goto('x',cx+plan['lane']);turn(0,.034)
        capture(v,'aisle')
        rear=walk(v,'z',end-1.46,wall=True,height=height,room=host)
        assert end+.386<=rear['z']<end+.558,(end,rear)
        capture(v,'wall')
        turn(pi,.018);capture(v,'reverse')
        goto('z',end+1.049);goto('x',cx-plan['lane']);turn(pi,.053);capture(v,'across')
        goto('z',front-.94);goto('x',cx);goto('z',front+1.312)
    else:
        turn(0,.008)
        rear=walk(v,'z',front-1.45,wall=True,height=height,room=host)
        assert front+.28<=rear['z']<front+.671,(front,rear)
        capture(v,'wall');turn(pi,.018);capture(v,'reverse')
    if host=='museum':
        goto('z',-8.845);goto('x',-6.383)
        goto('z',start['z'] if n else -2.68);goto('x',start['x'] if n else 8)
    elif host=='art-gallery':
        goto('z',-3.541);goto('x',0)
    else:
        goto('z',-11.649);goto('x',-12.075)
        goto('z',-7.585 if floor==2 else start['z'] if n else -2.064)
        goto('x',start['x'] if n else -8)
        if floor==2:goto('z',start['z'])
    if n:
        here=pose(p)
        assert hypot(here['x']-start['x'],here['z']-start['z'])<.51,here
    turn(pi,.027)
    capture(v,'return-door')
    v.weight('indoor')
    push(p,'#return-to-entry')
    p.wait_for_function("document.querySelector('#return-to-entry').hidden||!document.querySelector('#return-to-entry').getClientRects().length")
    q=capture(v,'outside')['pose']
    assert q['z']>0 and not q['room']
    done(v)
if __name__=='__main__':test_visit(check)
