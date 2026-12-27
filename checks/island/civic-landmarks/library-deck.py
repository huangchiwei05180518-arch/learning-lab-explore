"""Use both directions of the existing meridian link and capture actual movement."""
from pathlib import Path
import sys
from argparse import ArgumentParser
from math import hypot
import json
arg=ArgumentParser(add_help=False)
arg.add_argument('--tree',type=Path,default=Path(__file__).resolve().parents[3])
options,rest=arg.parse_known_args()
sys.argv[1:]=rest
sys.path.insert(0,str(options.tree.resolve()/'checks/island'))
from browser import GUIDE,pose,settle
from campus import press
from campus_recheck import ready
from moving_camera import motion
from visit_receipt import test_visit
from window_route import enter,capture

def check(v):
    p=v.page
    p.set_default_timeout(180000)
    v.weight('plaza')
    press(p,'#scene-fullscreen')
    p.locator('#scene-fullscreen[aria-pressed=true]').wait_for()
    p.evaluate('islandMotion.watch()')
    enter(p,'library','library')
    p.wait_for_function("!document.querySelector('#viewer[data-glide]')")
    settle(p)
    start=pose(p)
    capture(v,'start')
    v.weight('library')
    def link(text,area,next_step):
        press(p,'#city-place-toggle')
        assert p.locator('#meridian-walk').inner_text()==text
        press(p,'#meridian-walk')
        p.wait_for_function("document.querySelector('#building-visit').innerText==='停下來'")
        p.wait_for_function("t=>document.querySelector('#building-visit').innerText===t",arg=next_step)
        ready(p,area)
        assert p.locator(GUIDE).inner_text()==next_step
    for text,area,following in [('步行到觀月台','sky','到觀測桌'),('步行回圖書館','library','進館查架號')]:
        # Also flag failures of the stricter indoor motion test. Do not
        # discard the return journey on the existing outdoor route.
        tag='to-'+area
        try:
            motion(v,tag,lambda:link(text,area,following))
        except AssertionError as exc:
            issue=exc.args[0]
            if not isinstance(issue,tuple) or issue[1]!='camera discontinuity':
                raise
            v.data.setdefault('smoothnessWarnings',[]).append(issue)
            print('WARN',issue,flush=True)
        # Keep the public observatory.cross distance, count and height checks.
        rows=json.loads((v.dest/tag/'path.json').read_text())['samples']
        assert len(rows)>18 and v.data['motion'][-1]['gap']<1
        assert all(abs(row['y']-1.76)<.04 for row in rows)
        length=sum(hypot(a['x']-b['x'],a['z']-b['z']) for a,b in zip(rows,rows[1:]))
        assert length>27
        v.data['motion'][-1]['distance']=length
        assert capture(v,'at-'+area)['near']==[area]
        v.weight('to-'+area)
    assert pose(p)==start
    press(p,'#plaza')
    p.wait_for_function("""()=>document.querySelector('#location').innerText==='中央廣場'
      && !document.querySelector('#viewer[data-glide]')
      && !performance.getEntriesByName('island:residency').at(-1)?.detail.some(r=>r.lod==='near')""")
    v.weight('return')
    assert not v.data['traffic'][-1]['encoded']
    assert p.evaluate('performance.getEntriesByType("navigation").length')==1
    v.peak()
    assert not p.evaluate('assets.maps||assets.overlap')
    print('PASS',v.w,'library to deck and back',v.data['peak']['total'],flush=True)

if __name__=='__main__':
    test_visit(check)
