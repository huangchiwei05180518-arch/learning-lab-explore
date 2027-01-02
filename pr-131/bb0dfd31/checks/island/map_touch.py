"""The first tap after a pan must open the street map exactly once.
Use trusted browser inputs throughout. No camera, model, or clock writes.
"""
from math import pi
from browser import settle,pose
from campus import press
from field_walk import at
from line2.foot import walk,look
from visit_receipt import test_visit
from water_walk import line

def check(v):
    p=v.page
    v.weight('plaza')
    press(p,'#walk')
    at(p)
    # Leave the first-visit guide. A compass appears on the open walk.
    look(p,pi/2,0)
    walk(v,'x',line[0][0],margin=.15)
    look(p,0,.015)
    button=p.locator('#nearby-map')
    button.wait_for(timeout=12000)
    v.weight('street')
    # Listen on the button to distinguish a missed tap from a double toggle.
    p.evaluate("""()=>{
      const b=document.querySelector('#nearby-map')
      window.mapEvents=[]
      for(const name of ['touchstart','touchend','click']){
        b.addEventListener(name,e=>mapEvents.push([performance.now(),name,e.defaultPrevented,b.getAttribute('aria-expanded')]))
      }
    }""")
    def state(tag,want,count):
        settle(p)
        # Also catch a late native click toggling an already-handled tap.
        p.wait_for_timeout(350)
        observed=button.get_attribute('aria-expanded')=='true'
        events=p.evaluate('mapEvents.slice()')
        clicks=sum(a[1]=='click' for a in events)
        rec=dict(tag=tag,open=observed,clicks=clicks,events=events,pose=pose(p))
        v.data['steps'].append(rec)
        print(v.w,tag,observed,clicks,flush=True)
        v.shot(tag)
        assert observed==want and clicks==count,rec
    if not v.touch:
        button.click()
        state('mouse',True,1)
        button.focus()
        p.keyboard.press('Enter')
        state('keyboard',False,2)
    else:
        d=p.context.new_cdp_session(p)
        def finger(verb,x=0,y=0):
            contacts=[] if verb=='End' else [dict(x=x,y=y)]
            d.send('Input.dispatchTouchEvent',dict(type='touch'+verb,touchPoints=contacts))
        def centre(node):
            b=p.locator(node).bounding_box()
            return b['x']+b['width']*.5,b['y']+b['height']*.5
        try:
            for i in range(2):
                x,y=centre('#nearby-map')
                u,vv=centre('#world')
                finger('Start',u,vv)
                finger('Move',u+(75 if i else -75),vv)
                finger('End')
                if i:p.wait_for_timeout(270)
                finger('Start',x,y)
                finger('End')
                state('delayed' if i else 'immediate',True,2*i+1)
                press(p,'#nearby-map')
                state('collapse-'+str(i),False,2*i+2)
            x,y=centre('#nearby-map')
            finger('Start',x,y)
            finger('Move',x+17,y)
            finger('End')
            state('drag',False,4)
        finally:d.detach()
    press(p,'#plaza')
    at(p)
    p.wait_for_function("document.querySelector('#location').innerText==='中央廣場'")
    v.weight('back')
    v.peak()

if __name__=='__main__':test_visit(check,phones={390:844})
