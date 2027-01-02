"""Walk across the farm/shop boundary, turn back and return via the same lane."""
from foot import gate,done,along,capture,look,pi,pose
from math import atan2,hypot
from importlib import import_module
from visit_receipt import test_visit

def check(v):
    p=v.page
    door=gate(v,'garden')
    data=import_module('vine-walk').route()
    t=data['cartPose']
    x,z=[n+t[k] for n,k in zip(data['origin'],('x','z'))]
    def face(key,area):
        q=pose(p)
        look(p,atan2(q['x']-x,q['z']-z),atan2(-.694,hypot(q['x']-x,q['z']-z)))
        p.wait_for_function("""name=>performance.getEntriesByName('island:residency').at(-1)
          .detail.some(d=>d.id===name&&d.lod==='near')""",arg=area,timeout=125000)
        assert capture(v,key)['near']==[area]
        v.weight(key)
    along(v,'x',x+1.902,-pi/2,tol=.28)
    face('near','farm')
    along(v,'x',x+3.15,-pi/2,tol=.28)
    face('street','mall')
    along(v,'x',x,pi/2,tol=.28)
    face('again','farm')
    along(v,'x',door['x'],pi/2,tol=.28)
    look(p,door['yaw'],door['pitch'])
    a=capture(v,'gate-back')['pose']
    assert hypot(a['x']-door['x'],a['z']-door['z'])<.33
    done(v)

if __name__=='__main__':test_visit(check)
