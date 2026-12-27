"""Take the museum loop from the real plaza. Exercise the local exhibits,
their controls and the return to the island without injecting trip state."""
from argparse import ArgumentParser
from contextlib import nullcontext
from datetime import datetime,timezone
import json
from pathlib import Path
import shutil

from browser import GUIDE, USE, act, new_page, pose, server, settle, sync_playwright, visible_controls
from campus import view
from crossings import INSTRUMENT, transitions, compact_trace, process_peak
from landmarks import check_scene
from metro import push
from shuttle import wait_area

ROOM_FILES=('museum-objects.js','museum-interior.js','press-rig.mjs')

def tour(browser,url,out,w,version,public,room='museum'):
    art=room=='art-gallery'
    physics=room=='physics'
    modules=(('quantum-interior.js','quantum-objects.js') if physics
             else ('art-objects.js','art-interior.js') if art else ROOM_FILES)
    out.mkdir(exist_ok=True,parents=True)
    errors,steps,traffic=[],[],[]
    dpr=2 if w==390 else 1
    p=new_page(browser,url,w,errors,dpr,INSTRUMENT,height={320:568,390:844}.get(w,900))
    p.set_default_timeout(75000)
    actual=p.locator('#island-version').get_attribute('href')
    record=dict(utc=datetime.now(timezone.utc).isoformat(),url=p.url,source=actual,browser=browser.version,
        width=w,dpr=dpr,physical=False,touch=w<600,renderer='SwiftShader',steps=steps,traffic=traffic,errors=errors)
    if version:
        assert actual.endswith(version),actual
    seen=0
    def network(tag):
        nonlocal seen
        p.wait_for_load_state('networkidle')
        files=p.evaluate("""()=>[...performance.getEntriesByType('navigation'), ...performance.getEntriesByType('resource')]
          .filter(e=>e.name.startsWith(location.origin+'/')).map(e=>({url:e.name,encoded:e.encodedBodySize,
          decoded:e.decodedBodySize,transfer:e.transferSize}))""")
        fresh=files[seen:]
        seen=len(files)
        sent=[r for r in fresh if r['transfer']]
        rows=p.evaluate("performance.getEntriesByName('island:residency').at(-1).detail.filter(r=>r.lod==='near')")
        traffic.append(dict(phase=tag,encoded=sum(r['encoded'] for r in sent),
                            decoded=sum(r['decoded'] for r in sent),requests=len(sent),files=fresh,street=rows))
        if public:
            assert all(r['encoded'] for r in sent)
        return fresh
    def shot(tag,reader=False):
        settle(p)
        target=out/(tag+'.png')
        info=p.evaluate("""()=>{
          const read=s=>{const e=document.querySelector(s);return e?.getClientRects().length?e.innerText.trim():''};
          const conflicts=[];
          for(const badge of document.querySelectorAll('.lesson-trail,.trail-pin')){
            if(!badge.getClientRects().length)continue;
            const a=badge.getBoundingClientRect();
            if(a.left<0||a.right>innerWidth+1||badge.scrollWidth>badge.clientWidth+1)conflicts.push(badge.className);
            for(const btn of document.querySelectorAll('#viewer button')){
              const b=btn.getBoundingClientRect();
              if(Math.min(b.right,a.right)>Math.max(b.left,a.left)+1&&
                 Math.min(b.bottom,a.bottom)>Math.max(b.top,a.top)+1)conflicts.push([badge.className,btn.id]);
            }
          }
          return {loc:read('#location'),guide:read('#building-visit'),use:read('#building-use'),
            action:read('#near-action'),hint:read('#walking-cue'),next:read('#walk-next'),
            trail:read('.lesson-trail'),modal:read('#exhibit-title'),conflicts,
            measure:read('#city-shadow-measurement'),edge:read('.ribbon-trace-status'),
            count:read('#lab-count'),mode:document.querySelector('[data-slit-mode][aria-pressed=true]')?.dataset.slitMode,
            overflow:document.documentElement.scrollWidth-innerWidth,t:performance.now()};
        }""")
        info.update(pose=pose(p),tag=tag)
        steps.append(info)
        p.screenshot(path=target,scale='css')
        print(w,tag,info['loc'],info['guide'],info['action'],info['use'],info['hint'],flush=True)
        assert info['overflow']<=1 and not errors,(info,errors)
        if not reader:
            visible_controls(p)
            assert not info['conflicts'],info
            if tag not in ['plaza','door','back']:
                info['paint']=check_scene(p,target)
        return info
    def device(selector):
        if w<600:
            push(p,selector)
        else:
            p.locator('#world').focus()
            p.keyboard.press('e')
            settle(p)
    def next_stop(i):
        old=p.locator(GUIDE).inner_text()
        act(p,'f')
        p.wait_for_function("""label=>{
          const b=document.querySelector('#building-visit');
          return !b.hidden&&![label,'停下來'].includes(b.innerText);
        }""",arg=old,timeout=420000 if room=='museum' and i in (6,9,12) else 120000)
        assert '靠近走道再試' not in p.locator(GUIDE).inner_text()
        p.locator('#street-load').wait_for(state='hidden')
        view(p)
        q=shot('point-'+str(i))
        assert q['pose']['room']==room and q['hint']
        return q

    try:
        view(p)
        plaza=network('plaza')
        assert not any(k in r['url'] for k in modules for r in plaza)
        shot('plaza')
        push(p,f'#markers [data-go="{room}"]')
        wait_area(p,room)
        p.locator(GUIDE).wait_for()
        view(p)
        fresh=network('entry')
        assert all(any(k in r['url'] for r in fresh) for k in modules)
        entry=shot('entry')
        if physics:
            from quantum_tour import tour_benches
            finish=tour_benches(p,w,entry,device,shot,next_stop,network)
        elif art:
            from art_tour import tour_rooms
            finish=tour_rooms(p,w,entry,device,shot,next_stop,network)
        else:
            assert '近看《迴帶》' in entry['action']
            pedestal=next_stop(1)
            assert '1F · 雕塑區' in pedestal['loc']
            device('#near-action')
            p.locator('.ribbon-trace-action').wait_for()
            assert p.locator('#exhibit-hall').inner_text()==pedestal['loc']
            for text in ('相對側','回到起點'):
                push(p,'.ribbon-trace-action')
                p.wait_for_function("t=>document.querySelector('.ribbon-trace-status').innerText.includes(t)",arg=text)
            shot('traced',True)
            push(p,'#close-exhibit')
            view(p)
            resumed=shot('resumed')
            assert resumed['pose']==pedestal['pose']
            assert '秒' in resumed['trail'] and 'm' in resumed['trail']
            network('ribbon')
            stage=next_stop(2)
            assert '1F · 光影區' in stage['loc'] and '試皮影' in stage['action']
            device('#near-action')
            slider=p.locator('#city-shadow-distance')
            slider.wait_for()
            assert slider.input_value()=='3' and p.locator('#exhibit-hall').inner_text()==stage['loc']
            slider.focus()
            if w<600:
                area=slider.bounding_box()
                p.touchscreen.tap(area['x']+8,area['y']+area['height']/2)
            else:p.keyboard.press('ArrowLeft')
            p.wait_for_function("document.querySelector('#city-shadow-measurement').innerText==='3 格'")
            shot('shadow',True)
            push(p,'#close-exhibit')
            view(p)
            assert shot('changed')['pose']==stage['pose']
            network('shadow')
            side=next_stop(3)
            rear=next_stop(4)
            assert '1F · 光影區' in side['loc'] and '1F · 雕塑區' in rear['loc']
            assert '1F · 陶藝區' in next_stop(5)['loc']
            mill=next_stop(6)
            assert '2F · 製糖工藝區' in mill['loc'] and '試壓一束甘蔗' in mill['use']
            device(USE)
            pulp=shot('pressed')
            assert '復原' in pulp['use'] and '砂糖' in pulp['hint']
            push(p,'#press-more')
            citations=p.locator('#exhibit-body .press-note a')
            citations.first.wait_for()
            assert p.locator('#exhibit-hall').inner_text()==mill['loc']
            record['links']=citations.evaluate_all('els=>els.map(e=>e.href)')
            assert len(record['links'])>=2
            assert '蔗汁' in p.locator('#exhibit-body').inner_text()
            shot('source',True)
            push(p,'#close-exhibit')
            view(p)
            assert shot('read-return')['pose']==pulp['pose']
            device(USE)
            reset=shot('reset')
            assert reset['pose']==pulp['pose']==mill['pose'] and reset['use']==mill['use']
            for k,label in enumerate(('2F · 蒸汽動力區','2F · 鐵道交通區','3F · 鯨類骨骼區','3F · 岩石礦物區','3F · 珊瑚生態區'),7):
                assert label in next_stop(k)['loc']
            finish=next_stop(12)
            assert '1F · 雕塑區' in finish['loc']
        assert finish['guide']==entry['guide']
        network('loop')
        push(p,'#return-to-entry')
        # A visible room stays resident across its own threshold.
        p.wait_for_function("""room=>performance.getEntriesByName('island:residency').at(-1)
          .detail.some(r=>r.id===room&&r.lod==='near')""",arg=room)
        view(p)
        door=shot('door')
        assert '門口外' in door['loc'] and not door['pose']['room']
        push(p,'#plaza')
        p.wait_for_function("""room=>!performance.getEntriesByName('island:residency').at(-1)
          .detail.some(r=>r.id===room)""",arg=room)
        view(p)
        network('back')
        assert shot('back')['loc']=='中央廣場'
        assert p.evaluate('performance.getEntriesByType("navigation").length===1')
        marks=p.evaluate('crossings')
        transitions(marks)
        ready=[m['id'] for m in marks if m['phase']=='ready']
        assert ready==[room],ready
        peak=max(marks,key=lambda m:m['total'])
        assets=p.evaluate('assets')
        assert peak['total']<=24*1024**2 and not assets.get('overlap') and not assets['maps'] and assets['maxMaps']
        assets['linuxRendererPeakRSS']=process_peak(browser)
        summary=dict(browser=browser.version,width=w,dpr=dpr,renderer='SwiftShader',software=False,route=room,cycles=1,
            events=len(marks),limit=24*1024**2,allocations=assets)
        (out/'marks.json').write_text(compact_trace(summary,marks))
        if public:
            assert traffic[0]['encoded']<=896*1024
            assert sum(r['encoded'] for r in traffic[1:])<=96*1024
            assert sum(r['decoded'] for r in traffic[1:])<=320*1024
        print('budget',[(r['phase'],r['encoded']) for r in traffic])
        record.update(ready=ready,peak=peak,allocations=assets,passed=True)
        print('PASS',room,w,ready,peak['total'],flush=True)
    except Exception:
        p.screenshot(path=out/'failure.png',scale='css')
        print('failed',pose(p),p.locator(GUIDE).inner_text(),errors,flush=True)
        raise
    finally:
        (out/'walk.json').write_text(json.dumps(record,ensure_ascii=False,indent=1))
        p.close()

if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    args.add_argument('out',type=Path)
    args.add_argument('--room',choices=['museum','art-gallery','physics'],default='museum')
    args.add_argument('--version')
    args.add_argument('--url')
    args.add_argument('--width',type=int,nargs='+',default=[390,320,1280])
    a=args.parse_args()
    flags=['--enable-precise-memory-info','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']
    with (nullcontext(a.url) if a.url else server()) as url,sync_playwright() as pw:
        with pw.chromium.launch(executable_path=shutil.which('chromium'),args=flags) as browser:
            for width in a.width:tour(browser,url,a.out/str(width),width,a.version,bool(a.url),a.room)
