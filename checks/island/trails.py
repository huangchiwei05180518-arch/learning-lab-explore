"""Walk the beginner and five-station routes using published controls."""
from slit_choice import predict
from contextlib import nullcontext
from pathlib import Path
import argparse, shutil
from browser import act, follow, new_page, server, settle, sync_playwright
from campus import press, view, save
from campus_recheck import ready
from mission_labs import key
import gallery, flight, station_deck as deck


def compare_transfer(page):
    """Only the earned comparison gets a two-line hint between the top buttons."""
    panel=page.locator('#viewer.lab-active>.lesson-trail[data-result]')
    panel.wait_for(timeout=5000)
    row=panel.evaluate("""el=>{
      const selectors=['#plaza','#scene-fullscreen'];
      const [a,b]=selectors.map(s=>document.querySelector(s).getBoundingClientRect());
      const r=el.getBoundingClientRect();
      const lines=['strong','.trail-leg'].map(s=>{
        const n=el.querySelector(s),box=n.getBoundingClientRect();
        return {text:n.innerText,top:box.top,bottom:box.bottom,width:box.width};
      });
      return {text:el.innerText,goal:el.dataset.goal,lines,over:el.scrollWidth-el.clientWidth,
        margins:[r.left-a.right,b.left-r.right],bounds:[r.y,r.bottom,innerHeight]};
    }""")
    top,bottom,height=row['bounds']
    a,b=row['lines']
    assert row['goal']=='museum' and '下一站' in a['text'] and '博物館' in row['text'],row
    assert ' m' in b['text'] and '秒' in b['text'] and a['width']>32,row
    assert top>=-1 and bottom<=height and bottom-top<53 and a['bottom']<=b['top']+2,row
    assert min(row['margins'])>=3 and row['over']<=1,row
    return row


def check(b, site, w, path, cabin, *, visit=None):
    errors=visit.data['errors'] if visit else []
    p=visit.page if visit else new_page(b,site,w,errors,2 if w==390 else 1,height={320:568,390:844}.get(w,820))
    p.set_default_timeout(45000)
    path.mkdir(parents=True,exist_ok=True)
    data=dict(url=p.url,source=p.locator('#island-version').get_attribute('href'),width=w,physical=False,errors=errors)
    def retain(name):
        if visit:
            visit.shot(name)
            visit.data['steps'].append(dict(tag=name))
        else:
            save(p,path,name)
    def snap(name,active=True):
        settle(p)
        retain(name)
        result=p.evaluate("""() => {
          const panel=document.querySelector('.station-tour .trail-panel,.lesson-trail:not([hidden])');
          const bad=[];
          // The narrow gallery strip and its captions occupy adjacent rows.
          // Include the text below the viewer, not only the buttons within it.
          let clearance=null;
          if(panel?.offsetWidth&&innerWidth<=1024&&panel.closest('#viewer.at-sculpture')){
            const a=panel.getBoundingClientRect();
            for(const e of document.querySelectorAll('#walking-cue,#walk-next')){
              if(!e.offsetWidth||!e.textContent.trim())continue;
              const range=document.createRange();
              range.selectNodeContents(e);
              for(const r of range.getClientRects()){
                const gap=Math.max(r.top-a.bottom,r.left-a.right);
                clearance=Math.min(clearance??gap,gap);
                if(gap<1)bad.push([e.id,gap]);
              }
            }
          }
          for(const el of document.querySelectorAll('.lesson-trail,.trail-pin,.station-place')){
            const a=el.getBoundingClientRect();
            if(!a.height||!a.width)continue;
            if(a.left<0||a.right>innerWidth+1||el.scrollWidth>el.clientWidth+1)bad.push([el.className,a.toJSON()]);
            for(const b of document.querySelectorAll('#viewer button')){
              const r=b.getBoundingClientRect();
              if(!r.width||!r.height)continue;
              if(Math.min(r.right,a.right)-Math.max(r.left,a.left)>1 &&
                 Math.min(r.bottom,a.bottom)-Math.max(r.top,a.top)>1)bad.push([el.className,b.id||b.outerHTML.slice(0,64)]);
            }
          }
          return {bad,clearance,text:panel?.offsetWidth?panel.innerText:'',line:panel?.querySelector('.trail-map path:nth-child(2)')?.getAttribute('d'),
             distance:panel?.querySelector('.trail-leg')?.innerText,
             pin:Array.from(document.querySelectorAll('.trail-pin')).filter(x=>x.offsetWidth).map(x=>x.innerText),
             complete:document.querySelectorAll('.first-route a[data-learned]').length}
        }""")
        if visit:visit.data['steps'][-1].update(result)
        data[name]=result
        print(name,result,flush=True)
        assert not result['bad'],result
        if active:assert result.get('line') and result.get('distance'),result
        return result
    def count(n):
        p.wait_for_function("n=>document.querySelectorAll('.first-route a[data-learned]').length===n",arg=n)
    def select(i):
        press(p,'.first-route a:nth-of-type('+str(i)+')')
        view(p)
        p.locator('.lesson-trail:visible').wait_for()
    def next_leg(tag,goal,label,modal=False):
        panel=('#exhibit .lesson-transfer' if modal else '.lesson-trail')+f'[data-goal="{goal}"]'
        card=p.locator(panel)
        card.wait_for(timeout=5000)
        rect=card.evaluate("""e=>{
          const r=e.getBoundingClientRect(), hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
          return [r.x>=0&&r.right<=innerWidth+1&&r.y>=0&&r.bottom<=innerHeight+1,
                  e.scrollWidth<=e.clientWidth+1,e.contains(hit),e.innerText];
        }""")
        assert rect[0] and rect[1] and (not modal or rect[2]),rect
        assert label in rect[3] and ' m' in rect[3] and '秒' in rect[3],rect
        if modal:
            assert p.locator('.ribbon-trace-status').evaluate("""status=>{
              const parent=status.parentElement.getBoundingClientRect();
              const button=document.querySelector('.ribbon-trace-action').getBoundingClientRect();
              return status.getBoundingClientRect().bottom<=parent.bottom+1 && button.top>=parent.top-1;
            }""")
            data[tag]=dict(text=rect[3],distance=card.locator('.trail-leg').inner_text())
            retain(tag)
            if visit:visit.data['steps'][-1].update(data[tag])
        else:
            snap(tag)
            if tag.startswith('out-'):
                cue=p.locator('#walk-next').inner_text()
                assert label in cue and '往前走，或按' not in cue,cue
                data[tag]['cue']=cue
        return data[tag]['distance'].split(' m')[0].split()[-1]
    def exercise(n):
        press(p,deck.ACTION);p.locator(key('run')).wait_for()
        press(p,'[data-pick="1"]');press(p,key('run'));p.locator(key('verdict')).wait_for()
        press(p,deck.CLOSE)
        p.wait_for_function("n=>document.querySelector('.station-place-title').innerText.includes(n+' / 5')",arg=n)
        deck.check_controls(p)
    try:
        if cabin:
            press(p,'#port-shortcut');ready(p,'spaceport');view(p)
            flight.launch(p);flight.jump(p,57)
            press(p,'#flight-station');p.locator(deck.DECK).wait_for()
            snap('hatch');exercise(1)
            start=snap('next-air')
            deck.move(p,'w',1.95,w<600)
            midway=snap('walking')
            assert start['line']!=midway['line'] and start['distance']!=midway['distance']
            deck.move(p,'w',-.7,w<600);snap('air');exercise(2)
            snap('yellow');deck.move(p,'d',4.0,w<600);snap('rack');exercise(3)
            snap('leave-lab')
            deck.move(p,'a',.27,w<600);deck.move(p,'w',-6,w<600);snap('power');exercise(4)
            snap('to-window');deck.move(p,'w',-9,w<600);snap('window');exercise(5)
            snap('complete',False)
            assert not p.locator('.station-tour .trail-map').is_visible()
            assert not p.locator('.station-tour .trail-pin').is_visible()
            press(p,deck.EXIT);flight.at(p,'docked');press(p,'#plaza')
            p.locator('#mission').wait_for(state='detached')
        else:
            if visit:visit.weight('plaza')
            from learner_desks import full_panel
            full_panel(p)
            press(p,'#walk');view(p)
            p.locator('.lesson-trail:visible').wait_for()
            start=snap('start')
            if w<600:press(p,'.pad [data-key="up"]')
            else:
                p.locator('#world').focus();p.keyboard.down('w');p.wait_for_timeout(340);p.keyboard.up('w')
            p.wait_for_function("v=>document.querySelector('.lesson-trail .trail-leg').innerText!==v",arg=start['distance'])
            assert start['line']!=snap('closer')['line']
            select(1);snap('physics')
            count(0);press(p,'#near-action')
            predict(p)
            press(p,'#lab-fire');p.wait_for_function("!document.querySelector('#lab-count').innerText.startsWith('0 ')")
            press(p,'#lab-fire');snap('fired',False)
            press(p,'#lab-compare');press(p,'#lab-fill')
            count(1)
            data['transfer']=compare_transfer(p)
            leg=next_leg('compare','museum','博物館')
            press(p,'#lab-exit')
            assert leg==next_leg('exit-lab','museum','博物館')
            press(p,'#return-to-entry')
            p.locator('#return-to-entry').wait_for(state='hidden')
            settle(p)
            assert leg==next_leg('out-physics','museum','博物館')
            if visit:visit.weight('physics')
            select(2);snap('museum')
            press(p,'#near-action')
            for i,text in enumerate(['相對側','回到起點']):
                p.locator('.ribbon-trace-action:visible').wait_for()
                press(p,'.ribbon-trace-action')
                p.wait_for_function("s=>document.querySelector('.ribbon-trace-status').innerText.includes(s)",arg=text)
                count(i+1)
            leg=next_leg('boundary','power-hall','電力教學站',True)
            press(p,'#close-exhibit')
            p.locator('#exhibit').wait_for(state='hidden')
            assert leg==next_leg('exit-museum','power-hall','電力教學站')
            press(p,'#return-to-entry')
            p.locator('#return-to-entry').wait_for(state='hidden')
            settle(p)
            assert leg==next_leg('out-museum','power-hall','電力教學站')
            if visit:visit.weight('museum')
            select(3);snap('power-hall')
            for _ in range(3):follow(p)
            act(p,'e');p.locator(gallery.GRID).wait_for()
            retain('power-1')
            for i in range(2,6):
                gallery.arrive(p,gallery.GRID,f"document.querySelector('{gallery.STEP}').textContent.startsWith('{i}/5')")
            count(3);retain('fixture')
            if visit:visit.weight('power-hall')
            p.locator('.lesson-trail').wait_for(state='hidden')
            press(p,gallery.CLOSE);press(p,'#plaza')
            p.evaluate("window.scrollTo({top:0,behavior:'instant'})")
            settle(p);retain('earned')
            if visit:
                p.wait_for_function("!performance.getEntriesByName('island:residency').at(-1).detail.some(i=>i.lod==='near')")
                visit.weight('return')
                visit.peak()
            p.reload(wait_until='domcontentloaded');count(3)
            assert p.locator('.first-route [data-learned]').count()==3
        assert not errors,errors
        data['status']='PASS'
    except Exception:
        retain('error')
        raise
    finally:
        flight.record(path/f'{w}-{"station" if cabin else "beginner"}.json',data)
        if not visit:p.context.close()


if __name__=='__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('--url')
    ap.add_argument('--width',type=int,default=390)
    ap.add_argument('--station',action='store_true')
    ap.add_argument('--out',type=Path,required=True)
    a=ap.parse_args()
    with (nullcontext(a.url) if a.url else server()) as site,sync_playwright() as pw:
        with pw.chromium.launch(executable_path=shutil.which('chromium'),
            args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']) as b:
            check(b,site,a.width,a.out,a.station)
