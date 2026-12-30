"""Ride the pier bicycle, including an unassisted failed bend and a real retry."""
from window_route import next_stop
from browser import act,choose,plaza,pose,settle,visible_controls,GUIDE
from campus import press,view
from visit_receipt import test_visit

GAME='.island-game'
ENTRY='#ride-cycle'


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
          }""",arg=[attr,str(value)],timeout=80000)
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
    choose(p,'passenger-pier','port');view(p);note('pier')
    assert '走進候船空間' in g(GUIDE).inner_text()
    if v.w in (320,390):
        press(p,'#nearby-map')
        g('#nearby-map[aria-expanded=true]').wait_for();note('chart')
        press(p,'#nearby-map')
        g('#nearby-map[aria-expanded=false]').wait_for()
    press(p,ENTRY)
    g(ENTRY+'[data-at-rack]').wait_for(timeout=70000)
    settle(p);note('rack')
    before=pose(p)
    assert not any('/play/' in x['url'] for x in v.weight('port'))
    press(p,ENTRY);wait('phase','ready');note('ready')
    files=v.weight('cycle')
    assert any('cycle.min.js' in x['url'] for x in files)
    assert not any('/play/' in x['url'] and 'cycle.min.js' not in x['url'] for x in files)
    traffic=v.data['traffic'][1:]
    v.data['district']={k:sum(x[k] for x in traffic) for k in ('encoded','decoded')}
    assert v.data['district']['encoded']<96*1024 and v.data['district']['decoded']<320*1024
    assert not stamp()
    def push(name,key=''):
        if v.touch or not key:press(p,GAME+' [data-'+name+']')
        else:p.keyboard.press(key)
    def pass_at(fraction):
        p.wait_for_function("""n=>parseFloat(document.querySelector('.bike-line i').style.width)>n""",
                            arg=fraction,timeout=95000)
    push('pedal','Space');wait('pushing')
    push('pause','p');wait('phase','paused');note('paused')
    if v.w==320:
        p.set_viewport_size(dict(width=568,height=320));settle(p);note('landscape')
        p.set_viewport_size(dict(width=320,height=568));settle(p)
    push('next')
    wait('light-turn')
    note('light')
    assert '2.1' in g(GAME).inner_text()
    if v.touch:push('shift')
    else:g(GAME+' [data-shift]').click()
    wait('gear',2)
    wait('high-turn');note('high')
    assert '4.2' in g(GAME).inner_text()
    wait('cue','brake');note('warn')
    wait('phase','miss');note('miss')
    assert not stamp() and '太快了' in g(GAME).inner_text()
    push('next');wait('phase','ready');note('retry')
    assert g(GAME).get_attribute('data-light-turn') is not None
    assert g(GAME).get_attribute('data-high-turn') is not None
    g(GAME).evaluate("""el=>{
       const times=window.cycleFrames=[];
       function measure(t){
         if(el.dataset.phase==='done'||!el.isConnected)return;
         if(el.dataset.phase==='riding')times.push(t);
         requestAnimationFrame(measure);
       }
       requestAnimationFrame(measure);
    }""")
    push('pedal','Space');wait('pushing')
    wait('cue','brake')
    push('brake','ArrowDown');wait('slow')
    note('brake')
    pass_at(48);note('bend')
    pass_at(59);note('back')
    push('shift','g');wait('gear',1)
    a=g('.bike-lane').bounding_box()
    x=a['x']+a['width']*.5
    y=a['y']+a['height']*.44
    if v.touch:
        cdp=p.context.new_cdp_session(p)
        def touch(kind,u):
            cdp.send('Input.dispatchTouchEvent',{'type':'touch'+kind,'touchPoints':
                [] if kind=='End' else [dict(x=u,y=y,radiusX=6,radiusY=6,id=1)]})
        touch('Start',x);touch('Move',x+75)
    else:p.keyboard.down('ArrowRight')
    pass_at(66);note('steer')
    if v.touch:touch('End',x);cdp.detach()
    else:p.keyboard.up('ArrowRight')
    pass_at(76);note('crest')
    assert not stamp()
    push('shift','g');wait('gear',2)
    pass_at(90);v.shot('approach')
    wait('phase','done');note('award')
    assert stamp()==['sport-cycle']
    assert all(k in g(GAME).inner_text() for k in ('2.1 m','4.2 m','海岸換檔'))
    times=p.evaluate('window.cycleFrames')
    v.data['callbacks']=dict(samples=len(times),spanMs=round(times[-1]-times[0]),
        averageHz=round((len(times)-1)*1000/(times[-1]-times[0]),1))
    assert g('#city-map-content [data-place-id=passenger-pier]').first.get_attribute('data-lamp')=='2'
    assert g('#city-map-content [data-place-id=sports]').first.get_attribute('data-lamp')=='0'
    push('leave','Escape')
    g(GAME).wait_for(state='detached');settle(p);note('restored')
    assert p.evaluate("document.activeElement.id==='ride-cycle'")
    assert before==pose(p)
    assert '走進候船空間' in g(GUIDE).inner_text()
    next_stop(p,'passenger-pier',2)
    note('original')
    plaza(p);v.weight('return')
    press(p,'.island-tools [data-passport]')
    g('[data-seal="sport-cycle"]').wait_for()
    v.data['seals']=g('[data-seal]').all_inner_texts()
    assert v.data['seals']==['✓ 運動體驗 · 海岸換檔']
    v.shot('passport')
    press(p,'.pp-close')
    assert p.evaluate('performance.getEntriesByType("navigation").length')==1
    rows=p.evaluate('crossings')
    assert any(a['id']=='cycle' and a['phase']=='study' and a['study']>0 for a in rows)
    assert any(a['id']=='cycle' and a['phase']=='study-close' and not a['study'] for a in rows)
    v.peak()


if __name__=='__main__':test_visit(check)
