"""Try the map, rooms and passport actions in a fresh browser. No progress writes."""
import argparse
from contextlib import nullcontext
import datetime
import json
import shutil
from pathlib import Path
from browser import server,new_page,sync_playwright,settle,pose,follow,act,plaza
from campus import press,view
from crossings import INSTRUMENT

MAP='#city-map'
KEY='#learning-lights'
STATUS=KEY+' summary'
FIRE='#fire-challenge[open]'


def run(b,url,w,args):
    dest=args.out/str(w)
    dest.mkdir(exist_ok=True,parents=True)
    errors=[];touch=w<600
    steps=[];traffic=[]
    p=new_page(b,url,w,errors,2 if touch else 1,INSTRUMENT,height={390:844,320:568}.get(w,900))
    p.set_default_timeout(58000)
    src=p.locator('#island-version').get_attribute('href')
    if args.source:assert src.endswith(args.source)
    data=dict(url=p.url,source=src,width=w,physical=False,touch=touch,dpr=2 if touch else 1,software=args.software,
       steps=steps,traffic=traffic,browser=b.version,errors=errors,fixture=False,utc=datetime.datetime.now(datetime.timezone.utc).isoformat())
    seen=0
    def weight(phase):
        nonlocal seen
        p.wait_for_load_state('networkidle')
        files=p.evaluate("""()=>[...performance.getEntriesByType('navigation'),
          ...performance.getEntriesByType('resource')].filter(e=>e.name.startsWith('http'))
          .map(e=>({url:e.name,encoded:e.encodedBodySize,decoded:e.decodedBodySize,transfer:e.transferSize}))""")
        part=files[seen:];seen=len(files)
        fresh=[x for x in part if x['transfer']]
        body=sum(x['encoded'] for x in fresh)
        traffic.append(dict(phase=phase,encoded=body,decoded=sum(x['decoded'] for x in fresh),requests=len(fresh),files=part))
        print(w,phase,body,len(fresh),flush=True)
        assert body<(896 if phase=='plaza' else 96)*1024
    def capture(tag,n,marks,fire='0'):
        settle(p)
        v=p.evaluate("""()=>{
            const first=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
            const key=first('#learning-lights');
            const bad=[];
            for(const el of [key,first('#city-map'),...all('#learning-lights summary,#learning-lights button,#city-map-content [data-place-id]')]){
              if(!el.getClientRects().length)continue;
              const r=el.getBoundingClientRect();
              if(!r.width||!r.height)continue;
              if(r.left<-.5||r.right>innerWidth+.5||el.scrollWidth>el.clientWidth+2||
                (el.closest('#learning-lights')&&r.height<43.9))bad.push([el.textContent.slice(0,20),r.width,r.height,el.scrollWidth,el.clientWidth]);
            }
            const label='#city-map-content [data-place-id]';
            const directory=Object.fromEntries(all(label).filter(el=>el.hasAttribute('data-lamp')).map(el=>[el.dataset.placeId,
              {signal:el.dataset.lamp,visited:el.hasAttribute('data-visited'),hint:el.getAttribute('aria-description')}]));
            const rows=all('#learning-lights button').map(el=>({signal:el.dataset.lamp,name:el.querySelector('b').textContent,value:el.querySelector('span').textContent,hint:el.querySelector('small').textContent}));
            const mini=first('#nearby-map');
            return {url:location.href,summary:key.querySelector('summary').textContent,folded:!key.open,
              earned:JSON.parse(localStorage.getItem('knowledge-island:learned:1')||'[]'),bad,directory,rows,
              viewport:[innerWidth,innerHeight],overflow:document.documentElement.scrollWidth-innerWidth,
              near:mini?.getAttribute('aria-label'),count:all(label).length};
        }""")
        steps.append(dict(tag=tag,**v))
        p.screenshot(path=dest/(tag+'.png'),scale='css')
        print(w,tag,v['summary'],v['earned'],v['bad'],flush=True)
        assert not v['bad'] and v['overflow']<2 and len(v['rows'])==15 and len(v['directory'])==12
        assert str(n)+' / 15' in v['summary'] and sum(t['signal']=='2' for t in v['rows'])==n
        assert set(v['earned'])==set(marks)
        assert v['directory']['aviation-terminal']['signal']=='0'
        assert v['directory']['ecosystem-alpine']['signal']=='0'
        assert v['directory']['ecosystem-coast']['signal']=='0'
        assert v['directory']['fire-station']['signal']==fire
        assert v['directory']['observatory']['signal']=='0'
        assert [r['name'] for r in v['rows']].count('星空觀測')==1
        return v
    def open_map():
        press(p,'#city-map-toggle')
        p.locator(MAP).wait_for()
    def fold():
        press(p,STATUS)
    def jump(title):
        sel=KEY+' button:has(b:text-is("'+title+'"))'
        button=p.locator(sel)
        button.evaluate("n=>n.scrollIntoView({block:'center',behavior:'instant'})")
        settle(p)
        assert button.evaluate("""b=>{const r=b.getBoundingClientRect();
         return b.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));}""")
        press(p,sel)
        p.locator(MAP).wait_for(state='hidden')
        p.wait_for_function("document.getElementById('street-load').hidden")
        view(p)
    complete=['city-museum-ribbon']
    try:
        weight('plaza')
        open_map()
        assert capture('map',0,[])['folded']
        fold()
        d=capture('dark',0,[])
        assert all(not row['visited'] for row in d['directory'].values())
        if w==390:
            for x,y in [(844,390),(568,320),(390,844)]:
                p.set_viewport_size(dict(width=x,height=y))
                capture('turn-'+str(x),0,[])
                pos=p.locator(MAP).evaluate("""el=>{
                    const r=el.getBoundingClientRect(),q=el.querySelector('summary').getBoundingClientRect();
                    return [r.top,r.bottom,q.top,q.bottom,innerHeight];
                }""")
                assert pos[0]>=-1 and pos[1]<=y+1 and pos[2]>=pos[0] and pos[3]<=pos[1],pos
        jump('博物館')
        p.locator('#near-action').wait_for()
        v=capture('arrive',0,[])
        assert v['directory']['museum']['visited'] and v['directory']['museum']['signal']=='0'
        press(p,'#near-action')
        trace='.ribbon-trace-action:visible'
        p.locator(trace).wait_for()
        for tag,target,marks in [('half','相對側',[]),('done','回到起點',complete)]:
            press(p,trace)
            p.locator('.ribbon-trace-status').filter(has_text=target).wait_for()
            result=capture(tag,len(marks),marks)
            assert result['directory']['museum']['signal']==('2' if marks else '0')
        press(p,'#close-exhibit')
        press(p,'#return-to-entry')
        p.locator('#return-to-entry').wait_for(state='hidden')
        capture('outside',1,complete)
        weight('museum')
        open_map()
        assert not capture('earned',1,complete)['folded']
        if w==390:
            jump('消防職業體驗')
            p.locator('#building-visit').wait_for()
            follow(p)
            p.locator('#building-use[data-equipment=studyIntake]').wait_for()
            act(p,'e')
            p.locator(FIRE).wait_for()
            capture('fire',1,complete)
            def step(name,val=None):
                press(p,FIRE+' [data-do="'+name+'"]'+('' if val is None else '[data-value="'+val+'"]'))
            for k in 'LOWU':step('pick',k)
            p.locator(FIRE+'[data-page=handed]').wait_for()
            complete.append('fire-intake')
            v=capture('dispatch',1,complete,'1')
            assert v['directory']['fire-station']['visited']
            step('orders')
            for k in ['A-2','B-2','C-1']:step('order',k)
            step('submit')
            p.locator(FIRE+'[data-page=result]').wait_for()
            capture('over',1,complete,'1')
            step('retry')
            for k in ['A-2','B-2','C-2']:step('order',k)
            step('submit')
            p.locator(FIRE+'[data-page=result]').wait_for()
            complete.append('fire-orders')
            capture('balanced',1,complete,'1')
            step('start-wind')
            for port,dose in [(2,1),(5,2),(1,1)]:
                step('port',str(port))
                if dose==2:step('dose','2')
                step('send-flag')
                p.locator(FIRE+' [data-do="send-flag"]:enabled,'+FIRE+' [data-do="restart-flag"]').wait_for()
            complete.append('fire-flag')
            capture('wind',2,complete,'2')
            step('close')
            p.locator(FIRE).wait_for(state='detached')
            weight('fire')
            open_map()
            p.locator(KEY+' button:has(b:text-is("消防職業體驗"))').evaluate("n=>n.scrollIntoView({block:'center',behavior:'instant'})")
            capture('two',2,complete,'2')
            jump('消防職業體驗')
            p.locator('#nearby-map[data-id=fire-station][data-lamp="2"]').wait_for()
            capture('forecourt',2,complete,'2')
            press(p,'#nearby-map')
            p.locator('#nearby-map[aria-expanded=true]').wait_for()
            capture('inset',2,complete,'2')
            assert p.locator('#nearby-map rect[data-building=fire-station]').get_attribute('data-lamp')=='2'
            press(p,'#nearby-map')
            open_map()
        count=2 if w==390 else 1
        fire='2' if w==390 else '0'
        fold()
        press(p,'#city-map-close')
        plaza(p)
        capture('return',count,complete,fire)
        weight('return')
        records=p.evaluate('crossings')
        data['peak']=max(records,key=lambda t:t['total'])
        (dest/'events.json').write_text(json.dumps(records,ensure_ascii=False))
        assert data['peak']['total']<=24*1024**2
        p.reload(wait_until='networkidle')
        p.wait_for_function("document.querySelector('#learning-lights')")
        assert p.locator('#island-version').get_attribute('href')==src
        open_map()
        assert capture('persist',count,complete,fire)['folded']
        fold()
        capture('reopen',count,complete,fire)
        assert not errors,errors
        data['passed']=True
    except Exception:
        p.screenshot(path=dest/'failure.png',scale='css')
        raise
    finally:
        (dest/'walk.json').write_text(json.dumps(data,ensure_ascii=False,indent=2))
        p.context.close()

if __name__=='__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('--url')
    ap.add_argument('--out',type=Path,required=True)
    ap.add_argument('--source')
    ap.add_argument('--width',nargs='+',type=int,default=[390,1280,320])
    ap.add_argument('--software',action='store_true')
    args=ap.parse_args()
    flags=['--disable-webgl'] if args.software else ['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']
    with (nullcontext(args.url) if args.url else server()) as url,sync_playwright() as pw, \
            pw.chromium.launch(executable_path=shutil.which('chromium'),args=flags) as b:
        for width in args.width:
            run(b,url,width,args)
