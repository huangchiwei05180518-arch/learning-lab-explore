"""Read the actual buttons, choose a walk, interrupt it and walk back through the door."""
from math import hypot

from browser import GUIDE, USE, pose, settle, visible_controls
from campus import press
from field_walk import at
from frame_samples import PROBE, collect
from visit_receipt import test_visit
from window_route import enter


def check(v):
    p=v.page
    get=p.locator
    v.weight('plaza')
    press(p,'#scene-fullscreen')
    p.evaluate(PROBE)

    def go(place,block):
        p.evaluate('s=>window.sampleLeg=s',place)
        enter(p,place,block)
        at(p)
        v.weight(place)

    def show(tag):
        settle(p)
        visible_controls(p)
        controls=p.evaluate("""()=>[...document.querySelectorAll('.viewer-bottom [aria-keyshortcuts]')]
          .filter(b=>b.offsetWidth).map(b=>({
            id:b.id, key:b.getAttribute('aria-keyshortcuts'), label:b.getAttribute('aria-label'),
            text:b.innerText, cap:getComputedStyle(b,'::after').content,
            clip:Math.max(b.scrollHeight-b.clientHeight,b.scrollWidth-b.clientWidth)
          }))""")
        where=get('#location').inner_text()
        q=pose(p)
        v.data['steps'].append(dict(tag=tag,where=where,pose=q,controls=controls))
        print(v.w,tag,where,[(b['key'],b['text']) for b in controls],flush=True)
        p.screenshot(path=v.dest/(tag+'.jpg'),quality=82,scale='css')
        keys=[b['key'] for b in controls]
        assert len(set(keys))==len(keys),controls
        for b in controls:
            assert b['clip']<=2 and b['text'] and b['text'] in b['label'],b
            if not v.touch:assert b['cap']=='"'+b['key']+'"',b
        return q

    def use(key,selector):
        assert get(selector).is_visible() and get(selector).get_attribute('aria-keyshortcuts')==key
        if v.touch:press(p,selector)
        else:
            get('#world').focus()
            p.keyboard.press(key.lower())

    def fork(tag,selector,action,goal):
        assert get(selector).inner_text()==action
        before=show(tag)
        normal=get(GUIDE).inner_text()
        assert normal and normal!=goal
        use('E',selector)
        assert show(tag+'-e')==before
        assert get(GUIDE).inner_text()==goal
        return before

    def walk():
        use('F',GUIDE)
        p.wait_for_function("document.querySelector('#building-visit').innerText==='停下來'")

    def arrive(label):
        p.wait_for_function("s=>document.querySelector('#building-visit').innerText===s",arg=label,timeout=85000)
        settle(p)

    go('clothing-shop','mall')
    door=fork('shop',USE,'改往市場','沿街去市場')
    use('E',USE)
    arrive('進店看衣架')
    assert pose(p)==door
    # Holding a key must not start and stop in one gesture.
    if not v.touch:
        get('#world').focus()
        p.keyboard.down('e')
        p.keyboard.down('e')
        p.keyboard.up('e')
        assert get(GUIDE).inner_text()=='沿街去市場' and pose(p)==door
        use('E',USE)
    walk()
    p.wait_for_function("document.querySelector('#walk-progress').value>15")
    use('F',GUIDE)
    stopped=show('pause')
    assert .4 < door['z']-stopped['z'] < 7
    assert get(GUIDE).inner_text()!='停下來' and pose(p)==stopped
    walk()
    arrive('看縫紉機')
    rack=show('rack')
    assert get(USE).get_attribute('data-equipment')=='studyShelf'
    assert abs(rack['z']-34.827)<.03
    # Observe the public resume position at each frame. Never set coordinates.
    p.evaluate("""()=>{
      window.backTrack=[];
      window.sampleLeg='door';
      function sample(){
        window.dispatchEvent(new PageTransitionEvent('pagehide'));
        const {x,z}=JSON.parse(sessionStorage.getItem('knowledge-city-place-v1'));
        const last=backTrack.at(-1);
        if(!last||last[0]!==x||last[1]!==z)backTrack.push([x,z]);
        window.tick=requestAnimationFrame(sample);
      }
      sample();
    }""")
    press(p,'#return-to-entry')
    arrive('進店看衣架')
    points=p.evaluate("()=>{cancelAnimationFrame(tick);return backTrack}")
    gap=max(hypot(a-x,b-z) for (a,b),(x,z) in zip(points,points[1:]))
    v.data['returnWalk']=dict(samples=points,maxGap=gap)
    back=show('back')
    assert len(points)>10 and gap<1 and abs(back['z']-door['z'])<.01
    assert any(37.9<z<38.9 and abs(x-door['x'])<.8 for x,z in points)
    assert get(USE).inner_text()=='改往市場'
    if not v.touch:
        get('#world').focus()
        for key in ('Control+e','Alt+f'):
            p.keyboard.press(key)
        settle(p)
        assert get(GUIDE).inner_text()=='進店看衣架' and pose(p)==back
    v.weight('shop-return')
    # F must still work in the gap where the storefront guide ends
    # and the metro district starts. Do not silently pick a local tour.
    use('E',USE)
    walk()
    target=get(GUIDE)
    assert target.get_attribute('aria-keyshortcuts')=='F'
    if not v.touch:get('#world').focus()
    box=target.bounding_box()
    p.wait_for_function("document.querySelector('#walk-progress').value>55")
    if v.touch:p.touchscreen.tap(box['x']+box['width']/2,box['y']+box['height']/2)
    else:p.keyboard.press('f')
    point=show('market-pause')
    assert point['x']>11.32 and get(GUIDE).is_visible()
    assert get(GUIDE).inner_text()=='沿街去市場' and pose(p)==point
    walk()
    arrive('到入口取籃')
    show('market')
    assert '鄰里市場' in get('#location').inner_text()
    v.weight('market')
    go('metro-campus','metro')
    fork('campus','#rail-direction','改往學校','步行到學校')
    walk()
    p.locator('#rail-direction',has_text='改往圖書館').wait_for(timeout=85000)
    school=show('school')
    assert '學校' in get('#location').inner_text() and school['mode']=='walk'
    v.weight('school')
    go('island-station','rail')
    fork('rail',USE,'改往接駁站','往接駁站')
    # The forecourt is wide enough to pause and switch back to the
    # station before walking to the curb. E must undo the choice once.
    walk()
    use('F',GUIDE)
    paused=show('forecourt')
    assert get(USE).inner_text()=='改回站內' and get(GUIDE).inner_text()=='往接駁站'
    use('E',USE)
    assert show('station-again')==paused
    assert get(USE).inner_text()=='改往接駁站' and get(GUIDE).inner_text()=='進站找服務臺'
    use('E',USE)
    walk()
    arrive('進休息棚')
    show('shuttle')
    v.weight('shuttle')
    press(p,'#plaza')
    at(p)
    assert get('#location').inner_text()=='中央廣場'
    v.weight('home')
    v.peak()
    v.data['frames']=collect(p)


if __name__=='__main__':
    test_visit(check)
