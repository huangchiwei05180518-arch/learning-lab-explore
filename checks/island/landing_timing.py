"""Tap the final flare position at touchdown. Exercise real clocks, DOM input, no game state fixture."""
from browser import settle, pose
from campus import press, view
from visit_receipt import test_visit
from landing_walk import STAND, ENTRY, SITE, SEAL, stamp

OBSERVE="""()=>{
 const pad=document.querySelector('.jet'),stamp=()=>performance.now();
 const events=window.recorded=[];
 function report(e) {
   const b=e?.target?.closest('button');
   events.push({kind:e?.type||'state',button:b?.textContent,ms:stamp(),sent:e?.timeStamp,
    leg:pad.dataset.leg,title:pad.querySelector('strong').textContent,
    enabled:!pad.querySelector('[data-go]').disabled,at:pad.querySelector('.jet-alt span').textContent});
 }
 new MutationObserver(()=>report()).observe(pad,{attributes:true,attributeFilter:['data-leg']});
 for (const k of ['pointerdown','touchstart','pointerup','click','keydown'])document.addEventListener(k,report,true);
 report();
}"""


def run(v):
    p=v.page
    g=p.locator
    p.goto(p.url+'?place='+SITE+'&goal='+SEAL,wait_until='domcontentloaded')
    g(STAND).wait_for(timeout=89000)
    view(p)
    if v.w!=320:
        press(p,'#scene-fullscreen')
        g('#scene-fullscreen[aria-pressed=true]').wait_for()
    assert not stamp(p)
    begin=pose(p)
    # The fresh, full route and its byte counts are in landing_walk.
    v.weight('plaza')
    v.data['traffic'][-1]['phase']='reopen-at-plane'
    press(p,ENTRY)
    g('.jet[data-leg=ready]').wait_for()
    v.weight('direct')
    p.evaluate(OBSERVE)
    press(p,'.jet [data-go]')
    for _ in range(2):
        press(p,'.jet [data-turn="-1"]')
    g('.jet output').filter(has_text='左 4°').wait_for()
    p.wait_for_function("parseFloat(document.querySelector('.jet-alt span').innerText)<6",timeout=90000)
    pos=g('[data-flare]').bounding_box()
    pt=[pos['x']+pos['width']/2,pos['y']+pos['height']/2]
    assert 0<pt[0]<v.w and 0<pt[1]<p.viewport_size['height'],pt
    p.wait_for_function("document.querySelector('.jet').dataset.leg==='miss'",timeout=72000)
    if v.w==390:
        # Hold across the unlock. Releasing a stale press must not restart the flight.
        cdp=p.context.new_cdp_session(p)
        cdp.send('Input.dispatchTouchEvent',dict(type='touchStart',touchPoints=[dict(x=pt[0],y=pt[1],id=5)]))
        p.wait_for_timeout(840)
        cdp.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
        cdp.detach()
    elif v.touch:
        if not v.data['software']:
            p.wait_for_timeout(290)  # Original mis-tap occurred 328.5 ms after touchdown.
        p.touchscreen.tap(*pt)
    else:
        p.keyboard.press('Space')
    p.wait_for_timeout(930)
    after=g('.jet').get_attribute('data-leg')
    v.shot('late')
    log=p.evaluate("recorded")
    hit=next(i for i,line in enumerate(log) if line['leg']=='miss' and line['kind']=='state')
    late=next(r for r in log[hit+1:] if r['kind'] in ['pointerdown','touchstart','keydown','pointerup','click'])
    lag=round(late['ms']-log[hit]['ms'],1)
    v.data.update(log=log,point=pt,lag=lag,after=after)
    print(v.w,'miss +',lag,'ms',late.get('button','keyboard'),after,flush=True)
    assert lag<650 and not late['enabled'],late
    assert not stamp(p)
    assert after=='miss' and '沒有抬頭' in g('.jet strong').inner_text(),log
    assert g('.jet [data-go]').is_enabled()
    # The up arrow is for lifting, even after feedback has unlocked.
    p.keyboard.press('ArrowUp')
    assert g('.jet').get_attribute('data-leg')=='miss'
    press(p,'.jet [data-go]')
    g('.jet[data-leg=ready]').wait_for(timeout=50000)
    v.data['retried']=g('.jet').get_attribute('data-leg')
    v.shot('deliberate')
    press(p,'.jet [data-leave]')
    g('.island-game').wait_for(state='detached')
    settle(p)
    v.data.update(start=begin,end=pose(p),earned=stamp(p))
    assert not v.data['earned'] and v.data['end']==begin
    v.shot('restored')
    v.peak()


if __name__=='__main__':
    test_visit(run)
