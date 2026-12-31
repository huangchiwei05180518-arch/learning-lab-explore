"""Local fault injection. Keep separate from public production walks."""
from browser import settle,pose
from call_story import opening,hit,step,stamps,ROOT
from visit_receipt import test_visit


def verify(v):
    p=v.page;g=p.locator
    assert p.url.startswith('http://127.0.0.1:')
    start=opening(v)
    assert v.w==390
    hit(p,'pick','L')
    before=step(v,'in-progress')
    # A late file may neither reopen a closed panel nor erase the current turn.
    waiting=[]
    p.route('**/empty-chair.json*',lambda r:waiting.append(r),times=1)
    with p.expect_request(lambda r:'empty-chair.json' in r.url):
        hit(p,'story')
    assert len(waiting)==1
    g(ROOT+'[data-page="story-loading"]').wait_for()
    v.shot('loading')
    hit(p,'resume')
    waiting.pop().continue_()
    settle(p)
    assert step(v,'cancelled')['text']==before['text']
    assert g(ROOT+' .story-call').evaluate('e=>e.getRootNode().activeElement===e')
    # Refuse one request for the JSON. Keep the exact expected network error
    # in this test's record, and fail on any unrelated browser error.
    failed=v.data['refused']=[]
    def disconnect(route):
        failed.append(route.request.url)
        route.abort()
    p.route('**/empty-chair.json*',disconnect,times=1)
    hit(p,'story')
    g(ROOT+'[data-page="story-error"]').wait_for()
    assert len(failed)==1 and not stamps(p)
    settle(p)
    errors=v.data['errors']
    assert all('net::ERR_FAILED' in e for e in errors),errors
    v.data['intentionalErrors']=errors[:]
    errors.clear()
    v.shot('offline')
    # Serve one malformed story. No game controls are supplied by the fixture.
    p.route('**/empty-chair.json*',lambda r:r.fulfill(status=200,content_type='application/json',body='{}'),times=1)
    hit(p,'story')
    g(ROOT+'[data-page="story-error"]').wait_for()
    assert '暫時無法載入' in step(v,'error')['text']
    hit(p,'story')
    g(ROOT+' .episode-page').wait_for()
    assert '廣場來電' in step(v,'retried')['text']
    # An interrupted exercise must not respond behind the modal.
    p.keyboard.press('f')
    p.keyboard.press('e')
    assert pose(p)==start
    for i,key in enumerate([1,1,1,1]):
        hit(p,'say',key)
        snap=step(v,'choice-'+str(i))
    assert snap['ending']=='留下一條待查消息'
    p.keyboard.press('Escape')
    g(ROOT).wait_for(state='detached')
    settle(p)
    assert pose(p)==start and not stamps(p)
    v.shot('escape')
    v.peak()


if __name__=='__main__':
    test_visit(verify)
