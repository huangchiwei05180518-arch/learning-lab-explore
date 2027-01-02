"""One transfer from the control room to the first cabin instrument."""
import os
from browser import act,follow,pose,settle
from campus import press,view
from visit_receipt import test_visit
from mission_labs import key
import flight
import station_deck as deck

def full_panel(p):
    """The pre-existing instrument tests depend on live readings before a run."""
    press(p,'.island-tools [data-display]')
    simple=p.locator('.island-display [name=simple]')
    if simple.is_checked():
        if p.viewport_size['width']<600:simple.tap()
        else:simple.press('Space')
    press(p,'.island-display header button')
    assert not p.locator('html[data-island-simple]').count()
    view(p)

def check(v):
    p=v.page
    def snap(tag,measured):
        settle(p)
        state=p.evaluate("""()=>{
          const visible=s=>[...document.querySelectorAll(s)].filter(b=>b.getClientRects().length);
          const shown=s=>visible(s).map(b=>b.innerText.trim()).join(' ');
          const bounds=visible('[data-kse=run],.kse-verdict,.kse-result').map(b=>b.getBoundingClientRect());
          return {count:visible('.kse-control input').length,reading:shown('.kse-result'),verdict:shown('.kse-verdict'),
            sensor:shown('.station-sensor'),history:shown('.kse-history'),variable:visible('.kse-control input')[0]?.dataset.kse,
            clipped:bounds.some(r=>r.x<0||r.right>innerWidth+1||r.y<0||r.bottom>innerHeight+1),
            overflow:document.documentElement.scrollWidth-innerWidth};
        }""")
        v.data['steps'].append(dict(tag=tag,**state));v.shot(tag)
        print(v.w,tag,state['variable'],state['reading'][:85],flush=True)
        assert state['count']==1 and not state['clipped'] and state['overflow']<2,state
        assert not state['sensor'] and not state['history']
        assert bool(state['reading'])==bool(state['verdict'])==measured,state
        return state
    def change(field,val):
        el=p.locator(key(field))
        if not el.is_visible():p.locator(key('variable')).select_option(field)
        el.fill(str(val))
        assert float(el.input_value())==val
    def try_one(tag):
        p.locator(key('run')).wait_for()
        assert p.locator(key('run')).is_disabled()
        press(p,'[data-pick="1"]')
        assert p.locator(key('result')).is_hidden()
        press(p,key('run'))
        p.locator(key('verdict')).wait_for()
        return snap(tag,True)
    v.weight('plaza')
    flight.from_plaza(p);view(p)
    v.weight('spaceport')
    follow(p);act(p,'e')
    p.locator(key('run')).wait_for()
    snap('guess',False)
    change('up',1600);change('cutoff',120)
    assert '250.6 km' in try_one('route')['reading']
    press(p,'[data-desk=tracking]')
    snap('tracking',False)
    change('speed',7.76)
    r=try_one('link')
    assert r['reading'].count('7.76')==1 and not p.locator(key('linked')).is_visible()
    press(p,'.kse-scroll>details>summary')
    line=p.locator(key('linked')).inner_text()
    assert '250.6 km' in line and '7.76＝7.76' in line,line
    v.data['linked']=line
    v.shot('cross-check')
    press(p,'.port-head button')
    v.weight('control')
    press(p,'#plaza')
    p.wait_for_function("document.querySelector('#location').innerText.includes('廣場')")
    if os.getenv('GROUND')!='1':
        flight.from_plaza(p);view(p)
        flight.launch(p)
        flight.jump(p,57)
        v.weight('launch')
        press(p,'#flight-station')
        p.locator(deck.DECK).wait_for()
        v.weight('station')
        press(p,deck.ACTION)
        p.locator(key('run')).wait_for()
        snap('hatch',False)
        v.weight('lab')
        change('pressure',101)
        assert '抵消' in try_one('balance')['verdict']
        change('diameter',1.4)
        snap('changed',False)
        press(p,deck.CLOSE)
        press(p,deck.EXIT)
        flight.at(p,'docked')
        press(p,'#plaza')
        p.locator('#mission').wait_for(state='detached')
    p.wait_for_function("!document.querySelector('#viewer[data-glide]') && document.querySelector('#location').innerText.includes('廣場')")
    v.weight('home')
    assert p.evaluate('performance.getEntriesByType("navigation").length===1')
    v.peak()

if __name__=='__main__':test_visit(check)
