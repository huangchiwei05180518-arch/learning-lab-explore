"""Exercise real touch boundaries, orientation, a failed import and recovery."""
from browser import settle, pose
from campus import press, view
from drone_walk import ENTRY, SEAL, SITE, record, stamp, target, photos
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
        p.route('**/play/drone.min.js?*', block, times=1)
        press(p, ENTRY)
        g(ENTRY).filter(has_text='重試航拍').wait_for(timeout=8000)
        settle(p)
        assert len(failed)==1 and not g('.drone').count() and not stamp(p)
        assert pose(p)==start and '重試航拍' in g(ENTRY).inner_text()
        record(v,'blocked-once')
        errors = v.data['errors']
        v.data['injected'] = dict(blocked=failed, console=list(errors))
        assert all('net::ERR_FAILED' in m for m in errors), errors
        errors.clear()
    if v.w==320:
        press(p, '#scene-fullscreen')
        g('#scene-fullscreen[aria-pressed=true]').wait_for()
    press(p, ENTRY)
    g('.drone[data-leg=ready]').wait_for()
    record(v,'ready')
    press(p,'.drone [data-go]')
    g('.drone[data-leg=close]').wait_for()
    record(v,'first')
    stick = g('.quad-stick').bounding_box()
    x, y = stick['x']+stick['width']/2, stick['y']+stick['height']/2
    cdp = p.context.new_cdp_session(p)
    try:
        for seq, k in [('Start',0), ('Move',-35)]:
            cdp.send('Input.dispatchTouchEvent',dict(type='touch'+seq,touchPoints=[dict(x=x+k,y=y,id=5)]))
        g('.quad-task').filter(has_text='練習邊界').wait_for(timeout=14500)
        record(v,'edge')
    finally:
        cdp.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
        cdp.detach()
    press(p,'.drone [data-alt]')
    target(v)
    g('.drone[data-locked][data-down][data-height="6.0"]').wait_for()
    press(p,'.drone [data-snap]')
    assert '先降到 3 m' in g('.drone').inner_text()
    record(v,'high')
    press(p,'.drone [data-alt]')
    g('.drone[data-level]').wait_for()
    press(p,'.drone [data-snap]')
    g('.drone[data-leg=wide]').wait_for()
    record(v,'one')
    p.set_viewport_size(dict(width=568,height=320))
    settle(p)
    record(v,'landscape')
    assert g('.quad-controls [data-alt] span').evaluate('e=>e.getBoundingClientRect().height < 24')
    assert g('.quad-task').bounding_box()['y']+g('.quad-task').bounding_box()['height'] <= g('.quad-frame').bounding_box()['y']
    assert g('.quad-frame').bounding_box()['y']+g('.quad-frame').bounding_box()['height'] <= g('.quad-stick').bounding_box()['y']
    if v.w==390:
        press(p,'.drone [data-alt]')
        g('.drone[data-leg=wide][data-level]').wait_for()
        press(p,'.drone [data-snap]')
        g('.drone[data-leg=pair]').wait_for()
        record(v,'pair')
        photos(v)
    else:
        press(p,'.drone [data-pause]')
        g('.drone[data-leg=paused]').wait_for()
        record(v,'paused')
    p.set_viewport_size(dict(width=v.w,height=568 if v.w==320 else 844))
    settle(p)
    record(v,'upright')
    assert g('.drone').get_attribute('data-shots')==('1' if v.w==320 else '2')
    press(p,'.drone [data-leave]')
    g('.island-game').wait_for(state='detached')
    settle(p)
    assert pose(p)==start and not stamp(p)
    record(v,'restored')
    v.peak()


if __name__=='__main__':
    test_visit(check)
