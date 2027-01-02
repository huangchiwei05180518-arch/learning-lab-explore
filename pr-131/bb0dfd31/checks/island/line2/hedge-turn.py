"""Approach the outer edge of the gallery from the same terrace in both builds."""
from foot import *
from browser import exercise
from energy import layout
from visit_receipt import test_visit
def check(v):
    p=v.page
    origin=gate(v,'wafer-hall')
    plan=layout('wafer')
    ext=plan['annex']
    v.data['layout']=plan
    for i,stop in enumerate(plan['stops'],1):
        assert p.locator(GUIDE).inner_text()==stop[0],(stop,p.locator(GUIDE).inner_text())
        q=guide(v,'stop-%02d'%i)['pose']
        assert hypot(q['x']-stop[1],q['z']-stop[2])<.001
        # The clean bay opens only after the gown and the air shower.
        if i in (1,2):exercise(p,('waferGown','waferAir')[i-1])
        if stop[0]=='前往潔淨展廊':
            look(p,2.538,-.076);capture(v,'turn')
            along(v,'x',-16.011,pi/2,tol=.299)
            look(p,pi,-.167);capture(v,'corner')
            end=walk(v,'z',55.26,wall=True)
            assert -16.4<end['x']<-15.621 and ext['front']-.332<end['z']<ext['front'],end
            capture(v,'at-wall')
            look(p,pi/2,-.081);capture(v,'edge')
            look(p,.155,-.041);capture(v,'behind')
            along(v,'z',ext['aisle'],0)
            along(v,'x',ext['x'],-pi/2)
            look(p,pi,.16);capture(v,'regain')
        if stop[0]==ext['finalLabel']:
            look(p,1.522,.056);capture(v,'side')
            look(p,0,.066);capture(v,'exit')
    assert hypot(q['x']-origin['x'],q['z']-origin['z'])<.001
    v.weight('indoor')
    done(v)
if __name__=='__main__':test_visit(check)
