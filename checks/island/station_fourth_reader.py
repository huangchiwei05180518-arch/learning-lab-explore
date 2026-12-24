"""Public civil science reader UI only; no trajectory, propulsion or technical simulator trials."""
import argparse, shutil
from pathlib import Path
from browser import act, check_arrival, choose, follow, new_page, pose, settle, sync_playwright, USE, visible_controls
from campus import press, save, view
from campus_recheck import ready
import flight, station_deck as deck, mission_labs as labs

def screenshot(p,dest,label):
    settle(p);save(p,dest,label)
def panel_ground(p):
    p.locator('.port-bench').wait_for()
    assert not p.evaluate("""()=>{const a=document.querySelector('.port-bench');
      return a.scrollWidth>a.clientWidth+1||Array.from(a.querySelectorAll('button,select,summary,input')).some(n=>{
        const b=n.getBoundingClientRect();return b.width&&b.height&&(b.width<43.9||b.height<43.9||n.scrollWidth>n.clientWidth+2);
      });}""")
def ground(browser,url,width,dest):
    errors=[];p=new_page(browser,url,width,errors,1,flight.MONITOR,height=844 if width==390 else 720 if width<600 else 900)
    r={'url':p.url,'viewport':p.viewport_size,'physicalDevice':None,'errors':errors}
    try:
        r['version']=p.locator('#island-version').get_attribute('href')
        choose(p,'spaceport','spaceport');view(p)
        for i,id in enumerate(['missionBoard','crewSeal','crewWindow']):
            follow(p);check_arrival(p,'spaceport',i);assert p.locator(USE).get_attribute('data-equipment')==id
            screenshot(p,dest,'ground-stop-'+str(i));before=pose(p)
            if id=='missionBoard':
                # Open the general desk, choose weather only; no launch route/trajectory/propulsion exercise.
                act(p,'e');p.locator('.port-bench').wait_for()
                press(p,'[data-desk="weather"]');p.locator('.port-bench[data-operation="weather"]').wait_for()
                panel_ground(p);assert '氣象台' in p.locator('.port-bench').inner_text()
                screenshot(p,dest,'weather-reader')
                press(p,'.port-head button')
            elif id=='crewWindow':
                act(p,'e');p.locator('.port-bench[data-operation="crewWindow"]').wait_for()
                panel_ground(p);assert '舷窗' in p.locator('.port-bench').inner_text()
                screenshot(p,dest,'window-reader')
                press(p,'.port-head button')
            else:
                continue
            p.locator('.port-bench').wait_for(state='detached');settle(p)
            assert pose(p)==before
            screenshot(p,dest,'ground-return-'+str(i))
        assert not errors,errors;r['status']='PASS'
    except Exception as e:
        r['status']='FAIL';r['reason']=str(e);screenshot(p,dest,'ground-failure');raise
    finally:
        flight.record(dest/f'{width}-ground-reader.json',r);p.context.close()

def station(browser,url,width,dest):
    errors=[];touch=width<600
    p=new_page(browser,url+'?place=spaceport',width,errors,2 if width==390 else 1,flight.MONITOR,height=844 if width==390 else 720 if touch else 900)
    r={'url':p.url,'viewport':p.viewport_size,'physicalDevice':None,'errors':errors}
    try:
        r['version']=p.locator('#island-version').get_attribute('href');ready(p,'spaceport')
        flight.launch(p);press(p,'#flight-go');flight.at(p,'ascent')
        press(p,'#flight-go');p.wait_for_function("document.querySelector('#flight-go').innerText.includes('繼續')")
        # Only visual first/external view switch; no trajectory/telemetry checks.
        labels=[]
        for i in range(2):
            before=p.locator('#flight-mode').inner_text();press(p,'#flight-mode')
            p.wait_for_function("s=>document.querySelector('#flight-mode').innerText!==s",arg=before)
            labels.append(p.locator('#flight-mode').inner_text());screenshot(p,dest,'ascent-view-'+str(i))
        assert labels[0]!=labels[1];r['viewLabels']=labels
        # The existing visitor's station shortcut proceeds directly to the stationary docking tour.
        flight.jump(p,57);flight.at(p,'docked');screenshot(p,dest,'docked-reader')
        press(p,'#flight-station');p.locator(deck.DECK).wait_for();deck.check_controls(p);screenshot(p,dest,'station-entrance')
        # Civil life-support and education exhibits; no propulsion or navigation simulation.
        def inspect_station(name):
            before=deck.pose(p);assert before['station']==name,before
            press(p,deck.ACTION);p.locator(deck.EXPERIMENT).wait_for();deck.check_controls(p)
            screenshot(p,dest,'show-'+name);press(p,deck.CLOSE);assert deck.pose(p)==before
        inspect_station('hatch')
        deck.move(p,'w',.49,touch);inspect_station('air')
        # The existing learner's microgravity demonstration and its saved comparison/log.
        r['microgravity']=bool(labs.gravity(p,dest,touch))
        deck.move(p,'a',.18,touch);deck.move(p,'w',-6.4,touch);inspect_station('power')
        deck.move(p,'w',-10.4,touch);before=deck.pose(p);assert before['room']=='observation'
        press(p,deck.ACTION);p.locator(labs.key('run')).wait_for()
        screenshot(p,dest,'observation-reader')
        # Use the existing public visual comparison; do not verify engineering calculations.
        for idx,minute in enumerate(['0','45'],1):
            p.locator(labs.key('minute')).fill(minute)
            press(p,'[data-pick="2"]');press(p,labs.key('run'))
            p.locator(labs.key('verdict')).wait_for();p.wait_for_function('n=>document.querySelectorAll("[data-kse=history] article").length===n',arg=idx)
        history=p.locator(labs.key('history'));history.scroll_into_view_if_needed()
        assert history.locator('article').count()==2
        screenshot(p,dest,'observation-photos')
        press(p,labs.key('log'));assert '微重力實驗艙' in p.locator('.kse-log').inner_text()
        screenshot(p,dest,'observation-log');press(p,labs.key('back'));press(p,deck.CLOSE)
        assert deck.pose(p)==before;r['observation']='two comparison cards; shared mission log; returned'
        press(p,deck.EXIT);flight.at(p,'docked');press(p,'#flight-back');flight.at(p,'landed');flight.return_to_pad(p)
        screenshot(p,dest,'island-return')
        assert not errors,errors;r['status']='PASS'
    except Exception as e:
        r['status']='FAIL';r['reason']=str(e);screenshot(p,dest,'station-reader-failure');raise
    finally:
        flight.record(dest/f'{width}-station-reader.json',r);p.context.close()
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--url',required=True);p.add_argument('--out',required=True,type=Path);p.add_argument('--width',type=int,required=True);p.add_argument('--visit',choices=['ground','station'],required=True);a=p.parse_args()
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']) as b:
            (ground if a.visit=='ground' else station)(b,a.url,a.width,a.out)
