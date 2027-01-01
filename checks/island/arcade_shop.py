"""A basket from the real shop floor. Touch, mouse, E and F; no route or bag injection."""
from math import pi
from browser import pose
from campus import press
from field_walk import at,forward
from line2.foot import look
from window_route import start,capture,enter
from visit_receipt import test_visit
from cinema_visit import card,action,choose,desk

items=['海岸手帳','觀察筆記','棉布襯衫','暖黃上衣']


def chip(v,label):
    p=v.page
    el=p.locator('#mall-order')
    el.wait_for(timeout=6500)
    box=el.bounding_box()
    assert label in el.inner_text(),el.inner_text()
    assert box['height']>=43 and box['width']>=44 and el.evaluate("""e=>{
      const r=e.getBoundingClientRect();
      return r.left>=0&&r.top>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&
        e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}"""),box
    press(p,'#mall-order')


def shelf(v,i,tag):
    p=v.page
    p.wait_for_function("""name=>{
      const e=document.querySelector('#building-use');
      return !e.hidden&&e.dataset.equipment==='studyShelf'&&e.innerText.includes(name)||
        document.querySelector('#building-visit').innerText==='靠近走道再試'
    }""",arg=items[i],timeout=116000)
    at(p)
    row=capture(v,tag)
    assert row['control']=='studyShelf' and items[i] in row['text'] and row['near']==['mall'],row
    return pose(p)


def take(v,i,tag,tap=False,remove=False):
    p=v.page
    before=pose(p)
    if tap:
        r=p.locator('#world').bounding_box()
        xy=r['x']+r['width']*.5,r['y']+r['height']*.55
        assert p.evaluate('a=>document.elementFromPoint(...a).id',xy)=='world'
        if v.touch:p.touchscreen.tap(*xy)
        else:p.mouse.click(*xy)
    else:action(v)
    row=card(v,tag+'-pick','shelf',items[i])
    assert ('已在提袋' in row['copy'])==remove
    choose(v,'toggle')
    p.locator(desk).wait_for(state='detached')
    at(p)
    assert pose(p)==before
    r=capture(v,tag+'-held')
    assert ('選' if remove else '放回')+items[i] in r['text'],r
    return r


def shopping(v):
    p=v.page
    first=v.weight('plaza')
    start(p)
    enter(p,'shopping-centre','mall')
    gate=pose(p)
    capture(v,'door')
    loads=v.weight('mall')
    chip(v,'逛貨架')
    shelf(v,0,'west')
    load=v.weight('shelf')
    assert not any('/counter.min.js' in r['url'] for r in first+loads+load)
    one=take(v,0,'coast',tap=True)
    assert '135' in one['cue'] and '結帳' in one['next']
    assert any('/counter.min.js' in r['url'] for r in v.weight('counter'))
    look(p,0,-.344)
    shelf(v,1,'north')
    # On the narrow phone skip the table and tap straight after a pan.
    # Opening its dialog in between masks a missing compatibility click.
    if v.w!=320:
        two=take(v,1,'nature')
        assert '300' in two['cue'],two
        assert '135' in take(v,1,'return',remove=True)['cue']
    chip(v,'襯衫架')
    shelf(v,2,'cotton')
    assert '320' in take(v,2,'shirt',tap=True)['cue']
    look(p,-pi/2,-.135)
    shelf(v,3,'other')
    if v.w==390:
        assert '475' in take(v,3,'gold')['cue']
        assert '320' in take(v,3,'gold-back',remove=True)['cue']
    row=forward(v,'till')
    assert row['control']=='studySale' and '結帳' in row['text'],row
    action(v)
    contents=card(v,'bag','scan','320')['copy']
    assert all((name in contents)==(i in (0,2)) for i,name in enumerate(items))
    choose(v,'scan')
    card(v,'cash','change','500')
    choose(v,'change',165)
    card(v,'retry','change','再算一次')
    choose(v,'change',180)
    paid=card(v,'receipt','receipt','找 180 元')['copy']
    assert all(s in paid for s in ('海岸手帳','棉布襯衫','320'))
    choose(v,'out')
    p.locator('#building-use[data-equipment=startSale]').wait_for(timeout=85000)
    at(p)
    assert pose(p)==gate
    capture(v,'street')
    v.weight('exit')
    press(p,'#plaza')
    at(p)
    assert not capture(v,'home')['near']
    v.weight('back')
    v.peak()


if __name__=='__main__':
    test_visit(shopping,phones={320:568,390:844,844:390,800:360})
