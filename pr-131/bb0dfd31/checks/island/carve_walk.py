"""Use the actual skater, directions and brake. No pose, game or clock injected."""
import os
from browser import act,choose,plaza,pose,settle,visible_controls,GUIDE
from campus import at,press,view
from visit_receipt import test_visit

GAME='.island-game'
ENTRY='#ride-board'
KICK=GAME+' [data-push]'


def check(v):
    p=v.page
    g=p.locator
    log=v.data['steps']
    def stamp():
        return p.evaluate("JSON.parse(localStorage.getItem('knowledge-island:learned:1')||'[]')")
    def wait(attr,value=''):
        p.wait_for_function("""([attr,v])=>{
            const el=document.querySelector('.island-game');
            return el&&el.getAttribute('data-'+attr)===v;
          }""",arg=[attr,str(value)],timeout=18000)
    def contrast(name):
        values=g(GAME).evaluate("""el=>{
           function luminance(css){
             const [r,g,b]=css.match(/[0-9.]+/g).slice(0,3).map(s=>Number(s)/255)
                .map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4);
             return .2126*r+.7152*g+.0722*b;
           }
           return Array.from(el.querySelectorAll('button')).filter(b=>b.clientWidth>0).map(b=>{
             const c=getComputedStyle(b),x=luminance(c.color),y=luminance(c.backgroundColor);
             return {key:b.innerText,color:c.color,fill:c.backgroundColor,
                     ratio:(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
           });
        }""")
        v.data.setdefault('contrast',{})[name]=values
        assert values and min(x['ratio'] for x in values)>=4.5,(name,values)
    def note(name):
        visible_controls(p)
        if g(GAME).count():
            contrast(name)
            assert g(GAME).evaluate("""el=>Array.from(el.querySelectorAll('button')).every(b=>{
                const r=b.getBoundingClientRect();
                if(!r.width)return true;
                return b.scrollWidth<=b.clientWidth+1&&r.height>=43.9&&r.bottom<=innerHeight+1&&r.y>=-1;
            })"""),name
        state=g(GAME).inner_text() if g(GAME).count() else g('#viewer').inner_text()
        log.append(dict(at=name,ui=state,earned=stamp()))
        print(v.w,name,state[:54].replace('\n',' '),flush=True)
        v.shot(name)
    initial=v.weight('plaza')
    assert not any('/play/' in x['url'] for x in initial)
    choose(p,'sports','gym');at(p,3);view(p);note('door')
    press(p,ENTRY)
    g(ENTRY+'[data-at-track]').wait_for(timeout=58000)
    settle(p);note('track')
    before=pose(p)
    assert not any('/play/' in x['url'] for x in v.weight('gym'))
    assert not stamp()
    press(p,ENTRY)
    wait('phase','ready');note('ready')
    files=v.weight('skate')
    assert any('carve.min.js' in x['url'] for x in files)
    assert not any('rally.min.js' in x['url'] for x in files)
    traffic=v.data['traffic'][1:]
    v.data['district']={k:sum(x[k] for x in traffic) for k in ('encoded','decoded')}
    assert v.data['district']['encoded']<96*1024 and v.data['district']['decoded']<320*1024
    assert not stamp()
    press(p,KICK)
    wait('phase','rolling')
    if v.touch:press(p,GAME+' [data-pause]')
    else:p.keyboard.press('p')
    wait('phase','paused');note('paused')
    if v.w==320:
        p.set_viewport_size(dict(width=568,height=320));settle(p);note('landscape')
        p.set_viewport_size(dict(width=320,height=568));settle(p)
    press(p,GAME+' [data-again]');wait('phase','miss');note('miss')
    assert not stamp() and '偏右' in g(GAME).inner_text()
    press(p,GAME+' [data-again]');wait('phase','ready')
    r=g('.sk-track').bounding_box()
    x=r['x']+r['width']*.5
    y=r['y']+r['height']*.48
    b=g(GAME+' [data-brake]').bounding_box()
    bx=b['x']+b['width']*.5
    by=b['y']+b['height']*.5
    step=r['width']*.236
    cdp=p.context.new_cdp_session(p) if v.touch else None
    def touch(kind,u,w):
        cdp.send('Input.dispatchTouchEvent',{'type':'touch'+kind,'touchPoints':
            [] if kind=='End' else [dict(x=u,y=w,radiusX=6,radiusY=6,id=1)]})
    def aim(side):
        u=x+step*side
        if v.touch:
            touch('Start',x,y);touch('Move',u,y);touch('End',u,y)
        elif side<0:
            p.keyboard.press('ArrowLeft')
        else:
            p.mouse.move(x,y);p.mouse.down();p.mouse.move(u,y,steps=3);p.mouse.up()
        log.append(dict(steer='left' if side<0 else 'right',
            method='drag' if v.touch else 'keys' if side<0 else 'mouse'))
    aim(-1)
    g(GAME).evaluate("""el=>{
       const times=window.carveFrames=[];
       function measure(t){
         if(el.dataset.phase==='done'||!el.isConnected)return;
         times.push(t);
         requestAnimationFrame(measure);
       }
       requestAnimationFrame(measure);
    }""")
    if v.touch:press(p,KICK)
    else:p.keyboard.press('Space')
    wait('kicking')
    p.wait_for_function("!document.querySelector('.island-game').hasAttribute('data-kicking')")
    if v.touch:press(p,KICK)
    else:g(KICK).click()
    wait('kicking')
    wait('gate',1);aim(1);contrast('gate');v.shot('gate')
    wait('gate',2);aim(-1);v.shot('turn')
    wait('gate',3);note('coast')
    assert not stamp()
    wait('brake-zone')
    if v.touch:touch('Start',bx,by)
    else:p.keyboard.down('ArrowDown')
    wait('braking')
    contrast('brake');v.shot('brake')
    wait('phase','done')
    if v.touch:touch('End',bx,by)
    else:p.keyboard.up('ArrowDown')
    note('award')
    assert stamp()==['sport-carve']
    assert '公尺' in g(GAME).inner_text()
    times=p.evaluate('window.carveFrames')
    v.data['callbacks']=dict(samples=len(times),spanMs=round(times[-1]-times[0]),
        averageHz=round((len(times)-1)*1000/(times[-1]-times[0]),1))
    assert g('#city-map-content [data-place-id=sports]').first.get_attribute('data-lamp')=='1'
    if v.w==390 and os.getenv('COMPARE_CARVE')=='1':
        press(p,GAME+' [data-again]');wait('phase','ready')
        aim(-1)
        for i in range(3):
            press(p,KICK);wait('kicking')
            if i<2:
                p.wait_for_function("!document.querySelector('.island-game').hasAttribute('data-kicking')")
        wait('gate',1);aim(1)
        wait('gate',2);aim(-1)
        wait('gate',3);wait('brake-zone')
        touch('Start',bx,by);wait('braking');wait('phase','done')
        touch('End',bx,by)
        note('compare')
        assert stamp()==['sport-carve']
        assert '上次' in g(GAME).inner_text() and '這次' in g(GAME).inner_text()
    if v.touch:press(p,GAME+' [data-leave]')
    else:p.keyboard.press('Escape')
    g(GAME).wait_for(state='detached')
    settle(p);note('restored')
    assert p.evaluate("document.activeElement.id==='ride-board'")
    assert before==pose(p)
    assert '進館' in g(GUIDE).inner_text()
    act(p,'f')
    g(GUIDE+':has-text("進館")').wait_for(state='hidden',timeout=33000)
    g('#play-court:visible').wait_for(timeout=57000)
    settle(p);note('lobby')
    v.weight('lobby')
    plaza(p);v.weight('return')
    press(p,'.island-tools [data-passport]')
    g('[data-seal="sport-carve"]').wait_for()
    v.data['seals']=g('[data-seal]').all_inner_texts()
    assert v.data['seals']==['✓ 運動體驗 · 滑板過門']
    v.shot('passport')
    press(p,'.pp-close')
    assert p.evaluate('performance.getEntriesByType("navigation").length')==1
    rows=p.evaluate('crossings')
    assert any(a['id']=='skate' and a['phase']=='study' and a['study']>0 for a in rows)
    assert any(a['id']=='skate' and a['phase']=='study-close' and not a['study'] for a in rows)
    v.peak()


if __name__=='__main__':test_visit(check)
