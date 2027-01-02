"""Plaza -> north walk -> water walk -> Z01 Lot D 島嶼郵局 -> 7-station shift -> exit -> Plaza.
Verifies continuous doorway entry, split shell/interior loading & release,
non-mirrored front/back signage, 3-width (1280/390/320) interactive controls,
and <= 24 MiB scene memory peak without modifying main or passport denominators.
"""
import argparse,json,os,shutil,subprocess
from contextlib import nullcontext
from math import atan2,hypot,pi
from pathlib import Path
from playwright.sync_api import sync_playwright

from browser import pose,act,follow,server
from campus import press
from field_walk import at
from line2.foot import look,walk
from visit_receipt import Visit
from window_route import start,capture

ROOT=Path(__file__).resolve().parents[2]
DATA_SCRIPT="""
import {northWalk,waterWalk,postWalk,postOffice} from './city/architecture/z01-ground.js';
console.log(JSON.stringify({
  approach: northWalk.slice(0,5).concat([waterWalk[0]]),
  postWalk,
  cx: postOffice.position[0],
  cz: postOffice.position[1],
  front: postOffice.front,
  stops: postOffice.stops.map(([label,lx,lz,yaw,pitch])=>({label,lx,lz,yaw,pitch,world:postOffice.world(lx,lz)}))
}));
"""
META=json.loads(subprocess.check_output(['node','--input-type=module','-e',DATA_SCRIPT],cwd=ROOT))


def residency(page):
    return page.evaluate("performance.getEntriesByName('island:residency').at(-1)?.detail||[]")


def inspect(v):
    p=v.page
    v.weight('plaza')
    start(p)

    # Confirm neither post-office shell nor interior loaded at cold start.
    cold_urls=[f['url'] for t in v.data['traffic'] for f in t['files']]
    assert not any('post-office.min.js' in u or 'post-inside.min.js' in u for u in cold_urls), cold_urls

    def photo(tag,yaw=None,pitch=.015,location=None):
        if yaw is not None:
            look(p,yaw,pitch)
        at(p)
        capture(v,tag)
        shot=v.data['steps'][-1]
        if location:
            assert shot['where']==location,(tag,shot)
        return shot

    def walk_to(x,z):
        for _ in range(4):
            a=pose(p)
            dx,dz=x-a['x'],z-a['z']
            if hypot(dx,dz)<.38:
                return
            look(p,atan2(-dx,-dz))
            lx=abs(dx)>abs(dz)
            b=walk(v,'x' if lx else 'z',x if lx else z,margin=.22)
            if hypot(b['x']-x,b['z']-z)<.38:
                return
        raise AssertionError(('walk_to failed',x,z,pose(p)))

    # 1. Walk on foot from Plaza -> Park West Gate -> waterWalk junction -> postWalk spur.
    for idx,(x,z) in enumerate(META['approach']):
        if idx==3:
            continue  # collinear with northWalk[2..4]
        walk_to(x,z)

    # Walk along waterWalk to the postWalk branch point (-16.4, -18.29).
    walk_to(*META['postWalk'][0])
    # Verify passer-by on waterWalk has NOT downloaded post-inside.min.js yet.
    v.weight('water-junction')
    junction_urls=[f['url'] for t in v.data['traffic'] for f in t['files']]
    assert not any('post-inside' in u for u in junction_urls), junction_urls
    # Capture full modernist facade + canopy fascia sign + postboxes + parcel locker from junction.
    photo('01-front-sign',0,.14)

    # Turn north onto postal spur and let F-guide align to Station 1 forecourt.
    s1=META['stops'][0]
    walk_to(*s1['world'])
    v.weight('post-shell')
    res=residency(p)
    assert any(r['id']=='post-office' and r['lod']=='near' for r in res), res
    if p.locator('#building-visit').is_visible() and '看郵筒' in p.locator('#building-visit').inner_text():
        follow(p)
        at(p)

    # Station 1: Outdoor postbox & 24H parcel locker (E toggle).
    look(p,0,-.05)
    at(p)
    use_btn=p.locator('#building-use')
    use_btn.wait_for(state='visible')
    assert use_btn.get_attribute('data-equipment')=='mailDrop', use_btn.inner_text()
    before_txt=use_btn.inner_text()
    act(p,'e')
    at(p)
    after_txt=use_btn.inner_text()
    assert before_txt!=after_txt,(before_txt,after_txt)
    photo('02-station1-outdoor',0,-.05,'島嶼郵局')

    # Stations 2..6: Use F-guide to continuously enter through south doorway & operate each station.
    expected_indoor=[
        ('03-station2-ticket','ticketPack'),
        ('04-station3-scale','weighParcel'),
        ('05-station4-stamp','buyStamp'),
        ('06-station5-sort','sortMail'),
        ('07-station6-handover','handoverBag'),
    ]
    for step_idx,(tag,eq_key) in enumerate(expected_indoor,start=2):
        follow(p)
        at(p)
        if step_idx==2:
            # Verify lazy interior mounted upon crossing doorway (downloaded on approach or entry).
            v.weight('post-inside')
            in_res=residency(p)
            assert any(r['id']=='post-office/inside' and r['lod']=='local' for r in in_res), in_res
            all_urls=[f['url'] for t in v.data['traffic'] for f in t['files']]
            assert any('post-inside' in u for u in all_urls), all_urls
        use_btn.wait_for(state='visible')
        assert use_btn.get_attribute('data-equipment')==eq_key,(tag,use_btn.get_attribute('data-equipment'),pose(p))
        b_txt=use_btn.inner_text()
        act(p,'e')
        at(p)
        a_txt=use_btn.inner_text()
        assert b_txt!=a_txt,(tag,b_txt,a_txt)
        photo(tag,location='島嶼郵局')

    # Verify non-mirrored interior back-of-portal sign & inner south-door exit lintel sign.
    photo('08-portal-back-sign',pi,.18,'島嶼郵局')
    walk_to(META['cx'],META['cz']+1.65)
    photo('09-inside-exit-sign',pi,.24,'島嶼郵局')

    # Verify wall collision buffer (attempt walking into east wall from lobby center).
    look(p,-pi/2,0)
    stopped=walk(v,'x',META['cx']+2.40,wall=True)
    wall_gap=(META['cx']+2.40)-stopped['x']
    assert wall_gap>=.24,('camera/player clipped too close to wall',wall_gap,stopped)

    # Station 7: Use F-guide to continuously walk back out the south door to the forecourt.
    # First return to central aisle so F selects Station 7 (沿原路走出南門).
    walk_to(META['cx'],META['cz']+2.60)
    follow(p)
    at(p)
    # Keep stepping F if guide advanced through an intermediate station until we are outside south door.
    for _ in range(7):
        if pose(p)['z']>=META['cz']+META['front']+1.2:
            break
        follow(p)
        at(p)
    exit_pose=pose(p)
    assert exit_pose['z']>=META['cz']+META['front']+1.2, exit_pose
    exit_shot=photo('10-exit-forecourt',pi,-.06)
    assert not exit_shot['control'],('mailDrop should not fire behind visitor back',exit_shot)

    # Walk south back onto waterWalk and verify interior child is immediately disposed!
    walk_to(*META['postWalk'][0])
    at(p)
    left_res=residency(p)
    assert not any(r['id']=='post-office/inside' for r in left_res),('interior leaked after exit',left_res)

    # Return to Plaza and verify post-office near block is fully disposed & peak <= 24 MiB.
    press(p,'#plaza')
    p.wait_for_function("document.querySelector('#location').innerText==='中央廣場'&&!document.querySelector('#viewer[data-glide]')")
    at(p)
    home_res=residency(p)
    assert not any(r['lod']=='near' for r in home_res), home_res
    assert not any(r['id'].startswith('post-office') and r['lod'] in ('near','local') for r in home_res), home_res
    v.weight('home')
    assert p.evaluate("performance.getEntriesByType('navigation').length===1&&!assets.overlap")
    v.peak()
    print(f"PASS {v.w}px peak={v.data['peak']['total']/(1024*1024):.2f} MiB, wall_gap={wall_gap:.2f}m",flush=True)


def main():
    ap=argparse.ArgumentParser()
    ap.add_argument('--url')
    ap.add_argument('--out',type=Path,required=True)
    ap.add_argument('--source')
    ap.add_argument('--width',nargs='+',type=int,default=[1280,390,320])
    ap.add_argument('--software',action='store_true')
    args=ap.parse_args()
    flags=['--disable-webgl'] if args.software else ['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']
    exe=os.getenv('CHROMIUM') or shutil.which('chromium') or shutil.which('google-chrome')
    with (nullcontext(args.url) if args.url else server()) as url, sync_playwright() as pw, \
            pw.chromium.launch(executable_path=exe,args=flags) as b:
        for width in args.width:
            Visit(b,url,width,args).run(inspect)


if __name__=='__main__':
    main()
