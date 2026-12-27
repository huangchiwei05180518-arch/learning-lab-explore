"""Turn back towards the three roofs after actually walking along their sidewalks."""
from foot import *
from visit_receipt import test_visit
from shuttle import wait_area,wait_stop
from curb import layout
from math import atan2

def check(v):
    p=v.page
    v.weight('plaza')
    start(p)
    p.wait_for_function("crossings.some(e=>e.phase==='scene'&&e.base>0)")
    settle(p);v.weight('street')
    data=v.data['layout']=layout()
    for i,stop in enumerate(data):
        name=stop['id']
        press(p,'#city-map-toggle')
        press(p,'#city-map-content [data-place-id="shuttle-'+name+'"]')
        wait_area(p,'shuttle');wait_stop(p,stop['name'])
        x,z=stop['center']
        a=capture(v,name+'-start')['pose']
        assert hypot(a['x']-stop['entry'][0],a['z']-stop['entry'][1])<.002
        def face(tag,aim):
            b=pose(p)
            r=hypot(b['x']-x,b['z']-z)
            look(p,atan2(b['x']-x,b['z']-z),atan2(aim,r))
            q=capture(v,name+'-'+tag)
            assert q['pose']['mode']=='walk' and not q['pose']['flying']
            q['metres']=round(r,3)
        if i==0:
            along(v,'z',46.333,pi,tol=.311)
            face('curb',.521)
            along(v,'x',-49.538,pi/2,tol=.311)
            along(v,'z',48.186,pi,tol=.301)
        elif i==1:
            along(v,'x',-16.3,-pi/2,tol=.307)
            along(v,'z',12.889,pi,tol=.31)
            face('curb',.368)
            along(v,'z',15.531,pi,tol=.303)
        else:
            along(v,'x',-12.687,pi/2,tol=.309)
            along(v,'z',41.461,0,tol=.305)
            face('curb',.366)
            along(v,'z',39.627,0,tol=.313)
        face('street',.226)
        face('crown',1.431)
        v.weight(name+'Path')
    done(v)

if __name__=='__main__':test_visit(check)
