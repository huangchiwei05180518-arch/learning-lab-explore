"""From the gym door to a stamped lesson with genuine keyboard/pointer input."""
import json,subprocess
from PIL import Image
from browser import card_in,choose,plaza,pose,settle,visible_controls,GUIDE
from campus import at,press,view,throw_ball,NEAR
from window_route import next_stop
from visit_receipt import test_visit

GAME='.island-game'
ENTRY='#play-hoop'
GRIP=GAME+' [data-grip]'
NEXT=GAME+' [data-next]'


# The marks come from the court plan. Read them instead of copying figures.
ranges,times=json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
import {station} from './city/play/shots.js'
import {gym} from './city/architecture/sites.js'
const marks=[0,1,2].map(i=>station(i,1));
console.log(JSON.stringify([marks.map(m=>(m.range*gym.scale).toFixed(1)+' m'),marks.map(m=>m.targetTime.toFixed(2))]))
"""],text=True))
print(ranges,times)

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
            # Sample the real composited background behind the hoop. A
            # transparent or discarded street image can leave the ball
            # and every HUD control perfectly readable on black.
            with Image.open(v.dest/(label+'.png')) as frame:
                colors=[frame.getpixel((int(rect['x']+rect['width']*i/100),
                    int(rect['y']+rect['height']*j/100)))[:3] for i in range(43,58) for j in range(39,53)]
            visible=sum(max(c)>42 for c in colors)/len(colors)
            log[-1]['litFraction']=round(visible,3)
            assert visible>.64,(label,visible)
    def start_input(method):
        if method=='space':
            p.keyboard.down('Space')
            return lambda:p.keyboard.up('Space')
        r=g(GRIP).bounding_box()
        x,y=r['x']+r['width']/2,r['y']+r['height']/2
        if method=='mouse':
            p.mouse.move(x,y)
            p.mouse.down()
            return p.mouse.up
        client=p.context.new_cdp_session(p)
        client.send('Input.dispatchTouchEvent',dict(type='touchStart',touchPoints=[dict(x=x,y=y,id=1)]))
        def end():
            client.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
            client.detach()
        return end
    def shoot(i,early=False):
        # Use only the on-screen cue. The browser selects the direction
        # of travel and frame rate; the test never patches a clock.
        method='touch' if v.touch else 'mouse' if i==1 else 'space'
        up=start_input(method)
        phase('aim')
        if early:
            p.wait_for_timeout(335)
        else:
            p.wait_for_function('!!document.querySelector(".island-game[data-in-range]")',timeout=9500)
        up()
        phase('flight')
        log.append(dict(station=i,input=method,early=early))
        if not early:
            p.wait_for_timeout(310)
            v.shot(['arc','angle','high'][i])
        phase('miss' if early else 'award' if i==2 else 'scored')
    initial=v.weight('plaza')
    assert not any('/play/' in r['url'] for r in initial)
    # Sample drawing-buffer changes without touching the camera or clock.
    # Resting views on the same device must return to the original density.
    p.evaluate("""()=>{
      const c=document.querySelector('#world');
      const log=window.courtFrames=[];
      const sample=t=>{
        const phase=document.querySelector('.island-game')?.dataset.phase||
            document.querySelector('#building-visit').textContent;
        const old=log.at(-1);
        if(!old||phase!==old.phase||c.width!==old.width||c.height!==old.height)
          log.push({phase,width:c.width,height:c.height,t,frames:1});
        else old.frames++;
        requestAnimationFrame(sample);
      };
      requestAnimationFrame(sample);
    }""")
    def resolution():
        return g('#world').evaluate('c=>[c.width,c.height,c.clientWidth,c.clientHeight]')
    choose(p,'sports','gym');at(p,3);view(p);note('door')
    assert not g(ENTRY).is_visible()
    v.weight('gym')
    next_stop(p,'sports',1)
    note('lobby')
    assert all(g('#play-'+sport).is_visible() for sport in ('court','fence','hoop'))
    card_in(p,ENTRY)
    press(p,ENTRY)
    g(ENTRY+'[data-at-hoop]').wait_for(timeout=109000)
    settle(p)
    assert g(GUIDE).inner_text()=='到看台看球場'
    note('court')
    throw_ball(p,v.dest,'existing')
    p.wait_for_function("!document.querySelector('#play-hoop').disabled")
    note('free')
    before=pose(p)
    pixels=resolution()
    result=g('#city-sports-result').inner_text()
    assert not stamp()
    inside=v.weight('inside')
    assert not any('/play/' in r['url'] for r in inside)
    press(p,ENTRY);phase('ready');note('ready')
    assert pixels==resolution()
    files=v.weight('hoop')
    assert len([r for r in files if 'hoop.min.js' in r['url']])==1
    district=v.data['traffic'][1:]
    v.data['district']={k:sum(x[k] for x in district) for k in ('encoded','decoded')}
    assert v.data['district']['encoded']<96*1024 and v.data['district']['decoded']<320*1024
    assert not stamp()
    # Tap to aim without holding, pause/cancel, then try a short hold.
    press(p,GRIP);phase('aim')
    note('aim')
    if v.touch:press(p,GAME+' [data-pause]')
    else:p.keyboard.press('p')
    phase('paused');note('pause')
    if v.w==320:
        p.set_viewport_size(dict(width=568,height=320));settle(p);view(p);note('landscape')
        p.set_viewport_size(dict(width=320,height=568));settle(p);view(p)
    press(p,NEXT);phase('ready')
    shoot(0,True);note('miss')
    assert not stamp()
    for i,label in enumerate(('first','second','award')):
        assert ranges[i] in g(GAME+' strong').inner_text()
        shoot(i)
        note(label)
        assert pixels==resolution()
        if i<2:
            assert times[i] in g(GAME).inner_text()
            assert not stamp()
            press(p,NEXT)
            phase('walk');p.wait_for_timeout(325)
            v.shot('moving'+str(i))
            phase('ready');note('spot'+str(i+2))
    assert stamp()==['sport-shot']
    assert g('.shot-times b').all_inner_texts()==[t+' 秒' for t in times]
    assert g('#city-map-content [data-place-id=sports]').first.get_attribute('data-lamp')=='1'
    press(p,NEXT);phase('ready');note('fast')
    assert '原速' in g(GAME).inner_text()
    press(p,GRIP);phase('aim')
    press(p,GRIP);phase('flight')
    if v.touch:press(p,GAME+' [data-leave]')
    else:p.keyboard.press('Escape')
    g(GAME).wait_for(state='detached')
    settle(p);note('restored')
    assert pixels==resolution()
    assert p.evaluate("document.activeElement.id==='play-hoop'")
    assert before==pose(p) and result==g('#city-sports-result').inner_text()
    assert '投籃' in g(NEAR).inner_text() and g(GUIDE).inner_text()=='到看台看球場'
    next_stop(p,'sports',7)
    note('seats')
    assert pixels==resolution()
    v.data.update(resting=pixels,buffers=p.evaluate('courtFrames'))
    assert not g(ENTRY).is_visible() and not g('#city-sports-result').is_visible()
    assert g(GUIDE).inner_text()=='到記分臺'
    v.weight('seats')
    plaza(p);v.weight('return')
    press(p,'.island-tools [data-passport]')
    g('[data-seal="sport-shot"]').wait_for()
    v.data['seals']=g('[data-seal]').all_inner_texts()
    assert v.data['seals']==['✓ 運動體驗 · 三站投籃']
    v.shot('passport')
    press(p,'.pp-close')
    assert p.evaluate('performance.getEntriesByType("navigation").length')==1
    rows=p.evaluate('crossings')
    assert any(a['id']=='hoop' and a['phase']=='study' and a['study']>0 for a in rows)
    assert any(a['id']=='hoop' and a['phase']=='study-close' and not a['study'] for a in rows)
    v.peak()


if __name__=='__main__':test_visit(check)
