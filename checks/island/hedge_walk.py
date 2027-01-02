"""Walk from the terminal door to the west ground and push against both planted beds."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).with_name('line2')))
from foot import *
from visit_receipt import test_visit

# Beds from plantedEdges in airport-landside.js: the near faces a visitor meets.
WEST=-45.708
TIP=-44.08

def check(v):
    p=v.page
    gate(v,'aviation-terminal')
    # Pass behind the shuttle standing at the station stop.
    for axis,at,heading in [('x',-30.2,-pi/2),('z',52.8,0),('x',-19.4,-pi/2),('z',44.7,0),('x',-44.5,pi/2),
                            ('z',47.3,pi),('x',-46.3,pi/2)]:
        along(v,axis,at,heading,tol=.35)
    # The street hedge ends here. Push east into its tip from the open ground.
    along(v,'z',48.3,pi,tol=.35)
    look(p,-pi/2,-.06)
    tip=walk(v,'x',-41,wall=True);capture(v,'tip')
    along(v,'x',-46.3,-pi/2,-1,tol=.35)
    along(v,'z',52.5,pi,tol=.35)
    along(v,'x',-47.4,pi/2,tol=.35)
    along(v,'z',67,pi,tol=.35)
    look(p,-pi/2,-.06)
    west=walk(v,'x',-41,wall=True);capture(v,'west')
    v.data['stops']=dict(tip=tip['x'],west=west['x'])
    print('STOPS',v.w,v.data['stops'],flush=True)
    assert TIP-.6<tip['x']<=TIP,('walked into the street hedge',tip)
    assert WEST-.6<west['x']<=WEST,('walked into the west hedge',west)
    # The open ground beside the bed still carries the visitor away again.
    along(v,'x',-48.4,-pi/2,-1,tol=.35)
    done(v);v.peak()

if __name__=='__main__':test_visit(check)
