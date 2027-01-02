"""Local fault injection for the plate and lazy orbit controls. Never touches a remote URL."""
from browser import act,pose,settle
from campus import press,view
from window_route import enter
from visit_receipt import test_visit
from twinkle_walk import ready,close,shot,stamp,measure_now
from observatory import stage,models_ready,sky_frame,return_to_scope


def edges(v):
    p=v.page
    assert p.url.startswith('http://127.0.0.1:')
    p.set_default_timeout(28000);g=p.locator
    p.emulate_media(reduced_motion='reduce')
    enter(p,'observatory','sky');view(p)
    here=pose(p)
    press(p,'#city-place-toggle')
    errors=v.data['errors']
    def reject(pattern):
        blocked=[]
        def abort(route):
            blocked.append(route.request.url);route.abort()
        p.route(pattern,abort,times=1)
        def check():
            assert len(blocked)==1 and all('net::ERR_FAILED' in e for e in errors),errors
            v.data.setdefault('blocked',[]).append(dict(url=blocked[0],errors=errors[:]))
            errors.clear()
        return check

    # A deferred module must never open on an unrelated page or on top of
    # a later exhibit. Release the original response after closing.
    queue=[]
    p.route('**/sky-twinkle.min.js*',lambda r:queue.append(r),times=1)
    with p.expect_request(lambda r:'sky-twinkle.min.js' in r.url):
        press(p,'#tw-card')
    g('#exhibit-body').filter(has_text='準備短片').wait_for()
    v.shot('loading')
    press(p,'#close-exhibit')
    g('#exhibit').wait_for(state='hidden');settle(p)
    assert len(queue)==1
    with p.expect_request_finished(lambda r:'sky-twinkle.min.js' in r.url):
        queue[0].continue_()
    settle(p)
    assert not g('#tw-save').count() and not stamp(p) and pose(p)==here
    check=reject('**/hyg-v41-bright.bin')
    press(p,'#tw-card')
    press(p,'#tw-start')
    g('#tw-retry').wait_for()
    assert not g('#tw-field circle').count()
    assert g('#tw-motion').inner_text()=='慢放'
    assert g('#tw-star').inner_text()=='光學示意'
    v.shot('no-catalogue');check()
    press(p,'#tw-retry')
    ready(p)
    shot(v,'retry')
    press(p,'#tw-save')
    close(p)
    press(p,'#tw-card');measure_now(p)
    assert '已記下' in g('#tw-note').inner_text() and not stamp(p)
    if v.w==320:
        p.set_viewport_size(dict(width=568,height=320))
        settle(p);shot(v,'sideways')
        p.set_viewport_size(dict(width=320,height=568));settle(p)
    close(p)
    press(p,'[aria-label="關閉觀察選單"]')
    act(p,'e');stage(p)
    before=sky_frame(p)
    check=reject('**/space-lesson.min.js*')
    press(p,'#sky-phase')
    retry='#city-study-controls button:text-is("重試模型")'
    g(retry).wait_for()
    assert sky_frame(p)==before
    assert g(retry).evaluate("""b=>{const r=b.getBoundingClientRect();
      return b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));}""")
    v.shot('no-orbit');check()
    press(p,retry)
    models_ready(p)
    press(p,'[data-angle="180"]')
    assert '滿月' in g('.city-phase-dial').inner_text()
    v.shot('orbit-retry')
    return_to_scope(p)
    assert sky_frame(p)==before
    press(p,'.city-study-return')
    g('#city-study-controls').wait_for(state='hidden');settle(p)
    assert pose(p)==here and not stamp(p)
    v.peak()


if __name__=='__main__':test_visit(edges)
