"""Use the island's real routes and equipment. No camera or progress writes."""
import argparse
from contextlib import nullcontext
from datetime import datetime, timezone
import json
from pathlib import Path
import shutil

from browser import (TOURS, USE, GUIDE, act, check_arrival, choose, exercise, follow, new_page,
                     plaza, pose, server, settle, sync_playwright, tour_length, visible_controls)
from campus import press, save, view, touch
from crossings import INSTRUMENT, process_peak
from moon_observation import SNAP

ROLES={
    'traffic': ('police-station','civic','studyTraffic',6,['civic-crossing'],['路口棋盤']),
    'intake': ('fire-station','fire','studyIntake',1,['fire-intake','fire-orders'],['接報資訊交接','車水資源拼圖'])
}


def turn_in_aisle(p,delta):
    # Drag the same horizontal arc on screen. Two short swipes also
    # fit the 320px canvas and avoid the corners occupied by the HUD.
    box=p.locator('#world').bounding_box()
    cx=box['x']+box['width']/2
    y=box['y']+box['height']*.48
    if touch(p):
        session=p.context.new_cdp_session(p)
        for _ in range(2):
            for kind,x in [('touchStart',cx-delta/4),('touchMove',cx),('touchMove',cx+delta/4),('touchEnd',0)]:
                session.send('Input.dispatchTouchEvent',dict(type=kind,
                    touchPoints=[] if not x else [dict(x=x,y=y,id=1)]))
        session.detach()
    else:
        p.mouse.move(cx-delta/2,y)
        p.mouse.down()
        p.mouse.move(cx+delta/2,y,steps=3)
        p.mouse.up()
    settle(p)


def check_taps(p,key):
    # A short drag inside the button, a drag outside, a cancellation and one
    # intentional tap. CDP sends real touch input without dispatching clicks.
    b=p.locator(key)
    box=b.bounding_box()
    x=box['x']+box['width']/2
    y=box['y']+box['height']/2
    b.evaluate("""b=>{window.buttonEvents={ends:0,cancel:0,taps:0};
      b.addEventListener('click',()=>buttonEvents.taps++);
      b.addEventListener('touchend',()=>buttonEvents.ends++);
      b.addEventListener('touchcancel',()=>buttonEvents.cancel++)}""")
    session=p.context.new_cdp_session(p)
    def contact(name,dx=None):
        session.send('Input.dispatchTouchEvent',dict(type='touch'+name,
            touchPoints=[] if dx is None else [dict(x=x+dx,y=y,id=1)]))
    contact('Start',0)
    contact('Move',12)
    contact('End')
    contact('Start',0)
    contact('Move',box['width']*.68)
    contact('End')
    contact('Start',0)
    contact('Cancel')
    session.detach()
    settle(p)
    events=p.evaluate('buttonEvents')
    assert events==dict(ends=2,cancel=1,taps=0),events
    press(p,key)
    settle(p)
    events=p.evaluate('buttonEvents')
    assert events==dict(ends=3,cancel=1,taps=1),events
    return events


def play(p,dest,trace,role,short):
    width=trace['width']
    place,block,equipment,index,marks,titles=ROLES[role]
    desk=block+'-challenge'
    root=p.locator('#'+desk)
    def pick(action,value=None):
        sel=f'#{desk} [data-do="{action}"]'
        if value is not None:
            sel+=f'[data-value="{value}"]'
        if role=='intake' and action=='pick' and not p.locator(sel).is_visible():
            press(p,'#fire-challenge .brief summary')
        press(p,sel)

    def snap(tag,screen,words=(),count=0):
        settle(p)
        # Chromium gives boxes to deferred content inside a closed details.
        # Check every exposed action, then check the others when expanded.
        row=root.evaluate(SNAP.replace("k.startsWith('moon-')",f"k.startsWith('{block}-')")
            .replace('.choice button,#guess,[data-do="full"],.feedback','main button:not(details:not([open]) *),.feedback,.result h3'))
        row.update(tag=tag,screen=screen)
        trace['steps'].append(row)
        print(width,tag,row['page'],row['learned'],row['visible'],flush=True)
        save(p,dest,tag)
        assert row['page']==screen and row['overflow']<2 and row['bottom']<=p.viewport_size['height']+1,row
        assert all(v['live'] and v['h']>=43.99 for v in row['buttons']),row
        assert root.locator('button').evaluate_all("""buttons=>buttons.filter(b=>!b.closest('details:not([open])')&&b.getBoundingClientRect().height>0).every(b=>{
          const r=b.getBoundingClientRect();return r.height>=43.99&&r.width>=43.99&&b.scrollWidth<=b.clientWidth+1;
        })""")
        assert all(word in row['text'] for word in words),row
        assert row['learned']==marks[:count],row
        return row

    if role=='intake':
        first=snap('start','call',['島上甲展館','0 / 4','尚未確認'])
        assert first['visible'] and '剩 5 點' not in first['text']
        first_actions=root.locator('[data-do=pick]:visible')
        assert first_actions.count()==3
        assert first_actions.evaluate_all("""buttons=>buttons.every(b=>{
          const r=b.getBoundingClientRect(),root=b.getRootNode();
          return r.top>=root.querySelector('main').getBoundingClientRect().top-1
            && b.contains(root.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
        })""")
        if not short:
            pick('help')
            trace['sources']=root.locator('main a').evaluate_all("rows=>rows.map(a=>a.href)")
            assert len(trace['sources'])==4 and all(s.startswith('https://') for s in trace['sources'])
            snap('sources','help',['遊戲假設','119'])
            pick('back')
            pick('pick','W')
            snap('early','call',['第 3 回合才會','0 / 4'])
            pick('pick','L')
            pick('pick','L')
            snap('repeat','call',['已登記','1 / 4'])
            pick('pick','O')
            snap('bulletin','call',['同步新消息','新版 1','2 / 4'])
            pick('pick','X')
            pick('pick','W')
            snap('miss','handed',['還缺人員狀況','用掉 5 點','副本'])
            pick('reset')
            snap('reset','call',['0 / 4','上輪缺人員狀況'])
        for k in 'LOWU':
            pick('pick',k)
        snap('handoff','handed',['資訊交接完成','依 119'],1)
        press(p,'#fire-challenge .rounds summary')
        assert '剩 0 點' in root.locator('main').inner_text()
        pick('orders')
        assert snap('orders','orders',['舊版','不能互換'],1)['visible']
        submit=root.locator('[data-do=submit]')
        assert submit.is_disabled() and root.locator('[data-value=C-1]').is_disabled()
        pick('order','A-2')
        pick('order','B-2')
        assert submit.is_disabled()
        upd=snap('revised','orders',['新版 1','調成 2 滴'],1)
        assert upd['visible'] and '2 / 4' in upd['footer'] and '6 / 7' in upd['footer']
        pick('order','C-1')
        row=snap('over','orders',['只用新版'],1)
        assert '3 / 4' in row['footer'] and '8 / 7' in row['footer'] and '缺 1' in row['footer']
        pick('submit')
        snap('lack','result',['點數不足','水滴缺 1','沒有分配'],1)
        pick('retry')
        blank=snap('clear','orders',['舊版','上次 2・2・1'],1)
        assert '0 / 4' in blank['footer'] and '0 / 7' in blank['footer'] and submit.is_disabled()
        for k in ['A-2','B-2','C-2']:
            pick('order',k)
        pick('submit')
        row=snap('win','result',['拼圖完成','還剩 0 車圖／1 水滴'],2)
        assert '4 / 4' in row['footer'] and '6 / 7' in row['footer']
        if not short:
            pick('retry')
            for k in ('A-1','B-2','C-1'):
                pick('order',k)
            pick('submit')
            snap('again','result',['拼圖完成','還剩 0 車圖／1 水滴'],2)
    elif role=='traffic':
        skip=root.locator('[data-do=skip]')
        def move(key):
            pick('choose',key)
            skip.wait_for(state='hidden',timeout=7000)
        def preview():
            return root.locator('.tally').all_text_contents()
        def screen(tag,view,*words,earned=0):
            row=snap(tag,view,words,earned)
            assert row['visible'],row
            if view=='queue':
                row['preview']=preview()
            return row

        screen('start','queue','五回合內清空三列','B 格開放','沒有新增')
        assert preview()==['1','1','1']
        if not short:
            pick('help')
            trace['sources']=root.locator('main a').evaluate_all('rows=>rows.map(a=>a.href)')
            assert len(set(trace['sources']))==4 and all(s.startswith('https://168.motc.gov.tw/') for s in trace['sources'])
            snap('sources','help',['遊戲假設','交通部 168'])
            pick('back')
            move('A')
            assert preview()==['0 + 1','1 + 1','1']
            screen('incident','queue','事故卡','A +1、B +1','第 1 回合')
            for _ in range(2):
                move('B')
                assert preview()==['0 + 1','1 + 1','1']
            screen('closed','queue','B 閉格','沒有用掉回合','新增 2')
            move('H')
            screen('waiting','queue','B 仍閉格','P +1','第 2 回合')
            move('P')
            screen('open','queue','B 格重開','等待 3','第 3 回合')
            move('B')
            move('B')
            screen('miss','result','尚待 1 枚','已離開 6','第 2 回合全等')
            pick('record')
            snap('balance','record',['棋子去哪了','1 / 0 / 0','全等'])
            pick('back')
            pick('retry')
            screen('reset','queue','上次還有 1 枚')
            assert preview()==['1','1','1']
        move('H')
        if not short:
            pick('choose','A')
            skip.wait_for()
            assert root.locator('button.lane:disabled').count()==3
            assert root.locator('.travel').count()>=1
            save(p,dest,'moving')
            # Record one entire motion, then skip a different pair without
            # a full-screen capture delaying the touch past the animation.
            skip.wait_for(state='hidden')
        else:
            move('A')
        assert preview()==['0','2','1 + 1']
        screen('moved','queue','第 2 回合','A 列移出 2 枚')
        if not short:
            pick('choose','P')
            skip.wait_for()
            pick('skip')
            skip.wait_for(state='hidden')
            screen('skipped','queue','第 3 回合','P 列移出 2 枚')
            assert preview()==['0','2','0']
        else:
            move('P')
        move('B')
        assert preview()==['0','0 + 1','0']
        screen('not-yet','queue','等待 0','B +1','最後一回合')
        if not touch(p):
            assert root.locator('[data-value=B]').evaluate('b=>b.getRootNode().activeElement===b')
        move('B')
        screen('win','result','拼圖完成','已離開 7','警察職業體驗',earned=1)
        if not short:
            pick('record')
            snap('total','record',['0 / 0 / 0','3 ＋ 4','0 ＋ 7'],1)
            pick('back')
            pick('retry')
            p.emulate_media(reduced_motion='reduce')
            for key in 'BAPHB':
                move(key)
            screen('again','result','拼圖完成','已離開 7',earned=1)
            p.emulate_media(reduced_motion='no-preference')
    else:
        raise ValueError(role)
    if touch(p):
        pick('close')
    else:
        p.keyboard.press('Escape')
    root.wait_for(state='detached')
    settle(p)


def tour(browser,url,width,dest,source,mode,role):
    dest.mkdir(exist_ok=True,parents=True)
    err=[]
    dpr=2 if width==390 else 1
    trace=dict(url=url,utc=datetime.now(timezone.utc).isoformat(),width=width,dpr=dpr,role=role,
               browser=browser.version,physical=False,touch=width<600,steps=[],traffic=[],errors=err,mode=mode,
               stops=[])
    p=new_page(browser,url,width,err,dpr,INSTRUMENT,height={320:568,390:844}.get(width,900))
    p.set_default_timeout(56000)
    g=p.locator
    seen=0
    place,block,equipment,index,marks,titles=ROLES[role]
    task='#'+block+'-challenge'
    def measure(phase):
        nonlocal seen
        p.wait_for_load_state('networkidle')
        settle(p)
        items=p.evaluate("""()=>[...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')]
        .filter(r=>r.name.startsWith(location.origin+'/learning-lab-explore/')).map(r=>({
        url:r.name.split('/learning-lab-explore/').at(-1),decoded:r.decodedBodySize,
        encoded:r.encodedBodySize,transfer:r.transferSize}))""")
        new=items[seen:]
        seen=len(items)
        urls=[r for r in new if r['transfer']]
        if url.startswith('https:'):
            assert all(r['encoded'] for r in urls),urls
        state=p.evaluate("""()=>({scene:crossings.at(-1)?.total,room:performance.getEntriesByName('island:residency')
            .at(-1)?.detail.map(r=>[r.id,r.total]),heap:assets.heap})""")
        row=dict(phase=phase,files=new,encoded=sum(r['encoded'] for r in urls),**state)
        trace['traffic'].append(row)
        print(phase,row['encoded'],state['scene'],flush=True)
        if phase=='plaza':
            assert row['encoded']<=896*1024
        if phase in ('plaza','approach','desk'):
            assert not any('careers/' in r['url'] or 'challenge-room.' in r['url'] for r in items)
        if phase=='open':
            assert any('careers/'+role+'.min.js' in r['url'] for r in new)
    try:
        trace['source']=g('#island-version').get_attribute('href')
        assert not source or trace['source'].endswith(source),trace['source']
        measure('plaza')
        choose(p,place,block)
        view(p)
        visible_controls(p)
        assert not g('#city-place-controls button:has-text("平面備援")').count()
        save(p,dest,'approach')
        measure('approach')
        _,count,devices=TOURS[place]
        count=tour_length(place,count)
        end=count if mode=='full' else (index+3 if role=='intake' else index+2)
        for i in range(1,end+1):
            if i==1 and mode=='full' and touch(p):
                before=g(GUIDE).inner_text()
                trace['gestures']=check_taps(p,GUIDE)
                p.wait_for_function("""label=>{
                    const b=document.querySelector('#building-visit')
                    return !b.hidden&&![label,'停下來'].includes(b.innerText)
                }""",arg=before)
                settle(p)
            else:
                follow(p)
            check_arrival(p,place,i)
            visible_controls(p)
            record=dict(no=i,next=g(GUIDE).inner_text(),use=g(USE).get_attribute('data-equipment') if g(USE).is_visible() else '',
                        cue=g('#walking-cue').inner_text(),pose=pose(p))
            trace['stops'].append(record)
            print('arrived',i,record['use'],record['next'],flush=True)
            if i!=index:
                if role=='intake':
                    assert record['use']!='studyIntake',record
                    if i==3:
                        save(p,dest,'driver')
                        turn_in_aisle(p,414)
                        g(USE+'[data-equipment=studyIntake]').wait_for(timeout=9000)
                        trace['deskView']=pose(p)
                        save(p,dest,'turned')
                        turn_in_aisle(p,-414)
                        g(USE).wait_for(state='hidden',timeout=9000)
                        restored=pose(p)
                        assert abs(record['pose']['yaw']-restored['yaw'])<.025
                        assert all(record['pose'][k]==trace['deskView'][k]==restored[k] for k in ('x','z'))
                if i in devices:
                    exercise(p,devices[i])
                if i in devices or i in (index+1,count):
                    save(p,dest,'station-'+str(i))
                continue
            save(p,dest,'desk')
            assert record['use']==equipment,record
            measure('desk')
            if mode=='fault':
                expected=[]
                def block_once(route):
                    expected.append(route.request.url)
                    route.abort()
                p.route('**/city/careers/'+role+'.min.js*',block_once,times=1)
            if mode=='full' and touch(p):
                trace['equipmentGestures']=check_taps(p,USE)
            else:
                act(p,'e')
            if mode=='fault':
                retry='#career-loading button:has-text("重試")'
                g(retry).wait_for(timeout=18000)
                assert len(expected)==1 and not g(task).count()
                save(p,dest,'failed-import')
                trace['fault']=expected
                err[:]=[e for e in err if 'net::ERR_FAILED' not in e]
                press(p,retry)
            g(task+'[open]').wait_for(timeout=30000)
            measure('open')
            play(p,dest,trace,role,mode!='full')
            visible_controls(p)
            trace['restored']=pose(p)
            assert record['pose']==trace['restored'] and g(GUIDE).inner_text()==record['next']
            assert not g('#career-loading').count()
            save(p,dest,'restored')
            measure('closed')
            if mode=='full':
                act(p,'e')
                g(task+'[open]').wait_for()
                assert g(task).get_attribute('data-page')==('call' if role=='intake' else 'queue')
                save(p,dest,'resume')
                press(p,task+' [data-do=close]')
                g(task).wait_for(state='detached')
                assert pose(p)==record['pose']
        measure('walk')
        plaza(p)
        measure('return')
        press(p,'.island-tools [data-passport]')
        g(f'[data-seal="{marks[-1]}"]').wait_for()
        text=g('[data-seal]').all_inner_texts()
        assert len(text)==len(titles) and all(title in item for title,item in zip(titles,text)),text
        trace['seals']=text
        save(p,dest,'passport')
        press(p,'.pp-close')
        assert p.evaluate('performance.getEntriesByType("navigation").length')==1
        trace['marks']=events=p.evaluate('crossings')
        trace['peak']=max(events,key=lambda v:v['total'])
        trace['allocations']=p.evaluate('assets')
        trace['linuxRendererPeakRSS']=process_peak(browser)
        trace['cls']=p.evaluate('live.cls')
        assert trace['peak']['total']<=24*1024*1024 and not trace['allocations'].get('overlap')
        assert not trace['allocations']['maps']
        incoming=trace['traffic'][1:-1]
        assert sum(t['encoded'] for t in incoming)<=96*1024
        assert sum(f['decoded'] for t in incoming for f in t['files'] if f['transfer'])<=320*1024
        if mode=='full':
            p.reload(wait_until='networkidle')
            press(p,'.island-tools [data-passport]')
            g(f'[data-seal="{marks[-1]}"]').wait_for()
            assert g('[data-seal]').all_inner_texts()==text
            save(p,dest,'reload')
            press(p,'.pp-close')
            choose(p,place,block)
            view(p)
            assert not g('#city-place-controls button:has-text("平面備援")').count()
            p.evaluate("""document.querySelector('#world').getContext('webgl2')
                .getExtension('WEBGL_lose_context').loseContext()""")
            g('#world').wait_for(state='hidden')
            press(p,'#city-place-toggle')
            link=g('#city-place-controls button:has-text("平面備援")')
            link.wait_for()
            trace['fallback']=link.inner_text()
            link.scroll_into_view_if_needed()
            save(p,dest,'context')
            link.tap() if touch(p) else link.click()
            g(task+'[open]').wait_for()
            save(p,dest,'context-open')
            press(p,task+' [data-do=close]')
            assert g('#viewer .poster').is_visible()
        assert not err,err
        trace['passed']=True
        print('PASS',width,trace['peak']['total'],text,flush=True)
    except Exception:
        print('failure',err,p.url,flush=True)
        save(p,dest,'failure')
        raise
    finally:
        (dest/'result.json').write_text(json.dumps(trace,ensure_ascii=False,indent=2))
        p.context.close()


if __name__=='__main__':
    cli=argparse.ArgumentParser()
    cli.add_argument('output',type=Path)
    cli.add_argument('--url',default='')
    cli.add_argument('--version',default='')
    cli.add_argument('--role',choices=ROLES,default='intake')
    cli.add_argument('--mode',choices=['short','fault','full'],default='full')
    cli.add_argument('--width',type=int,default=390)
    args=cli.parse_args()
    with (nullcontext(args.url) if args.url else server()) as url,sync_playwright() as pw:
        with pw.chromium.launch(executable_path=shutil.which('chromium'),args=[
            '--use-angle=swiftshader','--enable-unsafe-swiftshader',
            '--enable-precise-memory-info','--disable-dev-shm-usage']) as browser:
            tour(browser,url,args.width,args.output,args.version,args.mode,args.role)
