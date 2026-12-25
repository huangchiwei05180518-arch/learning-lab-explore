"""Sample the three interconnected control desks and the speed endpoints."""
import argparse
from contextlib import nullcontext
from pathlib import Path
import shutil
from browser import act, follow, new_page, server, settle, sync_playwright
from campus import press, view, save
from campus_recheck import ready
from mission_labs import key, set_value
from bench_view import visible
from flight import record


def check(b, site, w, path):
    errors=[]
    p=new_page(b,site+'?place=spaceport',w,errors,2 if w==390 else 1,height={320:568,390:844}.get(w,900))
    p.set_default_timeout(30000)
    data=dict(url=p.url,source=p.locator('#island-version').get_attribute('href'),width=w,physical=False,errors=errors)

    def desk(name):
        press(p,f'[data-desk="{name}"]')

    def measure(tag, *expected):
        press(p,key('run'))
        p.locator(key('verdict')).wait_for()
        visible(p,path,tag,data)
        assert all(e in data[tag]['reading'] for e in expected),data[tag]

    def step(sign, expected):
        press(p,f'.kse-control:has([data-kse=speed]) button:{sign}-of-type')
        assert float(p.locator(key('speed')).input_value())==expected

    try:
        from learner_desks import full_panel
        full_panel(p)
        ready(p,'spaceport')
        view(p);follow(p);act(p,'e')
        p.locator('.port-bench').wait_for()
        set_value(p,'up',1600)
        set_value(p,'cutoff',120)
        measure('route','250.6 km','7.76 km/s')
        desk('weather');set_value(p,'wait',100)
        measure('cloud','正上方','250.6 km','7.76 km/s')
        desk('tracking')
        assert not p.locator(key('height')).is_visible()
        step('last',7.6)
        measure('faster','雲遮場','250.6 km','7.60','7.76 km/s')
        set_value(p,'speed',7.76)
        measure('match','7.76＝7.76')
        assert '250.6 km' in p.locator(key('history')).inner_text()
        desk('missionBoard')
        assert '7.76＝7.76' in p.locator(key('result')).inner_text()
        set_value(p,'up',2600);set_value(p,'cutoff',200)
        desk('tracking')
        assert not p.locator(key('verdict')).is_visible()
        measure('recalculated','544.9 km','7.59 km/s')
        if w==390:
            for value,sign in [(6,'first'),(9,'last')]:
                set_value(p,'speed',value);step(sign,value)
            press(p,key('height-source'))
            set_value(p,'height',600);set_value(p,'speed',7.56)
            measure('manual','自訂600 km','7.56＝7.56')
            press(p,key('height-source'))
            measure('linked','航線544.9 km','7.59 km/s')
            press(p,key('log'));settle(p);save(p,path,'log')
            press(p,key('back'))
        press(p,'.port-head button');press(p,'#plaza')
        p.wait_for_function("document.querySelector('#location').innerText.includes('廣場')")
        assert not errors,errors
        data['status']='PASS'
    except Exception:
        save(p,path,'error')
        raise
    finally:
        record(path/f'{w}-desks.json',data)
        p.context.close()


if __name__=='__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('--url')
    ap.add_argument('--width',default=390,type=int)
    ap.add_argument('--out',type=Path,required=True)
    a=ap.parse_args()
    with (nullcontext(a.url) if a.url else server()) as site,sync_playwright() as pw:
        with pw.chromium.launch(executable_path=shutil.which('chromium'),
            args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']) as b:
            check(b,site,a.width,a.out)
