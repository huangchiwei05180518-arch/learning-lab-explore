"""Follow the public tour, leaving the turnstiles on foot to climb the west stand."""
import json,subprocess
from foot import *
from browser import check_arrival,card,USE
from visit_receipt import test_visit

def plan():
    return json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
        import {walks} from './city/architecture/gym.js';
        import {gym} from './city/architecture/sites.js';
        import {stand} from './city/sports-integration.mjs';
        const {via,stops}=walks[0];
        console.log(JSON.stringify({stops,via,stand,zero:gym.world(0,0),scale:gym.scale}));
    """]))

def stand_walk(v,layout):
    p=v.page
    m=layout['stand']
    u,w=layout['zero'];k=layout['scale']
    # The hall is turned a quarter turn from world axes. Target the centre
    # of each clear cross-aisle, keeping a player radius from the chair.
    def go(axis,local,row=0,stairs=False):
        h=m['rise']*row*k
        key,goal=('z',w-local*k) if axis=='x' else ('x',u+local*k)
        current=pose(p)
        positive=goal>current[key]
        angle=(pi if positive else 0) if key=='z' else (-pi/2 if positive else pi/2)
        look(p,angle,-.071)
        allowed=lambda y:-.001<=y<=m['rows']*m['rise']*k+.001 and abs(y-round(y*3/(k*m['rise']))*m['rise']*k/3)<.001
        pos=walk(v,key,goal,margin=.25,height=allowed if stairs else h)
        assert abs(pos[key]-goal)<.266 and abs(pos['elevation']-h)<.001,(goal,pos)
    go('z',m['turn']);go('x',-m['lane'])
    look(p,pi/2,.04);capture(v,'walkway')
    go('z',0)
    look(p,pi,.052);capture(v,'riser')
    for n in range(1,m['rows']+1):
        go('x',-m['front']-(n-1)*m['depth']-(m['depth']-m['seatDepth'])/2,n,True)
        go('z',5.89 if n%2 else -5.89,n)
        look(p,.397 if n%2 else -.397,-.068*n+.071)
        view=capture(v,'row-'+str(n))
        assert '第%d排'%n in view['where'],view
        if n==m['rows']:
            look(p,pi,-.382);capture(v,'chairs')
        go('z',0,n)
    go('x',-m['lane'],0,True)
    # The padded rail separates viewers from players.
    look(p,0,-.431)
    end=walk(v,'z',w+(m['rail']-1.52)*k,wall=True)
    assert m['rail']+.264<(end['z']-w)/k<m['rail']+.403,end
    capture(v,'sideline')
    go('x',-m['lane'])
    go('z',m['turn'])
    look(p,pi/2,.04);capture(v,'return-aisle')

def check(v):
    p=v.page
    initial=gate(v,'sports')
    layout=v.data['layout']=plan()
    look(p,1.674,.818);capture(v,'crest')
    look(p,1.369,.415);capture(v,'brim')
    look(p,initial['yaw'],initial['pitch'])
    # Training bays precede the exit. Their number can change.
    equipment={'gymPass','gymGate','netLine','locker','span','fence','serve'}
    tested=set()
    for i,stop in enumerate(layout['stops'],1):
        button=p.locator(GUIDE).inner_text()
        # Two legs are announced by the landmark on the way, not the stop's name.
        said={'到更衣區':'到 07 置物櫃','到泳池看屋頂':'經沖身道到泳池'}.get(stop[0],stop[0])
        assert button==said,(button,stop)
        snap=guide(v,'stop-%02d'%i)
        check_arrival(p,'sports',i)
        q=snap['pose']
        assert not q['flying'] and not q['room'] and q['mode']=='walk'
        assert hypot(q['x']-stop[1],q['z']-stop[2])<.001
        assert abs(q['elevation']-(stop[5] if len(stop)>5 else 0))<.001
        if i==1:v.weight('entry')
        key=snap['control']
        if key in equipment:
            act(p,'e');settle(p)
            active=capture(v,key+'-on')
            if key=='serve':
                p.wait_for_timeout(2550)
                capture(v,'serve-second')
            act(p,'e');settle(p)
            tested.add(key)
            assert active['text']!=snap['text'] and p.locator(USE).inner_text()==snap['text']
            # Keep the card, and the gate open, for the rest of the tour.
            card(p)
        if key=='gymGate':
            stand_walk(v,layout)
            v.weight('spectators')
        for tag,a,b in {1:[('outside',-pi/2,.17)],7:[('gallery',-.137,-.28),('roof',-pi/2,.52)],
                        8:[('end-window',-pi/2,.163)],10:[('pool-window',.012,.164)],
                        len(layout['stops']):[('street',1.552,.628)]}.get(i,[]):
            look(p,a,b);capture(v,tag)
        if i in (1,7,8,10):look(p,stop[3],stop[4])
    q=pose(p)
    assert tested==equipment,tested
    assert v.data['steps'][-1]['tag']=='street'
    assert hypot(q['x']-initial['x'],q['z']-initial['z'])<.001 and q['elevation']==0
    done(v)
if __name__=='__main__':test_visit(check)
