"""User-facing route, power decisions, earned seals and source links.

Run from repo root with Python Playwright. No clock, camera, equipment,
local storage or route injection. Network faults run in their own context.
"""
import argparse
import json
import shutil
from contextlib import nullcontext
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urljoin

from browser import new_page, server, sync_playwright, settle, plaza, pose
from campus import press, save, touch
from crossings import INSTRUMENT, process_peak
import flight
import lunar
from flight_brief import entry

TASK = '#lunar-challenge'
SNAP = """d=>{
 const root=d.querySelector('div').shadowRoot, main=root.querySelector('main'), footer=root.querySelector('footer');
 const surface=root.querySelector('canvas'), f=footer.getBoundingClientRect();
 const children=[...footer.querySelectorAll('button')].map(b=>{
    const r=b.getBoundingClientRect(),top=root.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
    return {label:b.innerText,h:r.height,live:b.contains(top),disabled:b.disabled};
 });
 const primary=[...root.querySelectorAll('.choice button,#guess,[data-do="full"],.feedback')];
 const visible=primary.every(b=>b.getBoundingClientRect().bottom<=f.top+1);
 return {page:d.dataset.page,text:main.innerText,footer:footer.innerText,buttons:children,
   visible,top:main.scrollTop,height:main.clientHeight,scroll:main.scrollHeight,bottom:f.bottom,
   overflow:Math.max(main.scrollWidth-main.clientWidth,footer.scrollWidth-footer.clientWidth),
   diagram:surface?surface.width*surface.height*4:0,
   learned:JSON.parse(localStorage.getItem('knowledge-island:learned:1')||'[]').filter(k=>k.startsWith('moon-'))};
}"""

def control(p, action, value=None):
    sel=TASK+f' button[data-do="{action}"]'
    if value is not None:
        sel+=f'[data-value="{value}"]'
    press(p,sel)


def stamp(p):
    return p.evaluate("""JSON.parse(localStorage.getItem('knowledge-island:learned:1')||'[]')
                         .filter(k=>k.startsWith('moon-'))""")


def play(p,dest,trace,measure,short=False):
    width=p.viewport_size['width']
    g=p.locator
    root=g(TASK)
    def pick(*args):
        control(p,*args)

    def snap(tag,screen,words=()):
        settle(p)
        row=root.evaluate(SNAP)
        row.update(tag=tag,screen=screen)
        trace['steps'].append(row)
        print(width,tag,row['page'],row['learned'],row['visible'],flush=True)
        save(p,dest,tag)
        assert row['page']==screen and row['overflow']<2 and row['bottom']<=p.viewport_size['height']+1,row
        assert all(v['live'] and v['h']>=43 for v in row['buttons']),row
        if tag in ('plain','setup','failed','success','quiz') and p.viewport_size['height']>=560:
            assert row['visible'],row
        assert all(word in row['text'] for word in words),row
        return row

    initial=lunar.frame(p)
    assert initial['odometer']==384400 and not initial['back']
    assert not stamp(p)
    save(p,dest,'land')
    lunar.button(p,'base')
    root.wait_for(timeout=45000)
    measure('open')
    first=snap('plain','map',['低緯平原','336 h','真實觀測','遊戲假設'])
    assert first['diagram']==940*370*4
    pick('site','ridge')
    snap('ridge','map',['48 h','20 / 28'])
    pick('site','shadow')
    snap('shadow','map',['672 h','0 / 28'])
    if not short:
        pick('info')
        sources=root.locator('main a').evaluate_all("rows=>rows.map(a=>a.href)")
        assert len(sources)==8 and all(s.startswith('https://') for s in sources)
        trace['sources']=sources
        snap('sources','info',['29.5306','1 kWh'])
        pick('return')
    pick('site','plain')
    pick('motive','光暗長短')
    pick('quiz')
    snap('quiz','quiz')
    if not short:
        pick('shade','ridge')
        pick('water','能')
        pick('check')
        snap('wrong','quiz',['查證'])
        assert not stamp(p)
    pick('shade','shadow')
    pick('water','不能')
    pick('check')
    snap('setup','setup',['選登陸點','已蓋章'])
    assert stamp(p)==['moon-base']
    field=root.locator('#guess')
    field.fill('49')
    assert root.locator('[data-do="fast"]').is_disabled()
    field.fill('40')
    pick('step')
    snap('day1','progress',['18 kWh','24 / 672','12 kWh','6 kWh'])
    if not short:
        if touch(p):
            pick('close')
        else:
            p.keyboard.press('Escape')
        root.wait_for(state='detached')
        assert g('#lunar-base').evaluate('e=>e===document.activeElement')
        assert lunar.frame(p)['t']==initial['t']
        lunar.button(p,'base')
        snap('resume','progress',['24 / 672','18 kWh'])
    if not short:
        pick('fast')
        pick('pause')
        snap('paused','progress',['已暫停'])
    pick('fast')
    root.locator('h3.warn').wait_for()
    snap('failed','progress',['第 529 小時','528–529 h','0.25 kWh','48 kWh','相差 8 kWh'])
    assert stamp(p)==['moon-base']
    pick('record')
    snap('gap','record',['528–529 h','336 h 時有 48 kWh'])
    root.locator('#sample').press('ArrowLeft')
    snap('zero','record',['527–528 h','累計未供 0，'])
    pick('return')
    pick('compare')
    assert root.locator('[data-do="fast"]').is_disabled()
    pick('panels',3)
    pick('capacity',96)
    assert root.locator('[data-do=panels][aria-pressed=true]').get_attribute('data-value')=='1'
    pick('full')
    snap('compare','setup',['只改一項'])
    pick('fast')
    root.locator('h3.good').wait_for()
    snap('success','progress',['672 h 全程供電','前次','12 kWh','96 kWh','和結果相同'])
    assert stamp(p)==['moon-base','moon-night']
    if not short:
        pick('record')
        assert root.locator('tbody tr').count()==28
        snap('complete','record',['671–672 h','336 h 時有 96 kWh'])
        pick('return')
        pick('again')
        pick('site','shadow')
        pick('capacity',192)
        pick('panels',3)
        field.fill('12')
        pick('fast')
        root.locator('h3.warn').wait_for()
        snap('no-sun','progress',['第 49 小時','48–49 h','無法補充'])
        pick('again')
        pick('site','ridge')
        pick('panels',1)
        pick('capacity',48)
        field.fill('42')
        pick('fast')
        root.locator('h3.good').wait_for()
        snap('ridge-pass','progress',['36 kWh','42 kWh','和結果相同'])
        pick('record')
        snap('nights','record',['120 h 時有 42','288 h 時有 48','456 h 時有 48','624 h 時有 48'])
        pick('return')
    pick('close')
    root.wait_for(state='detached')
    assert lunar.frame(p)['t']==initial['t']
    measure('closed')
    save(p,dest,'back-to-land')
    assert g('#lunar-base').evaluate('e=>e===document.activeElement')

def tour(browser,url,width,dest,source,mode):
    dest.mkdir(exist_ok=True,parents=True)
    err=[]
    dpr=2 if width==390 else 1
    trace=dict(url=url,utc=datetime.now(timezone.utc).isoformat(),width=width,dpr=dpr,
               browser=browser.version,physical=False,touch=width<600,steps=[],traffic=[],errors=err,mode=mode)
    p=new_page(browser,url,width,err,dpr,INSTRUMENT+flight.ATTACHMENTS,
               height={320:568,390:844}.get(width,900))
    p.set_default_timeout(56000)
    g=p.locator
    seen=0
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
            .at(-1)?.detail.map(r=>[r.id,r.total]),flightGL:flightStorage.bytes})""")
        row=dict(phase=phase,files=new,encoded=sum(r['encoded'] for r in urls),**state)
        trace['traffic'].append(row)
        print(phase,row['encoded'],state['scene'],flush=True)
        if phase=='plaza':
            assert row['encoded']<=896*1024
        if phase=='surface':
            assert not any(any(key in r['url'] for key in ('lunar-base.','challenge-room.')) for r in items)
        if phase=='open':
            assert any('lunar-base.' in r['url'] for r in new)
    try:
        trace['source']=g('#island-version').get_attribute('href')
        assert not source or trace['source'].endswith(source),trace['source']
        measure('plaza')
        entry(p,dest,trace)
        measure('spaceport')
        flight.launch(p)
        measure('board')
        flight.jump(p,61)
        measure('cupola')
        lunar.direct(p)
        measure('surface')
        assert g('#mission').get_attribute('data-view')=='3d'
        if mode=='fault':
            broken=[]
            def fail(r):
                broken.append(r.request.url)
                r.abort()
            p.route('**/lunar-base.min.js*',fail,times=1)
            lunar.button(p,'base')
            g('#lunar-base:has-text("重試")').wait_for()
            save(p,dest,'failed-import')
            assert len(broken)==1 and not stamp(p)
            trace['fault']=broken
            err[:]=[e for e in err if 'net::ERR_FAILED' not in e]
        play(p,dest,trace,measure,mode!='full')
        for legs in (trace['traffic'][1:4],trace['traffic'][4:7]):
            assert sum(t['encoded'] for t in legs)<=96*1024
            assert sum(f['decoded'] for t in legs for f in t['files'] if f['transfer'])<=320*1024
        lunar.button(p,'go')
        lunar.button(p,'back')
        flight.at(p,'return')
        assert not lunar.frame(p)
        g('#flight-speed').wait_for()
        press(p,'#flight-speed')
        press(p,'#flight-speed')
        flight.at(p,'landed')
        flight.return_to_pad(p)
        measure('pad')
        assert p.evaluate('flightStorage.bytes')==0
        plaza(p)
        measure('return')
        press(p,'.island-tools [data-passport]')
        g('[data-seal="moon-night"]').wait_for()
        text=g('[data-seal]').all_inner_texts()
        assert len(text)==2 and '選登陸點' in text[0] and '撐過月夜' in text[1],text
        trace['seals']=text
        save(p,dest,'passport')
        press(p,'.pp-close')
        assert p.evaluate('performance.getEntriesByType("navigation").length')==1
        trace['marks']=marks=p.evaluate('crossings')
        trace['peak']=max(marks,key=lambda v:v['total'])
        trace['allocations']=p.evaluate('assets')
        trace['attachments']=p.evaluate('flightStorage')
        trace['linuxRendererPeakRSS']=process_peak(browser)
        trace['diagram']=max(row['diagram'] for row in trace['steps'])
        trace['combined']=max(trace['peak']['total'],trace['traffic'][4]['scene']+trace['diagram'])
        assert trace['combined']<=flight.LIMIT and not trace['allocations'].get('overlap')
        assert trace['attachments']['closed']==[0] and not trace['allocations']['maps']
        if mode=='full':
            p.reload(wait_until='networkidle')
            press(p,'.island-tools [data-passport]')
            g('[data-seal="moon-night"]').wait_for()
            assert g('[data-seal]').all_inner_texts()==text
            save(p,dest,'reload')
        assert not err,err
        trace['passed']=True
        print('PASS',width,trace['combined'],text,flush=True)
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
    cli.add_argument('--mode',choices=['short','fault','full'],default='full')
    cli.add_argument('--width',type=int,default=390)
    args=cli.parse_args()
    with (nullcontext(args.url) if args.url else server()) as url,sync_playwright() as pw:
        with pw.chromium.launch(executable_path=shutil.which('chromium'),args=[
            '--use-angle=swiftshader','--enable-unsafe-swiftshader',
            '--enable-precise-memory-info','--disable-dev-shm-usage']) as browser:
            tour(browser,url,args.width,args.output,args.version,args.mode)
