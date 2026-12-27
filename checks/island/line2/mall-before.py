"""Capture both possible pre-repair outcomes, including a denied admission."""
from foot import *
from visit_receipt import test_visit
def check(v):
    p=v.page
    v.weight('plaza')
    start(p)
    warnings=v.data['warnings']=[]
    p.on('console',lambda msg:warnings.append(msg.text) if 'District unavailable' in msg.text else None)
    press(p,'#city-map-toggle')
    press(p,'#city-map-content [data-place-id="shopping-centre"]')
    p.wait_for_function("""()=>crossings.some(e=>e.id==='mall'&&e.phase==='ready')||
        document.querySelector('#street-load').innerText.includes('載入失敗') &&
        !document.querySelector('#street-load').hidden""")
    settle(p)
    ok=v.data['admitted']=not warnings
    print(v.w,'admitted',ok,warnings)
    if ok:
        assert capture(v,'01-gate')['near']==['mall']
    else:
        assert 'mall exceeds the remaining scene budget' in warnings[0]
        v.shot('01-gate')
        v.data['steps'].append(dict(tag='01-gate',where='購物中心',pose=pose(p),near=[],control=''))
    v.weight('arrival')
    done(v)
if __name__=='__main__':test_visit(check)
