"""Operate a whole rain shift from the original gallery. Public inputs only."""
from math import pi
from browser import pose, settle
from campus import press
from field_walk import go, at, forward, stamps
from line2.foot import along
from window_route import start, capture
from visit_receipt import test_visit

DESK='#rain-shift'
USE='#building-use'


def button(v,key,n=None):
    press(v.page,DESK+' [data-do="'+key+'"]'+('' if n is None else '[data-value="'+str(n)+'"]'))


def card(v,tag,page,text=''):
    p=v.page
    p.locator(DESK+'[open][data-page="'+page+'"]').wait_for(timeout=14000)
    settle(p)
    row=p.locator(DESK).evaluate("""el=>{
      const d=el.getBoundingClientRect(),root=el.querySelector('div').shadowRoot,m=root.querySelector('main');
      return {copy:m.innerText,over:Math.max(el.scrollHeight-el.clientHeight,m.scrollHeight-m.clientHeight),
        within:d.top>=0&&d.bottom<=innerHeight+1&&d.left>=0&&d.right<=innerWidth+1,
        buttons:Array.from(root.querySelectorAll('button'),b=>{
          const r=b.getBoundingClientRect();
          return {label:b.innerText,w:r.width,h:r.height,clear:r.left>=d.left&&r.right<=d.right+1&&
           r.top>=d.top&&r.bottom<=d.bottom+1&&b.scrollWidth<=b.clientWidth+1&&
           b.contains(root.elementFromPoint(r.left+r.width/2,r.top+r.height/2))};
        })};
    }""")
    row.update(tag=tag,page=page,pose=pose(p))
    v.data.setdefault('panels',[]).append(row)
    v.shot(tag)
    print(v.w,tag,row['copy'].replace('\n',' ')[:78],flush=True)
    assert text in row['copy'] and row['over']<=1 and row['within'],row
    assert all(b['clear']and min(b['w'],b['h'])>=43.99 for b in row['buttons']),row
    return row


def action(v):
    p=v.page
    if v.touch:press(p,USE)
    else:
        p.locator('#world').focus()
        p.keyboard.press('e')


def arrive(v,tag,label):
    p=v.page
    target=p.locator(USE+'[data-equipment="studyRain"]')
    target.filter(has_text=label).wait_for(timeout=97000)
    at(p)
    now=capture(v,tag)
    assert '試雨步道'in now['where'] and now['near']==['grid'] and now['text']==label,now
    assert p.locator('#building-visit').is_hidden()


def inspect(v):
    p=v.page
    v.weight('plaza')
    start(p)
    signed=stamps(p)
    if v.w==844:
        go(p,'power-hall')
        v.weight('plant')
        for i in range(12):forward(v,'p%02d'%(i+1))
    else:
        go(p,'camp-visitor')
        capture(v,'start')
        v.weight('camp')
        along(v,'z',59.21,pi,tol=.27)
        along(v,'x',10.43,-pi/2)
        capture(v,'porch')
        forward(v,'section')
        forward(v,'court')
    v.weight('gallery')
    initial=capture(v,'east')
    assert initial['control']=='startRain' and initial['next']=='看雨水花園',initial
    run_trial(v)
    assert stamps(p)==signed
    press(p,'#plaza');at(p);capture(v,'home')
    v.weight('back')
    v.peak()


def run_trial(v):
    """Begin inside the gallery, then return from a complete rain experiment."""
    p=v.page
    before=pose(p)
    action(v)
    settle(p)
    assert pose(p)==before and p.locator('#building-visit').inner_text()=='上屋頂試雨'
    press(p,'#building-visit')
    arrive(v,'roof','選一場雨')
    v.weight('ascent')
    action(v)
    card(v,'cloud','cloud','1 m²')
    v.weight('study')
    wet=v.w in (320,844)
    n=12 if wet else 32
    button(v,'rain',n)
    chosen=card(v,'choice','soil',str(n)+' L')
    if v.w==390:
        button(v,'close')
        at(p)
        assert pose(p)==chosen['pose']
        action(v)
        assert card(v,'resume','soil')['copy']==chosen['copy']
    button(v,'soil',int(wet))
    card(v,'rain','shower','留住 '+('2' if wet else '8')+' L')
    p.wait_for_timeout(860)
    v.shot('drops')
    button(v,'move')
    arrive(v,'valve','轉分水閥')
    action(v)
    card(v,'split','valve','10 L' if wet else '24 L')
    button(v,'divert',-1)
    card(v,'garden-pipe','turn','左閥')
    button(v,'move')
    arrive(v,'gauge','核對街溝水量')
    action(v)
    card(v,'ledger','balance')
    if v.w==390:
        button(v,'answer',12)
        card(v,'retry','balance','再試一次')
    button(v,'answer',12 if wet else 20)
    card(v,'done','signed','收到 '+('0' if wet else '12')+' L')
    if v.w==390:
        button(v,'repeat')
        arrive(v,'second','轉分水閥')
        action(v)
        card(v,'same','valve','乾濕都不變')
        button(v,'divert',1)
        card(v,'street-pipe','turn','右閥')
        button(v,'move')
        arrive(v,'gauge2','核對街溝水量')
        action(v)
        button(v,'answer',8)
        card(v,'compare','signed','街溝多12 L')
    button(v,'move')
    p.locator(USE+'[data-equipment=startRain]').wait_for(timeout=92000)
    at(p)
    back=capture(v,'back-hall')
    assert '綠坡展廊' in back['where'] and back['text']=='再試一場雨',back
    assert abs(pose(p)['x']-13.042)<.05 and abs(pose(p)['z']-59.0075)<.05
    v.weight('return')


if __name__=='__main__':
    test_visit(inspect,phones={390:844,320:568,844:390})
