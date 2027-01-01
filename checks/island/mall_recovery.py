"""Browser-only network fixtures. They do not alter the published site or game state."""
from pathlib import Path
from urllib.parse import urlsplit,parse_qs
from contextlib import nullcontext
import argparse,shutil
from browser import server,sync_playwright,pose,settle
from campus import press
from visit_receipt import Visit
from window_route import capture
from field_walk import at,forward

def run(v,mode):
    p=v.page
    v.shot=lambda tag:p.screenshot(path=v.dest/(tag+'.jpg'),quality=82,scale='css')
    v.data.update(fixture=mode,attempts=[],dropped=[],warnings=[])
    v.weight('plaza')
    press(p,'#scene-fullscreen')
    p.locator('#scene-fullscreen[aria-pressed=true]').wait_for()
    original=p.evaluate("performance.timeOrigin")
    attempts=v.data['attempts']
    dropped=v.data['dropped']
    pending=[]
    p.on('console',lambda m:v.data['warnings'].append(m.text) if 'District unavailable' in m.text else None)
    p.on('requestfailed',lambda r:dropped.append(r.url))
    def request(r):
        attempts.append(r.request.url)
        if mode=='cancel':pending.append(r)
        elif (mode=='once' and len(attempts)==1) or (mode=='manual' and len(attempts)<=3):
            r.abort('connectionreset')
        else:r.continue_()
    p.route('**/architecture/mall.min.js*',request)
    def go():
        press(p,'#city-map-toggle')
        press(p,'#city-map-content [data-place-id=clothing-shop]')
        p.locator('#city-map').wait_for(state='hidden')
    def notice(failed,name):
        box=p.locator('#street-load')
        box.locator('button').wait_for(state='visible' if failed else 'hidden')
        p.wait_for_function("!document.querySelector('#viewer[data-glide]')")
        settle(p)
        stats=box.evaluate("""e=>{
          const r=e.getBoundingClientRect(),b=e.querySelector('button');
          const stage=e.querySelector('span'),rect=b.getBoundingClientRect();
          return {text:stage.innerText,role:stage.getAttribute('role'),label:b.hidden?'':b.innerText,
            busy:document.querySelector('#world').ariaBusy,visible:r.height>0&&r.top>=0&&r.bottom<=innerHeight+1&&r.left>=0&&r.right<=innerWidth+1,
            accessible:b.hidden||rect.width>=44&&rect.height>=44&&b.contains(document.elementFromPoint(rect.left+rect.width/2,rect.top+rect.height/2)),
            overflow:e.scrollWidth-e.clientWidth}
        }""")
        v.shot(name)
        v.data['steps'].append(dict(tag=name,pose=pose(p),**stats))
        print(name,stats,flush=True)
        assert stats['visible'] and stats['role']=='status' and stats['overflow']<=1 and stats['accessible'],stats
        assert stats['busy']==('false' if failed else 'true')
        if failed:
            assert '商場' in stats['text'] and stats['label']=='原地重試',stats
        else:assert '服飾店' in stats['text'] and not stats['label'],stats
        return pose(p)
    go()
    if mode=='cancel':
        p.locator('#street-load.pending').wait_for()
        notice(False,'preparing')
        assert pending
        press(p,'#plaza')
        at(p)
        assert not capture(v,'left')['near']
        pending.pop().continue_()
        p.wait_for_load_state('networkidle')
        settle(p)
        assert capture(v,'late')['where']=='中央廣場'
        assert p.evaluate("!crossings.some(t=>t.phase==='ready'&&t.id==='mall')&&crossings.some(t=>t.phase==='cancel'&&t.id==='mall')")
        go()
    elif mode=='manual':
        before=notice(True,'outage')
        press(p,'#street-load button')
        assert before==notice(True,'still-offline')
        press(p,'#street-load button')
    p.locator('#building-visit').filter(has_text='進店看衣架').wait_for()
    at(p)
    assert p.evaluate('performance.timeOrigin')==original
    ready=capture(v,'recovered')
    if mode=='manual':assert pose(p)==before
    assert ready['near']==['mall'] and ready['where']=='服飾店'
    assert len(attempts)==len(set(attempts))==dict(manual=4,once=2,cancel=1)[mode],attempts
    assert dropped==attempts[:-1],dropped
    assert len(v.data['warnings'])==(2 if mode=='manual' else 0),v.data['warnings']
    for i,s in enumerate(attempts[1:],1):assert parse_qs(urlsplit(s).query)['retry']==[str(i)]
    assert forward(v,'rack')['control']=='studyShelf'
    press(p,'#plaza')
    at(p)
    assert not capture(v,'home')['near']
    v.peak()
    assert not p.evaluate('assets.overlap')
    v.data['expectedErrors']=[s for s in v.data['errors'] if s=='Failed to load resource: net::ERR_CONNECTION_RESET']
    assert len(v.data['expectedErrors'])==len(dropped)
    v.data['errors']=[s for s in v.data['errors'] if s not in v.data['expectedErrors']]
    print('PASS',mode,v.w,'requests',len(attempts),'interrupted',len(dropped))

if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--out',type=Path,required=True)
    cli.add_argument('--source')
    cli.add_argument('--width',type=int,default=390)
    cli.add_argument('--url')
    cli.add_argument('--mode',nargs='+',choices=['once','manual','cancel'],default=['once','manual','cancel'])
    args=cli.parse_args()
    args.software=False
    root=args.out
    with (nullcontext(args.url) if args.url else server()) as site,sync_playwright() as pw,\
        pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']) as b:
        for mode in args.mode:
            args.out=root/mode
            Visit(b,site,args.width,args).run(lambda v:run(v,mode))
