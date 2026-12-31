"""Walk up to the other indoor shelves and read B02 outdoors. No position injection."""
import sys
from math import pi
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from browser import USE,act,pose,settle
from campus import close,press
from campus_access import check_panel
from moving_camera import motion
from visit_receipt import test_visit
from window_route import enter
from footpath import rotate,follow

def page_read(v,code,button):
    p=v.page
    before=pose(p)
    if button:
        p.locator(button).wait_for()
    else:
        assert p.locator(USE).get_attribute('data-equipment')=='study'+code,pose(p)
    v.shot(code+'-shelf')
    if button:press(p,button)
    else:act(p,'e')
    page=p.frame_locator('.city-diagram-frame').locator('main#diagram')
    name=page.locator('h1').first.inner_text()
    assert name and len(page.inner_text())>80 and len(p.context.pages)==1
    # Do not dismiss a nested document with requests still in progress.
    page.evaluate("main=>new Promise(done=>{const w=main.ownerDocument.defaultView;"
                  "if(main.ownerDocument.readyState==='complete')done();"
                  "else w.addEventListener('load',()=>done(),{once:true})})")
    # The top-level timing sees the iframe navigation, but misses the
    # illustrations it loads. Keep that second measurement separate.
    frames=page.evaluate("""root=>{
      const w=root.ownerDocument.defaultView;
      return [...w.performance.getEntriesByType("resource")]
        .filter(e=>e.name.startsWith("http"))
        .map(e=>({url:e.name,encoded:e.encodedBodySize,decoded:e.decodedBodySize,
             transfer:e.transferSize,kind:e.initiatorType}))
    }""")
    v.data.setdefault('readerAssets',[]).append(dict(book=code,files=frames,
        encoded=sum(i['encoded'] for i in frames if i['transfer'])))
    v.shot(code+'-article')
    close(p)
    settle(p)
    assert pose(p)==before
    v.data['steps'].append(dict(tag=code,title=name,pose=before,returned=True))
    print(v.w,code,name[:32],flush=True)

def activity_bytes(v,phase):
    # After a reader closes its iframe, Playwright can keep waiting for
    # networkidle on that detached frame. Measure completed top-level
    # resources, as in the regular visit. Require a stable resource list.
    p=v.page
    def sample():
        return p.evaluate("""()=>[...performance.getEntriesByType('navigation'),
            ...performance.getEntriesByType('resource')].filter(r=>r.name.startsWith('http'))
            .map(r=>({url:r.name,encoded:r.encodedBodySize,decoded:r.decodedBodySize,transfer:r.transferSize}))""")
    files=sample()
    for i in range(8):
        p.wait_for_timeout(550)
        updated=sample()
        if files==updated:break
        files=updated
    else:raise AssertionError(('resource list unstable',phase))
    assert len(files)>=v.seen
    part=files[v.seen:]
    v.seen=len(files)
    fresh=[r for r in part if r['transfer']]
    v.data['traffic'].append(dict(phase=phase,encoded=sum(r['encoded'] for r in fresh),
        decoded=sum(r['decoded'] for r in fresh),requests=len(fresh),files=part))
    print(v.w,phase,v.data['traffic'][-1]['encoded'],len(fresh),flush=True)

def check(v):
    p=v.page
    p.set_default_timeout(135000)
    v.weight('plaza')
    press(p,'#scene-fullscreen')
    p.locator('#scene-fullscreen[aria-pressed=true]').wait_for()
    p.evaluate('islandMotion.watch()')
    enter(p,'library','library')
    p.wait_for_function("!document.querySelector('#viewer[data-glide]')")
    settle(p)
    v.weight('street')
    start=pose(p)
    v.shot('entrance')
    check_panel(p,2,'direct',v.dest)
    assert pose(p)==start
    v.shot('guide-closed')
    activity_bytes(v,'guide')
    def walk(tag,coords,direction):
        def step():
            q=pose(p)
            # One keyboard tap can cover almost half a unit. A tighter
            # keyboard target can make the test driver over-correct.
            follow(v,'read',tag,[(q['x'],q['z']),*coords],.202 if v.touch else .278)
            rotate(p,direction)
        motion(v,tag,step)
    # Stand in the public stack aisle, facing north in the island's plan.
    walk('to-A01',[(4.32,20.275),(7.373,20.244)],pi)
    page_read(v,'A01',None)
    walk('to-B02',[(9.833,20.244)],pi)
    page_read(v,'B02',None)
    activity_bytes(v,'shelves')
    walk('to-door',[(4.32,20.275),(4.32,13.19)],pi)
    walk('to-nook',[(8.477,13.15),(8.477,14.30)],pi)
    assert p.locator('#location').inner_text()=='圖書館・戶外閱覽角'
    page_read(v,'outdoor-B02','#campus-reading-open')
    assert v.data['steps'][1]['title']==v.data['steps'][2]['title']
    assert v.data['steps'][0]['title']!=v.data['steps'][1]['title']
    walk('to-library',[(8.477,13.15),(4.32,13.19)],pi)
    activity_bytes(v,'reading-nook')
    v.shot('back')
    v.data['back']=pose(p)
    assert p.locator('#location').inner_text()=='圖書館'
    assert p.evaluate('performance.getEntriesByType("navigation").length')==1
    press(p,'#plaza')
    p.wait_for_function("""()=>document.querySelector('#location').innerText==='中央廣場'
      && !document.querySelector('#viewer[data-glide]')
      && !performance.getEntriesByName('island:residency').at(-1)?.detail.some(r=>r.lod==='near')""")
    activity_bytes(v,'return')
    assert not v.data['traffic'][-1]['encoded']
    v.peak()
    assert not p.evaluate('assets.maps||assets.overlap')
    v.shot('home')
    print('PASS',v.w,'A01 B02 in, B02 out, return',v.data['peak']['total'],flush=True)

if __name__=='__main__':
    test_visit(check)
