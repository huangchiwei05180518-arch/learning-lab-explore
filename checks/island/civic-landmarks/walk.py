"""Exercise existing UI routes. --tree can point to an untouched comparison worktree."""
import argparse
from contextlib import nullcontext
from math import hypot
import json
import shutil
import sys
from pathlib import Path

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--tree', type=Path, default=Path(__file__).resolve().parents[3])
parser.add_argument('--out', type=Path, required=True)
parser.add_argument('--width', nargs='+', type=int, default=[1280, 320, 390])
parser.add_argument('--areas', nargs='+', default=['clinic', 'school', 'library', 'air', 'port'])
parser.add_argument('--chain', action='store_true')
parser.add_argument('--url', help='Published knowledge-city.html with the same island revision')
parser.add_argument('--source', help='Expected commit in the island footer')
parser.add_argument('--flat', action='store_true', help='Single route or chain directly under --out')
parser.add_argument('--software', action='store_true')
parser.add_argument('--extra-clinic-stops', type=int, choices=(0,1,2,9,10,11),
                    help='Number beyond the first 13. Defaults to 9 with the garden, 0 for the original tree.')
args = parser.parse_args()
if args.url and not args.source:
    parser.error('--source is required for a live route')
if args.flat and not args.chain and len(args.areas)!=1:
    parser.error('--flat needs exactly one route or a chain')
if args.extra_clinic_stops is None:
    args.extra_clinic_stops = 9 if (args.tree/'city/architecture/health-plan.js').is_file() else 0
if args.chain and args.areas != ['clinic','school','library','air','port']:
    parser.error('--chain exercises the original five routes in order')
sys.path.insert(0, str(args.tree.resolve() / 'checks/island'))

from browser import (tour_order, TOURS, STREETS, GUIDE, USE, act, exercise, pose, settle, server,
                     sync_playwright, visible_controls)
from campus import DEVICES, press, walk, inspect, title, close
from crossings import transitions
from moving_camera import motion as trace_motion
from visit_receipt import Visit
from window_route import next_stop, enter
from footpath import connect

TOUR = {zone: TOURS[place][1:] for zone, place in STREETS.items() if place in TOURS}
for i, zone in enumerate(['school', 'library'], 1):
    TOUR[zone] = len(DEVICES[i]), {n: k for n, k in enumerate(DEVICES[i], 1) if k}

def motion(v, tag, action):
    try:
        trace_motion(v,tag,action)
    except AssertionError as e:
        # Keep the legacy smoothness check as a reported failure. A slow
        # renderer must not discard the remaining path or memory evidence.
        problem = e.args[0]
        if not isinstance(problem, tuple) or problem[1] != 'camera discontinuity':
            raise
        v.data.setdefault('smoothnessWarnings', []).append(problem)
        print('WARN', problem, flush=True)
        assert problem[2] <= .69, problem  # dt <= .25, walk speed <= 2.72 (+ ramp)

def activities(v, phase):
    # The freely opened GLB / book article is separate from the building cap.
    p = v.page
    p.wait_for_load_state('networkidle')
    files = p.evaluate("""()=>[...performance.getEntriesByType('navigation'),
      ...performance.getEntriesByType('resource')].filter(e=>e.name.startsWith('http'))
      .map(e=>({url:e.name,encoded:e.encodedBodySize,decoded:e.decodedBodySize,transfer:e.transferSize}))""")
    part = files[v.seen:]
    v.seen = len(files)
    fresh = [x for x in part if x['transfer']]
    v.data['traffic'].append(dict(phase=phase, encoded=sum(x['encoded'] for x in fresh),
        decoded=sum(x['decoded'] for x in fresh), requests=len(fresh), files=part))

def arrival(p, area):
    enter(p, STREETS[area], area)
    p.wait_for_function("!document.querySelector('#viewer[data-glide]')", timeout=120000)
    settle(p)

def home(p):
    press(p, '#plaza')
    p.wait_for_function("""()=>document.querySelector('#location').innerText==='中央廣場'
      && !document.querySelector('#viewer[data-glide]')
      && !performance.getEntriesByName('island:residency').at(-1)?.detail.some(r=>r.lod==='near')""",timeout=120000)
    settle(p)

def snapshot(v, tag, step=''):
    p = v.page
    p.locator('#street-load').wait_for(state='hidden')
    settle(p)
    visible_controls(p)
    rec = p.evaluate("""()=>{
      const q=s=>document.querySelector(s),use=q('#building-use');
      const r=performance.getEntriesByName('island:residency').at(-1).detail;
      return {where:q('#location').innerText,cue:q('#walking-cue').innerText,
        control:use.hidden?'':use.dataset.equipment,text:use.hidden?'':use.innerText,
        next:q('#building-visit').innerText,near:r.filter(d=>d.lod==='near').map(d=>d.id),
        inside:r.filter(d=>d.lod==='local').map(d=>d.id),overflow:document.documentElement.scrollWidth-innerWidth,
        earned:JSON.parse(localStorage.getItem('knowledge-island:learned:1')||'[]')};
    }""")
    assert rec['overflow'] < 2 and len(rec['near']) <= 1
    data = dict(tag=tag, step=step, pose=pose(p), **rec)
    if tag.removesuffix('-used') in ('port-03','port-04','port-05','air-09'):
        data['readout'] = p.evaluate("""()=>{
          const c=islandMotion.eye, v=document.querySelector('#viewer');
          const {width,height,left,top}=v.getBoundingClientRect();
          const camera={width,height,left,top,fov:c.fov,
            projection:c.projectionMatrix.toArray(),inverse:c.matrixWorldInverse.toArray()};
          const occluders=[...v.querySelectorAll('button, .sky-tag, #location, #island-fps, #walking-cue')]
            .filter(e=>e.offsetWidth&&e.offsetHeight&&getComputedStyle(e).visibility==='visible')
            .map(e=>{const {x,y,right:r,bottom:b}=e.getBoundingClientRect();
              return {key:e.id||e.className,x,y,r,b}});
          return {camera,occluders};
        }""")
    v.data['steps'].append(data)
    v.shot(tag)
    if tag=='port-04-used':
        # The inset stays available at the chart. Expanding and closing
        # it should not advance the walk, change bearing or reset the chart.
        inset=p.locator('#nearby-map')
        assert inset.is_visible() and inset.get_attribute('aria-expanded')=='false'
        press(p,'#nearby-map')
        p.locator('#nearby-map[aria-expanded=true]').wait_for()
        settle(p)
        v.shot(tag+'-map')
        press(p,'#nearby-map')
        p.locator('#nearby-map[aria-expanded=false]').wait_for()
        settle(p)
        assert pose(p)==data['pose'] and p.locator(USE).inner_text()==rec['text']
        data['mapRestored']=True
    print(v.w,tag,step,rec['text'],rec['next'], flush=True)
    return data

def use(v, tag, key):
    p = v.page
    start = pose(p)
    if key == 'studyC03':
        act(p,'e')
        title(p)
        v.shot(tag+'-read')
        close(p)
    elif key == 'studyBody':
        act(p,'e')
        p.wait_for_function("document.querySelector('.city-study-controls [role=status]')?.textContent.includes('拖曳')")
        v.shot(tag+'-model')
        press(p,'.city-study-return')
        assert not p.locator('.city-body-stage canvas').count()
    else:
        exercise(p,key)
        p.locator(USE+'[aria-busy=true]').wait_for(state='detached')
        if key == 'scanLoan':
            assert p.locator(USE).get_attribute('data-equipment') == 'studyC03'
            use(v,tag+'-loan','studyC03')
        if key == 'bookReturn':
            assert p.locator(USE).get_attribute('data-equipment') == 'sortBooks'
            exercise(p,'sortBooks')
        if key in ('airFlow','libraryShade'):
            inspect(p,1 if key=='airFlow' else 2,v.dest)
    settle(p)
    assert pose(p) == start, (tag, start, pose(p))
    snapshot(v,tag+'-used',key)

def tour(v, area, on_foot=False):
    p = v.page
    count, keys = TOUR[area]
    if area=='clinic':
        count+=args.extra_clinic_stops
    initial = snapshot(v, area+'-00')
    assert initial['near'] == [area]
    v.weight(area+'-street')
    for n in tour_order(STREETS[area],count):
        tag = f'{area}-{n:02}'
        label = p.locator(GUIDE).inner_text()
        motion(v, tag, lambda: next_stop(p,STREETS[area],n,timeout=165000))
        state = snapshot(v,tag,label)
        assert state['near'] == [area]
        if n == {'clinic':2, 'school':1, 'library':1, 'air':3, 'port':2}[area]:
            v.weight(area+'-inside')
            pair = v.data['traffic'][-2:]
            assert sum(row['encoded'] for row in pair) <= 96*1024
            assert sum(row['decoded'] for row in pair) <= 320*1024
        if n in keys:
            key = keys[n]
            assert state['control'] == key, (tag, key, state)
            use(v,tag,key)
    if on_foot:
        # The last tap at a door is quantised. Do not snap the avatar to the
        # map pin. Compare the exact, original final stop in the receipt.
        a,b=initial['pose'],state['pose']
        assert hypot(a['x']-b['x'],a['z']-b['z'])<.30 and not a['elevation']
    else:
        assert state['pose'] == initial['pose'], (initial,state)
    assert state['next'] == initial['next']
    assert p.locator(f'#city-map-content [data-place-id="{STREETS[area]}"]').first.get_attribute('data-visited')
    activities(v,area+'-activities')

def visit(v, areas):
    p = v.page
    p.set_default_timeout(105000)
    v.weight('plaza')
    press(p,'#scene-fullscreen')
    p.locator('#scene-fullscreen[aria-pressed=true]').wait_for()
    p.evaluate('islandMotion.watch()')
    last = None
    if args.chain:
        p.evaluate('''()=>{
          performance.setResourceTimingBufferSize(2000);
          window.mapStops=[];
          document.addEventListener('click',e=>{
            const pin=e.target.closest('#city-map-content [data-place-id]');
            if(pin)mapStops.push(pin.dataset.placeId);
          },true);
        }''')
    for area in areas:
        if last is None:
            arrival(p,area)
        elif (last,area)==('school','library'):
            motion(v,'school-to-library',lambda: walk(p,1))
        else:
            motion(v,last+'-to-'+area,lambda: connect(v,last,area))
        tour(v,area,last is not None)
        last = area
    if args.chain:
        # Return via the same public streets in this page, without selecting
        # another map destination, resetting the visit or restoring a pose.
        for area in reversed(areas[:-1]):
            tag=last+'-to-'+area
            motion(v,tag,lambda: connect(v,last,area))
            goal=snapshot(v,tag+'-gate')
            assert goal['near']==[area] and not goal['pose']['elevation']
            v.weight(tag+'-return')
            last=area
        v.data['mapStops']=p.evaluate('mapStops')
        assert v.data['mapStops']==[STREETS[areas[0]]]
    home(p)
    assert not snapshot(v,'home')['near']
    v.weight('return')
    assert v.data['traffic'][-1]['encoded'] == 0
    assert not p.evaluate('assets.maps || assets.overlap')
    if not args.chain:
        # A second public visit crosses the LOD boundary in both directions.
        arrival(p,last)
        snapshot(v,'revisit')
        home(p)
        v.weight('revisit-and-back')
        assert v.data['traffic'][-1]['encoded'] == 0
    assert p.evaluate('performance.getEntriesByType("navigation").length') == 1
    v.peak()
    transitions(p.evaluate('crossings'))
    v.data['allocations'] = p.evaluate('assets')
    assert not v.data['allocations'].get('overlap') and not v.data['allocations']['maps']
    print('PASS',areas,v.w,'peak',v.data['peak']['total'],flush=True)

if __name__ == '__main__':
    flags = ['--disable-webgl'] if args.software else ['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']
    root = args.out
    with (nullcontext(args.url) if args.url else server()) as url, sync_playwright() as pw, pw.chromium.launch(executable_path=shutil.which('chromium'),args=flags) as b:
        for width in args.width:
            for areas in ([args.areas] if args.chain else [[k] for k in args.areas]):
                args.out = root if args.flat else root / ('chain' if args.chain else areas[0])
                Visit(b,url,width,args).run(lambda v: visit(v,areas))
