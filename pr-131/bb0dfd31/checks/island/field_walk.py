"""Public actions only. Play both drills, visit three exhibits, then return home.
Use --width 390 320 1280 800 844. Time and resource readings come from Chromium.
"""
from browser import GUIDE,USE,pose,settle
from campus import press
from window_route import start,capture
from visit_receipt import test_visit

PLACES={'camp':'camp-visitor','air':'aviation-terminal','port':'passenger-pier'}
STAMP=['camp-day','camp-compare','camp-command','air-sidewinder','port-hf3']
DIALOG='#field-room'
HEARD='knowledge-island:learned:1'

def at(p):
    p.wait_for_function("document.querySelector('#street-load').hidden&&!document.querySelector('#viewer[data-glide]')",
                        timeout=100000)
    settle(p)

def go(p,id):
    press(p,'#city-map-toggle')
    press(p,'#city-map-content [data-place-id="'+id+'"]')
    p.wait_for_function("document.querySelector('#city-map').hidden||!document.querySelector('#city-map').getClientRects().length")
    at(p)

def forward(v,tag):
    p=v.page
    prev=p.locator(GUIDE).inner_text()
    if v.touch:press(p,GUIDE)
    else:
        p.locator('#world').focus()
        p.keyboard.press('f')
    p.wait_for_function("""s=>{const b=document.querySelector('#building-visit');
        return b.hidden||![s,'停下來'].includes(b.innerText)}""",arg=prev,timeout=92000)
    at(p)
    c=capture(v,tag)
    assert c['next']!='靠近走道再試'
    return c

def stamps(p):
    return p.evaluate("k=>JSON.parse(localStorage.getItem(k)||'[]')",HEARD)

def button(p,k,value=None):
    selector=DIALOG+' [data-do="'+k+'"]'
    if value is not None:selector+=f'[data-value="{value}"]'
    press(p,selector)

def use(v):
    p=v.page
    trigger='#building-use[data-equipment=studyField]'
    p.locator(trigger).wait_for()
    if v.touch:press(p,trigger)
    else:
        p.locator('#world').focus()
        p.keyboard.press('e')
    p.locator(DIALOG+'[open]').wait_for()

def observe(v,tag):
    p=v.page
    press(p,'#city-place-toggle')
    p.locator('#field-card').wait_for()
    settle(p)
    controls=p.locator('#city-place-controls').evaluate("""root=>{
        const r=root.getBoundingClientRect();
        return [...root.querySelectorAll('#field-card,[data-field-camera]')].map(b=>{
          const box=b.getBoundingClientRect();
          return {name:b.innerText.trim(),height:box.height,
            visible:box.top>=r.top-1&&box.bottom<=r.bottom+1&&box.bottom<=innerHeight+1&&
              b.contains(document.elementFromPoint(box.left+box.width/2,box.top+box.height/2))};
        });
    }""")
    v.shot(tag)
    v.data.setdefault('observers',{})[tag]=controls
    assert len(controls)==2 and all(c['visible'] and c['height']>=43 for c in controls),controls

def screen(v,tag,stage,n):
    p=v.page
    p.locator(DIALOG+f'[open][data-page="{stage}"]').wait_for(timeout=42000)
    settle(p)
    q=p.locator(DIALOG).evaluate("""root=>{
      const sh=root.querySelector('div').shadowRoot,main=sh.querySelector('main');
      const rect=root.getBoundingClientRect();
      const buttons=[...sh.querySelectorAll('button')].map(b=>{
        const r=b.getBoundingClientRect(),x=(r.left+r.right)/2,y=(r.top+r.bottom)/2;
        return {key:b.dataset.do,label:b.innerText,live:!b.disabled,h:r.height,w:r.width,
          ok:b.contains(sh.elementFromPoint(x,y))&&r.left>=rect.left-1&&r.right<=rect.right+1&&
          r.top>=rect.top-1&&r.bottom<=rect.bottom+1&&b.scrollWidth<=r.width+1&&b.scrollHeight<=r.height+1};
      });
      return {scene:root.dataset.desk,page:root.dataset.page,title:sh.querySelector('header').innerText,
        body:main.innerText,buttons,foot:sh.querySelector('footer').innerText,over:main.scrollHeight-main.clientHeight,
        wide:main.scrollWidth-main.clientWidth,links:[...main.querySelectorAll('a')].map(a=>a.href),
        within:rect.left>=0&&rect.top>=0&&rect.bottom<=innerHeight+1&&rect.right<=innerWidth+1};
    }""")
    q.update(tag=tag,seals=stamps(p))
    v.shot(tag)
    v.data.setdefault('screens',[]).append(q)
    print(v.w,tag,q['page'],len(q['seals']),q['over'],flush=True)
    assert q['page']==stage and q['seals']==STAMP[:n],q
    assert q['within'] and q['wide']<=1 and (stage=='sources' or q['over']<=1),q
    assert all(b['ok'] and b['h']>=43 and b['w']>=43 for b in q['buttons']),q
    return q['body']

def seal(p,id):
    return p.locator(DIALOG+f'[data-desk="{id}"][open]')

def close(v,spot,tag):
    p=v.page
    if v.touch:button(p,'close')
    else:p.keyboard.press('Escape')
    p.locator(DIALOG).wait_for(state='detached')
    at(p)
    back=pose(p)
    v.data.setdefault('returns',{})[tag]=dict(before=spot,after=back)
    assert all(spot[k]==back[k] for k in ('x','z','pitch','yaw','mode','room','elevation')),(spot,back)
    capture(v,tag)

def oath(v):
    p=v.page
    button(p,'visit','camp-day')
    screen(v,'checkin','issue',0)
    v.weight('cadet')
    for value in [0,2,0]:button(p,'choose',value)
    assert '機會用完' in screen(v,'mismatch','failed',0)
    button(p,'again')
    for i,k in enumerate([1,2,0]):
        if i==1:screen(v,'supplies','issue',0)
        button(p,'choose',k)
        if i:screen(v,'kit'+str(i),'issued',0)
        button(p,'advance')
    screen(v,'tempo','pace',0)
    free=v.w not in (390,1280)
    button(p,'mode','steps' if free else 'slow')
    button(p,'foot','右')
    assert '2 / 3' in screen(v,'misstep','pace',0)
    for i,k in enumerate('左右左右'):
        if free:
            button(p,'tick');button(p,'tick')
            if i==2:screen(v,'cadence','pace',0)
        else:
            p.wait_for_function("""()=>{
              const s=document.querySelector('#field-room > div').shadowRoot;
              const h=s.querySelector('#cadet-hand')?.getBoundingClientRect(),b=s.querySelector('.band')?.getBoundingClientRect();
              return h&&b&&h.left>b.left+10&&h.right<b.right-10;
            }""",timeout=12500)
        if v.touch:button(p,'foot',k)
        else:p.keyboard.press('ArrowLeft' if k=='左' else 'ArrowRight')
        if i<3:assert f'第 {i+2} 步' in p.locator(DIALOG+' h3').inner_text()
    assert '已蓋章' in p.locator(DIALOG+' header').inner_text()
    assert '用 5 次按鍵' in screen(v,'certified','passed',1)
    button(p,'menu')

def exhibit(v,zone,n):
    p=v.page
    if zone=='camp':button(p,'visit','camp-compare')
    body=screen(v,zone+'-print','see',n)
    if zone=='camp':
        assert '30 秒先看懂' in body
        assert not p.locator(DIALOG+' video').count()
    if zone=='port':assert '非全球標準' in body
    button(p,'flip')
    changed=screen(v,zone+'-change','see',n)
    assert body!=changed
    if zone=='camp':
        button(p,'pair')
        screen(v,'glove','see',n)
        button(p,'flip')
        assert '碰面' in screen(v,'meet','see',n)
    button(p,'quiz')
    correct=int(zone!='air')
    button(p,'answer',1-correct)
    screen(v,zone+'-explain','quiz',n)
    button(p,'sources')
    screen(v,zone+'-sources','sources',n)
    sources=v.data['screens'][-1]['links']
    assert len(sources)>=2 and all(url.startswith('https://') for url in sources)
    button(p,'resume')
    button(p,'answer',correct)
    assert '已蓋章' in screen(v,zone+'-earned','done',n+1)
    if zone=='camp':button(p,'menu')

def compare(p):
    goal=p.locator(DIALOG+' .sample h3').inner_text().removeprefix('找出').split()
    choices=p.locator(DIALOG+' .plot button').all()
    valid=[(i,b.inner_text())for i,b in enumerate(choices) if b.is_enabled()]
    same=[i for i,caption in valid if all(part in caption for part in goal)]
    assert len(same)==1,(goal,valid)
    return goal,valid,same[0]

def commander(v):
    p=v.page
    def fire(right):
        goal,live,hit=compare(p)
        chosen=hit if right else next(i for i,_ in live if i!=hit)
        button(p,'pick',chosen)
        v.data.setdefault('decisions',[]).append(dict(sample=goal,cards=live,chosen=chosen,match=hit))
        button(p,'commit')
    button(p,'visit','camp-command')
    screen(v,'brief','brief',2)
    v.weight('tokens')
    button(p,'start','manual')
    button(p,'scan')
    original=compare(p)
    screen(v,'signals','match',2)
    button(p,'scan')
    button(p,'off')
    assert len(compare(p)[1])==2
    screen(v,'snapshot','match',2)
    fire(True)
    screen(v,'round1','next',2)
    button(p,'next')
    button(p,'scan')
    fire(True)
    button(p,'next')
    button(p,'scan')
    assert '定位反擊' in screen(v,'over','lost',2)
    button(p,'retry')
    button(p,'scan');button(p,'off')
    assert compare(p)==original
    fire(False)
    assert '耗掉一枚' in screen(v,'decoy','match',2)
    fire(False)
    assert '飛彈不足' in screen(v,'empty','lost',2)
    button(p,'retry')
    for i in range(3):
        button(p,'scan');button(p,'off')
        if not i:assert compare(p)==original
        fire(True)
        if i<2:button(p,'next')
    assert '誤判 0 次' in screen(v,'earned','won',3)
    button(p,'menu')
    assert screen(v,'complete','gate',3).count('✓')==3

def check(v):
    p=v.page
    v.weight('plaza')
    start(p)
    at(p)
    for name,site in PLACES.items():
        go(p,site)
        entry=capture(v,name+'-gate')
        assert entry['control']=='studyField',entry
        observe(v,name+'-panel')
        if name!='air':
            press(p,'[aria-label="關閉觀察選單"]')
            at(p)
        if name=='camp':forward(v,'court')
        v.weight(name)
        spot=pose(p)
        if name=='air':press(p,'#field-card')
        else:use(v)
        if name=='camp':
            screen(v,'hub','gate',0)
            v.weight('desk')
            oath(v)
            exhibit(v,name,1)
            commander(v)
        else:
            exhibit(v,name,3 if name=='air' else 4)
        close(v,spot,name+'-finish')
        v.weight(name+'-work')
        # Follow the original route to an old exhibit or desk, not just
        # the new interaction. Confirm that the old device still responds.
        for i in range(2 if name!='air' else 4):
            state=forward(v,name+'-walk'+str(i+1))
        if name=='camp':
            assert '場地轉型' in state['where'] and state['control']!='studyField'
        else:
            assert state['control']==('airDesk' if name=='air' else 'ferryTicket'),state
            before=state['text']
            press(p,USE)
            p.wait_for_function("prev=>document.querySelector('#building-use').innerText!==prev",arg=before)
            p.locator(USE+'[aria-busy=true]').wait_for(state='detached')
            assert capture(v,name+'-ticket')['control']==state['control']
        v.weight(name+'-inside')
        press(p,'#plaza')
        at(p)
        assert not capture(v,name+'-return')['near']
        v.weight(name+'-back')
    assert p.evaluate('performance.getEntriesByType("navigation").length===1&&!assets.overlap')
    assert stamps(p)==STAMP
    v.peak()
    if p.locator('#scene-fullscreen').get_attribute('aria-pressed')=='true':
        press(p,'#scene-fullscreen')
        p.locator('#scene-fullscreen[aria-pressed=false]').wait_for()
        settle(p)
    press(p,'.island-tools [data-passport]')
    p.locator('[data-seal="port-hf3"]').wait_for()
    v.data['seals']=p.locator('[data-seal]').all_inner_texts()
    assert len(v.data['seals'])==5
    p.locator('.pp-seals').scroll_into_view_if_needed()
    settle(p);v.shot('passport')
    press(p,'.pp-book')
    p.locator('.pp-receipt').first.wait_for()
    targets=v.data['passportTargets']=p.locator('.pp-receipt [data-return]').evaluate_all(
        'a=>a.map(b=>b.dataset.return)')
    assert targets==STAMP[::-1],targets
    v.shot('book')
    press(p,'.pp-close')
    if v.w==390:
        p.reload(wait_until='domcontentloaded',timeout=97000)
        p.locator('#world').wait_for()
        p.wait_for_load_state('networkidle')
        assert p.locator('#island-version').get_attribute('href')==v.data['source']
        press(p,'.island-tools [data-passport]')
        press(p,'.pp-book')
        again=p.locator('[data-return="camp-command"]')
        again.wait_for()
        assert stamps(p)==STAMP
        again.scroll_into_view_if_needed()
        settle(p);v.shot('reload');again.tap()
        screen(v,'revisit','brief',5)
        assert seal(p,'camp-command').is_visible()
        assert '軍營' in p.locator('#location').inner_text()
        v.data['revisit']={'title':seal(p,'camp-command').get_attribute('aria-label'),'url':p.url,'kept':stamps(p)}
        button(p,'close');at(p);v.shot('revisit-gate')

if __name__=='__main__':
    test_visit(check,phones={800:360,844:390})
