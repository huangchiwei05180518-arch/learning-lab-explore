"""Street camera comparisons. Only these visual fixtures have saved progress.
The route test uses visitor actions instead. No site functions are patched.
"""
from contextlib import nullcontext
from pathlib import Path
import argparse
import json
import shutil
from urllib.parse import urljoin
from PIL import Image, ImageChops
from browser import new_page, pose, server, settle, sync_playwright
from campus import press,view
from landmarks import check_scene

CAMERAS={
    'physics':(-8,7.45,0,.23),
    'museum':(8,7.45,0,.24),
    'fire-station':(-24,43.63,0,.237),
    'police-station':(-38.17,43.96,0,.194),
    'power-hall':(5.25,40.23,3.1415926,.21),
    'spaceport':(26.01,27.96,-1.570796,.232),
    'port-door':(28.267,27.96,-1.570796,.247),
    'grid-door':(5.25,42.98,3.1415926,.268),
    'port-west':(23.8,27.96,-1.570796,.178)
}
SITES={'port-door':'spaceport','grid-door':'power-hall','port-west':'spaceport'}
KEY='knowledge-island:learned:1'
def comparison(b,url,a,w,site):
    x,z,yaw,pitch=CAMERAS[site]
    start=dict(mode='walk',room='',x=x,z=z,yaw=yaw,pitch=pitch,elevation=0,lift=0,flying=False)
    init="sessionStorage.setItem('knowledge-city-place-v1',JSON.stringify("+json.dumps(start)+"));"
    errors=[]
    class Multi:
        @staticmethod
        def new_page(**settings):
            return b.new_context(**settings).new_page()
    p=new_page(Multi,url,w,errors,2 if w<600 else 1,init,height={390:844,320:568}.get(w,900))
    p.set_default_timeout(60000)
    name=f'{w}-{site}'
    site=SITES.get(site,site)
    source=p.locator('#island-version').get_attribute('href')
    if a.source:assert source.endswith(a.source)
    states={}
    report=dict(url=p.url,width=w,browser=b.version,source=source,physical=False,software=a.software,
        touch=w<600,fixture=True,old=a.before,initial=start,scenes=states,errors=errors)
    def snap(stage):
        p.wait_for_function("document.getElementById('street-load').hidden")
        settle(p)
        here=pose(p)
        for k in ['x','z','yaw','pitch']:
            assert abs(here[k]-start[k])<.001,(name,here,start)
        path=a.out/(name+'-'+stage+'.png')
        p.screenshot(path=path,scale='css')
        stats=check_scene(p,path)
        el=p.locator('#nearby-map')
        k=p.locator('#city-map-content [data-place-id="'+site+'"]').first
        state=dict(pose=here,screenshot=path.name,stats=stats,level=k.get_attribute('data-lamp'),
               map=el.is_visible(),focus=el.get_attribute('aria-label'),mapLevel=el.get_attribute('data-lamp'))
        if not a.before:
            target={'on':'2','night-on':'2','part':'1'}.get(stage,'0')
            assert state['level']==target
            if state['map'] and p.locator('#nearby-map').get_attribute('data-id')==site:
                assert state['mapLevel']==target,(name,stage,state)
        if stage in ['on','night-on','part','reset']:
            prev=a.out/states['night-off' if stage=='night-on' else 'off']['screenshot']
            with Image.open(prev) as left, Image.open(path) as right:
                # Exclude the map, lower route card and HUD from the pixel proof.
                # The first spaceport cell is near the left edge on a narrow phone.
                roi=(round(w*.018),max(197,round(right.height*.26)),round(w*.982),round(right.height*.64))
                diff=ImageChops.difference(left.convert('RGB').crop(roi),right.convert('RGB').crop(roi))
                state['changed']=sum(diff.convert('L').histogram()[32:])
                state['roi']=roi
                state['bounds']=diff.getbbox()
                if stage!='reset':assert state['changed']>5,(site,stage,state)
                if stage=='part':assert state['changed']<states['on']['changed'],(name,state)
        states[stage]=state
        print(name,stage,state['level'],state.get('changed'),state.get('focus'),flush=True)
    def night():
        press(p,'#city-map-toggle')
        press(p,'#city-map [data-display]')
        dialog='.island-display[open]'
        p.locator(dialog).wait_for()
        press(p,dialog+' label:has(input[name=night])') if w<600 else p.locator(dialog+' input[name=night]').press('Space')
        assert p.locator(dialog+' input[name=night]').is_checked()
        press(p,dialog+' button')
        p.locator(dialog).wait_for(state='detached')
        press(p,'#city-map-close')
        p.locator('#city-map').wait_for(state='hidden')
    try:
        view(p)
        press(p,'#scene-fullscreen')
        p.locator('#scene-fullscreen[aria-pressed=true]').wait_for()
        p.wait_for_load_state('networkidle')
        snap('off')
        if not a.before:
            assert states['off']['level']=='0'
            # Use only visitor-local data in this isolated browser context.
            # A second same-origin tab exercises the native storage event.
            ids=p.evaluate("""async()=>{const {lights}=await import('./city/learning-lights.js?v=1');
              return lights.circuits.flatMap(c=>c.tasks.map(t=>t[0]));}""")
            badges=p.evaluate("""async()=>(await import('./city/challenge-labels.js?v=1')).challenges.map(g=>g.id)""")
            assert len(set(ids))==len(ids)==15+len(badges) and set(badges)<=set(ids)
            tab=p.context.new_page()
            tab.goto(urljoin(url,'city/lab-card.webp'))
            p.bring_to_front()
            def change(value,level):
                tab.evaluate("([k,v])=>localStorage.setItem(k,JSON.stringify(v))",[KEY,value])
                p.locator('#city-map-content [data-place-id="'+site+'"][data-lamp="'+str(level)+'"]').first.wait_for(state='attached')
                settle(p)
            change(ids,2)
            snap('on')
            if site in ['spaceport','fire-station']:
                change([t for t in ids if t in ('weather','fire-intake')],1)
                snap('part')
            change([],0)
            snap('reset')
            if a.night:
                night()
                snap('night-off')
                change(ids,2)
                snap('night-on')
            tab.close()
        assert not errors,errors
        report['passed']=True
    except Exception:
        p.screenshot(path=a.out/(name+'-failure.png'),scale='css')
        raise
    finally:
        (a.out/(name+'.json')).write_text(json.dumps(report,ensure_ascii=False,indent=2))
        p.context.close()

if __name__=='__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('--url')
    ap.add_argument('--source')
    ap.add_argument('--out',type=Path,required=True)
    ap.add_argument('--before',action='store_true')
    ap.add_argument('--software',action='store_true')
    ap.add_argument('--night',action='store_true')
    ap.add_argument('--width',nargs='+',type=int,default=[390])
    ap.add_argument('--places',nargs='+',choices=list(CAMERAS),default=list(CAMERAS))
    a=ap.parse_args()
    a.out.mkdir(exist_ok=True,parents=True)
    flags=['--disable-webgl'] if a.software else ['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']
    with (nullcontext(a.url) if a.url else server()) as url,sync_playwright() as pw, \
            pw.chromium.launch(executable_path=shutil.which('chromium'),args=flags) as browser:
        for w in a.width:
            for d in a.places:
                comparison(browser,url,a,w,d)
