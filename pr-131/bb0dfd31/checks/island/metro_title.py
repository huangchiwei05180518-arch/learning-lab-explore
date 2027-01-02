"""Measure actual M1 and M2 text planes against the HUD with the live camera."""
from browser import settle,pose,visible_controls
from campus import press,at,view
from visit_receipt import test_visit
from window_route import enter,next_stop

# Observe only. Do not move the camera or conceal the floating labels for a shot.
WATCH="""async()=>{
  const {PerspectiveCamera,Vector3}=await import('three');
  const {metroLine:line}=await import('./city/architecture/sites.js');
  const proto=PerspectiveCamera.prototype,update=proto.updateMatrixWorld;
  let eye;
  proto.updateMatrixWorld=function(...args){
    const r=update.apply(this,args);
    if(this.near===.08)eye=this;
    return r;
  };
  const box=e=>{const {left,top,right,bottom}=e.getBoundingClientRect();return [left,top,right,bottom]};
  const hits=([l,t,r,b],[x,y,u,v])=>l<u&&r>x&&t<v&&b>y;
  window.measureGate=id=>{
    const s=line.stairs.find(st=>st.id===id);
    const {x,y,width:w,height:h}=document.querySelector('#world').getBoundingClientRect();
    // The lettered face in metro-stop.gate, independently of the label layout.
    const corners=[];
    for(const k of [-1,1])for(const j of [-1,1]){
      const [u,v]=line.world(...s.point(s.top-.228,k*(s.half+.1625)));
      const p=new Vector3(u,2.525+j*.2435,v).project(eye);
      corners.push([x+(p.x+1)*w/2,y+(1-p.y)*h/2]);
    }
    // Top of the red fold and the blue glazing rib, measured independently
    // of the mobile title and its reserved area on the small map.
    const [cx,cz]=line.world(...s.point(s.top-(s.axis?.207:.251)));
    const crown=(1-new Vector3(cx,s.axis?3.421:3.407,cz).project(eye).y)*h/2;
    const a=corners.map(i=>i[0]),b=corners.map(i=>i[1]);
    const sign=[Math.min(...a),Math.min(...b),Math.max(...a),Math.max(...b)];
    const overlays=[...document.querySelectorAll('#viewer button,.sky-tag')].filter(el=>
        !el.hidden&&el.getClientRects().length&&getComputedStyle(el).visibility==='visible');
    const map=document.querySelector('#nearby-map'),where=box(map);
    const name=e=>e.dataset.id||e.id||e.innerText;
    const covered=overlays.filter(e=>hits(sign,box(e))).map(name);
    const blocked=overlays.filter(e=>e!==map&&hits(where,box(e))).map(name);
    return {sign,crown,map:where,covered,blocked,station:map.dataset.id,
      centre:map.contains(document.elementFromPoint((where[0]+where[2])/2,(where[1]+where[3])/2)),
      tags:overlays.filter(e=>e.classList.contains('sky-tag')).map(name)};
  };
}"""

def check(v):
    p=v.page
    v.weight('plaza')
    p.evaluate(WATCH)
    def snap(place,tag):
        p.locator('#nearby-map[data-id="'+place+'"]').wait_for()
        settle(p)
        visible_controls(p)
        state=p.evaluate('(id)=>measureGate(id)',place)
        v.shot(tag)
        v.data['steps'].append(dict(tag=tag,**state))
        print(v.w,tag,*(list(map(round,state[k])) for k in ('sign','map')),state['covered'],flush=True)
        assert state['station']==place and state['centre'] and not state['covered'] and not state['blocked'],state
        assert state['map'][3]-state['map'][1]>=44
        assert state['crown']>=8,state
        assert state['sign'][0]>0 and state['sign'][2]<v.w and state['sign'][1]>0
        return state['map']

    press(p,'#campus-shortcut')
    at(p,0)
    start=pose(p)
    rect=snap('metro-campus','campus')
    v.weight('station')
    press(p,'#nearby-map')
    p.locator('#nearby-map[aria-expanded=true]').wait_for()
    assert '校園站' in p.locator('#nearby-map').get_attribute('aria-label')
    v.shot('expanded')
    if v.touch:press(p,'#nearby-map')
    else:p.keyboard.press('Escape')
    p.locator('#nearby-map[aria-expanded=false]').wait_for()
    assert snap('metro-campus','closed')==rect and pose(p)==start
    press(p,'#scene-fullscreen')
    p.locator('#scene-fullscreen[aria-pressed=true]').wait_for()
    snap('metro-campus','campus-full')
    enter(p,'metro-centre','metro')
    snap('metro-centre','centre-full')
    press(p,'#scene-fullscreen')
    p.locator('#scene-fullscreen[aria-pressed=false]').wait_for()
    view(p)
    snap('metro-centre','centre')
    if v.w==320:
        # Large type used to wrap the flight button across M1.
        press(p,'#city-map-toggle')
        press(p,'#city-map [data-display]')
        for name in ('large','night'):
            p.locator('.island-display[open] input[name='+name+']').check()
        v.shot('settings')
        press(p,'.island-display[open] button')
        press(p,'#city-map-close')
        assert p.evaluate("document.documentElement.hasAttribute('data-large-hud')")
        snap('metro-centre','centre-large')
        buttons=p.locator('.city-hud button:visible').evaluate_all(
            'els=>els.map(e=>[e.offsetTop,e.offsetWidth,e.offsetHeight])')
        assert len(buttons)==4 and len({r[0] for r in buttons})==1,buttons
        assert all(w>=44 and h>=46 for _,w,h in buttons),buttons
        v.data['largeButtons']=buttons
        v.weight('display')
        enter(p,'metro-campus','metro')
        snap('metro-campus','campus-large')
    if v.w==390:
        enter(p,'metro-campus','metro')
        snap('metro-campus','via-map')
        for n in [1,2]:
            next_stop(p,'metro-campus',n,timeout=120000)
            v.shot('down-'+str(n))
        assert abs(pose(p)['elevation']+4.32)<.005
        assert p.locator('#nearby-map').is_hidden()
    press(p,'#plaza')
    p.wait_for_function("document.querySelector('#location').innerText==='中央廣場'")
    p.locator('#nearby-map').wait_for(state='hidden')
    v.shot('home')
    v.weight('home')
    v.peak()
    assert not p.evaluate('assets.overlap')

if __name__=='__main__':test_visit(check)
