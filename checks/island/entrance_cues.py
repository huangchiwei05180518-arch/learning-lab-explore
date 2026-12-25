"""Check the first visible task and one queue operation with real controls."""
import os
from browser import act,settle
from campus import press
from crossings import transitions
from visit_receipt import test_visit
from window_route import enter,capture,next_stop

def check(v):
    p=v.page
    v.weight('plaza')
    press(p,'#scene-fullscreen')
    p.locator('#scene-fullscreen[aria-pressed=true]').wait_for(timeout=5000)
    for key,zone in [('police-station','civic'),('shopping-centre','mall'),('school','school'),('library','library')]:
        if zone not in os.getenv('ENTRIES','civic mall school library').split():continue
        enter(p,key,zone)
        s=capture(v,zone)
        assert s['near']==[zone]
        label={'civic':'號碼牌','mall':'電梯','school':'山牆','library':'查詢機'}[zone]
        assert label in s['cue'] and p.locator('#building-visit').is_visible(),s
        assert not p.locator('.sky-tag[data-id="'+key+'"]:visible').count()
        if zone in ('school','library'):
            assert p.locator('#rail-direction').is_visible()
        print(zone,'cue',s['cue'],flush=True)
        v.weight(zone)
        if zone=='civic':
            next_stop(p,key,1)
            a=capture(v,'before')
            act(p,'e')
            settle(p)
            b=capture(v,'ticket')
            assert a['text']!=b['text']
    press(p,'#plaza')
    assert not capture(v,'home')['near']
    v.weight('home')
    transitions(p.evaluate('crossings'))
    v.peak()

if __name__=='__main__':test_visit(check)
