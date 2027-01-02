"""Island line at street level. Make a ticket using the same actions as a visitor.
No injected position, ticket, direction, ride completion or resource data."""
from argparse import ArgumentParser
from contextlib import nullcontext
from datetime import datetime, timezone
import json
from pathlib import Path
import shutil

from browser import (GUIDE, act, check_arrival, new_page, pose, server, settle,
                     sync_playwright, visible_controls)
from campus import view
from crossings import INSTRUMENT, compact_trace, process_peak, transitions
from landmarks import check_scene
from metro import button, push
from shuttle import wait_area
from station import STATION, TITLE, blocked_takeoff, retired

SLIP='#rail-ticket'
DIALOG='#exhibit[open] .rail-note'
NOTE='回程往大廳月台'
HALL='rail-hall.js'
READER='rail-note.js'


def open_station(p):
    push(p,'#city-map-toggle')
    push(p,f'#city-map-content [data-place-id="{STATION}"]')
    wait_area(p,'rail')
    p.locator(GUIDE).wait_for()
    view(p)


def stop(p,i):
    old=p.locator(GUIDE).inner_text()
    act(p,'f')
    p.wait_for_function("""t=>{
      const b=document.querySelector('#building-visit');
      return !b.hidden&&![t,'停下來'].includes(b.innerText);
    }""",arg=old,timeout=120000)
    p.locator('#street-load').wait_for(state='hidden')
    view(p)
    assert p.locator(GUIDE).inner_text()!='靠近走道再試'
    check_arrival(p,STATION,i)


def tour(browser,url,root,w,version,public):
    root.mkdir(exist_ok=True,parents=True)
    errors,steps,traffic=[],[],[]
    dpr=2 if w==390 else 1
    p=new_page(browser,url,w,errors,dpr,INSTRUMENT,height={320:568,390:844}.get(w,900))
    p.set_default_timeout(80000)
    src=p.locator('#island-version').get_attribute('href')
    if version:
        assert src.endswith(version),src
    west=w==390
    choice='西側月台' if west else '體育館站'
    result=dict(utc=datetime.now(timezone.utc).isoformat(),url=p.url,source=src,browser=browser.version,
        width=w,dpr=dpr,choice=choice,physical=False,touch=w<600,renderer='SwiftShader',steps=steps,traffic=traffic,errors=errors)
    seen=0
    def network(phase):
        nonlocal seen
        p.wait_for_load_state('networkidle')
        files=p.evaluate("""()=>[...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')]
          .filter(t=>t.name.startsWith(location.origin+'/')).map(t=>({url:t.name,encoded:t.encodedBodySize,
          decoded:t.decodedBodySize,transfer:t.transferSize}))""")
        fresh=files[seen:]
        seen=len(files)
        sent=[r for r in fresh if r['transfer']]
        traffic.append(dict(phase=phase,encoded=sum(r['encoded'] for r in sent),
            decoded=sum(r['decoded'] for r in sent),requests=len(sent),files=fresh))
        if public:
            assert all(r['encoded'] for r in sent)
        return [r['url'] for r in fresh]

    def shot(tag):
        settle(p)
        target=root/(tag+'.png')
        state=p.evaluate("""()=>{
          const read=s=>{const e=document.querySelector(s);return e?.getClientRects().length?e.innerText.trim():''};
          const modal=!!document.querySelector('#exhibit[open]'), conflicts=[];
          const check=modal?'.rail-stations,.rail-trip,.rail-stamps,.rail-pick button,.rail-note input,#close-exhibit':
            '#rail-ticket,#campus-wayfinding';
          for(const el of document.querySelectorAll(check)){
            if(!el.getClientRects().length)continue;
            const r=el.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
            if(!el.contains(hit)||r.left<0||r.top<0||r.right>innerWidth+1||r.bottom>innerHeight+1||
               el.scrollWidth>el.clientWidth+1||el.tagName==='BUTTON'&&r.height<43)
              conflicts.push([el.id||el.className||el.innerText,r,hit?.id]);
          }
          return {loc:read('#location'),guide:read('#building-visit'),use:read('#building-use'),
            equip:document.querySelector('#building-use')?.dataset.equipment,hint:read('#walking-cue'),next:read('#walk-next'),
            ride:read('#rail-action'),live:read('#rail-live'),slip:read('#rail-ticket'),modal,conflicts,
            ticket:read('.rail-trip'),stamps:Array.from(document.querySelectorAll('.rail-stamps li[data-ok]'),e=>e.innerText),
            message:read('.rail-note [role=status]'),memo:document.querySelector('.rail-note input')?.value,
            overflow:document.documentElement.scrollWidth-innerWidth,ms:performance.now()};
        }""")
        state.update(pose=pose(p),tag=tag)
        steps.append(state)
        p.screenshot(path=target,scale='css')
        print(w,tag,state['loc'],state['ticket'] or state['use'] or state['ride'],state['stamps'],flush=True)
        assert not state['conflicts'] and state['overflow']<=1 and not errors,(state,errors)
        if not state['modal']:
            visible_controls(p)
            state['paint']=check_scene(p,target)
        return state

    def ticket(tag,count,device=False):
        before=pose(p)
        if device:
            act(p,'e')
        else:
            push(p,SLIP)
        p.locator(DIALOG+' input').wait_for()
        if tag=='plan':
            if west:
                push(p,'[data-station=isle-west]')
            p.locator(DIALOG+' input').fill(NOTE)
            p.locator('#close-exhibit').focus()
        panel=shot(tag)
        assert choice in panel['ticket'] and len(panel['stamps'])==count
        assert panel['memo']==NOTE and panel['pose']==before
        assert p.locator('.rail-pick').is_visible()==(tag in ('plan','printed','wall','verified'))
        push(p,'#close-exhibit')
        p.locator('#exhibit').wait_for(state='hidden')
        view(p)
        assert pose(p)==before

    try:
        view(p)
        shot('plaza')
        fresh=network('plaza')
        assert not any(x in u for x in ('station-studio.js',HALL,READER) for u in fresh)
        open_station(p)
        entry=shot('entry')
        assert TITLE in entry['loc'] and '往接駁站' in entry['use']
        fresh=network('street')
        assert any('station-studio.js' in u for u in fresh)
        assert not any(x in u for x in (HALL,READER) for u in fresh)
        for i,key in enumerate(('isleOffice','isleTicket','isleBoard','isleGate0',None,None),1):
            stop(p,i)
            if i==1:
                fresh=network('indoor')
                assert sum(HALL in u for u in fresh)==1 and not any(READER in u for u in fresh)
                if w>=600:
                    blocked_takeoff(p)
            at=shot('station-'+str(i))
            if not key:
                continue
            assert at.get('equip')==key,at
            if i==3:
                ticket('wall',1,True)
                continue
            act(p,'e')
            after=shot('device-'+str(i))
            assert after['use']!=at['use'] and after['pose']==at['pose']
            if i==1:
                ticket('plan',0,w>=600)
                fresh=network('ticket')
                assert sum(READER in u for u in fresh)==1
            elif i==2:
                assert choice in after['next']
                ticket('printed',1)
                act(p,'e')
                assert shot('collected')['slip']=='車票'
            else:
                assert '已驗票' in after['next']
                ticket('verified',2)
        assert at['ride']=='上車'
        ticket('platform',2)
        network('platform')
        for leg,target in enumerate((choice,'大廳月台')):
            button(p,'上車')
            assert p.locator('#plaza').is_hidden() and p.locator(SLIP).is_hidden()
            if west and not leg:
                a=shot('wrong-direction')
                assert '體育館站' in a['live'] and choice in a['live'] and '改方向' in a['live']
                push(p,'#rail-direction')
            seat=shot('seat-'+str(leg))
            assert target in seat['live']
            button(p,'發車')
            if not leg:
                p.wait_for_function("document.querySelector('#rail-live').innerText.includes('行駛中')")
                shot('ride')
            p.wait_for_function("document.querySelector('#rail-action').innerText==='下車'")
            assert target in p.locator('#location').inner_text()
            button(p,'下車')
            here=shot('leave-'+str(leg))
            if not leg:
                assert '票面和下車站相同' in here['hint'],here
                if west:
                    assert here['pose']['x']<at['pose']['x']-25
                else:
                    assert here['guide']=='出站去體育館'
                ticket('receipt',4)
            else:
                assert here['guide']=='沿通廊回大廳' and abs(here['pose']['x']-at['pose']['x'])<.01
        network('train')
        for i in (7,8):
            stop(p,i)
            final=shot('station-'+str(i))
        assert final['equip']=='toShuttle'
        retired(p)
        push(p,'#plaza')
        p.wait_for_function("""()=>document.querySelector('#location').innerText==='中央廣場'
          && !performance.getEntriesByName('island:residency').at(-1)?.detail.some(r=>r.lod==='near')""")
        shot('back')
        assert p.locator(SLIP).is_hidden()
        network('back')
        assert p.evaluate('performance.getEntriesByType("navigation").length===1')
        assert not any(k in f['url'] for t in traffic[4:] for f in t['files'] for k in (HALL,READER))
        marks=p.evaluate('crossings')
        transitions(marks)
        ready=[m['id'] for m in marks if m['phase']=='ready']
        assert ready==['rail'],ready
        phases=[m for m in marks if m['phase'] in ('interior-ready','interior-release')]
        assert [m['phase'] for m in phases]==['interior-ready','interior-release']*2
        assert all(m['id']=='rail/inside' for m in phases)
        assert all(m['local']==0 for m in phases[1::2])
        peak=max(marks,key=lambda m:m['total'])
        assets=p.evaluate('assets')
        assert peak['total']<=24*1024**2 and not assets.get('overlap') and not assets['maps'] and assets['maxMaps']
        assert not errors
        if public:
            assert traffic[0]['encoded']<=896*1024 and sum(t['encoded'] for t in traffic[1:])<=96*1024
        assets['linuxRendererPeakRSS']=process_peak(browser)
        summary=dict(browser=browser.version,width=w,dpr=dpr,renderer='SwiftShader',software=False,route='rail',cycles=1,
            events=len(marks),limit=24*1024**2,allocations=assets)
        (root/'marks.json').write_text(compact_trace(summary,marks))
        result.update(ready=ready,peak=peak,allocations=assets,passed=True)
        print('PASS',ready,peak['total'],flush=True)
    except Exception:
        p.screenshot(path=root/'failure.png',scale='css')
        raise
    finally:
        (root/'walk.json').write_text(json.dumps(result,ensure_ascii=False,indent=1))
        p.close()


if __name__=='__main__':
    cli=ArgumentParser()
    cli.add_argument('--captures',required=True,type=Path)
    cli.add_argument('--width',type=int,choices=[1280,390,320],default=390)
    cli.add_argument('--url')
    cli.add_argument('--source')
    args=cli.parse_args()
    flags=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--enable-precise-memory-info','--disable-dev-shm-usage']
    with (nullcontext(args.url) if args.url else server()) as base,sync_playwright() as pw:
        with pw.chromium.launch(executable_path=shutil.which('chromium'),args=flags) as browser:
            tour(browser,base,args.captures,args.width,args.source,bool(args.url))
