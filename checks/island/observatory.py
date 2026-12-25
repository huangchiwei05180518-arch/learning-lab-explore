"""Real Chromium walks, telescope observations and door-to-door residency measurements."""
import argparse
from contextlib import nullcontext
import json
import math
import os
from pathlib import Path
import shutil

from browser import (act, choose, follow, check_arrival, new_page, plaza, pose, server, settle,
                     GUIDE, USE, visible_controls, sync_playwright)
from campus import press, save, touch, view
from campus_recheck import ready
from crossings import INSTRUMENT, compact_trace, process_peak, transitions
from visitor import hit

SITES = ['north','iceland','greenwich','equator','sydney','ushuaia','south']
TUBE = '.city-space-ground > canvas'
LEAVE = '.city-study-return'
NAME = '知識島星空望遠鏡'
STUDY = 'city-observatory-sky'
LINK = '?exhibit=observatory-sky&view=experiment'
BEARING = '.city-sky-bearing b'
TIME = '.city-sky-time summary'


def stage(p):
    p.wait_for_function("""()=>document.querySelector('#sky-polaris')?.innerText.includes('°')
        &&document.querySelector('.city-sky-bearing b')?.innerText.includes('仰角')""",timeout=30000)
    settle(p)
    assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
    assert p.locator(TUBE).get_attribute('aria-label').startswith(NAME)
    assert p.locator('#sky-site').is_visible()


def street(p):
    p.locator('.city-space-ground').first.wait_for(state='hidden')
    p.locator(GUIDE).wait_for(state='visible')
    settle(p)
    assert p.locator('#location').inner_text()=='觀月台'
    visible_controls(p)


def sky_frame(p):
    return p.evaluate("""()=>['#sky-site','#sky-latitude','#sky-date','.city-sky-bearing',
        '#sky-polaris','#sky-pole','.sky-compare','.city-sky-response','.city-sky-moon-state']
      .map(q=>{const e=document.querySelector(q);return e.matches('select,input')?e.value:e.innerText})""")


def degree(p):
    s=p.locator('#sky-polaris').inner_text()
    return float(s.split('°')[0].split()[-1].replace('−','-'))


def look(p, dest, label, full=False):
    settle(p)
    if full:
        view(p)
    box=p.locator(TUBE).bounding_box()
    assert box['width']>=226 and box['height']>=174,box
    assert box['y']>=-4 and box['y']+box['height']<=p.viewport_size['height']+2,box
    assert p.evaluate("""()=>{const e=document.querySelector('#city-study-controls');
      return document.documentElement.scrollWidth<=innerWidth+1&&e.scrollWidth<=e.clientWidth+1}"""),label
    save(p,dest,label)


def date(p, instant):
    if not p.locator('.city-sky-time').evaluate('x=>x.open'):
        press(p,TIME)
    p.locator('#sky-date').fill(instant)
    p.locator('#sky-date').press('Tab')
    settle(p)
    assert p.locator(TIME).inner_text().startswith('UTC '+instant.replace('T',' ')),instant


def return_to_scope(p):
    if p.locator('#sky-return').is_visible():
        press(p,'#sky-return')
    else:
        press(p,'.city-space-tabs button:first-child')
    stage(p)


def cross(p, dest, going, label):
    """Walk both ways on the actual public path. Read the existing save pose."""
    to,name=('sky','步行到觀月台') if going else ('library','步行回圖書館')
    press(p,'#city-place-toggle')
    assert p.locator('#meridian-walk').inner_text()==name
    press(p,'#meridian-walk')
    p.wait_for_function("document.querySelector('#building-visit').innerText==='停下來'")
    track=p.evaluate("""()=>new Promise(done=>{
      const start=performance.now();let last=null,gap=0,count=0,walk=0,high=0;
      function sample(){
        window.dispatchEvent(new PageTransitionEvent('pagehide'));
        const pt=JSON.parse(sessionStorage.getItem('knowledge-city-place-v1'));
        const d=last?Math.hypot(pt.x-last.x,pt.z-last.z):0;
        last=pt;high=Math.max(high,Math.abs(pt.elevation));gap=Math.max(d,gap);walk+=d;
        const b=document.querySelector('#building-visit');
        if(b.innerText==='停下來'&&performance.now()-start<115000){
          ++count;requestAnimationFrame(sample);
        }else done({gap,count,walk,high,stop:b.innerText});
      }sample();
    })""")
    print('walk',to,track,flush=True)
    assert track['gap']<1 and track['count']>18 and track['walk']>27 and track['high']==0,track
    ready(p,to)
    assert p.locator(GUIDE).inner_text()==('到觀測桌' if going else '進館查架號')
    check_arrival(p,name,label)
    save(p,dest,label)


def models_ready(p):
    p.locator('.city-space-stage[data-model-ready="true"]:not(.city-space-ground)').wait_for(timeout=40000)
    settle(p)


def phase_lesson(p,dest,tag):
    saved=sky_frame(p)
    press(p,'#sky-phase')
    models_ready(p)
    save(p,dest,tag+'-phase')
    press(p,'[data-angle="180"]')
    assert '滿月' in p.locator('.city-phase-dial').inner_text()
    press(p,'[data-angle="90"]')
    assert '上弦' in p.locator('.city-phase-dial').inner_text()
    return_to_scope(p)
    assert saved==sky_frame(p),(saved,sky_frame(p))
    print('phase, return', saved[:4], flush=True)


def memory(browser, url, width, dest, proof, cycles=3, extra=True):
    errors=[]
    dpr=2 if width==390 else 1
    p=new_page(browser,url,width,errors,dpr,INSTRUMENT)
    p.on('console',lambda m:print('!',m.text[:140]) if 'unavailable' in m.text.lower() else None)
    try:
        choose(p,'library','library')
        view(p)
        at_library=pose(p)
        for i in range(cycles):
            cross(p,dest,True,'deck-'+str(i))
            here=pose(p)
            act(p,'e')
            stage(p)
            if i==0:
                assert p.locator('#sky-site').input_value()=='equator'
                date(p,'2026-12-15T21:00')
                p.locator('#sky-site').select_option('greenwich')
                press(p,'#sky-in')
                p.wait_for_function("performance.getEntriesByType('resource').some(e=>e.name.includes('hyg-v41-faint.bin'))")
                press(p,'#sky-moon')
                if p.locator('#sky-next').is_visible():press(p,'#sky-next')
                look(p,dest,'greenwich-moon')
                phase_lesson(p,dest,'greenwich')
                if extra:
                    press(p,'.city-space-tabs button:nth-child(3)')
                    p.wait_for_function("""()=>performance.getEntriesByType('resource')
                      .filter(r=>r.name.includes('space/orbit/')).length>=10""")
                    p.wait_for_load_state('networkidle')
                    p.wait_for_function("""()=>performance.getEntriesByName('island:residency').at(-1).detail
                      .some(r=>r.id==='sky-study'&&r.triangles>7000)""")
                    models_ready(p)
                    save(p,dest,'solar')
                    press(p,'#or-bodies')
                    press(p,'.city-study-row button:text-is("土星")')
                    p.wait_for_load_state('networkidle')
                    settle(p)
                    models_ready(p)
                    save(p,dest,'saturn')
                    press(p,'#or-more')
                    press(p,'.city-space-tabs button:nth-child(4)')
                    p.wait_for_load_state('networkidle')
                    models_ready(p)
                    save(p,dest,'galaxy')
                    return_to_scope(p)
                press(p,'#sky-north')
                settle(p)
                before=sky_frame(p)
            else:
                assert sky_frame(p)==before,(sky_frame(p),before)
                if i==1:phase_lesson(p,dest,'again')
            press(p,LEAVE)
            street(p)
            assert pose(p)==here
            cross(p,dest,False,'library-'+str(i))
            assert pose(p)==at_library,(pose(p),at_library)
        plaza(p)
        assert p.evaluate("performance.getEntriesByType('navigation').length===1")
        rows=p.evaluate('crossings')
        transitions(rows)
        sequence=[r['id'] for r in rows if r['phase']=='ready']
        assert sequence==['library']+['sky','library']*cycles,sequence
        peak=max(rows,key=lambda r:r['total'])
        limit=24*1024*1024
        assert peak['total']<=limit,peak
        assert any(r['study'] and r['near'] for r in rows)
        assert any(r['glStudy'] for r in rows)
        for r in rows:
            if r['phase'] in ['study-close','request','release','cancel']:
                assert not r['study'] and not r['glStudy'],r
        assets=p.evaluate('assets')
        assets['linuxRendererPeakRSS']=process_peak(browser)
        assert not assets.get('overlap') and not assets['maps'],assets
        assert not errors,errors
        summary=dict(browser=browser.version,width=width,dpr=dpr,software=False,route='meridian',cycles=cycles,
                     events=len(rows),limit=limit,allocations=assets)
        if proof:
            proof.parent.mkdir(parents=True,exist_ok=True)
            proof.write_text(compact_trace(summary,rows))
        print('PASS',width,sequence,peak,assets,len(rows),flush=True)
    except Exception:
        print('failure',p.url,errors,pose(p),p.locator('#location').inner_text(),p.locator(GUIDE).inner_text(),flush=True)
        print('transitions',p.evaluate("crossings.filter(r=>['request','ready','release','cancel'].includes(r.phase)).map(r=>r.id+' '+r.phase)"))
        print('meter',p.evaluate("crossings.slice(-2)"))
        save(p,dest,'failure')
        raise
    finally:p.close()



def slide(p, north):
    """A physical pointer across the slider, without assigning its value."""
    s=p.locator('#sky-latitude')
    s.scroll_into_view_if_needed()
    box=s.bounding_box()
    x=box['x'];y=box['y']+box['height']/2
    a=x+box['width']/2
    b=x+(2 if north else box['width']-2)
    if touch(p):
        cdp=p.context.new_cdp_session(p)
        def send(kind,u=None):
            cdp.send('Input.dispatchTouchEvent',{'type':kind,
                'touchPoints':[] if u is None else [dict(x=u,y=y)]})
        try:
            send('touchStart',a)
            for t in range(1,10):send('touchMove',a+(b-a)*t/9)
            send('touchEnd')
        finally:cdp.detach()
    else:
        p.mouse.move(a,y);p.mouse.down();p.mouse.move(b,y,steps=8);p.mouse.up()
    settle(p)
    assert float(s.input_value())==(90 if north else -90),s.input_value()


def operate(p,dest):
    q=p.locator
    assert q('#sky-site').input_value()=='equator'
    assert q('#sky-site option').evaluate_all('rows=>rows.map(o=>o.value)')==SITES
    assert '0°' in q('#sky-coords').inner_text()
    date(p,'2026-12-15T21:00')
    press(p,TIME)
    press(p,'#sky-north')
    settle(p)
    assert 0<degree(p)<.8
    press(p,'#sky-pin')
    look(p,dest,'equator')
    observed={}
    for site,lat in zip(SITES,[90,64.15,51.48,0,-33.87,-54.8,-90]):
        q('#sky-site').select_option(site)
        settle(p)
        star=degree(p)
        assert abs(star-lat)<.8,(site,lat,star)
        assert ('地平線下' in q('#sky-polaris').inner_text())==(lat<0)
        assert float(q('#sky-pole').inner_text()[4:-1].replace('−','-'))==lat
        assert '赤道' in q('.sky-compare').inner_text()
        assert q('#sky-date').input_value()=='2026-12-15T21:00'
        assert '37%' in q('.city-sky-moon-state').inner_text()
        assert q(BEARING).inner_text().startswith('北 0°')
        observed[site]=star
        look(p,dest,site)
    print('Polaris at 2026-12-15T21:00Z',observed,flush=True)
    q('#sky-site').select_option('equator')
    for north in [True,False]:
        slide(p,north)
        assert q('#sky-site').input_value()==('north' if north else 'south')
        look(p,dest,'slide-'+('north' if north else 'south'))
    q('#sky-site').select_option('sydney')
    q('#sky-latitude').focus()
    p.keyboard.press('Shift+ArrowLeft')
    settle(p)
    assert '151.21°' in q('#sky-coords').inner_text()
    assert q('#sky-site').input_value()=='custom'
    assert q('#sky-latitude').input_value()=='-23.87'
    look(p,dest,'custom')
    q('#sky-site').select_option('ushuaia')
    q('#sky-target').select_option('Polaris')
    settle(p)
    assert '地平線下' in q('.city-sky-response').inner_text()
    press(p,'#sky-south')
    settle(p)
    assert q(BEARING).inner_text().startswith('南 180°')
    q('#sky-target').select_option('Cru')
    settle(p)
    assert '南十字座' in q('.city-sky-response').inner_text()
    assert '地平線下' not in q('.city-sky-response').inner_text()
    look(p,dest,'southern-cross')
    q('#sky-site').select_option('equator')
    press(p,'#sky-pin')
    press(p,'#sky-north')
    press(p,'#sky-chart')
    date(p,'2026-12-15T12:00')
    assert '白天天色' in q('.sky-day').inner_text()
    look(p,dest,'noon')
    press(p,'#sky-chart')
    assert '白天星圖' in q('.sky-day').inner_text()
    press(p,'#sky-lines')
    assert q('#sky-lines').get_attribute('aria-pressed')=='false'
    press(p,'#sky-lines')
    date(p,'2026-12-15T21:00')
    for target,expected in [('Jupiter','木星'),('Sirius','天狼星'),('Ori','獵戶座'),('Polaris','北極星')]:
        q('#sky-target').select_option(target)
        settle(p)
        assert expected in q('.city-sky-response').inner_text()
        if target=='Ori':look(p,dest,'orion')
    assert '地平線下' not in q('.city-sky-response').inner_text()
    assert 0<degree(p)<.8
    az0=q(BEARING).inner_text()
    press(p,'#sky-later')
    assert '22:00' in q(TIME).inner_text()
    press(p,'#sky-tomorrow')
    assert '2026-12-16 22:00' in q(TIME).inner_text()
    press(p,'#sky-earlier');press(p,'#sky-yesterday')
    assert az0==q(BEARING).inner_text()
    q(TUBE).focus()
    p.keyboard.press('s')
    settle(p)
    assert q(BEARING).inner_text().startswith('南 180°')
    p.keyboard.press('ArrowRight');settle(p)
    assert not q(BEARING).inner_text().startswith('南 180°')
    p.keyboard.press('n');p.keyboard.press('+');p.keyboard.press('-');settle(p)
    assert q(BEARING).inner_text().startswith('北 0°')
    for instant,phase in [('2026-12-01T06:08','下弦月'),('2026-12-09T00:52','新月'),
                          ('2026-12-17T05:42','上弦月'),('2026-12-24T01:28','滿月')]:
        date(p,instant)
        press(p,'#sky-moon')
        assert phase in q('.city-sky-moon-state').inner_text(),(phase,sky_frame(p))
        look(p,dest,'phase-'+instant[8:10])
    press(p,'#sky-play')
    p.wait_for_function("document.querySelector('#sky-date').value>='2026-12-26T01:28'")
    press(p,'#sky-play')
    assert q('#sky-play').inner_text()=='逐日播放'
    press(p,'#sky-now')
    assert '即時' in q(TIME).inner_text()
    date(p,'2026-12-09T00:52')
    press(p,'#sky-moon')
    press(p,'#sky-next')
    assert q('#sky-date').input_value()>'2026-12-09T00:52'
    assert '地平線下' not in q('.city-sky-response').inner_text()
    press(p,'#sky-in')
    look(p,dest,'moon')
    before=sky_frame(p)
    press(p,'button:text-is("讀月相知識卡")')
    q('#exhibit[open]').wait_for()
    assert '月相' in q('#exhibit-title').inner_text()
    # Credits in the light reading dialog must not inherit the dark sky theme.
    credits=q('#exhibit figcaption a[href]')
    assert credits.count() and credits.first.evaluate("a=>getComputedStyle(a).color")=='rgb(18, 86, 78)'
    save(p,dest,'reading')
    if touch(p):press(p,'#close-exhibit')
    else:p.keyboard.press('Escape')
    q('#exhibit').wait_for(state='hidden')
    stage(p)
    assert sky_frame(p)==before
    assert p.evaluate('document.activeElement.innerText')=='讀月相知識卡'
    look(p,dest,'resume')
    print('PASS UTC, slider, local meridian, stars, Moon, day and knowledge card',flush=True)


def tour(browser,url,width,dest):
    errors=[]
    p=new_page(browser,url,width,errors,2 if width==390 else 1)
    q=p.locator
    try:
        if width==1920:p.set_viewport_size({'width':width,'height':1080})
        press(p,'#city-map-toggle')
        press(p,'#city-map-content [data-place-id="observatory"]')
        ready(p,'sky')
        view(p)
        street(p)
        entry=pose(p)
        save(p,dest,'gate')
        press(p,'#city-place-toggle')
        assert NAME in q('#city-place-controls').inner_text()
        save(p,dest,'drawer')
        press(p,'#building-view')
        settle(p)
        save(p,dest,'whole')
        press(p,'#building-roof')
        assert '上方是北' in q('#walking-cue').inner_text()
        settle(p)
        save(p,dest,'plan')
        press(p,'#building-resume')
        assert pose(p)==entry
        for i,kind in enumerate(['skyLight','studyNorth','studySouth','skyAxis','skyAxis','studySky','studySky'],1):
            label=q(GUIDE).inner_text()
            follow(p)
            check_arrival(p,'observatory',i)
            assert q(USE).get_attribute('data-equipment')==kind,(i,q(USE).inner_text())
            here=pose(p)
            visible_controls(p)
            save(p,dest,'stop-'+str(i))
            act(p,'e')
            if kind.startswith('study'):
                stage(p)
                if i==2:
                    assert q(BEARING).inner_text().startswith('北 0°')
                    operate(p,dest)
                elif i==3:
                    assert q(BEARING).inner_text().startswith('南 180°')
                    look(p,dest,'face-south')
                elif i==6:
                    assert '赤道' in q('#sky-coords').inner_text()
                    press(p,'#sky-north')
                    press(p,'#sky-in')
                    settle(p)
                    state=sky_frame(p)
                elif i==7:
                    assert sky_frame(p)==state,(state,sky_frame(p))
                if not touch(p) and i==2:p.keyboard.press('Escape')
                else:press(p,LEAVE)
                street(p)
            else:
                settle(p)
                if i==1:assert '白光' in q(USE).inner_text()
                if i==4:assert '收起光軸' in q(USE).inner_text()
                if i==5:assert '標出光軸' in q(USE).inner_text()
                save(p,dest,'toggle-'+str(i))
            assert pose(p)==here
            print('OK',width,label,kind,flush=True)
        assert pose(p)==entry
        plaza(p)
        assert p.evaluate("performance.getEntriesByType('navigation').length===1")
        assert not errors,errors
        print('PASS',width,'seven stops and return',flush=True)
    except Exception:
        print('failure',width,p.url,errors,q('#location').inner_text(),q(GUIDE).inner_text(),flush=True)
        save(p,dest,'failure')
        raise
    finally:p.close()


def make_page(browser,width,errors,controlled=False):
    p=browser.new_page(viewport={'width':width,'height':1080 if width>=1600 else 844},
        locale='zh-TW',is_mobile=width<600,has_touch=width<600,device_scale_factor=2 if width==390 else 1)
    p.set_default_timeout(25000)
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 else None)
    if not controlled:
        p.on('console', lambda m:errors.append(m.text[:280]) if m.type=='error' else None)
    return p


def inline(p,opener,dest,tag):
    q=p.locator
    link=q(opener)
    assert link.count()==1
    assert NAME in link.inner_text().replace('\n','')
    assert link.evaluate("""el=>{const u=new URL(el.href);return u.pathname.endsWith('knowledge-city.html')&&
        u.searchParams.get('exhibit')==='observatory-sky'&&u.searchParams.get('view')==='experiment'}""")
    link.evaluate("e=>e.scrollIntoView({block:'center'})")
    settle(p)
    top,url=p.evaluate("scrollY"),p.url
    save(p,dest,tag)
    press(p,opener)
    q('dialog.lab-inline-dialog[open]').wait_for()
    assert q('#lab-inline-name').inner_text()==NAME
    iframe=q('.lab-inline-frame')
    assert 'embed=lab' in iframe.get_attribute('src')
    frame=iframe.element_handle().content_frame()
    stage(frame)
    assert frame.locator('#sky-site').input_value()=='equator'
    frame.locator('#sky-site').select_option('sydney')
    settle(frame)
    assert '地平線下' in frame.locator('#sky-polaris').inner_text()
    def choose_button(selector):
        if touch(p):frame.locator(selector).tap()
        else:frame.locator(selector).press('Enter')
    choose_button('#sky-south')
    settle(frame)
    assert frame.locator(BEARING).inner_text().startswith('南 180°')
    assert frame.locator(TUBE).bounding_box()['height']>149
    save(p,dest,tag+'-eye')
    if tag=='search':
        choose_button('#sky-phase')
        frame.locator('.city-space-stage[data-model-ready="true"]:not(.city-space-ground)').wait_for()
        save(p,dest,tag+'-phase')
        choose_button('#sky-return')
        stage(frame)
        assert frame.locator('#sky-site').input_value()=='sydney'
        assert frame.locator(BEARING).inner_text().startswith('南 180°')
    if touch(p):press(p,'.lab-inline-head button')
    else:
        frame.locator(TUBE).focus()
        p.keyboard.press('Escape')
    q('dialog.lab-inline-dialog').wait_for(state='hidden')
    settle(p)
    assert p.url==url
    assert link.evaluate('e=>e===document.activeElement')
    assert abs(p.evaluate('scrollY')-top)<3,(top,p.evaluate('scrollY'))
    save(p,dest,tag+'-back')


def links(browser,url,width,dest):
    errors=[]
    p=make_page(browser,width,errors)
    q=p.locator
    site=url.rsplit('/',1)[0]+'/'
    try:
        p.goto(site+'index.html',wait_until='networkidle')
        card='[data-home-item="'+STUDY+'"] .home-card-link'
        inline(p,card,dest,'home')
        print('PASS',width,'home',flush=True)
        p.goto(site+'articles.html?content=experiment&q=北極星',wait_until='networkidle')
        result='#found-experiment-'+STUDY
        q(result).wait_for()
        assert q('[data-t="experiment"]').get_attribute('aria-pressed')=='true'
        press(p,'[data-t="scene"]')
        assert not q(result).count()
        press(p,'[data-t="experiment"]')
        q('#q').fill('臺中星空')
        q('#q').press('Enter')
        p.wait_for_function("new URL(location.href).searchParams.get('q')==='臺中星空'")
        q(result).wait_for()
        assert q(result).inner_text()==NAME
        q('#q').fill('台中星空望遠鏡')
        q('#q').press('Enter')
        p.wait_for_function("new URL(location.href).searchParams.get('q')==='台中星空望遠鏡'")
        assert q(result).inner_text()==NAME
        q('#q').fill(NAME)
        q('#q').press('Enter')
        p.wait_for_function("new URL(location.href).searchParams.get('q')==='知識島星空望遠鏡'")
        inline(p,result,dest,'search')
        print('PASS',width,'experiment, scene filter, alias, reader and return',flush=True)
        p.goto(url+LINK)
        stage(p)
        assert NAME in p.title()
        assert q(LEAVE).inner_text()=='回觀月台'
        assert q('#sky-site').input_value()=='equator'
        look(p,dest,'direct')
        press(p,LEAVE)
        ready(p,'sky')
        street(p)
        assert '?place=observatory' in p.url
        assert 'experiment-focus' not in q('body').get_attribute('class')
        save(p,dest,'direct-back')
        plaza(p)
        p.goto(url+'?exhibit=observatory-sky')
        ready(p,'sky')
        street(p)
        act(p,'e')
        stage(p)
        press(p,LEAVE)
        street(p)
        save(p,dest,'old-link')
        plaza(p)
        assert not errors,errors
        print('PASS',width,'direct link and old exhibit entrance',flush=True)
    except Exception:
        save(p,dest,'failure')
        print('failed',p.url,errors,q('body').inner_text()[:160],flush=True)
        raise
    finally:p.close()


def fallback(browser,url,width,dest):
    errors=[]
    for case in ['software','flat','catalogue','module','cancel']:
        p=make_page(browser,width,errors,controlled=True)
        q=p.locator
        try:
            if case=='software':
                p.add_init_script("""const get=HTMLCanvasElement.prototype.getContext;
                    HTMLCanvasElement.prototype.getContext=function(type,...args){
                      return type.includes('webgl')?null:get.call(this,type,...args)}""")
            elif case=='flat':
                p.route('**/city/{walk,walk.min}.js*',lambda r:r.abort())
                p.route('**/hyg-v41-bright.bin',lambda r:r.abort())
            elif case=='catalogue':
                p.route('**/hyg-v41-*',lambda r:r.abort())
            elif case=='module':
                p.route('**/city/sky-study.min.js*',lambda r:r.abort())
            elif case=='cancel':
                pending=[]
                p.route('**/city/sky-study.min.js*',lambda r:pending.append(r))
            p.goto(url+LINK,wait_until='domcontentloaded')
            if case=='module':
                q('#sky-missing').wait_for()
                save(p,dest,'missing')
                press(p,'#sky-missing button:first-child')
                q('#exhibit[open]').wait_for()
                assert '月相' in q('#exhibit-title').inner_text()
                save(p,dest,'module-card')
                press(p,'#close-exhibit')
                press(p,LEAVE)
                street(p)
                plaza(p)
            else:
                if case=='cancel':
                    p.wait_for_function("document.querySelector('.city-study-loading')?.innerText.includes('準備展項')&&document.querySelector('.city-study-return').getClientRects().length")
                    with p.expect_request_finished(lambda r:'sky-study.min.js' in r.url):
                        press(p,LEAVE)
                        street(p)
                        assert len(pending)==1
                        pending.pop().continue_()
                    p.wait_for_load_state('networkidle')
                    street(p)
                    assert q('#sky-site').count()==0
                    act(p,'e')
                if case=='catalogue':
                    q('#sky-retry').wait_for()
                    assert '無讀值' in q('#sky-polaris').inner_text()
                    q('#sky-target').select_option('Jupiter')
                    assert '木星' in q('.city-sky-response').inner_text()
                    save(p,dest,'planets-only')
                    p.unroute('**/hyg-v41-*')
                    p.route('**/hyg-v41-faint.bin',lambda r:r.abort(),times=1)
                    press(p,'#sky-retry')
                    stage(p)
                    press(p,'#sky-in')
                    q('#sky-retry-faint').wait_for()
                    save(p,dest,'retry-faint')
                    with p.expect_response(lambda r:'hyg-v41-faint.bin' in r.url and r.ok):
                        press(p,'#sky-retry-faint')
                    q('#sky-retry-faint').wait_for(state='hidden')
                stage(p)
                q('#sky-site').select_option('greenwich')
                settle(p)
                assert abs(degree(p)-51.48)<.8
                look(p,dest,case)
                if case=='flat':
                    assert '平面備援' in q('.city-study-loading').inner_text()
                    assert p.evaluate("performance.getEntriesByType('resource').some(r=>r.name.endsWith('hyg-v41-mag6.json'))")
                if case=='software':phase_lesson(p,dest,'software')
                press(p,LEAVE)
                if case=='flat':
                    q('#view-poster').wait_for()
                    assert '觀月台' in q('#view-poster').get_attribute('alt')
                else:
                    street(p)
                save(p,dest,case+'-back')
                if case!='flat':plaza(p)
            assert not errors,errors
            print('PASS',width,case,flush=True)
        except Exception:
            save(p,dest,'failed-'+case)
            print('failed',case,p.url,errors,q('body').inner_text()[:150])
            raise
        finally:p.close()


def sizes(browser,url,width,dest):
    """Resource Timing, in fresh contexts. No routing, injected assets or gzip estimates on Pages."""
    errors=[]
    dpr=2 if width==390 else 1
    info=dict(browser=browser.version,url=url,width=width,dpr=dpr,physicalDevice=None,
              scope='Resource Timing, response bodies in bytes, transferSize=0 indicates browser cache',
              steps=[])
    def measure(tag):
        p.wait_for_load_state('networkidle')
        settle(p)
        nonlocal seen
        rows=p.evaluate("""()=>[...performance.getEntriesByType('navigation'),
              ...performance.getEntriesByType('resource')].filter(e=>e.name.startsWith('http'))
          .map(e=>({url:e.name.split('/learning-lab-explore/').at(-1),
                    encoded:e.encodedBodySize,decoded:e.decodedBodySize,transfer:e.transferSize}))""")
        delta=rows[seen:]
        seen=len(rows)
        assert all(r['encoded']>0 for r in delta),delta
        got=[r for r in delta if r['transfer']>0]
        total=dict(step=tag,requests=len(got),encoded=sum(r['encoded'] for r in got),
                   decoded=sum(r['decoded'] for r in got),cached=len(delta)-len(got))
        print('sizes',width,total,flush=True)
        info['steps'].append(dict(**total,files=delta))
        return total
    for block,place in [('sky','observatory'),('school','school'),('library','library'),('gym','sports'),
                        ('farm','garden'),('museum','museum'),('metro','metro-campus')]:
        seen=0
        p=new_page(browser,url,width,errors,dpr)
        try:
            start=measure('plaza-'+block)
            assert 0<start['encoded']<=896*1024,start
            assert not any('hyg-v41' in r['url'] or 'sky-studio' in r['url'] or 'astronomy-sky' in r['url']
                           for r in info['steps'][-1]['files'])
            choose(p,place,block)
            ready(p,block)
            first=measure('enter-'+block)
            assert 0<first['encoded']<=96*1024 and first['decoded']<=320*1024,first
            if block=='sky':
                act(p,'e')
                stage(p)
                eye=measure('eye')
                assert first['encoded']+eye['encoded']<=96*1024,(first,eye)
                assert first['decoded']+eye['decoded']<=320*1024,(first,eye)
                assert not any('orbit/' in r['url'] or '-faint' in r['url'] for r in info['steps'][-1]['files'])
                press(p,'#sky-in')
                p.wait_for_function("performance.getEntriesByType('resource').some(e=>e.name.includes('hyg-v41-faint.bin'))")
                zoom=measure('zoom')
                chart=[first,eye,zoom]
                assert sum(r['encoded'] for r in chart)<=96*1024,chart
                assert sum(r['decoded'] for r in chart)<=320*1024,chart
                phase_lesson(p,dest,'size')
                phase=measure('phase')
                press(p,'.city-space-tabs button:nth-child(3)')
                p.wait_for_function("""()=>performance.getEntriesByType('resource')
                      .filter(r=>r.name.includes('space/orbit/')).length>=10""")
                models_ready(p)
                solar=measure('solar')
                assert phase['encoded']+solar['encoded']<=96*1024
                assert phase['decoded']+solar['decoded']<=320*1024
                save(p,dest,'solar')
                press(p,'#or-bodies')
                press(p,'.city-study-row button:text-is("土星")')
                models_ready(p)
                measure('saturn')
                save(p,dest,'saturn')
                p.locator('.city-space-stage:not([hidden])>canvas').press('ArrowDown')
                settle(p)
                save(p,dest,'saturn-tilt')
                press(p,'#or-more')
                press(p,'.city-space-tabs button:nth-child(4)')
                models_ready(p)
                measure('galaxy')
                return_to_scope(p)
                press(p,LEAVE)
                street(p)
                measure('exit-lessons')
            for i in (2,3):
                plaza(p)
                choose(p,place,block)
                ready(p,block)
                again=measure('enter-'+block+'-'+str(i))
                assert again['encoded']==0,again
            assert not errors,errors
        finally:
            p.close()
            (dest/(str(width)+'-requests.json')).write_text(json.dumps(info,ensure_ascii=False,indent=1))
    print('PASS',width,'cold visits and re-entry',flush=True)


def rotate(browser,url,width,dest):
    errors=[]
    p=new_page(browser,url,width,errors,2 if width==390 else 1)
    q=p.locator
    try:
        choose(p,'observatory','sky')
        ready(p,'sky')
        view(p)
        here=pose(p)
        press(p,'#scene-fullscreen')
        p.wait_for_function("!!document.fullscreenElement||!!document.querySelector('.scene-expanded')")
        act(p,'e')
        stage(p)
        p.set_viewport_size(dict(width=844 if width==390 else 667,height=width))
        settle(p)
        look(p,dest,'landscape')
        q('#sky-site').select_option('iceland')
        q('#sky-latitude').focus()
        p.keyboard.press('ArrowRight')
        settle(p)
        assert q('#sky-latitude').input_value()=='63.15'
        date(p,'2026-12-15T21:00')
        press(p,'#sky-south')
        settle(p)
        assert q(BEARING).inner_text().startswith('南 180°')
        press(p,'#sky-north')
        press(p,'#sky-in')
        look(p,dest,'landscape-north')
        before=sky_frame(p)
        p.set_viewport_size(dict(width=width,height=844))
        settle(p)
        look(p,dest,'portrait-again')
        assert before==sky_frame(p)
        press(p,LEAVE)
        street(p)
        assert here==pose(p)
        press(p,'#scene-fullscreen')
        p.wait_for_function("!document.fullscreenElement&&!document.querySelector('.scene-expanded')")
        if width==390:
            press(p,'#city-place-toggle')
            press(p,'#building-view')
            for i in range(4):
                save(p,dest,'orbit-'+str(i))
                for _ in range(3):press(p,'#building-orbit-right')
                settle(p)
            press(p,'#building-resume')
            assert pose(p)==here
        plaza(p)
        assert not errors,errors
        print('PASS',width,'rotate, fullscreen, same instrument',flush=True)
    except Exception:
        print('failed',p.url,errors,p.viewport_size)
        save(p,dest,'rotate-failure')
        raise
    finally:p.close()


def standalone(browser,url,width,dest):
    errors=[]
    p=make_page(browser,width,errors)
    try:
        for name in ['moon-phase','radio']:
            p.goto(url.rsplit('/',1)[0]+'/'+name+'-experiment.html')
            models_ready(p)
            assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
            if name=='moon-phase':
                press(p,'[data-angle="180"]')
                assert '滿月' in p.locator('.city-phase-dial').inner_text()
            else:
                assert p.locator('[data-radio]').count()>=4
                press(p,'[data-radio="side"][data-value="far"]')
            save(p,dest,name)
        assert not errors,errors
        print('PASS standalone moon and radio',width,flush=True)
    except Exception:
        save(p,dest,'standalone-failure')
        print('failed',p.url,errors)
        raise
    finally:p.close()


if __name__=='__main__':
    cases={fn.__name__:fn for fn in [tour,links,fallback,rotate,standalone,sizes,memory]}
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--width',type=int,default=390)
    ap.add_argument('--url',help='Complete deployed URL ending in knowledge-city.html')
    ap.add_argument('--only',choices=list(cases))
    ap.add_argument('--cycles',type=int,default=3)
    ap.add_argument('--out',type=Path,required=True,help='Directory for screenshots and metrics')
    args=ap.parse_args()
    flags=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']
    with (nullcontext(args.url) if args.url else server()) as addr,sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'),
                                headless=True,args=flags) as browser:
            for name,fn in cases.items():
                if args.only and name!=args.only:continue
                if name=='rotate' and args.width>=600:continue
                output=args.out/name
                output.mkdir(parents=True,exist_ok=True)
                extra=(args.out/('trace%s.json'%args.width),args.cycles) if name=='memory' else ()
                fn(browser,addr,args.width,output,*extra)
