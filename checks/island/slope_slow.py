"""Delay only the green gallery's natural fetch. Keep the original response body."""
from math import pi
from browser import GUIDE,pose,settle
from campus import press
from line2.foot import along
from window_route import start,capture
from field_walk import go,at
from visit_receipt import test_visit

def check(v):
    p=v.page
    pending=[]
    v.data['fixture']=True
    v.weight('plaza')
    start(p)
    go(p,'camp-visitor')
    v.weight('camp')
    p.route('**/architecture/power-studio.js*',lambda route: pending.append(route))
    along(v,'x',8.52,-pi/2,tol=.27)
    q=pose(p)
    assert len(pending)==1 and 8.02<q['x']<9.27,(len(pending),q)
    settle(p)
    def read():
        return p.evaluate("""()=>{
          const b=document.querySelector('#building-visit'),l=document.querySelector('#street-load');
          return {where:document.querySelector('#location').innerText,guide:b.hidden?'':b.innerText,
            hold:l.hidden?'':l.innerText,covered:l.classList.contains('landing'),
            busy:document.querySelector('#world').getAttribute('aria-busy')}
        }""")
    v.data['held']=held=read()
    v.shot('delayed')
    print('Held at',q['x'],held,flush=True)
    assert not held['guide'] and held['busy']=='true' and '載入綠坡展廊' in held['hold']
    assert p.locator('#city-place-action').is_hidden() and p.locator('#nearby-map').is_hidden()
    p.locator('#world').focus()
    p.keyboard.press('f')
    settle(p)
    assert abs(pose(p)['x']-q['x'])<.01
    along(v,'x',9.63,-pi/2,tol=.31)
    assert read()['busy']=='true' and not read()['guide']
    v.shot('moving')
    pending[0].continue_()
    p.locator(GUIDE).filter(has_text='進綠坡展廊').wait_for(timeout=66000)
    at(p)
    v.data['ready']=read()
    capture(v,'ready')
    v.weight('grid')
    assert not held['covered']
    assert v.data['ready']['guide']=='進綠坡展廊'
    assert p.locator('#nearby-map').is_visible()
    press(p,'#plaza');at(p)
    v.weight('back');v.peak()

if __name__=='__main__':test_visit(check)
