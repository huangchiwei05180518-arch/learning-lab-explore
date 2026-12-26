"""Hold or abort one request in the test browser only, then revisit with a borrowed book."""
from browser import act, exercise, follow, pose, settle, GUIDE, USE
from campus import press, title, close
from window_route import enter, next_stop, capture
from crossings import transitions
from terminal_door import walk, POSITION
from visit_receipt import test_visit

def check(v):
    p=v.page
    held=[]
    failed=[]
    p.on('requestfailed',lambda req:failed.append((req.url,req.failure)))
    def deny(r):
        r.abort('failed')
    def ready(id):
        p.wait_for_function('id=>'+POSITION+".some(r=>r.id===id+'/inside'&&r.lod==='local')",arg=id)
        p.locator('#street-load').wait_for(state='hidden')
    def empty():
        p.wait_for_function('!'+POSITION+".some(r=>r.id.endsWith('/inside'))")
        p.locator('#street-load').wait_for(state='hidden')
    load=p.locator('#street-load')
    v.weight('plaza')
    p.route('**/school-interior.js*',lambda r:held.append(r),times=1)
    press(p,'#scene-fullscreen')
    p.locator('#scene-fullscreen[aria-pressed=true]').wait_for()
    enter(p,'school','school')
    assert not held
    walk(p,'w','z',18.87,1)
    assert len(held)==1 and not load.is_visible() and pose(p)['z']<21.88
    v.shot('outside')
    follow(p)
    load.wait_for()
    assert '正在載入校內設備' in load.inner_text() and p.locator(GUIDE).is_disabled()
    v.shot('waiting')
    walk(p,'s','z',19.72,-1)
    empty()
    held[0].continue_()
    p.wait_for_load_state('networkidle')
    assert p.evaluate("crossings.some(m=>m.phase==='interior-cancel')&&!crossings.some(m=>m.phase==='interior-ready')")
    before=pose(p)
    capture(v,'outside-again')
    press(p,'#city-place-toggle')
    press(p,'#building-view')
    empty()
    v.shot('whole-school')
    press(p,'#building-roof')
    ready('school')
    v.shot('school-cut')
    press(p,'#building-resume')
    empty()
    assert before==pose(p)
    capture(v,'resumed')
    p.route('**/library-interior.js*',deny,times=1)
    enter(p,'library','library')
    follow(p)
    load.locator('button').wait_for()
    assert '室內設備未載入' in load.inner_text() and '原地重試' in load.inner_text()
    before=pose(p)
    v.shot('reader-failed')
    press(p,'#street-load button')
    ready('library')
    assert before==pose(p)
    capture(v,'reader-back')
    exercise(p,'bookQuery')
    for n in (2,3):next_stop(p,'library',n)
    exercise(p,'scanLoan')
    assert p.locator(USE).inner_text()=='讀借來的 C03'
    capture(v,'loan')
    press(p,'#plaza')
    empty()
    assert not capture(v,'away')['near']
    enter(p,'library','library')
    for n in (1,2,3):
        next_stop(p,'library',n)
        ready('library')
        capture(v,'back-'+str(n))
        if n==1:assert p.locator(USE).inner_text()=='清除查詢'
    assert p.locator(USE).inner_text()=='讀借來的 C03'
    before=pose(p)
    act(p,'e')
    title(p)
    v.shot('same-book')
    close(p)
    assert pose(p)==before
    press(p,'#plaza')
    assert not capture(v,'home')['near']
    v.peak()
    events=p.evaluate('crossings')
    transitions(events)
    v.data['faults']=failed
    assert len(failed)==1 and '/library-interior.js' in failed[0][0] and failed[0][1]=='net::ERR_FAILED'
    assert p.evaluate("crossings.filter(q=>q.id==='library/inside'&&q.phase==='interior-release').length===2")
    assert not p.evaluate('assets.overlap||assets.maps')
    assert p.evaluate("performance.getEntriesByType('navigation').length") == 1
    # The failure belongs to the one intercepted URL above. Keep its record.
    errors=v.data['errors']
    assert len(errors)<=1 and all(s=='Failed to load resource: net::ERR_FAILED' for s in errors),errors
    v.data['expectedErrors']=errors.copy()
    errors.clear()

if __name__=='__main__':test_visit(check)
