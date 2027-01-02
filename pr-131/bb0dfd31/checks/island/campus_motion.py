"""Trace the public campus walk and reuse the existing balance, reader and roof controls."""
from browser import act, exercise, pose, settle, GUIDE, USE
from campus import press, walk, DEVICES, device, inspect, title, close
from door_motion import WATCH, motion, visit_receipt
from window_route import enter, next_stop, capture
from crossings import transitions

def check(v):
    p=v.page
    full=v.w==390 and not v.data['software']
    v.weight('plaza')
    press(p,'#scene-fullscreen')
    p.locator('#scene-fullscreen[aria-pressed=true]').wait_for()
    p.evaluate('islandMotion.watch()')
    p.evaluate(WATCH)
    for i,area in [(1,'school'),(2,'library')]:
        if i==1 or not full:
            enter(p,area,area)
        else:
            motion(v,'cross',lambda:walk(p,1))
            capture(v,'cross')
        files=v.weight(area)
        assert not any('-interior.js' in item['url'] for item in files)
        assert capture(v,area)['near']==[area]
        count=6 if full else (3 if i==1 else 5)
        for n,key in enumerate(DEVICES[i][:count],1):
            tag=area+'-'+str(n)
            motion(v,tag,lambda:next_stop(p,area,n,timeout=150000))
            s=capture(v,tag)
            assert s['control']==(key or ''),(tag,s)
            if n==1:
                inside=v.weight(area+'-inside')
                assert any(area+'-interior.js' in t['url'] for t in inside)
                for metric,limit in [('encoded',96),('decoded',320)]:
                    assert sum(row[metric] for row in v.data['traffic'][-2:])<=limit*1024
            if key and key!='studyC03':
                if key=='scanLoan':
                    if full:exercise(p,key)
                    else:device(p,i,key,None,tag)
                    assert p.locator(USE).inner_text()=='讀借來的 C03'
                elif key=='bookReturn':
                    act(p,'e')
                    settle(p)
                    assert p.locator(USE).get_attribute('data-equipment')=='sortBooks'
                else:
                    device(p,i,key,None,tag)
                v.shot(tag+'-use')
            if key=='scanLoan' and full:
                origin=pose(p),p.locator(GUIDE).inner_text()
                inspect(p,i,v.dest)
                assert p.locator(USE).inner_text()=='讀借來的 C03'
                act(p,'e')
                title(p)
                v.shot('borrowed')
                close(p)
                assert (pose(p),p.locator(GUIDE).inner_text())==origin
        v.weight(area+'-leave')
    press(p,'#plaza')
    p.wait_for_function("document.querySelector('#location').innerText==='中央廣場'")
    assert not capture(v,'home')['near']
    v.weight('home')
    v.peak()
    v.data['banners']=p.evaluate('doorBanners')
    events=p.evaluate('crossings')
    transitions(events)
    for area in ['school','library']:
        steps=[q for q in events if q['id']==area+'/inside' and q['phase'] in
               ['interior-request','interior-ready','interior-release']]
        assert [q['phase'] for q in steps]==['interior-request','interior-ready','interior-release'],steps
        request,ready,release=steps
        # Entry and return are measured relative to the two door positions
        # actually presented by this scene. Test lot relocation in Node.
        assert request['z']< (21.88 if area=='school' else 16.68)
        assert request['ms']<ready['ms']<=release['ms'] and release['local']==0
        print(area,'request ready release',*[round(q['z'],3) for q in steps],flush=True)
    assert not p.evaluate('assets.maps||assets.overlap')
    assert p.evaluate("performance.getEntriesByType('navigation').length")==1

if __name__=='__main__':visit_receipt.test_visit(check)
