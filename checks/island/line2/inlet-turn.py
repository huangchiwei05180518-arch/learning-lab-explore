"""Visit the rain court and approach the adjacent solar table on foot."""
from foot import *
from browser import choose_walk, check_arrival,USE
from visit_receipt import test_visit
import json,subprocess,math
def table():
    return json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
     import {skyDeck as s} from './city/architecture/sites.js';
     import {orrery} from './city/architecture/sky-plan.js';
     console.log(JSON.stringify({target:s.world(...orrery.position),view:s.pose(orrery.views[0])}))
    """]))
def check(v):
    p=v.page
    gate(v,'clothing-shop')
    plan=v.data['layout']=table()
    before=plan['target'][0]<14.36
    assert p.locator(USE).get_attribute('data-equipment')=='marketWalk'
    choose_walk(p,'沿街去市場')
    p.wait_for_function("document.querySelector('#building-visit').innerText==='到入口取籃'",timeout=160000)
    settle(p)
    capture(v,'market')
    for i in range(1,9):
        r=guide(v,'stop-%02d'%i);check_arrival(p,'market',i)
        if i==6:
            assert r['control']=='inlet'
            q=r['pose']
            look(p,-1.123,-.118);capture(v,'table-edge')
            look(p,-pi/2,-.843);capture(v,'court')
            act(p,'e');capture(v,'inlet-on');act(p,'e')
            look(p,-pi/2,-.104)
            at=walk(v,'x',14.47,wall=True)
            # A step into a solid is rejected in full (3.9 m/s, 45 ms
            # per collision test). Its previous endpoint stays on paving.
            east=12.971 if before else 13.52
            assert east-3.9*.045-.004<at['x']<east,at
            assert max(s[0] for s in v.data['legs'][-1]['samples'])<east
            look(p,-1.743,-.658);curb=capture(v,'foot')
            if not before:
                assert curb['where']=='市場後小院',curb
            look(p,-pi/2,-.06)
            along(v,'x',12.711,-pi/2,-1,tol=.261)
            look(p,q['yaw'],q['pitch'])
    assert 6.5<pose(p)['x']<9.72
    v.weight('indoor')
    press(p,'#city-map-toggle')
    press(p,'#city-map-content [data-place-id="observatory"]')
    p.wait_for_function("document.querySelector('#street-load').hidden&&!document.querySelector('#viewer[data-glide]')")
    p.wait_for_function("performance.getEntriesByName('island:residency').at(-1).detail.some(r=>r.id==='sky'&&r.lod==='near')")
    settle(p);capture(v,'entrance')
    v.weight('deck')
    tx,tz=plan['target']
    along(v,'x',plan['view'][0],-pi/2)
    here=pose(p)
    angle=math.atan2(here['x']-tx,here['z']-tz)
    look(p,angle,-.163)
    r=capture(v,'orrery')
    assert r['control']=='studySolar',r
    # The plinth moved. From its new position, open the real experiment,
    # switch scale and return without changing the street camera.
    if not before:
        from orrery import check as check_solar, models_ready, op, LEAVE, street
        v.weight('to-table')
        at=pose(p)
        act(p,'e')
        models_ready(p)
        check_solar(p)
        v.shot('solar-open')
        op(p,'exact')
        settle(p)
        assert p.locator('#or-exact').get_attribute('aria-pressed')=='true'
        caption=p.locator('.or-caption').inner_text()
        assert '空心圈' in caption
        check_solar(p)
        v.shot('solar-scale')
        v.weight('model')
        press(p,LEAVE)
        street(p)
        assert pose(p)==at
        v.data['model']=dict(start=at,end=pose(p),caption=caption)
        capture(v,'solar-return')
    look(p,angle,-.573);capture(v,'dial')
    look(p,-pi/2,.098);capture(v,'through')
    along(v,'x',18.072,-pi/2)
    look(p,pi/2,.024);capture(v,'lane')
    along(v,'x',11.84,pi/2)
    assert abs(pose(p)['x']-11.84)<.419
    done(v)
if __name__=='__main__':test_visit(check)
