from foot import *
from visit_receipt import test_visit
import os,json
def route(v):
    p=v.page
    warnings=v.data['warnings']=[]
    def console(m):
        if m.type in ['error','warning']:
            warnings.append(m.text[:450])
            print(m.type,m.text[:450],flush=True)
    p.on('console',console)
    p.on('response',lambda m:print('missing',m.url) if m.status>=400 else None)
    startAt=os.getenv('ENTRY','power-hall')
    gate(v,startAt)
    if startAt in ['power-hall','wafer-hall']:
        along(v,'z',40.56,pi,-1)
    look(p,pi,.413)
    p.wait_for_function("""()=>document.querySelector('#street-load').innerText.includes('失敗')||
      (document.querySelector('#street-load').hidden&&performance.getEntriesByName('island:residency').at(-1).detail.some(r=>r.id==='mall'&&r.lod==='near'))""")
    settle(p)
    v.shot('02-after')
    v.data['tail']=p.evaluate("crossings.slice(-6)")
    v.data['tally']=p.evaluate("performance.getEntriesByType('measure').filter(e=>e.name.includes('island')).slice(-8).map(e=>e.toJSON())")
    print('near and peak',p.evaluate("performance.getEntriesByName('island:residency').at(-1)?.detail?.filter(x=>x.lod==='near').map(q=>q.id)"),max(p.evaluate('crossings'),key=lambda a:a['total'])['total'])
    v.weight('street')
    print('status',p.locator('#street-load').inner_text())
    live=p.evaluate("performance.getEntriesByName('island:residency').at(-1).detail")
    v.data['live']=live
    failed=not p.locator('#street-load').is_hidden()
    v.data['loadFailed']=failed
    if os.environ.get('EXPECT_BUDGET_FAILURE'):
        assert failed and any('mall exceeds the remaining scene budget' in w for w in warnings)
        assert not any(r['lod']=='near' for r in live)
    else:
        assert not failed and not any('unavailable' in w for w in warnings)
        assert [r['id'] for r in live if r['lod']=='near']==['mall']
        look(p,0,.018)
        capture(v,'03-mall')
        assert any(r['id']=='camp-visitor/far' for r in live)
    done(v)
if __name__=='__main__':test_visit(route)
