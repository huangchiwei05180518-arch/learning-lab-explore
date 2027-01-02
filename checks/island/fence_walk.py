"""From the gym door to a stamped lesson with genuine keyboard/pointer input."""
from PIL import Image
from browser import act,card_in,choose,follow,plaza,pose,settle,visible_controls,USE,GUIDE
from campus import at,press,view
from visit_receipt import test_visit

GAME='.island-game'
ENTRY='#play-fence'
PLAY=GAME+' [data-act]'


def check(v):
    p=v.page
    g=p.locator
    log=v.data['steps']
    def stamp():
        return p.evaluate("JSON.parse(localStorage.getItem('knowledge-island:learned:1')||'[]')")
    def phase(key):
        p.wait_for_function("name=>document.querySelector('.island-game')?.dataset.phase===name",arg=key,timeout=12600)
    def note(label):
        visible_controls(p)
        if g(GAME).count():
            assert g(GAME).evaluate("""el=>Array.from(el.querySelectorAll('button:not([hidden])')).every(b=>{
              const r=b.getBoundingClientRect();
              return !b.offsetWidth||(b.scrollWidth<=b.clientWidth+1&&r.height>=43.9&&r.bottom<=innerHeight+1);
            })"""),label
        state=g(GAME).inner_text() if g(GAME).count() else g('#viewer').inner_text()
        log.append(dict(at=label,ui=state,earned=stamp()))
        print(v.w,label,state[:46].replace('\n',' '),flush=True)
        v.shot(label)
        if label in ('ready','award'):
            rect=g(GAME).bounding_box()
            # Sample the real composited background behind the blades. A
            # transparent or discarded street image can leave both actors
            # and every HUD control perfectly readable on black.
            with Image.open(v.dest/(label+'.png')) as frame:
                colors=[frame.getpixel((int(rect['x']+rect['width']*i/100),
                    int(rect['y']+rect['height']*j/100)))[:3] for i in range(43,58) for j in range(39,53)]
            visible=sum(max(c)>42 for c in colors)/len(colors)
            log[-1]['litFraction']=round(visible,3)
            assert visible>.64,(label,visible)
    def button(name):
        target=g(GAME+' [data-go='+name+']')
        if v.touch:target.tap()
        else:target.click()
        log.append(dict(input='tap' if v.touch else 'mouse',move=name))
    def move(name):
        if v.touch:button(name)
        else:
            p.keyboard.press(dict(advance='ArrowRight',back='ArrowLeft',attack='Space',guard='ArrowUp')[name])
            log.append(dict(input='keyboard',move=name))
    def swipe(dx,dy):
        r=g('.foil-touch').bounding_box()
        x=r['x']+r['width']*.5
        y=r['y']+r['height']*.5
        if v.touch:
            cdp=p.context.new_cdp_session(p)
            for mode,t in [('Start',0),('Move',.5),('Move',1),('End',1)]:
                cdp.send('Input.dispatchTouchEvent',dict(type='touch'+mode,touchPoints=
                    [] if mode=='End' else [dict(x=x+dx*t,y=y+dy*t,id=1)]))
            cdp.detach()
        else:
            p.mouse.move(x,y);p.mouse.down();p.mouse.move(x+dx,y+dy,steps=4);p.mouse.up()
        log.append(dict(input='swipe' if v.touch else 'drag',dx=dx,dy=dy))
    initial=v.weight('plaza')
    assert not any('/play/' in r['url'] or '/fencing.js' in r['url'] for r in initial)
    choose(p,'sports','gym');at(p,3);view(p);note('door')
    v.weight('gym')
    if v.w==320:
        follow(p);note('lobby')
    card_in(p,ENTRY)
    press(p,ENTRY)
    g(ENTRY+'[data-at-piste]').wait_for(timeout=109000)
    settle(p)
    assert g(GUIDE).inner_text()=='看桌球發球'
    assert g(USE).inner_text()=='看弓步'
    note('piste')
    act(p,'e')
    g(USE+':has-text("回預備姿勢")').wait_for()
    settle(p);note('demo')
    before=pose(p)
    inside=v.weight('inside')
    assert not any('/play/' in r['url'] for r in inside)
    assert not stamp()
    press(p,ENTRY)
    phase('ready')
    note('ready')
    files=v.weight('fence')
    assert any('fence.min.js' in r['url'] for r in files)
    district=v.data['traffic'][1:]
    v.data['district']={k:sum(x[k] for x in district) for k in ('encoded','decoded')}
    assert v.data['district']['encoded']<96*1024 and v.data['district']['decoded']<320*1024
    assert not stamp()
    press(p,PLAY);phase('measure')
    if v.touch:press(p,GAME+' [data-pause]')
    else:p.keyboard.press('p')
    phase('paused');note('pause')
    if v.w==320:
        p.set_viewport_size(dict(width=568,height=320));settle(p);note('landscape')
        p.set_viewport_size(dict(width=320,height=568));settle(p);view(p)
    press(p,PLAY);phase('measure')
    button('attack');phase('miss');note('miss')
    assert '23 公分' in g(GAME).inner_text() and not stamp()
    press(p,PLAY);phase('measure')
    swipe(64,0)
    g('.foil-signal:has-text("2.00")').wait_for()
    note('close')
    move('attack');phase('touch');v.shot('touch')
    phase('scored');note('first')
    assert not stamp()
    press(p,PLAY);phase('incoming');move('back')
    phase('counter');note('counter')
    move('advance');p.wait_for_timeout(365);button('attack')
    phase('scored');note('second')
    assert not stamp()
    press(p,PLAY);phase('prepare')
    move('guard');phase('miss');note('early')
    assert not stamp()
    press(p,PLAY);phase('incoming')
    swipe(0,-56);phase('riposte');note('riposte')
    move('attack');phase('award');note('award')
    assert stamp()==['sport-fence']
    assert g('#city-map-content [data-place-id=sports]').first.get_attribute('data-lamp')=='1'
    press(p,PLAY);phase('incoming');move('guard');phase('riposte')
    button('attack');phase('scored');note('duel')
    assert '你 1' in g(GAME+' strong').inner_text()
    if v.touch:press(p,GAME+' [data-leave]')
    else:p.keyboard.press('Escape')
    g(GAME).wait_for(state='detached')
    settle(p);note('restored')
    assert p.evaluate("document.activeElement.id==='play-fence'")
    assert before==pose(p) and g(USE).inner_text()=='回預備姿勢'
    act(p,'e');settle(p)
    assert g(USE).inner_text()=='看弓步'
    act(p,'f');g('#play-court[data-at-table]').wait_for(timeout=68000)
    settle(p);note('table')
    assert g(GUIDE).inner_text()=='循大廳回正門' and g(USE).inner_text()=='試發一球'
    act(p,'f')
    g(GUIDE+':has-text("進館看分區")').wait_for(timeout=97000)
    settle(p);note('outside')
    v.weight('outside')
    plaza(p);v.weight('return')
    press(p,'.island-tools [data-passport]')
    g('[data-seal="sport-fence"]').wait_for()
    v.data['seals']=g('[data-seal]').all_inner_texts()
    assert v.data['seals']==['✓ 運動體驗 · 擊劍步法']
    v.shot('passport')
    press(p,'.pp-close')
    assert p.evaluate('performance.getEntriesByType("navigation").length')==1
    rows=p.evaluate('crossings')
    assert any(a['id']=='fence' and a['phase']=='study' and a['study']>0 for a in rows)
    assert any(a['id']=='fence' and a['phase']=='study-close' and not a['study'] for a in rows)
    v.peak()


if __name__=='__main__':test_visit(check)
