"""Use the island's own visitor controls, including a real tap on the console.

No private station hooks. --before only photographs the same wall and logs
transfer sizes for the comparison build. A simulated phone isn't a device.
"""
import argparse
from contextlib import nullcontext
import datetime
import json
from pathlib import Path
import shutil

from browser import new_page, server, sync_playwright, settle
from campus import press
from crossings import INSTRUMENT
import flight
import station_deck as deck

BOARD = '.deck-brief[open]'
ORDER = ['hatch', 'air', 'microgravity', 'power', 'observation']


def wall(p, touch):
    """At the entrance face the port wall and look just above horizontal."""
    b = p.locator('.station-pan').bounding_box()
    x = b['x']+b['width']*.5
    y = b['y']+b['height']*.5
    if touch:
        c = p.context.new_cdp_session(p)
        for event, v in [('touchStart',1), ('touchMove',0), ('touchMove',-1), ('touchEnd',None)]:
            pts = [] if v is None else [dict(x=x+72.5*v,y=y+4.65*v)]
            c.send('Input.dispatchTouchEvent',dict(type=event,touchPoints=pts))
        c.detach()
    else:
        p.mouse.move(x+72.5,y+4.65)
        p.mouse.down()
        p.mouse.move(x-72.5,y-4.65,steps=4)
        p.mouse.up()
    settle(p)
    s=deck.pose(p)
    assert abs(float(s['yaw'])-.87)<.02 and abs(float(s['pitch'])-.046)<.02,s
    assert not p.locator(BOARD).count()
    return x,y


def check_board(p):
    r=p.locator(BOARD).evaluate("""d=>{
        const errors=[];
        for(const e of [d,...d.querySelectorAll('button,input,canvas,.db-where,.db-rule,.db-log')]){
          const r=e.getBoundingClientRect();
          if(r.left<-.8||r.right>innerWidth+.8||r.top<-.8||r.bottom>innerHeight+.8||
             e.scrollWidth>e.clientWidth+1||r.width<=0) errors.push([e.className,r.toJSON(),'viewport']);
          if(!e.matches('button,input'))continue;
          if(r.width<43.9||r.height<43.9)errors.push([e.innerText,r.toJSON(),'hit size']);
          for(const k of [.18,.5,.82]){
            const top=document.elementFromPoint(r.left+k*r.width,r.top+k*r.height);
            if(!e.contains(top))errors.push([e.innerText,'covered',top?.className]);
          }
        }
        return {errors,topic:d.dataset.point,items:[...d.querySelectorAll('[data-point]')].map(e=>e.dataset.point),
          completed:[...d.querySelectorAll('[data-done]')].map(e=>e.dataset.point),
          rule:d.querySelector('.db-rule').innerText,place:d.querySelector('.db-where').innerText,
          action:d.querySelector('.db-go').innerText,log:d.querySelector('.db-log').innerText,
          memo:d.querySelector('input').value,focused:d.contains(document.activeElement)};
    }""")
    assert r['items']==ORDER and r['focused'] and r['rule'] and r['action'],r
    return r


def fallback(browser,url,args,w):
    """WebGL disabled by Chromium. Every instrument must remain reachable."""
    out=args.out/str(w)
    out.mkdir(parents=True,exist_ok=True)
    errors=[]
    p=new_page(browser,url,w,errors,2)
    r=dict(width=w,url=p.url,physical=False,errors=errors,browser=browser.version,
           source=p.locator('#island-version').get_attribute('href'),readings=[])
    try:
        if args.source:assert r['source'].endswith(args.source)
        press(p,'#port-shortcut')
        flight.ready(p,'spaceport')
        press(p,'#building-use')
        flight.at(p,'ready')
        assert flight.frame(p)['flat']
        flight.jump(p,57)
        press(p,'#flight-station')
        p.locator('.station-fallback').wait_for()
        deck.check_controls(p)
        p.screenshot(path=out/'text.png',scale='css')
        for i,key in enumerate(ORDER):
            press(p,'.open-fallback-board')
            press(p,BOARD+' [data-point="'+key+'"]')
            v=check_board(p)
            assert not v['errors'] and v['topic']==key and '文字備援' in v['place'],v
            assert len(v['completed'])==i,v
            r['readings'].append(v)
            if i in (0,2,4):p.screenshot(path=out/(key+'.png'),scale='css')
            press(p,'.db-go')
            p.locator(deck.EXPERIMENT).wait_for()
            press(p,'[data-pick="0"]')
            press(p,'[data-kse=run]')
            p.locator('[data-kse=verdict]').wait_for()
            assert p.locator('[data-kse=verdict]').inner_text()
            press(p,deck.CLOSE)
        press(p,'.open-fallback-board')
        press(p,BOARD+' [data-point="microgravity"]')
        v=check_board(p)
        assert v['completed']==ORDER and '最近' in v['log'],v
        r['readings'].append(v)
        for a,b in [(320,568),(568,320),(844,390),(390,844)]:
            p.set_viewport_size(dict(width=a,height=b))
            settle(p)
            p.screenshot(path=out/('read-'+str(a)+'.png'),scale='css')
            v=check_board(p)
            assert not v['errors'],v
        press(p,BOARD+' header button')
        press(p,deck.EXIT)
        flight.at(p,'docked')
        assert not errors,errors
        r['passed']=True
        print('PASS five instruments on fallback',w)
    except Exception:
        p.screenshot(path=out/'failure.png',scale='css')
        raise
    finally:
        (out/'fallback.json').write_text(json.dumps(r,ensure_ascii=False,indent=2))
        p.context.close()


def route(browser, url, args, w):
    out=args.out/str(w)
    out.mkdir(parents=True,exist_ok=True)
    errors=[]
    touch=w<600
    h={320:568,390:844}.get(w,900)
    dpr=2 if touch else 1
    p=new_page(browser,url,w,errors,dpr,INSTRUMENT+flight.ATTACHMENTS,height=h)
    p.set_default_timeout(95000)
    steps=[]
    traffic=[]
    seen=0
    r=dict(url=p.url,source=p.locator('#island-version').get_attribute('href'),
           utc=datetime.datetime.now(datetime.timezone.utc).isoformat(),width=w,height=h,
           dpr=dpr,touch=touch,physical=False,browser=browser.version,errors=errors,
           steps=steps,traffic=traffic,before=args.before)
    def measure(phase):
        nonlocal seen
        p.wait_for_load_state('networkidle')
        rows=p.evaluate("""()=>[...performance.getEntriesByType('navigation'),
          ...performance.getEntriesByType('resource')].filter(e=>e.name.startsWith('http'))
          .map(e=>({url:e.name,encoded:e.encodedBodySize,decoded:e.decodedBodySize,transfer:e.transferSize}))""")
        fresh=rows[seen:]
        seen=len(rows)
        active=[v for v in fresh if v['transfer']]
        assert all(v['encoded'] and v['decoded'] for v in active),active
        stats=dict(phase=phase,requests=len(active),encoded=sum(v['encoded'] for v in active),
                   decoded=sum(v['decoded'] for v in active))
        print(w,stats)
        traffic.append(dict(**stats,files=fresh))
    def snap(tag):
        settle(p)
        step=dict(tag=tag,viewport=p.viewport_size,pose=deck.pose(p),memory=deck.sample(p))
        if p.locator(BOARD).count():
            step['board']=check_board(p)
        elif not p.locator(deck.EXPERIMENT).count():
            deck.check_controls(p)
            step['hint']=p.locator('.station-guide').inner_text()
        steps.append(step)
        p.screenshot(path=out/(tag+'.png'),scale='css')
        print(w,tag,step['pose']['position'],step.get('board',{}).get('topic',''),step['memory']['total'])
        assert not step.get('board',{}).get('errors'),step
        return step
    def board():
        if touch:press(p,'.deck-open')
        else:p.keyboard.press('b')
        p.locator(BOARD).wait_for(timeout=14000)
    def close():
        if touch:press(p,BOARD+' header button')
        else:p.keyboard.press('Escape')
        p.locator(BOARD).wait_for(state='detached',timeout=12000)
    def pick(key):
        press(p,BOARD+' [data-point="'+key+'"]')
        assert p.locator(BOARD).get_attribute('data-point')==key
    def read(n):
        press(p,'[data-pick="'+str(n)+'"]')
        press(p,'[data-kse=run]')
        assert p.locator('[data-kse=verdict]').get_attribute('data-correct')=='true'
    try:
        if args.source:assert r['source'].endswith(args.source),r['source']
        measure('plaza')
        press(p,'#port-shortcut')
        flight.ready(p,'spaceport')
        measure('port')
        press(p,'#building-use')
        flight.at(p,'ready')
        assert p.locator('#mission').get_attribute('data-view')=='3d'
        flight.jump(p,50)
        press(p,'#flight-go')
        flight.at(p,'docked')
        measure('dock')
        assert not any('station-tour' in v['url'] for group in traffic for v in group['files'])
        before=deck.sample(p)
        frozen=flight.frame(p)
        press(p,'#flight-station')
        p.locator(deck.DECK).wait_for()
        measure('deck')
        snap('entrance')
        press(p,'.station-quiet')
        snap('clear')
        x,y=wall(p,touch)
        target=snap('console')['pose'].copy()
        if args.before:
            press(p,'.station-quiet')
            press(p,deck.ACTION)
            p.locator(deck.EXPERIMENT).wait_for()
            measure('lab')
            press(p,deck.CLOSE)
        else:
            (p.touchscreen.tap if touch else p.mouse.click)(x,y)
            p.locator(BOARD).wait_for(timeout=14000)
            start=snap('opened')['board']
            assert not start['completed'] and start['topic']=='hatch',start
            for key in ORDER:
                pick(key)
                v=check_board(p)
                assert not v['errors'] and not v['completed'],v
                if w==390:snap('inspect-'+key)
            pick('hatch')
            memo='比較 94 和 101 kPa'
            p.locator(BOARD+' input').fill(memo)
            snap('note')
            close()
            assert deck.pose(p)==target
            press(p,'.station-quiet')
            target.pop('quiet')
            assert deck.pose(p)==target
            board()
            assert check_board(p)['memo']==memo
            press(p,'.db-go')
            p.locator(deck.EXPERIMENT).wait_for()
            measure('lab')
            read(0)
            snap('first')
            p.locator('[data-kse=pressure]').fill('101')
            read(1)
            assert p.locator('[data-kse=history] article').count()==2
            snap('balance')
            press(p,deck.CLOSE)
            assert deck.pose(p)==target
            snap('updated')
            board()
            assert check_board(p)['topic']=='air'
            pick('hatch')
            v=snap('pair')['board']
            assert v['memo']==memo and v['completed']==['hatch']
            for s in ['94 kPa','101 kPa','壓差 7 kPa','5,498 N','合力 0 N']:
                assert s in v['log'],(s,v)
            if w==390:
                for vw,vh in [(844,390),(568,320),(320,568),(390,844)]:
                    p.set_viewport_size(dict(width=vw,height=vh))
                    assert snap('pair-'+str(vw))['board']['memo']==memo
            pick('power')
            assert not check_board(p)['memo']
            press(p,'.db-go')
            p.locator('.station-guide').filter(has_text='配電盤').wait_for(timeout=12000)
            assert snap('toward-power')['pose']==target
            board()
            pick('air')
            press(p,'.db-go')
            p.locator('.station-guide').filter(has_text='空氣處理機').wait_for(timeout=12000)
            deck.aim_forward(p,touch)
            snap('toward-air')
            deck.move(p,'w',.41,touch)
            near=snap('air')
            assert near['pose']['station']=='air'
            press(p,deck.ACTION)
            p.locator(deck.EXPERIMENT).wait_for()
            read(0)
            snap('filter')
            press(p,deck.CLOSE)
            board()
            pick('air')
            a=snap('daily')['board']
            assert a['completed']==['hatch','air'] and '累積 1 kg' in a['log']
            pick('hatch')
            press(p,'.db-go')
            p.locator('.station-guide').filter(has_text='回對接口').wait_for(timeout=12000)
            assert snap('revisit')['pose']==near['pose']
            deck.move(p,'s',3.28,touch)
            assert snap('returned')['pose']['station']=='hatch'
        during=deck.sample(p)
        press(p,deck.EXIT)
        after=deck.released(p,before,during)
        r['release']=[before,during,after]
        for key in ['eye','pitch','azimuth','h','elapsed','t','cockpit','epoch']:
            assert frozen[key]==flight.frame(p)[key],(key,frozen,flight.frame(p))
        if not args.before:
            press(p,'#flight-station')
            p.locator(deck.DECK).wait_for()
            snap('again')
            board()
            pick('hatch')
            saved=snap('saved')['board']
            assert saved==dict(v,completed=['hatch','air']),(v,saved)
            close()
            during=deck.sample(p)
            press(p,deck.EXIT)
            r['revisited']=deck.released(p,before,during)
            measure('again')
            assert not traffic[-1]['encoded']
        for name,limit in [('encoded',96*1024),('decoded',320*1024)]:
            assert 0<traffic[1][name]+traffic[2][name]<=limit
            assert 0<traffic[3][name]+traffic[4][name]<=limit
        assert 0<traffic[0]['encoded']<=896*1024
        assert not errors,errors
        assert max(v['total'] for v in p.evaluate('crossings'))<=flight.LIMIT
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
    ap.add_argument('--before',action='store_true')
    ap.add_argument('--fallback',action='store_true')
    args=ap.parse_args()
    with (nullcontext(args.url) if args.url else server()) as url,sync_playwright() as pw, \
            pw.chromium.launch(executable_path=shutil.which('chromium'),
                args=['--disable-webgl'] if args.fallback else
                ['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']) as b:
        for w in args.width:
            (fallback if args.fallback else route)(b,url,args,w)
