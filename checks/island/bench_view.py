"""Verify visible feedback and unoccluded controls through the actual launch and deck."""
from contextlib import nullcontext
from pathlib import Path
import argparse, shutil
from browser import act, follow, new_page, server, settle, sync_playwright
from campus import press, view, save
from campus_recheck import ready
from mission_labs import key, set_value
import flight
import station_deck as deck


def visible(p, path, name, entries):
    settle(p)
    save(p, path, name)
    result = p.evaluate("""() => {
      const $=s=>document.querySelector(s), bad=[];
      for(const el of document.querySelectorAll('.kse-toolbar button,.kse-verdict,.station-card-head button,.port-head button')){
        const r=el.getBoundingClientRect();
        if (r.y<0||r.bottom>innerHeight+1||r.left<0||r.right>innerWidth+.5||
            el.scrollWidth>el.clientWidth+1||r.height<1)bad.push([el.textContent,r.toJSON()]);
        for(const d of [2,r.height-2])if(!el.contains(document.elementFromPoint(r.x+r.width/2,r.y+d)))bad.push(el.textContent);
      }
      const pane=$('.kse-scroll');
      if(pane.scrollWidth>pane.clientWidth+1||pane.clientHeight<44)bad.push([pane.clientWidth,pane.clientHeight]);
      const output=$('.kse-verdict').getBoundingClientRect(),buttons=$('.kse-toolbar').getBoundingClientRect();
      return {bad,height:innerHeight,settings:pane.clientHeight,lastLine:output.bottom,bar:buttons.bottom,
        conclusion:$('.kse-verdict').innerText,reading:$('.kse-result').innerText};
    }""")
    print(name, result)
    entries[name]=result
    assert not result['bad'],result


def check(b, url, w, path, keep_going):
    path.mkdir(parents=True,exist_ok=True)
    errors=[]
    p=new_page(b,url+'?place=spaceport',w,errors,2 if w==390 else 1,height={320:568,390:844}.get(w,900))
    p.set_default_timeout(45000)
    touch=w<600
    data=dict(url=p.url,source=p.locator('#island-version').get_attribute('href'),width=w,physical=False,errors=errors)
    def run(name,pick=1):
        press(p,f'[data-pick="{pick}"]')
        press(p,key('run'))
        p.locator(key('verdict')).wait_for()
        visible(p,path,name,data)
    def here(label):
        settle(p)
        guide=p.locator('.station-guide').inner_text()
        state=dict(guide=guide,pose=deck.pose(p),heading=p.locator('.station-place-title').inner_text())
        print(label,state)
        save(p,path,label)
        data[label]=state
        deck.check_controls(p)
        return guide
    try:
        ready(p,'spaceport')
        view(p);follow(p);act(p,'e')
        p.locator('.port-bench').wait_for()
        run('control')
        press(p,'.port-head button')
        if not keep_going:
            assert not errors,errors
            data['status']='PASS'
            return
        # Return through the same city map; do not inject any camera pose.
        press(p,'#plaza')
        p.wait_for_function("document.querySelector('#location').innerText.includes('廣場')")
        press(p,'#port-shortcut');ready(p,'spaceport');view(p)
        flight.launch(p);flight.jump(p,57)
        press(p,'#flight-station')
        p.locator(deck.DECK).wait_for()
        here('entry')
        press(p,deck.ACTION)
        run('pressure')
        press(p,deck.CLOSE)
        assert '二氧化碳' in here('toward-air')
        deck.move(p,'w',-3.5,touch)
        assert '二氧化碳' in here('missed')
        deck.move(p,'s',-.95,touch)
        assert deck.pose(p)['station']=='air'
        press(p,deck.ACTION)
        run('filter')
        press(p,deck.CLOSE)
        assert '雙球' in here('door')
        press(p,'.station-aim')
        here('filter-front')
        deck.aim_forward(p,touch)
        deck.move(p,'d',4.05,touch)
        press(p,deck.ACTION)
        run('gravity',2)
        set_value(p,'push',1.2)
        run('pushed',0)
        press(p,key('log'));press(p,key('back'))
        visible(p,path,'restore',data)
        press(p,deck.CLOSE)
        here('three')
        press(p,deck.EXIT)
        flight.at(p,'docked')
        press(p,'#plaza')
        p.locator('#mission').wait_for(state='detached')
        assert not errors,errors
        data['status']='PASS'
    except Exception:
        save(p,path,'error')
        raise
    finally:
        flight.record(path/f'{w}-panels.json',data)
        p.context.close()


if __name__=='__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('--url')
    ap.add_argument('--width',default=390,type=int)
    ap.add_argument('--ground-only',action='store_true')
    ap.add_argument('--out',type=Path,required=True)
    a=ap.parse_args()
    with (nullcontext(a.url) if a.url else server()) as site,sync_playwright() as pw:
        with pw.chromium.launch(executable_path=shutil.which('chromium'),
            args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']) as b:
            check(b,site,a.width,a.out,not a.ground_only)
