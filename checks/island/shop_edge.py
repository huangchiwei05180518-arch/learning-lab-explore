"""Arrive diagonally from M1 without a second map click. Check the same strip
that lost its shop guide in a portrait walk at (8.1944, 42.22733).
"""
from math import atan2
from browser import choose_walk, act
from sign_reading import WATCH, embedded, measure
from campus import press
from field_walk import at
from visit_receipt import test_visit
from line2.foot import gate,look,walk,guide,done,capture


def check(v):
    p=v.page
    x,z=8.03,42.268
    start=gate(v,'metro-centre')
    p.evaluate(WATCH)
    look(p,atan2(start['x']-x,start['z']-z))
    walk(v,'x',x,margin=.24)
    look(p,0,-.04)
    def visible(tag):
        r=capture(v,tag)
        r.update(p.evaluate("""()=>{
          const show=id=>{const n=document.getElementById(id);return n&&!n.hidden&&n.getClientRects().length?n.innerText.trim():''};
          return {button:show('building-visit'),note:show('city-place-action'),map:document.getElementById('nearby-map').dataset.id};
        }"""))
        return r
    r=visible('02-curb')
    assert 42.217<r['pose']['z']<42.354 and abs(r['pose']['x']-8)<.34
    assert r['pose']['elevation']==0 and not r['pose']['room']
    v.weight('edge')
    assert r['near']==['mall'] and r['control']=='marketWalk',r
    assert r['button']=='進店看衣架' and r['map']=='clothing-shop' and r['where']=='服飾店',r
    measure(v,'02-curb','shirt')
    if v.touch:
        with embedded(v):
            v.shot('02-embedded')
            measure(v,'02-embedded','shirt')
    q=guide(v,'03-hanger')
    assert q['next']=='看縫紉機'
    t=guide(v,'04-machine')
    assert t['control']=='stitch' and t['text']=='車縫布料'
    act(p,'e')
    p.wait_for_function("document.getElementById('building-use').innerText==='換一塊布'")
    after=visible('05-stitched')
    assert after['pose']==t['pose']
    press(p,'#return-to-entry')
    p.wait_for_function("document.querySelector('#building-visit').innerText==='進店看衣架'")
    at(p)
    back=visible('06-front')
    assert '服飾店' in back['where'] and back['control']=='marketWalk'
    v.weight('shop')
    choose_walk(p,'沿街去市場')
    p.wait_for_function("document.querySelector('#building-visit').innerText==='到入口取籃'")
    result=visible('07-market')
    assert '鄰里市場' in result['where'] and result['near']==['market']
    v.weight('market')
    done(v)


if __name__=='__main__':test_visit(check)
