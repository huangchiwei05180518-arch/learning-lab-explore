"""Exercise real touch boundaries, orientation, a failed import and recovery."""
from browser import settle, pose
from campus import press, view
from ski_walk import ENTRY, SEAL, SITE, record, stamp
from visit_receipt import test_visit


def check(v):
    p = v.page
    g = p.locator
    p.goto(p.url+'?place='+SITE+'&goal='+SEAL, wait_until='domcontentloaded')
    g(ENTRY).wait_for(timeout=90000)
    view(p)
    assert not stamp(p)
    start = pose(p)
    if v.w == 390:
        press(p, '#scene-fullscreen')
        g('#scene-fullscreen[aria-pressed=true]').wait_for()
        press(p, '#city-map-toggle')
        press(p, '#city-map [data-display]')
        panel = '.island-display[open]'
        press(p, panel+' label:has(input[name=night])')
        press(p, panel+' button')
        g(panel).wait_for(state='detached')
        press(p, '#city-map-close')
        g('#city-map').wait_for(state='hidden')
    elif p.url.startswith('http://127.0.0.1:'):
        failed = []
        def block(route):
            failed.append(route.request.url)
            route.abort()
        p.route('**/play/ski.min.js?*', block, times=1)
        press(p, ENTRY)
        g(ENTRY).filter(has_text='重試滑雪').wait_for(timeout=8000)
        settle(p)
        assert len(failed)==1 and not g('.ski').count() and not stamp(p)
        assert pose(p)==start and '重試滑雪' in g(ENTRY).inner_text()
        record(v,'blocked-once')
        errors = v.data['errors']
        v.data['injected'] = dict(blocked=failed, console=list(errors))
        assert all('net::ERR_FAILED' in m for m in errors), errors
        errors.clear()
    press(p, ENTRY)
    g('.ski[data-leg=ready]').wait_for()
    record(v,'ready')
    if v.w==320:
        # Touch the exact same spot while the brake becomes retry. New
        # deliberate input is required after the result unlocks. Neither
        # repeated taps nor a finger held over unlock may restart the run.
        press(p,'.ski [data-go]')
        brake = g('.ski [data-brake]')
        point = brake.bounding_box()
        x, y = point['x']+point['width']/2, point['y']+point['height']/2
        top = g('.ski').bounding_box()['y']
        p.touchscreen.tap(x,y)
        g('.ski[data-leg=miss]').wait_for()
        button = g('.ski [data-go]')
        assert button.is_disabled()
        p.touchscreen.tap(x,y)
        cdp = p.context.new_cdp_session(p)
        cdp.send('Input.dispatchTouchEvent',dict(type='touchStart',touchPoints=[dict(x=x,y=y,id=5)]))
        try:
            assert button.is_disabled()
            p.wait_for_function('!document.querySelector(".ski [data-go]").disabled')
        finally:
            cdp.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
            cdp.detach()
        settle(p)
        record(v,'locked')
        assert g('.ski').get_attribute('data-leg')=='miss'
        assert abs(g('.ski').bounding_box()['y']-top)<2, (g('.ski').bounding_box(),top)
        v.data['heldRetry']=True
        p.touchscreen.tap(x,y)
        g('.ski[data-leg=run]').wait_for(timeout=13000)
        record(v,'retry')
    p.set_viewport_size(dict(width=568, height=320))
    settle(p)
    record(v,'landscape')
    if v.w!=320:
        press(p, '.ski [data-go]')
        g('.ski[data-leg=run]').wait_for()
    box = g('.ski').bounding_box()
    step = min(96,max(34,box['width']/7))
    x, y = box['x']+box['width']/2, box['y']+box['height']*.41
    cdp = p.context.new_cdp_session(p)
    for seq, k in [('Start',0), ('Move',-.98), ('Move',-1.86), ('End',0)]:
        points = [] if seq=='End' else [dict(x=x+k*step,y=y,id=4)]
        cdp.send('Input.dispatchTouchEvent', dict(type='touch'+seq, touchPoints=points))
    cdp.detach()
    g('.ski [data-side="-1"][data-aim]').wait_for(timeout=5000)
    record(v,'drag')
    press(p, '.ski [data-pause]')
    g('.ski[data-leg=paused]').wait_for()
    record(v,'paused')
    p.set_viewport_size(dict(width=v.w,height=568 if v.w==320 else 844))
    settle(p)
    record(v,'upright')
    press(p, '.ski [data-leave]')
    g('.island-game').wait_for(state='detached')
    settle(p)
    assert pose(p)==start and not stamp(p)
    record(v, 'restored')
    v.peak()


if __name__=='__main__':
    test_visit(check)
