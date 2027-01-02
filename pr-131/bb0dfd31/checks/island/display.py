"""Display modes and startup. Use --wait only for the separate slow-link check."""
import argparse,shutil
from contextlib import nullcontext
from pathlib import Path
from browser import new_page,server,settle,sync_playwright,choose as jump_to,act
from campus import press,save,view
from campus_recheck import ready
import flight,station_deck as deck

INIT="""
window.stages=[];
document.addEventListener('island-stage',e=>stages.push([e.detail,performance.now()]));
"""
DIALOG='.island-display[open]'
FPS='#island-fps'
USER='.island-tools [data-display]'
BROWSER="""()=>{
 const r=el=>el.getBoundingClientRect();
 const canvas=document.querySelector('#world'),badge=document.querySelector('#island-fps');
 const sheets=[...performance.getEntriesByType('resource')].filter(r=>r.name.includes('display-tools.js'));
 return {buffer:canvas.width,css:r(canvas).width,fps:badge.textContent,quality:badge.dataset.quality,
      ratio:r(canvas).width?canvas.width/r(canvas).width:null,large:document.documentElement.hasAttribute('data-large-hud'),
      hud:parseFloat(getComputedStyle(document.querySelector('#city-map-toggle')).fontSize),
      menu:sheets.map(n=>[n.name,n.encodedBodySize]),overflow:document.documentElement.scrollWidth-innerWidth,
      cls:window.live?.cls};
}"""
HITS="""list=>{
 const issues=[],rects=[];
 for(const el of document.querySelectorAll(list)){
   const a=el.getBoundingClientRect();
   if(!a.height||!a.width)continue;
   const name=el.id||el.textContent.trim()||el.getAttribute('aria-label');
   if(a.x<-.5||a.right>innerWidth+1||el.scrollWidth>el.clientWidth+1||
       a.height<43.9||a.width<43.9)issues.push([name,a.toJSON()]);
   const hit=document.elementFromPoint(a.x+a.width/2,a.y+a.height/2);
   if(!el.contains(hit))issues.push([name,'covered',hit?.id]);
   for(const [other,b] of rects)if(Math.min(b.right,a.right)-Math.max(a.left,b.left)>1&&
     Math.min(b.bottom,a.bottom)-Math.max(a.top,b.top)>1)issues.push([name,other,'overlap']);
   rects.push([name,a]);
 }
 return issues;
}"""
HEAD='.island-tools button'
STREET='.city-hud button,.viewer-bottom button,#scene-fullscreen,#plaza'
INTRO='.island-display button,.island-display label'


def run(browser,url,w,out,trip,delay,studies):
    out.mkdir(parents=True,exist_ok=True)
    errors=[]
    p=new_page(browser,url,w,errors,2 if w==390 else 1,INIT,height={390:844,320:568}.get(w,820))
    p.set_default_timeout(45000)
    data=dict(width=w,physical=False,browser=browser.version,url=p.url,errors=errors,
              source=p.locator('#island-version').get_attribute('href'))
    def snap(tag,checks=None):
        settle(p);save(p,out,tag)
        s=data[tag]=p.evaluate(BROWSER)
        print(w,tag,s['buffer'],s['quality'] if 'quality' in s else '-',s['fps'],flush=True)
        assert s['overflow']<=1,s
        if checks:
            bad=p.evaluate(HITS,checks)
            assert not bad,(tag,bad)
        return s
    def choose(name):
        sel=DIALOG+' input['+('name' if name in ('fps','large') else 'value')+'="'+name+'"]'
        if w<600:p.locator(sel).tap()
        else:p.locator(sel).focus();p.keyboard.press('Space')
        assert p.locator(sel).is_checked()
    def close():
        press(p,DIALOG+' button')
        p.locator(DIALOG).wait_for(state='detached')
    try:
        p.locator('#walk').wait_for()
        data['phases']=p.evaluate('stages')
        assert [s[0] for s in data['phases']]==['準備建築與街道…','準備交通…','']
        assert not p.locator('dialog[open]').count()
        p.locator('#island-startup').wait_for(state='hidden')
        assert '暖身' not in p.locator('.island-intro').inner_text()
        first=snap('first',HEAD)
        assert first['cls']<.01,first
        for sel in ['#walk','#city-map-toggle','#port-shortcut']:
            rect=p.locator(sel).bounding_box()
            assert rect['y']+rect['height']<=p.viewport_size['height']+1,(sel,rect)
        assert not first['menu'] and not first['large'] and p.locator(FPS).is_hidden()
        if delay:
            pending=[]
            p.route('**/city/{walk,walk.min}.js*',lambda route:pending.append(route))
            p.reload(wait_until='domcontentloaded')
            p.locator('#island-startup b:has-text("準備建築與街道")').wait_for()
            p.wait_for_function('document.querySelector("#island-stops a")')
            assert pending
            p.evaluate('document.fonts.ready')
            start=p.locator('#viewer').bounding_box()
            snap('waiting','#island-startup button')
            for option in ['400','100']:
                press(p,'#island-startup button:has-text("'+option+'")')
                assert '卡門線 100' in p.locator('#warmup').inner_text()
            snap('answered')
            pending.pop().continue_()
            p.locator('#world').wait_for()
            p.locator('#island-startup').wait_for(state='hidden')
            end=p.locator('#viewer').bounding_box()
            data['controlledDelay']=[start,end]
            assert abs(start['y']-end['y'])<1
            return
        press(p,USER);p.locator(DIALOG).wait_for()
        choose('light');choose('large');choose('fps')
        snap('controls',INTRO)
        close()
        p.wait_for_function("document.querySelector('#island-fps').dataset.quality==='light'")
        light=snap('light',HEAD)
        assert light['buffer']<first['buffer'] and light['large'] and light['hud']>first['hud']
        assert len(light['menu'])==1
        light['badgeHits']=p.evaluate("""()=>{
            const b=document.querySelector('#island-fps').getBoundingClientRect();
            return [...document.querySelectorAll('#viewer button,.location')].filter(el=>{
                const a=el.getBoundingClientRect();
                return Math.min(a.right,b.right)>Math.max(a.left,b.left)
                   && Math.min(a.bottom,b.bottom)>Math.max(a.top,b.top);
            }).map(e=>e.id||e.innerText);
        }""")
        assert not light['badgeHits'],light['badgeHits']
        press(p,'#city-map-toggle')
        snap('map','#city-map .city-drawer-head button')
        press(p,'#city-map [data-display]')
        choose('eco')
        snap('eco',INTRO)
        close()
        press(p,'#city-map-close')
        p.reload(wait_until='domcontentloaded')
        p.locator('#walk').wait_for()
        assert p.locator(FPS).is_visible()
        press(p,'#walk');view(p)
        street=snap('street',STREET)
        assert street['large'] and street['quality']=='light'
        p.locator('#world').focus();p.keyboard.down('ArrowRight')
        try:
            # Capture the actual sample when it appears. A software GPU can
            # spend more than one idle timeout capturing a desktop screenshot.
            rate=p.wait_for_function("""()=>{
                const fps=parseInt(document.querySelector('#island-fps').textContent);
                return fps>0&&fps;
            }""").json_value()
            data['movingFps']=rate
            assert 0<rate<=31
            snap('moving',STREET)
        finally:p.keyboard.up('ArrowRight')
        p.wait_for_function("document.querySelector('#island-fps').textContent==='0 FPS'")
        snap('rest')
        press(p,'#plaza')
        if trip:
            press(p,'#port-shortcut');ready(p,'spaceport');view(p)
            snap('spaceport',STREET)
            flight.launch(p);press(p,'#flight-mode')
            p.wait_for_function("performance.getEntriesByName('island:flight').at(-1)?.detail.cockpit===1")
            flight.jump(p,12)
            snap('cloud');flight.hit_check(p)
            flight.jump(p,57)
            press(p,'#flight-station');p.locator(deck.DECK).wait_for()
            snap('deck');deck.check_controls(p)
            press(p,deck.ACTION);p.locator('[data-kse=run]').wait_for()
            press(p,'[data-pick="1"]');press(p,'[data-kse=run]');snap('pressure')
            press(p,deck.CLOSE);press(p,deck.EXIT)
            flight.at(p,'docked');press(p,'#plaza')
            p.locator('#mission').wait_for(state='detached')
        if studies:
            import observatory as sky
            jump_to(p,'observatory','sky');ready(p,'sky');view(p)
            act(p,'e');sky.stage(p)
            p.locator('#sky-site').select_option('greenwich')
            sky.date(p,'2026-12-15T21:00')
            press(p,'#sky-north')
            sky.stage(p)
            data['sky']=sky.sky_frame(p)
            snap('telescope')
            sky.phase_lesson(p,out,'greenwich')
            press(p,'.city-study-return')
            press(p,'#plaza')
            jump_to(p,'hospital','clinic');view(p)
            act(p,'e')
            def body_ready():
                p.locator('.city-study-controls [role=status]:visible').filter(has_text='拖曳').first.wait_for()
                assert p.locator('.city-body-stage').get_attribute('data-renderer')=='webgl'
            body_ready()
            press(p,'.city-study-controls button:has-text("跟著血液走一圈")')
            body_ready()
            press(p,'.city-study-controls button:has-text("看血流方向")')
            p.wait_for_function("/^[1-9]\\d* FPS$/.test(document.querySelector('#island-fps').textContent)")
            snap('circulation')
            p.locator('.city-study-controls button:has-text("重看血流方向")').wait_for()
            press(p,'.city-study-controls button:has-text("下一站")')
            snap('next-blood')
            press(p,'.city-study-return')
            press(p,'#plaza')
        p.evaluate('scrollTo(0,0)')
        press(p,USER)
        assert p.locator(DIALOG+' [value=eco]').is_checked()
        choose('auto')
        if w<600:close()
        else:p.keyboard.press('Escape')
        p.locator(DIALOG).wait_for(state='detached')
        p.wait_for_function("document.querySelector('#island-fps').dataset.quality==='full'")
        assert snap('restored')['buffer']==first['buffer']
        if w==390:
            # The auto tier should settle at the original resolution whether
            # or not this host needed a temporary drop during the turn.
            press(p,'#walk');view(p)
            p.locator('#world').focus();p.keyboard.down('ArrowRight')
            try:
                p.wait_for_function("""()=>new Promise(done=>{
                  let count=0;function sample(){if(++count>=9)done(true);else requestAnimationFrame(sample)} sample();
                })""")
                auto=snap('auto-turn')
                assert auto['buffer']<=first['buffer']
            finally:p.keyboard.up('ArrowRight')
            p.wait_for_function("document.querySelector('#island-fps').dataset.quality==='full'")
            assert snap('auto-rest')['buffer']==first['buffer']
            press(p,'#plaza')
        assert not errors,errors
    except Exception:
        save(p,out,'error');print(errors)
        raise
    finally:
        flight.record(out/f'{w}-{"delay" if delay else "display"}.json',data)
        p.context.close()


if __name__=='__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('--out',type=Path,required=True)
    ap.add_argument('--url')
    ap.add_argument('--width',type=int,default=390)
    ap.add_argument('--trip',action='store_true')
    ap.add_argument('--wait',action='store_true')
    ap.add_argument('--studies',action='store_true')
    a=ap.parse_args()
    with (nullcontext(a.url) if a.url else server()) as site,sync_playwright() as pw:
        with pw.chromium.launch(executable_path=shutil.which('chromium'),
          args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']) as b:
            run(b,site,a.width,a.out,a.trip,a.wait,a.studies)
