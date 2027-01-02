"""Sample the short viewport, touch drag and optional-asset recovery in isolated contexts."""
from browser import settle, pose
from campus import press, view
from landing_walk import ENTRY, STAND, SEAL, evidence, stamp, SITE
from visit_receipt import test_visit


def check(v):
    p = v.page
    g = p.locator
    p.goto(p.url+'?place='+SITE+'&goal='+SEAL, wait_until='domcontentloaded')
    g(STAND).wait_for(timeout=90000)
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
    else:
        if p.url.startswith('http://127.0.0.1:'):
            failed = []
            def block(route):
                failed.append(route.request.url)
                route.abort()
            p.route('**/play/landing.min.js?*', block, times=1)
            press(p, ENTRY)
            g(ENTRY).filter(has_text='重試飛行').wait_for(timeout=8000)
            settle(p)
            assert len(failed)==1 and g('.jet').count()==0 and not stamp(p)
            assert pose(p)==start and '重試飛行' in g(ENTRY).inner_text()
            evidence(v,'blocked-once')
            errors = v.data['errors']
            v.data['injected'] = dict(blocked=failed, console=list(errors))
            assert all('net::ERR_FAILED' in m for m in errors), errors
            errors.clear()
    press(p, ENTRY)
    g('.jet[data-leg=ready]').wait_for()
    evidence(v,'ready')
    p.set_viewport_size(dict(width=568, height=320))
    settle(p)
    evidence(v,'landscape')
    press(p, '.jet [data-go]')
    g('.jet[data-leg=final]').wait_for()
    box = g('.jet').bounding_box()
    step = min(36,max(13,.044*box['width']))
    x, y = box['x']+box['width']/2, box['y']+box['height']*.41
    cdp = p.context.new_cdp_session(p)
    for seq, k in [('Start',0), ('Move',-1), ('Move',-2), ('End',0)]:
        points = [] if seq=='End' else [dict(x=x+k*step,y=y,id=4)]
        cdp.send('Input.dispatchTouchEvent', dict(type='touch'+seq, touchPoints=points))
    cdp.detach()
    g('.jet output').filter(has_text='左 4°').wait_for(timeout=6000)
    evidence(v,'drag')
    press(p, '.jet [data-pause]')
    g('.jet[data-leg=paused]').wait_for()
    evidence(v,'paused')
    p.set_viewport_size(dict(width=v.w,height=568 if v.w==320 else 844))
    settle(p)
    evidence(v,'upright')
    press(p, '.jet [data-leave]')
    g('.island-game').wait_for(state='detached')
    settle(p)
    assert pose(p)==start and not stamp(p)
    evidence(v, 'restored')
    v.peak()


if __name__=='__main__':
    test_visit(check)
