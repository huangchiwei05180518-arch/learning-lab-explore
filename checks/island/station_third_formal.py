"""Reader acceptance: the actual public two rooms and their controls, no product edits."""
import argparse, shutil
from pathlib import Path
from browser import new_page, sync_playwright, settle
from campus import press, save
from campus_recheck import ready
import flight
import station_deck as deck
import mission_labs as labs

def visit(browser,url,width,dest):
    touch=width<600; errors=[]
    p=new_page(browser,url+'?place=spaceport',width,errors,2 if width==390 else 1,flight.MONITOR,
               height=844 if width==390 else 720 if touch else 900)
    report={'url':p.url,'viewport':p.viewport_size,'physicalDevice':None,'errors':errors}
    try:
        report['version']=p.locator('#island-version').get_attribute('href')
        ready(p,'spaceport');flight.launch(p);flight.jump(p,57)
        press(p,'#flight-station');p.locator(deck.DECK).wait_for();deck.check_controls(p)
        save(p,dest,'reader-entrance')
        report['microgravity']=labs.gravity(p,dest,touch)
        assert deck.pose(p)['room']=='microgravity'
        press(p,deck.LOOK);settle(p);save(p,dest,'reader-lab-equipment')
        deck.aim_forward(p,touch);deck.move(p,'a',.19,touch);deck.move(p,'w',-9.15,touch)
        assert deck.pose(p)['room']=='observation'
        save(p,dest,'reader-observation')
        press(p,deck.LOOK);settle(p);save(p,dest,'reader-window')
        steps=[]
        def snap(name):
            settle(p);deck.check_controls(p);save(p,dest,'reader-'+name);steps.append(name)
        report['observation']=deck.inspect(p,'observation',snap)
        report['observationShots']=steps
        press(p,deck.EXIT);flight.at(p,'docked')
        press(p,'#flight-back');flight.at(p,'landed');flight.return_to_pad(p)
        save(p,dest,'reader-earth-return')
        assert not errors,errors
        report['status']='PASS'
    except Exception as ex:
        print('FAIL', width, str(ex), errors,flush=True)
        report['status']='FAIL';report['reason']=str(ex);save(p,dest,'reader-failure');raise
    finally:
        flight.record(dest/f'{width}-reader.json',report);p.context.close()
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--url',required=True);p.add_argument('--out',required=True,type=Path);p.add_argument('--width',type=int,required=True);a=p.parse_args()
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']) as b:
            visit(b,a.url,a.width,a.out)
