"""Pan then tap the fullscreen control. Leave, return and reject a drag.
Use native browser touch on mobile. No injected pose or altered clocks.
"""
from math import atan2
from browser import pose, settle
from campus import view, press
from line2.foot import gate, walk, look, capture, done
from visit_receipt import test_visit

CONTROL = "#scene-fullscreen"

TRACE = """()=>{
  const b=document.getElementById('scene-fullscreen'),log=window.fullscreenPresses=[];
  const target=e=>e.target===b||e.type.startsWith('fullscreen');
  const save=e=>{
    if(!target(e))return;
    log.push({ms:performance.now(),kind:e.type,pressed:b.getAttribute('aria-pressed'),
      native:!!document.fullscreenElement,expanded:!!b.closest('.scene-expanded'),
      trusted:e.isTrusted,touch:e.pointerType==='touch',cancelled:e.defaultPrevented});
  };
  for(const type of ['pointerdown','touchstart','pointerup','touchend','click',
      'touchcancel','fullscreenchange','fullscreenerror','keydown'])
    window.addEventListener(type,save,{capture:true,passive:true});
}"""


def check(v):
    p = v.page
    b = p.locator(CONTROL)
    p.evaluate(TRACE)
    origin = gate(v, 'metro-centre')
    look(p, atan2(origin['x'] - 8.03, origin['z'] - 42.268))
    walk(v, 'x', 8.03, margin=.24)
    look(p, 0, -.04)
    edge = capture(v, '02-curb')
    assert edge['where'] == '服飾店' and edge['next'] == '進店看衣架'
    v.weight('edge')
    adjustments = v.data['switches'] = []

    def toggle(tag, *, mouse=False):
        point = pose(p)
        before = b.get_attribute('aria-pressed')
        events = p.evaluate('fullscreenPresses.length')
        assert b.evaluate("""el=>{
          const r=el.getBoundingClientRect();
          return el===document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
        }""")
        if mouse:
            b.click()
        else:
            press(p, CONTROL)
        try:
            p.wait_for_function("""x=>document.getElementById('scene-fullscreen')
                .getAttribute('aria-pressed')!==x""", arg=before, timeout=12000)
            if before == 'true':
                view(p)
            else:
                settle(p)
        finally:
            v.data['events'] = p.evaluate('fullscreenPresses')
        recent = v.data['events'][events:]
        assert sum(x['kind']=='click' for x in recent) == 1, recent
        if v.touch:
            assert sum(x['kind']=='touchend' and x['trusted'] for x in recent) == 1, recent
        after = b.get_attribute('aria-pressed')
        assert after != before and pose(p)==point
        assert b.inner_text() == ('全螢幕' if after=='false' else '退出全螢幕')
        state = capture(v, tag)
        assert state['where']=='服飾店' and state['control']=='marketWalk'
        adjustments.append(dict(tag=tag, before=before, after=after, trace=recent,
                                device='mouse' if mouse else 'touch' if v.touch else 'keyboard'))
        print('one action', v.w, tag, before, after, flush=True)

    toggle('03-inline')
    toggle('04-full', mouse=not v.touch)
    if v.touch:
        # Same starting point as a tap, but leaving the key must not toggle.
        rect = b.bounding_box()
        x,y = (rect['x']+rect['width']/2,rect['y']+rect['height']/2)
        cmd = p.context.new_cdp_session(p)
        def finger(kind, xy):
            contacts = [] if xy is None else [dict(x=xy[0],y=xy[1],id=1)]
            cmd.send('Input.dispatchTouchEvent',dict(type='touch'+kind,touchPoints=contacts))
        before = pose(p)
        try:
            count = p.evaluate('fullscreenPresses.length')
            finger('Start',(x,y))
            finger('Move',(x-38,y+25))
            finger('Move',(x-68,y+99))
            finger('End',None)
            settle(p)
            assert pose(p)==before and b.get_attribute('aria-pressed')=='true'
            v.data['drag'] = p.evaluate('fullscreenPresses.slice('+str(count)+')')
            assert not any(e['kind']=='click'for e in v.data['drag'])
            capture(v,'05-drag')
            region = p.locator('#world').bounding_box()
            sx=region['x']+.39*region['width']
            sy=region['y']+.47*region['height']
            finger('Start',(sx,sy))
            finger('Move',(sx+24,sy))
            finger('Move',(sx+44,sy))
            finger('End',None)
        finally:
            cmd.detach()
        toggle('06-after-turn')
        assert abs(pose(p)['yaw']-before['yaw'])>.08
        toggle('07-return')
    else:
        p.keyboard.press('Escape')
        # Browser chrome may keep native fullscreen. The site must still
        # leave it with the focusable button in that case.
        settle(p)
        if b.get_attribute('aria-pressed')=='true':
            toggle('06-keyboard')
        else:
            view(p)
            capture(v,'06-keyboard')
        toggle('07-return')
    assert b.get_attribute('aria-pressed')=='true'
    v.weight('switches')
    done(v)


if __name__=='__main__':
    test_visit(check)
