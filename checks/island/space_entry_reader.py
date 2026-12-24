"""Public direct civil destinations and map/return, no technical exhibit or flight checks."""
import argparse,shutil,json
from pathlib import Path
from browser import sync_playwright,new_page,settle,choose,plaza
from campus import save,view
from campus_recheck import ready
def read_net(p):
    p.wait_for_load_state('networkidle');settle(p)
    return p.evaluate("""()=>[...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')].filter(x=>x.name.startsWith(location.origin+'/')).map(x=>({url:x.name,encoded:x.encodedBodySize,decoded:x.decodedBodySize,transfer:x.transferSize}))""")
def stats(rows):
    actual=[x for x in rows if x['transfer']>0]
    return {'requests':len(actual),'encoded':sum(x['encoded'] for x in actual),'decoded':sum(x['decoded'] for x in actual),'transfer':sum(x['transfer'] for x in actual),'cached':len(rows)-len(actual)}
def cold_menu(b,url,w,dest,place):
    errors=[];p=new_page(b,url,w,errors,2 if w==390 else 1,height={320:568,390:844}.get(w,900))
    try:
        view(p)
        a=read_net(p);block='sky' if place=='observatory' else 'spaceport'
        choose(p,place,block);brows=read_net(p)
        result={'width':w,'place':place,'physicalDevice':None,'cold':stats(a),'entryIncrement':stats(brows[len(a):]),'initialFiles':a,'entryFiles':brows[len(a):],'errors':errors}
        (dest/f'{w}-{place}-network.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
        assert not errors,errors
    finally:p.context.close()
def check(b,url,w,dest,place):
    errors=[];p=new_page(b,url+'?place='+place,w,errors,2 if w==390 else 1,height={320:568,390:844}.get(w,900))
    r={'url':p.url,'width':w,'physicalDevice':None,'errors':errors}
    block='sky' if place=='observatory' else 'spaceport';name='觀月台' if place=='observatory' else '太空中心'
    try:
        ready(p,block);view(p);p.wait_for_load_state('networkidle');settle(p)
        assert p.locator('#location').inner_text()==name and p.locator('#world').is_visible()
        r['posterRequests']=p.evaluate("""()=>performance.getEntriesByType('resource').filter(x=>x.name.includes('full-moon.')).map(x=>({url:x.name,encoded:x.encodedBodySize,transfer:x.transferSize}))""")
        assert r['posterRequests'] and all(x['url'].endswith('/city/orrery/plates/full-moon.webp') for x in r['posterRequests'])
        r['version']=p.locator('#island-version').get_attribute('href');r['directNetwork']=stats(read_net(p))
        save(p,dest,place+'-direct');plaza(p);assert p.locator('#location').inner_text()=='中央廣場'
        save(p,dest,place+'-return')
        choose(p,place,block);assert p.locator('#location').inner_text()==name and p.locator('#world').is_visible()
        save(p,dest,place+'-menu');plaza(p);assert p.locator('#location').inner_text()=='中央廣場'
        assert not errors,errors;r['status']='PASS'
    except Exception as e:
        r['status']='FAIL';r['reason']=str(e);save(p,dest,place+'-failure');raise
    finally:
        (dest/f'{w}-{place}.json').write_text(json.dumps(r,ensure_ascii=False,indent=2));p.context.close()
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--url',required=True);p.add_argument('--out',required=True,type=Path);p.add_argument('--width',type=int,required=True);a=p.parse_args()
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']) as b:
            for place in ['spaceport','observatory']:
                check(b,a.url,a.width,a.out,place);cold_menu(b,a.url,a.width,a.out,place)
