"""Use a real hold, two taps, a short landing and a one-section retry."""
from browser import act,choose,plaza,pose,settle,visible_controls,GUIDE
from campus import at,press,view
from visit_receipt import test_visit

GAME='.island-game'
ENTRY='#ride-board'
RUN=GAME+' [data-run]'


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
          }""",arg=[attr,str(value)],timeout=83000)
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
    assert '滑板與跑酷' in g(ENTRY).inner_text()
    press(p,ENTRY)
    g(ENTRY+'[data-at-track]').wait_for(timeout=78000)
    g('#play-vault').wait_for();settle(p);note('track')
    before=pose(p)
    assert not any('/play/' in x['url'] for x in v.weight('gym'))
    press(p,'#play-vault');wait('phase','ready');note('ready')
    files=v.weight('vault')
    assert any('vault.min.js' in x['url'] for x in files)
    assert not any('/play/' in x['url'] and 'vault.min.js' not in x['url'] for x in files)
    traffic=v.data['traffic'][1:]
    v.data['district']={k:sum(x[k] for x in traffic) for k in ('encoded','decoded')}
    assert v.data['district']['encoded']<96*1024 and v.data['district']['decoded']<320*1024
    assert not stamp()
    def push(name,key=''):
        if v.touch or not key:press(p,GAME+' [data-'+name+']')
        else:p.keyboard.press(key)
    push('pause','p');wait('phase','paused');note('paused')
    if v.w==320:
        p.set_viewport_size(dict(width=568,height=320));settle(p);note('landscape')
        p.set_viewport_size(dict(width=320,height=568));settle(p)
    push('again');wait('phase','ready')
    g(GAME).evaluate("""el=>{
        const log=window.jumpFrames=[];
        let part=null;
        function sample(t){
            if(el.dataset.phase==='done'||!el.isConnected)return;
            if(['run','fly','settle'].includes(el.dataset.phase)){
                if(!part){part=[];log.push(part)}
                part.push(t);
            }else part=null;
            requestAnimationFrame(sample);
        }
        requestAnimationFrame(sample);
    }""")
    def run_hold(key=False):
        box=g(RUN).bounding_box()
        x,y=box['x']+box['width']/2,box['y']+box['height']/2
        if v.touch:
            cdp=p.context.new_cdp_session(p)
            cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':
                [dict(x=x,y=y,radiusX=5,radiusY=5,id=1)]})
        elif key:p.keyboard.down('Space')
        else:
            p.mouse.move(x,y);p.mouse.down()
        wait('phase','run');wait('window')
        if v.touch:
            cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
            cdp.detach()
        elif key:p.keyboard.up('Space')
        else:p.mouse.up()
        wait('phase','fly')
    def two_taps():
        push('run','Space');wait('phase','run');wait('window')
        push('run','Space');wait('phase','fly')
    run_hold();p.wait_for_timeout(460);note('short')
    wait('phase','ready');wait('drill',2);note('platform')
    assert '1.8 m' in g(GAME).inner_text()
    two_taps();wait('over');note('support')
    wait('phase','ready');wait('drill',3);note('choice')
    assert not stamp()
    # Hit the takeoff zone but come up short with the original speed.
    two_taps();wait('phase','miss');note('miss')
    assert '還差一段' in g(GAME).inner_text() and not stamp()
    push('again');wait('phase','ready');wait('drill',3)
    push('pace','g');wait('fast','true');note('fast')
    assert '4.5 m/s' in g(GAME).inner_text()
    run_hold(key=True);p.wait_for_timeout(440);note('flight')
    wait('phase','done');note('award')
    assert stamp()==['sport-vault']
    assert all(k in g(GAME).inner_text() for k in ('1.8 m','2.7 m','0.60','跑酷落點'))
    parts=p.evaluate('jumpFrames')
    ticks=sum(len(a)-1 for a in parts)
    ms=sum(a[-1]-a[0] for a in parts)
    assert len(parts)==4 and ms>0
    v.data['callbacks']=dict(parts=len(parts),samples=ticks+len(parts),spanMs=round(ms),
                             averageHz=round(1000*ticks/ms,1))
    assert g('#city-map-content [data-place-id=sports]').first.get_attribute('data-lamp')=='1'
    assert g('#city-map-content [data-place-id=passenger-pier]').first.get_attribute('data-lamp')=='0'
    if v.touch:press(p,GAME+' [data-leave]')
    else:p.keyboard.press('Escape')
    g(GAME).wait_for(state='detached')
    settle(p);note('restored')
    assert p.evaluate("document.activeElement.id==='play-vault'")
    assert before==pose(p)
    assert '進館' in g(GUIDE).inner_text()
    act(p,'f')
    g(GUIDE+':has-text("進館")').wait_for(state='hidden',timeout=78000)
    g('#play-court:visible').wait_for(timeout=57000)
    settle(p);note('lobby')
    v.weight('lobby')
    plaza(p);v.weight('return')
    press(p,'.island-tools [data-passport]')
    g('[data-seal="sport-vault"]').wait_for()
    v.data['seals']=g('[data-seal]').all_inner_texts()
    assert v.data['seals']==['✓ 運動體驗 · 跑酷落點']
    v.shot('passport')
    press(p,'.pp-close')
    assert p.evaluate('performance.getEntriesByType("navigation").length')==1
    rows=p.evaluate('crossings')
    assert any(a['id']=='vault' and a['phase']=='study' and a['study']>0 for a in rows)
    assert any(a['id']=='vault' and a['phase']=='study-close' and not a['study'] for a in rows)
    v.peak()


if __name__=='__main__':test_visit(check)
