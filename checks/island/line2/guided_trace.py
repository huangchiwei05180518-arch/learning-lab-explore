"""Sample the production resume point every animation frame during a Next walk."""
from math import dist
from foot import guide

def guided_leg(v,tag):
    # Read the site's own pagehide snapshot. Do not set the camera or the clock.
    tracker=v.page.evaluate_handle("""()=>{
      const track={points:[],active:true};
      function sample(){
        if(!track.active)return;
        window.dispatchEvent(new PageTransitionEvent('pagehide'));
        const {x,z,elevation,room,mode,flying}=JSON.parse(sessionStorage.getItem('knowledge-city-place-v1'));
        track.points.push([x,z,elevation,room,mode,flying]);
        requestAnimationFrame(sample);
      }
      sample();
      return track;
    }""")
    try:
        snap=guide(v,tag)
    finally:
        points=tracker.evaluate('t=>{t.active=false;return t.points}')
        tracker.dispose()
    points.append([snap['pose'][k] for k in ('x','z','elevation','room','mode','flying')])
    assert all(mode=='walk' and not flying for x,z,h,r,mode,flying in points),tag
    gap=max(dist(a[:2],b[:2]) for a,b in zip(points,points[1:]))
    assert gap<1.62,(tag,gap)
    v.data.setdefault('legs',[]).append(dict(axis='guide',goal=tag,key='f',wall=False,gap=gap,samples=points))
    print(v.w,tag,'samples',len(points),'gap',round(gap,4),flush=True)
    return snap
