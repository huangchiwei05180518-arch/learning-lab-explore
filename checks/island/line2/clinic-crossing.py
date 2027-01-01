"""Follow the two public transfer buttons through the garden crossing."""
from foot import *
from browser import check_arrival,choose_walk
from campus import at,CHANGE,REVERSE
from visit_receipt import test_visit
def check(v):
    p=v.page
    q=gate(v,'library')
    for i in (0,1):
        if i:press(p,'#city-map-toggle')
        b=REVERSE if i else CHANGE
        assert p.locator(b).inner_text()==('步行到圖書館' if i else '改往體育館')
        if i:press(p,b)
        else:choose_walk(p,'步行到體育館',b)
        p.wait_for_function("document.querySelector('#building-visit').innerText==='停下來'")
        h=p.evaluate_handle("""()=>{
          const w={path:[],active:true};
          function sample(){
            window.dispatchEvent(new PageTransitionEvent('pagehide'));
            const {x,z,elevation,room,mode,flying}=JSON.parse(sessionStorage.getItem('knowledge-city-place-v1'));
            w.path.push([x,z,elevation,room,mode,flying]);
            w.active=document.querySelector('#building-visit').innerText==='停下來';
            if(w.active)requestAnimationFrame(sample);
          }
          sample();return w;
        }""")
        p.wait_for_function("""([w,back])=>{
          const [x,z]=w.path.at(-1);
          return !w.active||(Math.abs(z+8.35)<1.04&&(back?x>-30:x<-19));
        }""",arg=[h,i],timeout=320000)
        v.shot('04-east' if i else '02-west')
        p.wait_for_function('w=>!w.active',arg=h,timeout=320000)
        trace=h.evaluate('w=>w.path');h.dispose()
        at(p,2 if i else 3)
        check_arrival(p,'library' if i else 'sports',0)
        cap=capture(v,'05-back' if i else '03-gym')
        assert all(y==0 and not r and m=='walk' and not f for x,z,y,r,m,f in trace)
        dist=[hypot(b[0]-a[0],b[1]-a[1]) for a,b in zip(trace,trace[1:])]
        assert len(trace)>65 and max(dist)<1 and sum(dist)>48
        section=[z for x,z,*_ in trace if -30.2<x< -19.8]
        assert len(section)>9 and max(abs(z+8.35) for z in section)<.15
        v.data.setdefault('paths',[]).append(trace)
        print(v.w,len(trace),len(section),max(dist),sum(dist))
        if i:
            end=pose(p)
            assert hypot(q['x']-end['x'],q['z']-end['z'])<.001
        else:v.weight('toGym')
    done(v)
if __name__=='__main__':test_visit(check)
