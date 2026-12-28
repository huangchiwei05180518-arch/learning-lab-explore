"""Touch boundary cases, blocked request, real bay door and replay cancellation."""
from browser import act, pose, settle
from campus import press, view
from drive_walk import SITE, SEAL, ENTRY, record, stamp
from visit_receipt import test_visit
from window_route import enter, next_stop, capture


def check(v):
    p=v.page
    g=p.locator
    p.goto(p.url+'?place='+SITE+'&goal='+SEAL, wait_until='domcontentloaded')
    g(ENTRY).wait_for(timeout=94000)
    view(p)
    assert not stamp(p)
    stand=pose(p)
    capture(v,'bookmark')
    press(p,'#scene-fullscreen')
    g('#scene-fullscreen[aria-pressed=true]').wait_for()
    def tag(name):return record(v,name)
    def wait(state):g('.drive[data-leg='+state+']').wait_for(timeout=35000)
    def action(name):press(p,'.drive [data-act='+name+']')
    if v.w==320:
        # Close the actual shutter from the regular fifth stop. It must
        # survive a visit to another facade, boarding, and a retry.
        next_stop(p,SITE,4);next_stop(p,SITE,5)
        act(p,'e')
        g('#building-use').filter(has_text='開車庫門').wait_for()
        capture(v,'closed')
        enter(p,'police-station','civic')
        enter(p,SITE,'fire')
        for i in range(1,4):next_stop(p,SITE,i)
        assert pose(p)==stand
        if p.url.startswith('http://127.0.0.1:'):
            failed=[]
            def block(route):
                failed.append(route.request.url)
                route.abort()
            p.route('**/play/drive.min.js?*',block,times=1)
            act(p,'e')
            g(ENTRY).filter(has_text='重試開車').wait_for(timeout=8000)
            assert len(failed)==1 and not g('.drive').count()
            assert not stamp(p) and pose(p)==stand
            capture(v,'blocked-once')
            errors=v.data['errors']
            v.data['injected']=dict(blocked=failed,console=list(errors))
            assert all('net::ERR_FAILED' in m for m in errors),errors
            errors.clear()
    else:
        press(p,'#city-map-toggle')
        press(p,'#city-map [data-display]')
        panel='.island-display[open]'
        press(p,panel+' label:has(input[name=night])')
        press(p,panel+' button')
        g(panel).wait_for(state='detached')
        press(p,'#city-map-close')
        g('#city-map').wait_for(state='hidden')
    act(p,'e')
    if v.w==320:
        wait('locked')
        assert '開車庫門' in tag('locked')['ui']
        action('go');wait('opening')
        assert g('.drive [data-act=go]').is_hidden()
        tag('opening')
    wait('ready')
    tag('ready')
    action('go')
    if v.w==320:
        # Let the front reach the doorway first. If we steer while still
        # beside the ambulance it is the nearer obstruction, not the jamb.
        g('.drive strong').filter(has_text='後輪距綠帶 2.').wait_for()
        action('right')
        wait('miss')
        assert '門框' in tag('early')['ui'] and not stamp(p)
        g('.drive [data-act=go]:enabled').wait_for()
        action('go')
        wait('locked')
        tag('reset')
        action('go');wait('ready');action('go')
    else:
        # Drag the actual windscreen and pause on the road. No overrides.
        cdp=p.context.new_cdp_session(p)
        try:
            for kind,x in [('Start',230),('Move',120)]:
                cdp.send('Input.dispatchTouchEvent',dict(type='touch'+kind,touchPoints=[dict(x=x,y=335,id=4)]))
        finally:
            cdp.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
            cdp.detach()
        tag('look')
    p.wait_for_timeout(720)
    if v.w==320:
        # Keep the finger on the pedal. The brake must already engage
        # before the tap is released, even when layout shifts underneath.
        pedal=g('.drive [data-act=brake]')
        box=pedal.bounding_box()
        cdp=p.context.new_cdp_session(p)
        try:
            cdp.send('Input.dispatchTouchEvent',dict(type='touchStart',touchPoints=[dict(
                x=box['x']+box['width']/2,y=box['y']+box['height']/2,id=7)]))
            p.wait_for_function("document.querySelector('.drive [data-act=brake]').disabled",timeout=3500)
            v.data['heldBrake']=True
        finally:
            cdp.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
            cdp.detach()
    else:
        action('brake')
    g('.drive strong').filter(has_text='已停穩').wait_for(timeout=9400)
    tag('braked')
    press(p,'.drive [data-pause]')
    wait('paused')
    p.set_viewport_size(dict(width=568,height=320))
    settle(p)
    tag('landscape')
    action('go')
    wait('run')
    tag('resume')
    p.set_viewport_size(dict(width=v.w,height=568 if v.w==320 else 844))
    settle(p)
    action('go')
    if v.w==390:
        wait('miss')
        assert '路緣' in tag('late')['ui'] and not stamp(p)
        g('.drive [data-act=go]:enabled').wait_for()
        action('go');wait('ready');action('go')
    g('.drive[data-turn]').wait_for(timeout=48000)
    action('right')
    p.wait_for_timeout(850)
    tag('mid-turn')
    press(p,'.drive [data-leave]')
    g('.island-game').wait_for(state='detached')
    assert pose(p)==stand and not stamp(p)
    assert capture(v,'returned')['control']=='studyDrive'
    next_stop(p,SITE,4);next_stop(p,SITE,5)
    button=capture(v,'door')
    assert ('開車庫門' if v.w==320 else '關車庫門') in button['text']
    if v.w==320:
        act(p,'e')
        g('#building-use').filter(has_text='關車庫門').wait_for()
        capture(v,'reopen')
    v.peak()


if __name__=='__main__':test_visit(check)
