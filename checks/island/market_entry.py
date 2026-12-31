"""Return on the surface from the downtown station. Stop on the first
ordinary approach to the market, with no corrective step or map jump.
"""
from pathlib import Path
import json
from math import hypot,atan2
from browser import pose,act
from campus import press
from field_walk import at
from line2.foot import gate,along,walk,look,capture,guide,done
from visit_receipt import test_visit
from crossings import transitions

def check(v):
    source=(Path(__file__).resolve().parents[2]/'island-plan.html').read_text()
    survey=json.loads(source.split('id="survey">')[1].split('</script>')[0])
    places={p['id']:p for p in survey['entries']}
    p=v.page
    here=gate(v,'metro-centre')
    assert here['elevation']==0 and v.data['steps'][-1]['near']==['metro']
    def walk_to(place,label):
        x,z=places[place]['point']
        point=pose(p)
        dx,dz=point['x']-x,point['z']-z
        axis='x' if abs(dx)>abs(dz) else 'z'
        if place=='market':
            # A visitor can stop just short of the pin. Press once, hold until
            # the entrance is within one short step and turn towards the arch.
            look(p,atan2(dx,dz))
            walk(v,'z',z,margin=.37)
        else:
            along(v,axis,x if axis=='x' else z,atan2(dx,dz),tol=.33)
        look(p,0,-.04)
        frame=capture(v,label)
        loc=frame['pose']
        frame['gapFromEntry']=gap=hypot(loc['x']-x,loc['z']-z)
        assert loc['elevation']==0 and not loc['room'] and not loc['flying'] and gap<.45
        print(v.w,label,"vs plan",round(gap,4),frame['where'],frame['text'],frame['next'])
        assert places[place]['name'] in frame['where'] and frame['near']==[places[place]['owner']]
        v.weight(label)
        return frame
    a=walk_to('market','02-walk-to-market')
    assert a['next']=='到入口取籃'
    rack=guide(v,'03-rack')
    assert rack['control']=='basket' and rack['near']==['market']
    act(p,'e')
    p.wait_for_function("t=>document.querySelector('#building-use').innerText!==t",arg=rack['text'])
    taken=capture(v,'04-take-basket')
    assert taken['control']=='basket' and taken['pose']==rack['pose']
    assert '取出購物籃' in rack['text'] and '歸還購物籃' in taken['text']
    press(p,'#return-to-entry')
    at(p)
    back=capture(v,'05-entry')
    assert back['near']==['market'] and back['next']=='到入口取籃'
    v.weight('basket')
    b=walk_to('clothing-shop','06-walk-to-store')
    assert b['control']=='marketWalk'
    done(v)
    transitions(p.evaluate('crossings'))
    assert all(q['gap']<1.62 and q['samples'] for q in v.data['legs'])

if __name__=='__main__':test_visit(check)
