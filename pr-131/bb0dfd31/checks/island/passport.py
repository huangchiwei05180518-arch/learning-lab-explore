"""Browser-only progress, reachable stops, wishes and explicit boarding."""
import argparse,shutil
from contextlib import nullcontext
from pathlib import Path
from browser import server,sync_playwright,new_page,settle,act
from campus import save,view,press
from campus_recheck import ready
from mission_labs import key
import flight,station_deck as deck

BOX='.island-passport[open]'
OPEN='.island-tools [data-passport]'
NOW='.pp-tabs button:first-child'
ALL='.pp-tabs button:nth-child(2)'
WISH='.pp-tabs button:nth-child(3)'
TRACK='[data-concept="tracking"]'
BOARD='[data-concept="missionBoard"]'


def run(b,site,w,dest,station):
    errors=[]
    p=new_page(b,site,w,errors,2 if w==390 else 1,height={320:568,390:844}.get(w,820))
    p.set_default_timeout(40000)
    dest.mkdir(parents=True,exist_ok=True)
    data=dict(source=p.locator('#island-version').get_attribute('href'),browser=b.version,url=p.url,
              width=w,physical=False,errors=errors)
    def snap(tag):
        settle(p);save(p,dest,tag)
        result=p.locator(BOX).evaluate("""d=>{
          const q=s=>[...d.querySelectorAll(s)],bad=[];
          for(const el of [d,...q('.pp-list,button,article')]){
            const r=el.getBoundingClientRect();
            if(!r.height)continue;
            if(r.x<0||r.right>innerWidth+1||el.scrollWidth>el.clientWidth+1||
              (el.tagName==='BUTTON'&&(r.width<43.9||r.height<43.9)))bad.push([el.innerText,r.toJSON()]);
          }
          const rows=q('article').map(el=>[el.dataset.concept,el.hasAttribute('data-earned'),
              el.querySelector('.pp-star').getAttribute('aria-pressed'),el.innerText]);
          return {bad,rows,header:q('.pp-regions button').map(e=>e.textContent)};
        }""")
        data[tag]=result
        ids=[row[0] for row in result['rows']]
        print(tag,ids,result['bad'],flush=True)
        assert not result['bad'],result['bad']
        return ids
    def open_at(sel=OPEN):
        press(p,sel);p.locator(BOX).wait_for()
    def close():
        press(p,'.pp-close')
        p.locator(BOX).wait_for(state='detached')
    try:
        p.locator('#walk').wait_for();settle(p)
        assert not p.locator(BOX).count()
        save(p,dest,'first')
        if station:
            press(p,'#port-shortcut');ready(p,'spaceport');view(p)
            flight.launch(p);flight.jump(p,57)
            press(p,'#flight-station');p.locator(deck.DECK).wait_for()
            press(p,deck.ACTION);press(p,'[data-pick="1"]');press(p,key('run'));p.locator(key('verdict')).wait_for()
            press(p,key('log'));open_at('.station-card [data-passport]')
            assert snap('aboard-retry')[0]=='hatch'
            press(p,'[data-priority=retry] .pp-go')
            p.locator('.station-card [data-pick="0"]').wait_for()
            press(p,'[data-pick="0"]');press(p,key('run'))
            p.locator('[data-kse=verdict][data-correct=true]').wait_for()
            press(p,key('log'));open_at('.station-card [data-passport]')
            now=snap('aboard')
            assert set(now)=={'air','power','microgravity','observation'},now
            press(p,ALL);snap('cabin')
            assert p.locator('[data-earned][data-concept=hatch]').count()==1
            press(p,NOW);press(p,'[data-concept="microgravity"] .pp-go')
            p.wait_for_function("document.querySelector('.station-guide').innerText.includes('雙球')")
            settle(p);save(p,dest,'personal-route')
            press(p,deck.EXIT);flight.at(p,'docked');press(p,'#plaza')
            p.locator('#mission').wait_for(state='detached')
        else:
            open_at()
            now=snap('now')
            assert 3<=len(now)<=5 and now[0]=='electron-slits' and 'tracking' not in now
            press(p,ALL);press(p,'.pp-regions button:nth-child(2)')
            ids=snap('locked')
            assert len(ids)==7 and 'tracking' in ids
            assert '航線台' in p.locator(TRACK).inner_text()
            press(p,TRACK+' .pp-star');press(p,WISH);assert snap('wish')==['tracking']
            close();p.reload(wait_until='domcontentloaded');p.locator('#walk').wait_for()
            press(p,'#city-map-toggle');open_at('#city-map [data-passport]')
            press(p,WISH);assert snap('saved')==['tracking']
            press(p,ALL);press(p,'.pp-regions button:nth-child(2)')
            press(p,BOARD+' .pp-go')
            p.locator('.port-bench[data-operation="missionBoard"]').wait_for(timeout=55000)
            assert p.locator('#building-use').get_attribute('data-equipment')=='missionBoard'
            save(p,dest,'route-arrival')
            press(p,'[data-pick="1"]');press(p,key('run'));p.locator(key('verdict')).wait_for()
            press(p,key('log'));open_at('.port-bench [data-passport]')
            after=snap('unlocked')
            assert 'tracking' in after and 'missionBoard' not in after
            press(p,ALL);snap('ground')
            assert p.locator(BOARD+'[data-earned]').count()==1
            press(p,WISH);press(p,TRACK+' .pp-star')
            assert not snap('empty')
            close();press(p,key('back'));p.locator(key('verdict')).wait_for()
            if w==390:
                press(p,key('log'));open_at('.port-bench [data-passport]')
                press(p,TRACK+' .pp-go')
                p.locator('.port-bench[data-operation="tracking"]').wait_for()
                assert p.locator('#building-use').get_attribute('data-equipment')=='missionBoard'
                save(p,dest,'same-room')
            press(p,'.port-head button');press(p,'#plaza')
            p.wait_for_function("document.querySelector('#location').innerText.includes('廣場')")
        assert not errors,errors
        data['status']='PASS'
    except Exception:
        save(p,dest,'error');print('FAIL',errors,p.locator('body').inner_text()[:150])
        raise
    finally:
        flight.record(dest/f'{w}-{"cabin" if station else "passport"}.json',data)
        p.context.close()


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--out',type=Path,required=True)
    parser.add_argument('--url')
    parser.add_argument('--width',type=int,default=390)
    parser.add_argument('--station',action='store_true')
    a=parser.parse_args()
    with (nullcontext(a.url) if a.url else server()) as site,sync_playwright() as pw:
        with pw.chromium.launch(executable_path=shutil.which('chromium'),
          args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']) as b:
            run(b,site,a.width,a.out,a.station)
