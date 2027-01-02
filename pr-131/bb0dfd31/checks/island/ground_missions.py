"""Walk the six real ground waypoints. Include every optional bench in the
cold ground + ascent transfer. Collect a visitor's own log at docking.
"""
import argparse
from contextlib import nullcontext
from pathlib import Path
import shutil

from browser import (act, check_arrival, choose, follow, new_page, pose, server, settle,
                     sync_playwright, USE, visible_controls)
from campus import press, save, view
from campus_recheck import ready
from mission_labs import key, predict, set_value
import flight
import station_deck as deck

PANEL='.port-bench'
STOPS=['missionBoard','crewSeal','crewWindow','studyThrust','recovery','studyFlight']
TASKS={
 'missionBoard':('航線台',0,dict(up=1600,cutoff=120),1,'最高 250.6 km'),
 'weather':('氣象台',1,dict(wind=20,wait=70),2,'以東400 m'),
 'tracking':('追蹤台',2,dict(height=600,speed=7.56),1,'7.56 km/s'),
 'crewSeal':('通話檢查',1,dict(distance=400,limit=.2),1,'2.67 ms'),
 'crewWindow':('返回艙剖面',1,dict(height=600,goal=2500),1,'2663 km'),
 'studyThrust':('發射場',2,dict(mass=400,thrust=5000),2,'2.70 m/s²'),
 'recovery':('回收腳',1,dict(wind=30,lean=10),1,'4.017 m')
}

def inspect(p):
    settle(p)
    visible_controls(p)
    bad=p.evaluate("""()=>{
      let failed=[];
      const a=document.querySelector('.port-bench');
      if(a.scrollWidth>a.clientWidth+1)failed.push('overflow');
      for(const el of a.querySelectorAll('button,select,summary,input')){
        const r=el.getBoundingClientRect();
        if(!r.width||!r.height)continue;
        if(r.width<43.9||r.height<43.9||el.scrollWidth>el.clientWidth+2)
          failed.push([el.innerText||el.dataset.kse,r.width,r.height,el.scrollWidth]);
      }
      return failed;
    }""")
    assert not bad,bad

def trial(p,task,dest):
    title,wrong,settings,right,value=TASKS[task]
    if task in ['weather','tracking']:
        press(p,f'[data-desk="{task}"]')
    p.locator(PANEL+'[data-operation="'+task+'"]').wait_for()
    inspect(p)
    save(p,dest,task)
    out=[]
    for i,choice in enumerate([wrong,right]):
        if i:
            if task=='tracking':press(p,key('height-source'))
            for k,v in settings.items():set_value(p,k,v)
        result=p.locator(key('result')).inner_text()
        if i:assert value in result,(task,result)
        verdict=predict(p,choice,bool(i),'猜中了' if i else '原先猜')
        out.append(dict(result=result,verdict=verdict))
    history=p.locator(key('history'))
    assert history.locator('article').count()==2,task
    history.scroll_into_view_if_needed()
    inspect(p)
    save(p,dest,task+'-comparison')
    print('PASS',title,out[0]['result'],'→',out[1]['result'])
    return out

def ground(p,dest):
    readings={}
    for i,device in enumerate(STOPS):
        follow(p)
        check_arrival(p,'spaceport',i)
        save(p,dest,'ground-'+str(i))
        assert p.locator(USE).get_attribute('data-equipment')==device,(i,p.locator(USE).inner_text())
        if i==5:break
        original=pose(p)
        act(p,'e')
        p.locator(PANEL).wait_for()
        readings[device]=trial(p,device,dest)
        if i==0:
            for desk in ['weather','tracking']:
                readings[desk]=trial(p,desk,dest)
            press(p,'[data-desk="missionBoard"]')
            assert p.locator(key('history')+' article').count()==2
            press(p,key('log'))
            assert '任務控制室 · 航線台' in p.locator('.kse-log').inner_text()
            save(p,dest,'ground-log')
            press(p,key('back'))
            p.keyboard.press('Escape')
        elif i==2:
            act(p,'e')
        else:
            press(p,'.port-head button')
        p.locator(PANEL).wait_for(state='detached')
        settle(p)
        assert original==pose(p),(original,pose(p))
    return readings

def sample(p,dest,name):
    press(p,'#flight-info')
    press(p,'#flight-journal summary')
    press(p,'#flight-sample')
    log=p.locator('#flight-journal').inner_text()
    assert '已記下' in log,log
    save(p,dest,name)
    press(p,'#flight-close')
    return log

def visit(browser,url,width,dest):
    errors=[]
    p=new_page(browser,url,width,errors,2 if width==390 else 1,flight.MONITOR,
               height=844 if width==390 else 720 if width<600 else 900)
    from learner_desks import full_panel
    full_panel(p)
    steps=[]
    report=dict(url=p.url,browser=browser.version,viewport=p.viewport_size,
      touch=width<600,physicalDevice=None,errors=errors,steps=steps)
    seen=0
    def measure(tag):
        nonlocal seen
        p.wait_for_load_state('networkidle')
        settle(p)
        rows=p.evaluate("""()=>[...performance.getEntriesByType('navigation'), ...performance.getEntriesByType('resource')]
          .filter(e=>e.name.startsWith('http')).map(e=>({url:e.name,
           encoded:e.encodedBodySize,decoded:e.decodedBodySize,transfer:e.transferSize}))""")
        delta=rows[seen:]
        seen=len(rows)
        got=[r for r in delta if r['transfer']>0]
        assert all(r['encoded']>0 for r in got),got
        stats=dict(step=tag,requests=len(got),encoded=sum(r['encoded'] for r in got),
                   decoded=sum(r['decoded'] for r in got),cached=len(delta)-len(got))
        print(width,stats)
        steps.append(dict(**stats,files=delta))
        return stats
    try:
        report['version']=p.locator('#island-version').get_attribute('href')
        first=measure('cold-plaza')
        choose(p,'spaceport','spaceport')
        view(p)
        port=measure('spaceport')
        assert not any('/flight/' in f['url'] for step in steps for f in step['files'])
        report['tasks']=ground(p,dest)
        labs=measure('all-seven-bench-tasks')
        flight.launch(p,True)
        press(p,'#flight-mode')
        sample(p,dest,'sample-at-ready')
        flight.jump(p,57)
        log=sample(p,dest,'sample-at-dock')
        assert '400 km' in log and '0.000 km/s' in log,log
        assert all(t[0] in log for t in TASKS.values()),log
        report['log']=log
        board=measure('through-dock')
        for k,cap in [('encoded',96*1024),('decoded',320*1024)]:
            report[k]=sum(r[k] for r in [port,labs,board])
            assert report[k]<=cap,(k,report[k])
        assert first['encoded']<=896*1024,first
        press(p,'#flight-station')
        p.locator(deck.DECK).wait_for()
        press(p,deck.ACTION)
        press(p,key('log'))
        assert all(t[0] in p.locator('.kse-log').inner_text() for t in TASKS.values())
        save(p,dest,'shared-log')
        deck_entry=measure('dock-to-open-log')
        assert deck_entry['encoded']<=96*1024 and deck_entry['decoded']<=320*1024
        press(p,deck.CLOSE)
        press(p,deck.EXIT)
        flight.at(p,'docked')
        press(p,'#flight-back')
        press(p,'#flight-back')
        ready(p,'spaceport')
        save(p,dest,'tower-return')
        assert not errors,errors
        print('PASS cold ground + exercises + flight',report['encoded'],report['decoded'])
        report['status']='PASS'
    except Exception:
        print('ERRORS',errors,p.locator(PANEL).all_text_contents()[0][:100] if p.locator(PANEL).count() else 'panel absent')
        save(p,dest,'ground-error')
        report['status']='FAIL'
        raise
    finally:
        flight.record(dest/f'{width}-ground.json',report)
        p.context.close()

if __name__=='__main__':
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--url')
    ap.add_argument('--out',type=Path,required=True)
    ap.add_argument('--width',type=int,default=390)
    args=ap.parse_args()
    with (nullcontext(args.url) if args.url else server()) as site,sync_playwright() as pw:
        with pw.chromium.launch(executable_path=shutil.which('chromium'),
             args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']) as browser:
            visit(browser,site,args.width,args.out)
