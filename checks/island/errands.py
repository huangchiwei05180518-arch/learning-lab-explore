"""Single-shift journey through the passport and real in-world instruments."""
from visit_receipt import test_visit
from campus import press
from browser import settle,transfer,follow
from shuttle import wait_area,wait_stop
from passport import BOX,OPEN
from mission_labs import key
import os

def check(v):
    p=v.page
    def tap(selector):press(p,selector)
    def snapshot(tag,selector):
        p.locator(selector).wait_for()
        settle(p)
        r=p.locator(selector).evaluate("""el=>{
          const view=el.closest('dialog,.port-bench,.station-card');
          const details=view.querySelector('.pp-ticket');
          const open=[...view.querySelectorAll('.pp-go,.kse-run,.kse-verdict,.kse-errand')].filter(e=>e.getClientRects().length);
          const visible=details?[details.querySelector('.pp-go')]:open.filter(e=>!e.matches('.kse-errand:not([data-ready])'));
          const bad=open.filter(e=>{const r=e.getBoundingClientRect();return r.left<0||r.right>innerWidth+1||e.scrollWidth>e.clientWidth+1||
            (e.tagName==='BUTTON'&&(r.height<43.9||r.width<43.9))}).map(e=>e.innerText);
          const crop=visible.filter(e=>{const r=e.getBoundingClientRect(),c=e.closest('.pp-list,.kse-scroll')?.getBoundingClientRect();
            return r.y<0||r.bottom>innerHeight+1||(c&&(r.bottom>c.bottom+1||r.y<c.top-1))}).map(e=>e.innerText);
          return {words:el.innerText,phase:details?.dataset.phase,id:details?.dataset.job,
            overflow:view.scrollWidth-view.clientWidth,bad,crop,verdict:view.querySelector('[data-kse=verdict]')?.innerText};
        }""")
        v.data['steps'].append(dict(tag=tag,**r))
        v.shot(tag)
        print(v.w,tag,r.get('phase'),r.get('id'),r['words'][:30],r['bad'],r['crop'],flush=True)
        assert not r['bad'] and not r['crop'] and r['overflow']<=1,r
        return r
    def ticket(tag,phase,job):
        r=snapshot(tag,'.pp-ticket')
        assert r['id']==job and r['phase']==phase
        return r['words']
    def trial(tag,choice,complete):
        tap(f'[data-pick="{choice}"]')
        tap(key('run'))
        p.locator(key('verdict')).wait_for()
        r=snapshot(tag,'.kse-errand')
        assert p.locator('.kse-errand').get_attribute('data-ready')==('' if complete else None)
        return r['words']
    first=v.weight('plaza')
    assert not any('errands.js' in r['url'] for r in first)
    if os.getenv('ABOARD'):
        from campus_recheck import ready
        from campus import view
        import flight,station_deck as deck
        tap('#port-shortcut')
        ready(p,'spaceport');view(p)
        v.weight('spaceport')
        flight.launch(p)
        v.weight('launch')
        flight.jump(p,57)
        tap('#flight-station')
        p.locator(deck.DECK).wait_for()
        tap(deck.ACTION)
        tap(key('log'))
        tap('.station-card [data-passport]')
        tap('.pp-invite')
        ticket('hatch','free','hatch')
        v.weight('hatch')
        tap('.pp-ticket .pp-go')
        p.locator('.kse-errand').wait_for()
        p.locator(key('pressure')).fill('101')
        assert '去歇腳' in trial('balanced',1,True)
        tap('.kse-errand')
        assert '101 kPa' in ticket('rest','rest','hatch')
        tap('.pp-ticket .pp-go')
        p.locator(BOX).wait_for(state='detached')
        assert p.locator('.kse-errand').is_hidden()
        tap(deck.CLOSE);tap(deck.EXIT)
        flight.at(p,'docked')
        tap('#plaza')
        p.locator('#mission').wait_for(state='detached')
        v.peak()
        return
    tap(OPEN)
    p.locator('.pp-invite').wait_for()
    assert p.locator('[data-priority]').count()==1 and not p.locator('.pp-ticket').count()
    v.shot('quiet')
    tap('.pp-invite')
    ticket('offer','free','weather')
    v.weight('passport')
    tap('.pp-ticket .pp-go')
    p.locator('.port-bench[data-operation=weather] .kse-errand').wait_for()
    v.weight('spaceport')
    assert '預測準了' in trial('not-yet',0,False)
    tap('.kse-errand')
    assert '550 m' in ticket('pause','work','weather')
    tap('.pp-ticket button:nth-of-type(2)')
    p.locator(BOX).wait_for(state='detached')
    assert p.locator('.kse-errand').is_hidden()
    tap(key('log'))
    tap('.port-bench [data-passport]')
    tap('.pp-invite')
    ticket('resume','free','weather')
    tap('.pp-ticket .pp-go')
    p.locator('.port-bench[data-operation=weather] .kse-errand').wait_for()
    p.locator(key('wind')).fill('20')
    assert '沒猜中' in trial('guess',0,False)
    assert '去歇腳' in trial('match',1,True)
    tap('.kse-errand')
    words=ticket('rest','rest','weather')
    assert '20 m/s' in words and '100 m' in words
    shelter=os.getenv('SHELTER') and v.w==390 and not v.data['software']
    if shelter:
        tap('.pp-close')
        tap('.port-head button')
        tap('#city-map-toggle')
        tap('#city-map-content [data-place-id=island-station]')
        transfer(p)
        wait_area(p,'shuttle')
        v.weight('station')
        follow(p)
        wait_stop(p,'站前休息區')
        v.shot('shelter')
        tap(OPEN)
        p.locator(BOX).wait_for()
        assert '棚下歇腳' in p.locator('.pp-note').inner_text()
        v.shot('receipt')
    else:
        tap('.pp-ticket .pp-go')
        p.locator(BOX).wait_for(state='detached')
        assert p.locator('.kse-errand').is_hidden()
        tap(key('log'))
        tap('.port-bench [data-passport]')
    tap('.pp-invite')
    ticket('new','free','crewSeal')
    tap('.pp-back')
    assert p.locator('[data-priority]').count()==1
    tap('.pp-close')
    if not shelter:tap('.port-head button')
    tap('#plaza')
    p.wait_for_function("document.querySelector('#location').innerText.includes('廣場')")
    assert p.evaluate('performance.getEntriesByType("navigation").length===1')
    if not v.data['software']:v.peak()

if __name__=='__main__':test_visit(check)
