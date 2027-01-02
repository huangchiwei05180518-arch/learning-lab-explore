"""Budget and visitor-action checks using the actual island controls."""
from contextlib import nullcontext
from pathlib import Path
import argparse
import datetime
import json
import shutil

from browser import new_page, server, sync_playwright, settle, act, follow
import gallery
from campus import press,view
from crossings import INSTRUMENT

OPEN='.island-intro [data-itinerary]'
MAP='#city-map [data-itinerary]'
PLAN='.island-plan[open]'
START=PLAN+' [data-start]'
KEEP=PLAN+' [data-keep]'


def check(p):
    return p.locator(PLAN).evaluate("""el=>{
        const bad=[];
        for(const n of [el, ...el.querySelectorAll('button,label,.plan-status,input[type=range],.plan-body')]){
          const r=n.getBoundingClientRect();
          if(n.scrollWidth>n.clientWidth+2||r.left<-.6||r.right>innerWidth+.6)bad.push([n.innerText,r.toJSON()]);
          if(n.closest('.plan-body')&&n.matches('label[for]'))continue;
          if(n.matches('button,label,input')&&(r.width<43.9||r.height<43.9))bad.push([n.innerText,'hit']);
          if(n.closest('.plan-body')&&!n.matches('.plan-body'))continue;
          if(r.top<-.8||r.bottom>innerHeight+.8)bad.push([n.innerText,'y',r.toJSON()]);
          if(n.matches('button')&&!n.disabled){
            const t=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
            if(!n.contains(t))bad.push([n.innerText,'covered',t?.className]);
          }
        }
        const q=s=>el.querySelector(s);
        return {bad,selected:[...el.querySelectorAll(':checked')].map(n=>n.value),
          minutes:q('output').textContent,choice:q('.plan-status strong').textContent,
          balance:q('.plan-status span').textContent,hint:q('.plan-status p').textContent,
          start:q('[data-start]').textContent,disabled:q('[data-start]').disabled,
          labels:[...el.querySelectorAll('.plan-topic small')].map(n=>n.innerText)}
    }""")


def visit(browser,url,args,width):
    out=args.out/str(width)
    out.mkdir(exist_ok=True,parents=True)
    touch=width<600
    dpr=2 if touch else 1
    height={320:568,390:844}.get(width,900)
    errors=[]
    p=new_page(browser,url,width,errors,dpr,INSTRUMENT,height=height)
    p.set_default_timeout(75000)
    steps=[];traffic=[]
    r=dict(browser=browser.version,source=p.locator('#island-version').get_attribute('href'),
      url=p.url,width=width,height=height,dpr=dpr,physical=False,touch=touch,software=args.software,
      errors=errors,utc=datetime.datetime.now(datetime.timezone.utc).isoformat(),steps=steps,traffic=traffic)
    seen=0
    def measure(phase):
        nonlocal seen
        p.wait_for_load_state('networkidle')
        rows=p.evaluate("""()=>[...performance.getEntriesByType('navigation'),
          ...performance.getEntriesByType('resource')].filter(e=>e.name.startsWith('http'))
          .map(e=>({url:e.name,encoded:e.encodedBodySize,decoded:e.decodedBodySize,transfer:e.transferSize}))""")
        fresh=rows[seen:];seen=len(rows)
        active=[f for f in fresh if f['transfer']]
        v=dict(phase=phase,requests=len(active),encoded=sum(x['encoded'] for x in active),decoded=sum(x['decoded'] for x in active))
        print(width,v,flush=True)
        traffic.append(dict(**v,files=fresh))
        return v
    def snap(tag):
        settle(p)
        plan=check(p) if p.locator(PLAN).count() else {}
        step=dict(tag=tag,viewport=p.viewport_size,url=p.url,plan=plan,
            location=p.locator('#location').inner_text(),entry=p.locator('#island-stops').inner_text(),
            overflow=p.evaluate('document.documentElement.scrollWidth-innerWidth'))
        steps.append(step)
        p.screenshot(path=out/(tag+'.png'),scale='css')
        print(width,tag,plan.get('choice',''),plan.get('hint',''),plan.get('bad',''),flush=True)
        assert not plan.get('bad') and step['overflow']<2,step
        return step
    def show(opener=OPEN):
        press(p,opener)
        p.locator(PLAN).wait_for()
    def topic(key):
        if touch:
            press(p,PLAN+' .plan-topic:has([value="'+key+'"])')
        else:
            p.locator(PLAN+' input[value="'+key+'"]').focus()
            p.keyboard.press('Space')
    def preset(key):
        press(p,PLAN+' [data-pick="'+key+'"]')
    def hide():
        p.locator(PLAN).wait_for(state='detached')
    try:
        if args.source:assert r['source'].endswith(args.source)
        first=measure('plaza')
        assert not p.locator(PLAN).count() and 0<first['encoded']<896*1024
        assert not any('itinerary.js' in f['url'] for f in traffic[0]['files'])
        snap('first')
        if touch:show()
        else:
            p.locator(OPEN).focus()
            p.keyboard.press('Enter')
            p.locator(PLAN).wait_for()
        plan=measure('planner')
        assert 0<plan['encoded']<96*1024 and plan['decoded']<320*1024
        assert '3 項 · 約 8 分'==snap('default')['plan']['choice']
        preset('all')
        v=snap('all')['plan']
        assert v['choice']=='15 項 · 約 35 分' and v['balance']=='多 27 分'
        p.locator('#plan-range').fill('35')
        assert snap('maximum')['plan']['balance']=='剛剛好'
        preset('space')
        assert snap('space')['plan']['choice']=='12 項 · 約 27 分'
        preset('none')
        assert snap('zero')['plan']['disabled']
        p.locator('#plan-range').fill('2')
        topic('museum')
        assert snap('minimum')['plan']['balance']=='剛剛好'
        topic('power-hall')
        p.locator('#plan-range').fill('5')
        v=snap('five')['plan']
        assert v['choice']=='2 項 · 約 5 分' and '連續的邊' in v['hint']
        if width==390:
            for w,h in [(844,390),(568,320),(390,844)]:
                p.set_viewport_size(dict(width=w,height=h))
                s=snap('turn-'+str(w))
                assert s['plan']['choice']==v['choice']
        press(p,KEEP)
        hide()
        assert '下一項 · 連續的邊' in snap('applied')['entry']
        press(p,'#city-map-toggle')
        p.locator(MAP).wait_for()
        assert '約餘 5 分' in p.locator(MAP).inner_text()
        snap('map')
        show(MAP)
        assert check(p)['selected']==['museum','power-hall']
        preset('all')
        p.keyboard.press('Escape')
        hide()
        assert p.locator(MAP).is_visible() and '約餘 5 分' in p.locator(MAP).inner_text()
        show(MAP)
        assert snap('restored')['plan']['choice']==v['choice']
        press(p,START)
        hide()
        view(p)
        p.locator('#near-action').wait_for()
        # In beginner mode keep a single main action visible at the sculpture.
        # The full trail is required once the goal changes, both in the
        # dialog and back in the gallery.
        current=p.locator('#viewer .lesson-trail[data-goal=museum]')
        current.wait_for(state='attached')
        if p.locator('html[data-island-simple]').count():
            p.locator('#viewer.gallery-focus').wait_for()
            assert current.is_hidden()
            assert p.locator('#near-action').is_visible() and '近看《迴帶》' in p.locator('#near-action').inner_text()
        else:
            current.wait_for(state='visible')
        assert '行程 0 / 2' in snap('museum')['entry']
        measure('museum')
        press(p,'#near-action')
        # The dialog focuses Close while its 3D viewer is loading.
        # Sending Enter before the trace control is visible would close it.
        trace='#exhibit[open] .ribbon-trace-action'
        p.locator(trace+':visible').wait_for()
        for i,match in enumerate(['相對側','回到起點']):
            p.locator(trace+':not([aria-disabled=true])').wait_for()
            if touch:
                press(p,trace)
            else:
                p.locator(trace).focus()
                assert p.locator(trace+':focus').count()==1
                p.keyboard.press('Enter')
            p.wait_for_function("s=>document.querySelector('.ribbon-trace-status').innerText.includes(s)",arg=match)
            if not i:assert '行程 0 / 2' in snap('half')['entry']
        p.locator('.lesson-transfer[data-goal=power-hall]:visible').wait_for()
        assert '行程 1 / 2' in snap('loop')['entry']
        press(p,'#close-exhibit')
        p.locator('.lesson-trail[data-goal=power-hall]:visible').wait_for()
        press(p,'#return-to-entry')
        p.locator('#return-to-entry').wait_for(state='hidden')
        snap('onward')
        show()
        assert '已做 1 項，約餘 3 分' in snap('left')['plan']['hint']
        if width==390:
            press(p,START)
            hide()
            view(p)
            p.locator('.lesson-trail[data-goal=power-hall]:visible').wait_for()
            for _ in range(3):follow(p)
            act(p,'e')
            p.locator(gallery.GRID).wait_for()
            snap('grid')
            for k in range(2,6):
                gallery.arrive(p,gallery.GRID,f"document.querySelector('{gallery.STEP}').textContent.startsWith('{k}/5')")
            assert '行程 2 / 2' in snap('lit')['entry']
            press(p,gallery.CLOSE)
            show()
            assert '所選展項已完成' in snap('complete')['plan']['hint']
            measure('power')
        preset('none')
        topic('control')
        assert '雲與風速' in snap('control')['plan']['hint']
        press(p,START)
        hide()
        p.locator('.port-bench[data-operation=weather]').wait_for()
        snap('desk')
        press(p,'[data-pick="0"]')
        press(p,'[data-kse=run]')
        p.locator('[data-kse=verdict]').wait_for()
        press(p,'.port-head button')
        p.locator('.port-bench').wait_for(state='detached')
        measure('through-port')
        show()
        after=snap('next')['plan']
        assert '慣性與最高點' in after['hint'] and '✓ 雲與風速' in str(after)
        preset('none')
        press(p,KEEP)
        hide()
        assert '新手三站' in snap('cleared')['entry']
        press(p,'#plaza')
        p.wait_for_function("document.querySelector('#location').innerText==='中央廣場'")
        snap('back')
        assert not errors,errors
        assert max(v['total'] for v in p.evaluate('crossings'))<=24*1024**2
        r['passed']=True
    except Exception:
        p.screenshot(path=out/'failure.png',scale='css')
        raise
    finally:
        marks=p.evaluate('crossings')
        r['peak']=max(marks,key=lambda v:v['total'])
        (out/'events.json').write_text(json.dumps(marks,ensure_ascii=False))
        (out/'walk.json').write_text(json.dumps(r,ensure_ascii=False,indent=2))
        p.context.close()


if __name__=='__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('--out',type=Path,required=True)
    ap.add_argument('--width',type=int,nargs='+',default=[390,1280,320])
    ap.add_argument('--source')
    ap.add_argument('--url')
    ap.add_argument('--software',action='store_true')
    args=ap.parse_args()
    flags=['--disable-webgl'] if args.software else ['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']
    with (nullcontext(args.url) if args.url else server()) as url,sync_playwright() as pw, \
            pw.chromium.launch(executable_path=shutil.which('chromium'),args=flags) as b:
        for w in args.width:
            visit(b,url,args,w)
