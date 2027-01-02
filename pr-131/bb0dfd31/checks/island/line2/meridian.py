"""Verify the library walk through the public menu. No direct changes to player state."""
from math import hypot
from browser import GUIDE,pose,settle
from campus import press
from crossings import transitions
from campus_recheck import ready
from visit_receipt import test_visit
from window_route import enter,capture,start

def check(v):
    p=v.page
    p.set_default_timeout(95000)
    v.weight('plaza')
    start(p);enter(p,'library','library')
    origin=pose(p)
    capture(v,'01-gate')
    v.weight('library')
    before='link-before' in v.dest.parts
    for i,(label,name) in enumerate([('步行到觀月台','sky'),('步行回圖書館','library')]):
        press(p,'#city-place-toggle')
        assert p.locator('#meridian-walk').inner_text()==label
        press(p,'#meridian-walk')
        if before:
            settle(p)
            q=capture(v,'02-blocked')
            assert pose(p)==origin
            assert q['next'] in ('靠近走道再試','進館查架號'),q['next']
            break
        p.wait_for_function("document.querySelector('#building-visit').innerText==='停下來'")
        handle=p.evaluate_handle("""()=>{
          const pts=[],watch={pts,active:true};
          function read(){
            window.dispatchEvent(new PageTransitionEvent('pagehide'));
            let {x,z,elevation,room,mode,flying}=JSON.parse(sessionStorage.getItem('knowledge-city-place-v1'));
            pts.push([x,z,elevation,room,mode,flying]);
            watch.active=document.querySelector('#building-visit').innerText==='停下來';
            if(watch.active)requestAnimationFrame(read);
          } read();return watch;
        }""")
        p.wait_for_function("""([watch,back])=>{
          const [x,z]=watch.pts.at(-1);
          return !watch.active||(back?z<23.68&&x<11.36:x>.19&&z>23.11)
        }""",arg=[handle,i],timeout=240000)
        capture(v,'04-bend' if i else '02-bend')
        p.wait_for_function('o=>!o.active',arg=handle,timeout=240000)
        trace=handle.evaluate('o=>o.pts')
        handle.dispose()
        ready(p,name)
        assert p.locator(GUIDE).inner_text()==('進館查架號' if i else '到觀測桌')
        capture(v,'05-back' if i else '03-deck')
        v.weight('deck' if i==0 else 'library-back')
        end=pose(p)
        v.data.setdefault('routes',{})[name]=trace
        assert all(elevation==0 and not room and mode=='walk' and not flying for x,z,elevation,room,mode,flying in trace)
        assert not any(.121<x<10.732 and z>24.013 for x,z,*_ in trace)
        assert any(4.75<x<6.26 and abs(z-23.317)<.021 for x,z,*_ in trace)
        assert any(24.83<z<26.48 and abs(x-11.84)<.021 for x,z,*_ in trace)
        dist=[hypot(a[0]-b[0],a[1]-b[1]) for a,b in zip(trace,trace[1:])]
        print(v.w,name,len(trace),max(dist),sum(dist),flush=True)
        assert max(dist)<1 and sum(dist)>27 and len(trace)>32
        if i:assert hypot(end['x']-origin['x'],end['z']-origin['z'])<.001
        else:assert hypot(end['x']-11.84,end['z']-27.96)<.001
    v.weight('link')
    press(p,'#plaza')
    p.wait_for_function("document.querySelector('#location').innerText==='中央廣場' && !document.querySelector('#viewer[data-glide]')",timeout=95000)
    assert not capture(v,'06-home')['near']
    transitions(p.evaluate('crossings'))
    assert not p.evaluate('assets.overlap')
    assert p.evaluate("performance.getEntriesByType('navigation').length===1")
    v.weight('return');v.peak()
if __name__=='__main__':test_visit(check)
