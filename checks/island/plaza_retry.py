"""Supplemental replay after real completion. Deliberately block one optional script, nothing else.
Not a performance measurement. Use the ordinary visits for transfer figures.
"""
from plaza_memory import visit,GUIDE,MARK,CARD,PAGES
from campus import press
from browser import settle
from field_walk import stamps
from visit_receipt import test_visit

def run(v):
    visit(v)
    p=v.page
    assert stamps(p).count(MARK)==1
    hits=[]
    def intercept(route):
        hits.append(route.request.url)
        if len(hits)==1:route.abort('connectionreset')
        else:route.continue_()
    p.route('**/city/plaza-recall.js*',intercept)
    r=v.data['fault']=dict(requests=hits,plannedAborts=1,labels=[])
    p.reload(wait_until='networkidle')
    q=p.locator(GUIDE)
    assert q.inner_text()=='回想三站' and not hits and not v.data['errors']
    def state(tag):
        settle(p)
        v.shot(tag)
        row={'tag':tag,'button':q.inner_text(),'disabled':q.is_disabled(),'busy':q.get_attribute('aria-busy'),
         'marks':stamps(p).count(MARK),'dialog':p.locator(CARD+'[open]').count()}
        r['labels'].append(row)
        print(v.w,row,flush=True)
        return row
    state('restored')
    press(p,GUIDE)
    p.wait_for_function("s=>document.querySelector(s).innerText.includes('重試')",arg=GUIDE,timeout=10000)
    assert state('reset-once')['button']=='重試回想'
    blocked=r['expectedConsole']=[m for m in v.data['errors'] if 'ERR_CONNECTION_RESET' in m]
    for m in blocked:v.data['errors'].remove(m)
    assert len(hits)==1
    press(p,GUIDE)
    p.locator(CARD+'[data-step="0"]').wait_for()
    assert state('retry-open')['button']=='回想三站'
    assert len(hits)==2 and '?retry=' in hits[-1]
    press(p,CARD+' [data-close]')
    p.locator(CARD).wait_for(state='detached')
    b=state('restored-title')
    assert not b['busy'] and not b['disabled'] and b['marks']==1
    press(p,GUIDE)
    for id in PAGES:press(p,CARD+' [data-place="'+id+'"]')
    p.locator(CARD+'[data-step=done]').wait_for()
    state('earned-once')
    press(p,CARD+' [data-close]')
    p.locator(CARD).wait_for(state='detached')
    last=state('last-title')
    assert last['marks']==1 and len(hits)==2
    r['correctAfterRetry']=last['button']==b['button']=='回想三站'
    assert r['correctAfterRetry'],r['labels']
    assert not v.data['errors']
if __name__=='__main__':test_visit(run)
