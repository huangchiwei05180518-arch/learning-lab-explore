"""Walk both public teaching cases. No camera, inventory or URL injection."""
from browser import settle, pose
from campus import press
from field_walk import go, at, forward
from window_route import start, capture
from visit_receipt import test_visit

DESK='#clinic-shift'
USE='#building-use'


def choose(v,key,n=None):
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
    print(v.w,tag,row['copy'].replace('\n',' ')[:76],flush=True)
    assert text in row['copy'] and row['over']<=1 and row['within'],row
    assert all(b['clear']and min(b['w'],b['h'])>=43.99 for b in row['buttons']),row
    return row


def action(v):
    p=v.page
    if v.touch:press(p,USE)
    else:
        p.locator('#world').focus()
        p.keyboard.press('e')


def entry(v):
    # One visible action owns E and the matching touch affordance.
    p=v.page
    gate=p.locator(USE+'[data-equipment="studyCare"]')
    gate.filter(has_text='選院內路線').wait_for(timeout=97000)
    at(p)
    assert gate.get_attribute('aria-keyshortcuts')=='E'
    assert gate.evaluate("""b=>{const r=b.getBoundingClientRect();return r.height>=44&&r.right<=innerWidth&&
      r.bottom<=innerHeight+1&&b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}""")
    assert not p.locator('#clinic-case').is_visible()
    action(v)


def arrival(v,tag,where,action):
    p=v.page
    target=p.locator(USE+':not([hidden])')
    target.filter(has_text=action).wait_for(timeout=80000)
    at(p)
    r=capture(v,tag)
    assert where in r['where']and r['near']==['clinic']and action in r['text'],r
    return r


def station(v,id,choice,result,wrong=False):
    p=v.page
    before=pose(p)
    action(v)
    card(v,id+'-card',id)
    if wrong:
        choose(v,'pick',1-choice)
        rec=card(v,id+'-wrong',id)
        assert p.locator(DESK+' .hint').count()==1 and len(rec['buttons'])==4
    choose(v,'pick',choice)
    card(v,id+'-done','done',result)
    if id=='consult' and v.w==390:
        choose(v,'close');at(p)
        assert pose(p)==before
        capture(v,'printed')
        action(v)
        card(v,'resume','done',result)
    choose(v,'next')


def check_board(v):
    """The number is needed for the next question. Check the actual scene,
    not the answer card, against both rows of buttons on a narrow screen.
    """
    if v.w not in (320,390):return
    from PIL import Image
    edge=v.page.locator('#plaza').evaluate("b=>b.getBoundingClientRect().bottom")
    with Image.open(v.dest/'waiting.png') as img:
        icon=img.convert('RGB')
        strokes=[(x,y) for y in range(int(img.height*.47)) for x in range(img.width)
                 for r,g,b in [icon.getpixel((x,y))]
                 if r>=226 and g>=168 and 44<b<155 and r-b>82]
    assert len(strokes)>350
    x,y=zip(*strokes)
    margin=min(y)-edge
    # The navy housing as well as the digits must clear the edge.
    rim=[i for j in range(int(edge),int(icon.height*.39))
         for i in range(icon.width)
         if sum(abs(a-b) for a,b in zip(icon.getpixel((i,j)),(28,53,66)))<=4]
    assert rim
    padding=[min(rim),v.w-1-max(rim)]
    v.data['queueInk']=dict(ink=[min(x),min(y),max(x),max(y)],topControls=edge,margin=margin,padding=padding)
    assert margin>=12 and min(padding)>=8,v.data['queueInk']


def inspect(v):
    p=v.page
    v.weight('plaza')
    start(p);go(p,'hospital')
    initial=capture(v,'gate')
    landing=pose(p)
    assert initial['control']=='studyCare' and '選院內路線' in initial['text'],initial
    v.weight('arrival')
    assert not any('clinic-shift'in t['url'] for s in v.data['traffic']for t in s['files'])
    entry(v)
    card(v,'cases','entry')
    assert any('clinic-shift.min.js'in t['url']for t in v.weight('case'))
    choose(v,'visit')
    arrival(v,'register','衛教大廳','報到取 B11')
    v.weight('entry')
    action(v);at(p)
    ticket=capture(v,'number')
    assert '收回 B11'in ticket['text'] and '候診'in ticket['next'],ticket
    forward(v,'waiting')
    check_board(v)
    station(v,'wait',0,'輪到',v.w==320)
    arrival(v,'consult','門診','醫師')
    station(v,'consult',1,'領藥單 06')
    arrival(v,'pharmacy','藥局','藥袋')
    station(v,'pharmacy',1,'同號異名',v.w==390)
    p.locator(USE).filter(has_text='選院內路線').wait_for(timeout=97000)
    at(p)
    assert pose(p)==landing,pose(p)
    capture(v,'out')
    v.weight('prescription')
    entry(v);choose(v,'handoff')
    p.locator('#building-visit').filter(has_text='進急診').wait_for(timeout=97000)
    at(p);capture(v,'urgent')
    forward(v,'triage')
    station(v,'triage',1,'先交接',v.w==1280)
    arrival(v,'theatre','手術教學室','團隊確認')
    station(v,'theatre',0,'團隊已查核',v.w==390)
    arrival(v,'ward','病房','床邊交班')
    station(v,'ward',1,'交班完成')
    p.locator('#building-visit').filter(has_text='回醫院正門').wait_for(timeout=97000)
    at(p);capture(v,'curb')
    forward(v,'again')
    assert pose(p)==landing,pose(p)
    assert not [item for item in v.weight('return')if item['transfer']]
    press(p,'#plaza');at(p);capture(v,'home')
    assert not any(p.locator(s).is_visible() for s in (USE,'#building-visit','#clinic-shift'))
    v.weight('back');v.peak()
    arrivals=p.evaluate("crossings.filter(t=>t.id==='clinic/inside').map(t=>t.phase)")
    for phase in ('interior-request','interior-ready','interior-release'):
        assert arrivals.count(phase)==2,arrivals
    assert 'interior-cancel' not in arrivals
    assert all('/assets/human/' not in item['url'] and 'human-study.js' not in item['url']
               for phase in v.data['traffic'] for item in phase['files'])
    assert sum(b['encoded']for b in v.data['traffic']if b['phase'] not in ['plaza','back'])<96*1024


if __name__=='__main__':
    test_visit(inspect,phones={390:844,320:568,844:390})
