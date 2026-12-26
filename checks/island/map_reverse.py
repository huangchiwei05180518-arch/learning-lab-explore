"""Hold the gym download, return mid-trip, then use the same visible plaza sign."""
from browser import settle,GUIDE
from campus import press
from map_glide import visit_receipt
from crossings import transitions


def check(v):
    p=v.page
    g=p.locator
    v.data['fixture']=True # one response is delayed, never replaced
    v.weight('plaza')
    p.evaluate('islandMotion.watch()')
    p.evaluate('islandMotion.begin()')
    press(p,'#scene-fullscreen')
    p.wait_for_function('!!islandMotion.last')
    held=[]
    path='**/city/architecture/gym.js*'
    p.route(path,lambda r:held.append(r),times=1)
    def move():
        b=g('.sports-pin')
        if v.touch:b.tap()
        else:b.click()
        g('#viewer[data-glide]').wait_for()
    def idle():
        p.wait_for_function("!document.querySelector('#viewer[data-glide]')",timeout=72000)
        settle(p)
        assert g('#street-load').is_hidden()
        assert g('#world').evaluate("el=>getComputedStyle(el).opacity")== '1'
    def note(tag):
        v.shot(tag)
        stamp=p.evaluate("""()=>({
          eye:islandMotion.last,
          alpha:getComputedStyle(document.querySelector('#world')).opacity,
          pending:document.querySelector('#street-load').classList.contains('pending'),
          place:document.querySelector('#location').innerText})""")
        print(v.w,tag,stamp['place'],round(stamp['eye']['y'],3),stamp['alpha'],flush=True)
        assert stamp['alpha']=='1'
        v.data['steps'].append(dict(at=tag,**stamp))
        return stamp
    gate=p.evaluate("""async()=>{const {sportsDoor:{x,z}}=await import('./city/places.js?v=island-streets-1');return {x,z}}""")
    before=note('start')
    with p.expect_request(path):
        move()
    g('#street-load.pending:visible').wait_for()
    # When the response is held, the camera must stop above the gym.
    p.wait_for_function("""gate=>{
        const a=islandMotion.last;
        return Math.hypot(a.x-gate.x,a.z-gate.z)<.001 && a.y>20;
    }""",arg=gate,timeout=68000)
    assert len(held)==1 and g(GUIDE).is_hidden()
    mark=note('waiting')
    assert mark['pending'] and '體育館' in g('#street-load').inner_text()
    press(p,'#plaza')
    idle()
    assert note('reversed')['place']==before['place']
    with p.expect_request_finished(lambda req:'/architecture/gym.js' in req.url):
        held.pop().continue_()
    settle(p)
    assert not p.evaluate("crossings.some(r=>r.phase==='ready'&&r.id==='gym')")
    assert not p.evaluate("performance.getEntriesByName('island:residency').at(-1).detail.some(d=>d.lod==='near')")
    move();idle();g(GUIDE).wait_for()
    assert '體育館' in note('second-try')['place']
    v.weight('gym')
    assert p.evaluate("crossings.filter(r=>r.phase==='cancel'&&r.id==='gym').length") == 1
    assert p.evaluate("crossings.filter(r=>r.phase==='ready'&&r.id==='gym').length")==1
    p.emulate_media(reduced_motion='reduce')
    press(p,'#plaza')
    assert not g('#viewer[data-glide]').count()
    idle();note('reduce')
    v.weight('home')
    assert not p.evaluate('assets.overlap')
    transitions(p.evaluate('crossings'))
    v.peak()


if __name__=='__main__':visit_receipt.test_visit(check)
