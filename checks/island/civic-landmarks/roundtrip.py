"""Start via the map. Cross into the adjoining district on foot and walk back."""
import os
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))

from browser import GUIDE, STREETS, pose, settle, visible_controls
from campus import press, walk
from crossings import transitions
from moving_camera import motion
from visit_receipt import test_visit
from window_route import enter
from footpath import connect

OTHER = {'clinic':'school','school':'library','library':'school','air':'port','port':'air'}

def observe(v,area,tag):
    p=v.page
    p.locator('#street-load').wait_for(state='hidden')
    settle(p)
    visible_controls(p)
    near=p.evaluate("""()=>performance.getEntriesByName('island:residency')
        .at(-1).detail.filter(t=>t.lod==='near').map(t=>t.id)""")
    assert near==([area] if area else []), (area,near)
    q=pose(p)
    assert not q['flying'] and not q['elevation']
    v.data['steps'].append(dict(tag=tag,pose=q,where=p.locator('#location').inner_text(),
        near=near,button=p.locator(GUIDE).inner_text()))
    v.shot(tag)
    print(v.w,tag,near,flush=True)

def trip(v):
    area=os.environ['FROM']
    neighbor=OTHER[area]
    p=v.page
    p.set_default_timeout(135000)
    v.weight('plaza')
    press(p,'#scene-fullscreen')
    p.locator('#scene-fullscreen[aria-pressed=true]').wait_for()
    p.evaluate('islandMotion.watch()')
    enter(p,STREETS[area],area)
    p.wait_for_function("!document.querySelector('#viewer[data-glide]')")
    observe(v,area,'start')
    v.weight('start')
    for a,b in [(area,neighbor),(neighbor,area)]:
        tag=a+'-to-'+b
        if {a,b}=={'school','library'}:
            motion(v,tag,lambda: walk(p,1) if a=='school' else walk(p,2,True))
        else:
            motion(v,tag,lambda: connect(v,a,b))
        observe(v,b,tag+'-gate')
        v.weight(tag)
    assert v.data['steps'][0]['button']==v.data['steps'][-1]['button']
    press(p,'#plaza')
    p.wait_for_function("""()=>document.querySelector('#location').innerText==='中央廣場'
      && !document.querySelector('#viewer[data-glide]')
      && !performance.getEntriesByName('island:residency').at(-1)?.detail.some(r=>r.lod==='near')""")
    observe(v,None,'home')
    v.weight('return')
    assert v.data['traffic'][-1]['encoded']==0
    assert p.evaluate('performance.getEntriesByType("navigation").length')==1
    v.peak()
    transitions(p.evaluate('crossings'))
    v.data['allocations']=p.evaluate('assets')
    assert not v.data['allocations'].get('overlap') and not v.data['allocations']['maps']
    print('PASS',area,neighbor,area,v.w,'peak',v.data['peak']['total'],flush=True)

if __name__=='__main__':
    test_visit(trip)
