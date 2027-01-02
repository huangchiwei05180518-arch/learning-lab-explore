"""End-to-end with real browser input. Never writes a score, pose or gameplay clock."""
from browser import act,card_in,choose,follow,plaza,pose,settle,visible_controls,USE,GUIDE
from campus import at,press,view
from visit_receipt import test_visit

GAME='.island-game'
ENTRY='#play-court'
PLAY=GAME+' [data-act]'


def check(v):
    p=v.page
    g=p.locator
    log=v.data['steps']
    def stamp():
        return p.evaluate("JSON.parse(localStorage.getItem('knowledge-island:learned:1')||'[]')")
    def phase(key):
        p.wait_for_function("name=>document.querySelector('.island-game')?.dataset.phase===name",arg=key,timeout=10500)
    def note(label):
        visible_controls(p)
        if g(GAME).count():
            assert g(GAME).evaluate("""el=>Array.from(el.querySelectorAll('button:not([hidden])')).every(b=>{
              const r=b.getBoundingClientRect();
              return b.scrollWidth<=b.clientWidth+1 && r.height>=43.9 && r.bottom<=innerHeight+1;
            })"""),label
        state=g(GAME).inner_text() if g(GAME).count() else g('#viewer').inner_text()
        log.append(dict(at=label,ui=state,earned=stamp()))
        print(v.w,label,state[:42].replace('\n',' '),flush=True)
        v.shot(label)
    initial=v.weight('plaza')
    assert not any('/play/' in r['url'] for r in initial)
    choose(p,'sports','gym');at(p,3);view(p);note('door')
    v.weight('gym')
    if v.w==320:
        follow(p);note('lobby')
    card_in(p,ENTRY)
    press(p,ENTRY)
    g(ENTRY+'[data-at-table]').wait_for(timeout=89000)
    settle(p)
    assert g(GUIDE).inner_text()=='循大廳回正門'
    assert g(USE).inner_text()=='試發一球'
    note('table')
    act(p,'e')
    g(USE+':has-text("重設發球")').wait_for()
    p.wait_for_timeout(550);note('demo')
    before=pose(p)
    inside=v.weight('inside')
    assert not any('/play/' in r['url'] for r in inside)
    assert not stamp()
    press(p,ENTRY)
    phase('ready')
    note('ready')
    files=v.weight('rally')
    assert any('rally.min.js' in r['url'] for r in files)
    district=v.data['traffic'][1:]
    v.data['district']={k:sum(x[k] for x in district) for k in ('encoded','decoded')}
    assert v.data['district']['encoded']<96*1024 and v.data['district']['decoded']<320*1024
    assert not stamp()
    r=g(GAME+' canvas').bounding_box()
    x=r['x']+r['width']/2
    y=r['y']+r['height']*.72
    step=min(r['width'],r['height'])*.227
    cdp=p.context.new_cdp_session(p) if v.touch else None
    def touch(kind,tx):
        cdp.send('Input.dispatchTouchEvent',{'type':'touch'+kind,'touchPoints':
            [] if kind=='End' else [dict(x=tx,y=y,radiusX=6,radiusY=6,id=1)]})
    def swing(side,style):
        if style=='drag':
            for i in (2,3): touch('Move',x+side*step*i/3)
            touch('End',None)
        elif style=='tap':
            p.touchscreen.tap(x+side*step,y)
        elif style=='keys':
            p.keyboard.press('Space')
        else:
            p.mouse.move(x+side*step,y,steps=3)
            p.mouse.click(x+side*step,y)
        log.append(dict(stroke=style,side=side))
    press(p,PLAY)
    phase('feed')
    if v.touch: press(p,GAME+' [data-pause]')
    else: p.keyboard.press('p')
    phase('paused');note('pause')
    if v.w==320:
        p.set_viewport_size(dict(width=568,height=320));settle(p)
        note('landscape')
        p.set_viewport_size(dict(width=320,height=568));settle(p)
    press(p,PLAY)
    phase('swing')
    swing(-1,'tap' if v.touch else 'mouse')
    phase('miss')
    note('miss')
    assert not stamp() and g(GAME+' strong').inner_text()=='0 / 3'
    if v.touch:press(p,PLAY)
    else:p.keyboard.press('Space')
    phase('feed')
    if not v.touch:p.mouse.move(x,y)
    # These are browser callbacks during the run, including screenshot costs.
    # No claim of physical device frame rate.
    g(GAME).evaluate("""el=>{
       const times=window.rallyFrames=[];
       function measure(t){
         if(el.dataset.phase==='award'||!el.isConnected)return;
         times.push(t);
         requestAnimationFrame(measure);
       }
       requestAnimationFrame(measure);
    }""")
    for i,side in enumerate([0,1,-1]):
        if v.touch and i:
            phase('incoming')
            touch('Start',x);touch('Move',x+side*step/3)
        phase('swing')
        if i==0: p.wait_for_timeout(156)
        swing(side,('drag' if i else 'tap') if v.touch else ('mouse' if i else 'keys'))
        phase('out')
        assert not stamp()
        if i<2:
            if i==0: note('swing')
            phase('reply')
            assert g(GAME+' strong').inner_text()==str(i+1)+' / 3'
            note('point'+str(i+1))
    phase('award')
    note('award')
    assert stamp()==['sport-rally']
    times=p.evaluate('window.rallyFrames')
    v.data['callbacks']=dict(samples=len(times),spanMs=round(times[-1]-times[0]),
        averageHz=round((len(times)-1)*1000/(times[-1]-times[0]),1))
    assert g('#city-map-content [data-place-id=sports]').first.get_attribute('data-lamp')=='1'
    press(p,PLAY);phase('feed')
    note('fast')
    if v.touch:press(p,GAME+' [data-leave]')
    else:p.keyboard.press('Escape')
    g(GAME).wait_for(state='detached')
    settle(p);note('restored')
    assert p.evaluate("document.activeElement.id==='play-court'")
    assert before==pose(p) and g(USE).inner_text()=='重設發球'
    assert g(GUIDE).inner_text()=='循大廳回正門'
    act(p,'e');settle(p)
    assert g(USE).inner_text()=='試發一球'
    act(p,'f')
    g(GUIDE+':has-text("進館看分區")').wait_for(timeout=90000)
    settle(p);note('outside')
    v.weight('outside')
    plaza(p);v.weight('return')
    press(p,'.island-tools [data-passport]')
    g('[data-seal="sport-rally"]').wait_for()
    v.data['seals']=g('[data-seal]').all_inner_texts()
    assert v.data['seals']==['✓ 運動體驗 · 桌球對打']
    v.shot('passport')
    press(p,'.pp-close')
    assert p.evaluate('performance.getEntriesByType("navigation").length')==1
    rows=p.evaluate('crossings')
    assert any(a['id']=='rally' and a['phase']=='study' and a['study']>0 for a in rows)
    assert any(a['id']=='rally' and a['phase']=='study-close' and not a['study'] for a in rows)
    v.peak()


if __name__=='__main__':test_visit(check)
