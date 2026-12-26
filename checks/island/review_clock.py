"""Practice in the normal UI. No changes to the clock, saved data or visit."""
from browser import settle
from campus import press
from visit_receipt import test_visit
from mission_labs import key
from passport import OPEN,ALL,BOX

def check(v):
    p=v.page
    def snap(tag,kind):
        p.locator(BOX).wait_for()
        settle(p)
        state=p.locator(BOX).evaluate("""d=>{
          const lead=d.querySelector('[data-priority]');
          const bad=[...d.querySelectorAll('button,.pp-list,article')].filter(e=>{
             const r=e.getBoundingClientRect();
             return !!r.height&&(r.left<0||r.right>innerWidth+1||e.scrollWidth>e.clientWidth+1||
               (e.tagName==='BUTTON'&&(r.width<43.9||r.height<43.9)));
          });
          const r=lead.querySelector('.pp-go').getBoundingClientRect();
          return {lead:lead.dataset.concept,kind:lead.dataset.priority,
            count:d.querySelectorAll('[data-priority]').length,
            message:lead.querySelector('.pp-first').innerText,
            clipped:r.bottom>d.querySelector('.pp-list').getBoundingClientRect().bottom,
            ids:[...d.querySelectorAll('article')].map(e=>e.dataset.concept),
            bad:bad.map(e=>e.innerText)};
        }""")
        print(v.w,tag,state,flush=True)
        v.data['steps'].append(dict(tag=tag,**state))
        v.shot(tag)
        assert state['kind']==kind and state['count']==1 and not state['bad'] and not state['clipped']
        assert 1<=len(state['ids'])<=5 and state['ids'][0]==state['lead'] and 'tracking' not in state['ids']
        return state
    def forecast(index,correct):
        p.locator('.port-bench[data-operation=weather]').wait_for()
        press(p,f'[data-pick="{index}"]')
        press(p,key('run'))
        p.locator(key('verdict')).wait_for()
        verdict=p.locator(key('verdict'))
        assert verdict.get_attribute('data-correct')==str(correct).lower()
        v.data['steps'].append(dict(tag='forecast',verdict=verdict.inner_text()))
        v.shot('answer' if correct else 'forecast')
        press(p,key('log'))
        press(p,'.port-bench [data-passport]')
    v.weight('plaza')
    press(p,OPEN)
    assert snap('start','new')['lead']=='electron-slits'
    v.weight('passport')
    press(p,ALL)
    press(p,'.pp-regions button:nth-child(2)')
    assert p.locator('[data-priority]').count()==0
    press(p,'[data-concept=weather] .pp-go')
    forecast(2,False)
    assert snap('retry','retry')['lead']=='weather'
    v.weight('spaceport')
    if not v.data['software']:v.peak()
    p.reload(wait_until='domcontentloaded')
    press(p,OPEN)
    assert snap('return','retry')['lead']=='weather'
    press(p,'[data-priority] .pp-go')
    forecast(0,True)
    assert 'weather' not in snap('clear','new')['ids']
    press(p,ALL)
    assert p.locator('[data-earned][data-concept=weather]').count()==1
    press(p,'.pp-close')
    press(p,'.port-head button')
    press(p,'#plaza')
    p.wait_for_function("document.querySelector('#location').innerText.includes('廣場')")
    if not v.data['software']:v.peak()

if __name__=='__main__':test_visit(check)
