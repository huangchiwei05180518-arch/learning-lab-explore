"""From the farm gate, walk around the parked carrier using ordinary input."""
from foot import *
from browser import USE
from visit_receipt import test_visit
from math import atan2
from importlib import import_module
plot=import_module('vine-walk')

def check(v):
    p=v.page
    door=gate(v,'garden')
    plan=v.data['layout']=plot.route()
    X,Z=plan['origin']
    cart=plan['cartPose']
    x,z=X+cart['x'],Z+cart['z']
    def aim(tag,h=-.193,zoff=0,xoff=0):
        q=pose(p);look(p,atan2(q['x']-x-xoff,q['z']-z-zoff),h)
        return capture(v,tag)
    def flip(tag):
        old=p.locator(USE).inner_text();act(p,'e')
        p.wait_for_function("""old=>{const b=document.querySelector('#building-use');return !b.hidden&&!b.disabled&&b.innerText!==old}""",arg=old)
        return capture(v,tag)
    aim('lane',-.109)
    along(v,'x',x,-pi/2,tol=.286)
    aim('front-far',-.142)
    along(v,'z',z+2.559,0,tol=.275)
    old=aim('bonnet',-.261)
    assert old['control']=='cartLight'
    assert flip('light-on')['control']=='cartLight'
    aim('beams',-.502,.839)
    aim('screen',-.147)
    assert flip('light-off')['text']==old['text']
    look(p,0,-.314)
    q=walk(v,'z',z+.57,wall=True)
    assert 1.02<q['z']-z<1.448,q
    aim('glass',-.149)
    aim('bumper',-.757,.83)
    along(v,'z',z+2.697,pi,tol=.282)
    v.weight('carrier')
    along(v,'x',x+2.826,-pi/2,tol=.291)
    aim('corner',-.178)
    along(v,'z',z+.114,0,tol=.284)
    aim('side',-.241)
    aim('cab',-.111,.181)
    look(p,pi/2,-.223)
    q=walk(v,'x',x+.07,wall=True)
    assert .525<q['x']-x<.907,q
    aim('driver',-.28,.123)
    along(v,'x',x+2.842,-pi/2,tol=.289)
    along(v,'z',z-2.084,0,tol=.267)
    aim('cargo',-.259,-.208)
    along(v,'x',x,pi/2,tol=.261)
    aim('tail',-.362,-.505)
    look(p,pi,-.412)
    q=walk(v,'z',z-.62,wall=True)
    assert 1.018<z-q['z']<1.451,q
    aim('crate',-.788,-.651)
    along(v,'z',z-2.192,0,tol=.283)
    v.weight('load')
    along(v,'x',x+2.684,-pi/2)
    along(v,'z',door['z'],pi,tol=.294)
    aim('return',-.155)
    # A long last stride may put us south of the farm path by the
    # street furniture. Step back onto the paving before going west.
    if pose(p)['z']>door['z']+.078:
        along(v,'z',door['z']-.258,0,tol=.278)
    along(v,'x',door['x'],pi/2,tol=.286)
    if abs(pose(p)['z']-door['z'])>.281:
        along(v,'z',door['z'],pi if pose(p)['z']<door['z'] else 0,tol=.281)
    look(p,door['yaw'],door['pitch'])
    q=capture(v,'back')['pose']
    assert hypot(q['x']-door['x'],q['z']-door['z'])<.418
    done(v)

if __name__=='__main__':test_visit(check)
