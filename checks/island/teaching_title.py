"""Check lettering under the real HUD, without hiding any controls or moving the camera."""
import os
from browser import act,pose,settle,GUIDE,visible_controls
from campus import press
from line2.foot import gate,capture,done
from visit_receipt import test_visit

WATCH="""async()=>{
  const {PerspectiveCamera,Vector3}=await import('three');
  const {gridHall,waferLab}=await import('./city/architecture/sites.js');
  const proto=PerspectiveCamera.prototype,update=proto.updateMatrixWorld;
  let eye;
  proto.updateMatrixWorld=function(...args){
    const r=update.apply(this,args);
    if(this.near===.08)eye=this;
    return r;
  };
  const box=e=>{const {left,top,right,bottom}=e.getBoundingClientRect();return [left,top,right,bottom]};
  const hits=([l,t,r,b],[x,y,u,v])=>l<u&&r>x&&t<v&&b>y;
  window.measureTeachingBoard=([hall,which])=>{
    const site=hall==='power'?gridHall:waferLab;
    const [l,r,n]=site.footprint,e=site.extension;
    // Measure the face positions from the actual shell and gallery dimensions.
    const [cx,cy,cz,width,height]=which==='street'?[(l+r)/2,2.861,n-.401,2.134,.413]:
      which==='wing'?[...e.title,1.674,.422]:[e.door,2.623,e.rear+.087,2*e.gap+.071,.328];
    const [left,top,right,bottom]=box(document.querySelector('#world'));
    let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
    for(const dx of [-width/2,width/2])for(const dy of [-height/2,height/2]){
      const [a,b]=site.world(cx+dx,cz);
      const v=new Vector3(a,cy+dy,b).project(eye);
      if(v.z< -1||v.z>1)throw Error(which+' behind camera');
      const x=left+(v.x+1)*(right-left)/2,y=top+(1-v.y)*(bottom-top)/2;
      x0=Math.min(x,x0);y0=Math.min(y,y0);x1=Math.max(x,x1);y1=Math.max(y,y1);
    }
    const title=[x0,y0,x1,y1],map=document.querySelector('#nearby-map');
    const panels=[...document.querySelectorAll('#viewer button,.sky-tag,.lesson-trail,.trail-pin')]
      .filter(el=>!el.hidden&&el.getClientRects().length&&getComputedStyle(el).visibility==='visible');
    const name=el=>el.id||el.dataset.id||el.className||el.innerText;
    const covered=panels.filter(el=>hits(box(el),title)).map(name);
    const shown=panels.includes(map),where=box(map);
    const blocked=shown?panels.filter(el=>el!==map&&hits(box(el),where)).map(name):[];
    const clickable=shown&&map.contains(document.elementFromPoint((where[0]+where[2])/2,(where[1]+where[3])/2));
    return {which,title,covered,inside:x0>=left&&x1<=right&&y0>=top&&y1<=bottom,
      map:shown?where:null,focus:map.dataset.id,blocked,clickable,expanded:map.getAttribute('aria-expanded')};
  };
}"""

def check(v):
    p=v.page
    hall=os.environ.get('HALL','wafer')
    # The lesson deliberately replaces the inset at the power station.
    # A second, isolated visitor who finished the route exercises the map.
    returning=os.environ.get('RETURNING')=='1'
    v.data['returning']=returning
    if returning:
        p.evaluate("""async()=>{
          const {actions}=await import('./city/first-route.js?v=island-streets-1');
          const {complete}=await import('./city/learning-record.js');
          Object.values(actions).forEach(id=>complete(id));
        }""")
    p.evaluate(WATCH)
    start=gate(v,hall+'-hall')
    rows=v.data['plates']=[]
    def examine(which):
        row=p.evaluate('a=>measureTeachingBoard(a)',[hall,which])
        rows.append(row)
        print(v.w,hall,which,row,flush=True)
        assert row['inside'] and not row['covered'] and not row['blocked']
        if row['map']:
            if v.w==320:assert row['focus']==hall+'-hall'
            assert row['clickable'] and row['map'][3]-row['map'][1]>=44
        return row
    def toggle(which):
        if not examine(which)['map']:return
        mini=p.locator('#nearby-map')
        press(p,'#nearby-map')
        p.locator('#nearby-map[aria-expanded=true]').wait_for()
        settle(p)
        assert '收合' in mini.get_attribute('aria-label')
        capture(v,which+'-expanded')
        if v.w==320:assert examine(which)['expanded']=='true'
        if v.touch:press(p,'#nearby-map')
        else:mini.press('Escape')
        p.locator('#nearby-map[aria-expanded=false]').wait_for()
        settle(p)
        capture(v,which+'-closed')
        assert examine(which)['expanded']=='false'
    toggle('street')
    if v.w==320 and (hall=='wafer' or returning):assert rows[0]['map']
    if hall=='power' and not returning:
        assert not rows[0]['map'] and p.locator('#viewer>.lesson-trail').is_visible()
    stops=10 if hall=='power' else 12
    for i in range(stops):
        old=p.locator(GUIDE).inner_text()
        act(p,'f')
        p.wait_for_function("""s=>{
          const b=document.querySelector('#building-visit');
          return !b.hidden&&![s,'停下來'].includes(b.innerText);
        }""",arg=old,timeout=210000)
        assert p.locator(GUIDE).inner_text()!='靠近走道再試'
    capture(v,'02-wing')
    if returning:assert p.locator('#nearby-map').is_visible()
    toggle('wing')
    assert not pose(p)['flying'] and not start['flying']
    visible_controls(p)
    done(v)
    assert not p.locator('.trail-pin').evaluate_all('els=>els.some(e=>e.style.translate)')
if __name__=='__main__':test_visit(check)
