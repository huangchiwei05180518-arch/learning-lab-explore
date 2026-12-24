"""Single public 320x568 stationary dock visual inspection; reader controls only."""
import argparse,shutil
from pathlib import Path
from browser import new_page,sync_playwright,settle
from campus import press,save
from campus_recheck import ready
import flight,station_deck as deck
def run(b,url,dest):
    errors=[];p=new_page(b,url+'?place=spaceport',320,errors,1,flight.MONITOR,height=568)
    r={'url':p.url,'viewport':p.viewport_size,'errors':errors,'physicalDevice':None}
    try:
        r['version']=p.locator('#island-version').get_attribute('href')
        ready(p,'spaceport');flight.launch(p)
        # Existing stationary stop shortcut from the visitor menu; no flight model testing.
        flight.jump(p,57);flight.at(p,'docked')
        if '艙內第一人稱' in p.locator('#flight-mode').inner_text():press(p,'#flight-mode')
        p.wait_for_function("document.querySelector('#flight-mode').innerText.includes('切換外觀')")
        settle(p);save(p,dest,'docked-firstperson')
        r['statusTexts']=p.locator('#mission').inner_text()
        r['hit']=p.locator('#mission').evaluate("""e=>{const a=[...e.querySelectorAll('button')].filter(n=>n.getClientRects().length);
          return a.map(n=>{const q=n.getBoundingClientRect(),h=document.elementFromPoint(q.x+q.width/2,q.y+q.height/2);
          return {text:n.innerText,rect:q.toJSON(),hit:n.contains(h)}})}""")
        r['overflow']=p.evaluate("document.documentElement.scrollWidth>innerWidth+1")
        assert not r['overflow'] and all(row['hit'] for row in r['hit'])
        assert p.locator('#flight-station').is_visible()
        press(p,'#flight-station');p.locator(deck.DECK).wait_for();press(p,deck.EXIT);flight.at(p,'docked')
        assert '切換外觀' in p.locator('#flight-mode').inner_text()
        save(p,dest,'docked-restored')
        assert not errors,errors;r['status']='PASS'
    except Exception as e:
        r['status']='FAIL';r['reason']=str(e);save(p,dest,'error');raise
    finally:
        flight.record(dest/'320-dock-reader.json',r);p.context.close()
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--url',required=True);p.add_argument('--out',required=True,type=Path);a=p.parse_args()
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']) as b:run(b,a.url,a.out)
