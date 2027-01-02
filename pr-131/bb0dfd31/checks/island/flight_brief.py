"""Enter from the first screen. Check natural time, a paused jump and the readable glossary."""
import json
import math
import shutil
from argparse import ArgumentParser
from contextlib import nullcontext
from pathlib import Path
from browser import server,sync_playwright,new_page,settle,visible_controls,pose,plaza,GUIDE,USE,follow
from campus import press,save,touch
from campus_recheck import ready
from flight import BLOCK,MONITOR,hit_check,jump,at,launch,frame,from_plaza

def entry(p,dest,trace):
    p.wait_for_load_state('networkidle')
    g=p.locator
    assert not p.evaluate('scrollY') and g('#city-map').is_hidden()
    assert 'M2' in g('#campus-shortcut').inner_text()
    assert '太空中心' in g('#port-shortcut').inner_text()
    assert p.evaluate("!performance.getEntriesByType('resource').some(e=>e.name.includes('/flight/'))")
    trace['cls']=p.evaluate('live.cls')
    assert trace['cls']<.01,trace
    buttons=g('.island-express a').evaluate_all("""links=>links.map(e=>{
      const r=e.getBoundingClientRect();
      return {href:e.getAttribute('href'),label:e.innerText,y:r.y,bottom:r.bottom,height:r.height,width:r.width,
        safe:r.height>=44&&r.width>=44&&r.top>=0&&r.bottom<=innerHeight+1&&r.left>=0&&r.right<=innerWidth&&
          e.scrollWidth<=e.clientWidth+1&&e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))};
    })""")
    trace['shortcuts']=buttons
    assert len(buttons)==2 and all(r['safe'] for r in buttons),buttons
    save(p,dest,'shortcuts')
    from_plaza(p)
    assert g('#city-map').is_hidden() and 'spaceport' in p.url
    assert g(GUIDE).inner_text()=='進任務控制室'
    assert g('#building-use').get_attribute('data-equipment')=='studyBoard'
    visible_controls(p)
    save(p,dest,'lobby')
    print('PASS plaza without map',p.viewport_size,trace['cls'])

def read_words(p,dest,trace):
    press(p,'#flight-info')
    before=frame(p)['t']
    # The mission log and glossary are separate expandable panels.
    glossary=p.locator('#flight-glossary')
    press(p,'#flight-glossary summary')
    glossary.locator('dt').first.wait_for()
    settle(p)
    heads=glossary.locator('dt')
    assert heads.all_inner_texts()==['卡門線','棧橋','乘員艙','對接口','返回艙','回收支腳']
    def read():
        return glossary.evaluate("""e=>{
          const panel=e.closest('.mission-drawer');
          const top=panel.querySelector('header').getBoundingClientRect().bottom;
          const bottom=Math.min(innerHeight,panel.getBoundingClientRect().bottom-2);
          const entries=Array.from(e.querySelectorAll('dt')).map(t=>{
            const r=t.getBoundingClientRect(),d=t.nextElementSibling.getBoundingClientRect();
            return {name:t.innerText,top:r.top,bottom:d.bottom,length:t.nextElementSibling.innerText.length,
              complete:r.top>=top-1&&d.bottom<=bottom+1&&t.contains(document.elementFromPoint(r.x+6,r.y+6))};
          });
          return {top,bottom,entries,scroll:panel.scrollTop};
        }""")
    readings=[read()]
    trace['glossary']=readings
    assert readings[0]['entries'][0]['complete'],readings
    save(p,dest,'terms')
    for n in range(heads.count()):
        if any(r['entries'][n]['complete'] for r in readings):continue
        heads.nth(n).evaluate("""dt=>{
          const panel=dt.closest('.mission-drawer'),top=panel.querySelector('header').getBoundingClientRect().bottom;
          panel.scrollTop+=dt.getBoundingClientRect().top-top-6;
        }""")
        settle(p)
        r=read()
        assert r['scroll']>=readings[-1]['scroll'] and r['entries'][n]['complete'],r
        readings.append(r)
        save(p,dest,'terms-'+str(n))
    assert frame(p)['t']==before
    press(p,'#flight-close')
    settle(p)
    return len(readings)

def measure(p,key,trace,dest):
    settle(p)
    hit_check(p)
    r=p.evaluate("""()=>{
      const e=document.querySelector('.mission-eta'),bar=document.querySelector('.mission-progress'),
        g=e.getBoundingClientRect(),b=bar.getBoundingClientRect(),u=document.querySelector('#mission').getBoundingClientRect(),
        caption=document.querySelector('.mission-caption').getBoundingClientRect();
      const state=performance.getEntriesByName('island:flight').at(-1).detail;
      return {t:state.t,speed:state.speed,skipping:state.skip,held:state.held,pause:state.paused,remaining:state.remaining,
        text:state.label,h:state.h,start:state.start,goal:state.goal,returning:state.back,returnProgress:state.progress,
        seconds:e.dateTime,eta:e.innerText,percent:Number(bar.getAttribute('aria-valuenow')),
        hidden:e.hidden&&bar.hidden,fits:g.width>0&&b.width>0&&g.left>=u.left&&g.right<=u.right&&g.top>=u.top&&
          g.bottom<=b.top+1&&b.bottom<=caption.top+1&&document.documentElement.scrollWidth<=innerWidth+1};
    }""")
    trace['stages'][key]=r
    assert r['held']==r['hidden'],r
    if not r['held']:
        expected=math.ceil(r['remaining']/(r['skipping'] or r['speed']))
        fraction=r['returnProgress'] if r['returning'] else (r['t']-r['start'])/(r['goal']-r['start'])
        assert r['fits'] and r['seconds']==f'PT{expected}S' and r['eta']==f'約剩 {expected} 秒',r
        assert abs(r['percent']-100*fraction)<=1.01,r
    save(p,dest,key)
    return r


def tour(b,url,w,h,dest,entry_only=False):
    errors=[]
    p=new_page(b,url,w,errors,2 if w==390 else 1,MONITOR,height=h)
    g=p.locator
    dest.mkdir(parents=True,exist_ok=True)
    trace=dict(url=url,program=g('#island-version').get_attribute('href'),viewport=[w,h],physicalDevice=None,
               browser=b.version,touch=touch(p),stages={},passed=False)
    try:
        entry(p,dest,trace)
        if not entry_only:
            original=pose(p)
            launch(p)
            assert measure(p,'ready',trace,dest)['held']
            press(p,'#flight-go')
            p.wait_for_function("Number(document.querySelector('#mission').dataset.time)>1")
            press(p,'#flight-go')
            first=measure(p,'ascent',trace,dest)
            assert first['pause'] and first['speed']==1
            read_words(p,dest,trace)
            press(p,'#flight-speed')
            fast=measure(p,'faster',trace,dest)
            assert first['t']==fast['t'] and fast['speed']==2
            assert first['seconds']!=fast['seconds']
            press(p,'#flight-go')
            p.wait_for_function("Number(document.querySelector('#mission').dataset.time)>8")
            press(p,'#flight-go')
            step=measure(p,'cloud',trace,dest)
            assert step['percent']>first['percent'] and step['remaining']<first['remaining']
            jump(p,28)
            assert measure(p,'karman',trace,dest)['h']==100
            assert '越過卡門線' in g('.mission-caption').inner_text()
            assert '100 公里' in g('.mission-caption').inner_text()
            jump(p,50)
            press(p,'#flight-go')
            measure(p,'approach',trace,dest)
            at(p,'docked')
            jump(p,61)
            assert measure(p,'cupola',trace,dest)['held']
            press(p,'#flight-back')
            p.wait_for_function("performance.getEntriesByName('island:flight').at(-1).detail.progress>.08")
            press(p,'#flight-go')
            v=measure(p,'return',trace,dest)
            assert v['returning'] and v['pause'] and v['percent']>0
            press(p,'#flight-go')
            at(p,'landed')
            assert measure(p,'land',trace,dest)['h']==0
            press(p,'#flight-go')
            g('#mission').wait_for(state='detached')
            ready(p,BLOCK)
            assert g(USE).get_attribute('data-equipment')=='studyFlight'
            save(p,dest,'tower')
            follow(p)
            assert pose(p)==original,(pose(p),original)
        plaza(p)
        assert p.evaluate("performance.getEntriesByType('navigation').length===1")
        assert not errors,errors
        trace['passed']=True
        print('PASS',w,h,'entry only' if entry_only else 'manual, progress, speed, 100 km, return')
    except Exception:
        print('FAIL',w,h,errors,frame(p),flush=True)
        save(p,dest,'failed')
        raise
    finally:
        (dest/f'{w}-brief.json').write_text(json.dumps(trace,ensure_ascii=False,indent=2))
        p.context.close()

if __name__=='__main__':
    parser=ArgumentParser()
    parser.add_argument('--url')
    parser.add_argument('--sizes',nargs='+',default=['320x568','390x844','1920x959','568x320'])
    parser.add_argument('--entry-only',action='store_true')
    parser.add_argument('--out',type=Path,required=True)
    args=parser.parse_args()
    with (nullcontext(args.url) if args.url else server()) as url,sync_playwright() as pw:
        with pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']) as b:
            for size in args.sizes:
                tour(b,url,*map(int,size.split('x')),args.out,args.entry_only)
