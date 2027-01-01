"""Measure live sign corners against the visible HUD without moving the player."""
from contextlib import contextmanager
from browser import pose, settle
from campus import view, press

WATCH = """async()=>{
  const {PerspectiveCamera,Vector3}=await import('three');
  const {civic,fire,mall}=await import('./city/architecture/sites.js');
  const {civicNameplate,civicHallPlate,civicNumber}=await import('./city/architecture/civic-plan.js');
  const proto=PerspectiveCamera.prototype,update=proto.updateMatrixWorld;
  let eye;
  proto.updateMatrixWorld=function(...args){
    const result=update.apply(this,args);
    if(this.near===.08)eye=this;
    return result;
  };
  const arch=([dx,y,dz,w,h])=>[civic,civic.hall[0]+dx,y,civic.origin[1]+dz,w,h];
  const panel=fire.lookout;
  const [height,front,span]=mall.shopSign;
  const plates={
    lookout:[fire,panel.x,panel.y,panel.z+.068,panel.width,panel.height],
    police:arch(civicNameplate),hall:arch(civicHallPlate),number:arch(civicNumber),
    // Full lightbox from mall-world with the folded edges of rampSign.
    shirt:[mall,mall.entrances['clothing-shop'][0],height,front+.052,span+.06,.381]
  };
  window.readDiagram=(name='lookout')=>{
    const screen=document.querySelector('#world').getBoundingClientRect();
    const inset=document.querySelector('#nearby-map');
    const map=inset.getBoundingClientRect();
    const [site,x,y,z,width,height]=plates[name];
    const corners=[];
    for(const i of [-1,1])for(const j of [-1,1]){
      const [u,v]=site.world(x+i*width/2,z);
      const q=new Vector3(u,y+j*height/2,v).project(eye);
      corners.push([screen.left+(q.x+1)*screen.width/2,screen.top+(1-q.y)*screen.height/2,q.z]);
    }
    const l=Math.min(...corners.map(p=>p[0])),r=Math.max(...corners.map(p=>p[0]));
    const t=Math.min(...corners.map(p=>p[1])),b=Math.max(...corners.map(p=>p[1]));
    const gap=rect=>Math.max(rect.left-r,l-rect.right,rect.top-b,t-rect.bottom);
    const controls=[...document.querySelectorAll('#viewer button')].filter(n=>n.getClientRects().length);
    return {corners,box:[l,t,r,b],eye:eye.position.toArray(),fov:eye.fov,pitch:eye.rotation.x,
      inset:[map.left,map.top,map.right,map.bottom],insetGap:gap(map),width:screen.width,height:screen.height,
      buttonGap:Math.min(...controls.map(n=>gap(n.getBoundingClientRect()))),
      frameGap:Math.min(l-screen.left,t-screen.top,screen.right-r,screen.bottom-b),
      expanded:inset.getAttribute('aria-expanded')};
  };
}"""


def measure(v, tag, sign, group="plates"):
    d = v.page.evaluate("which=>readDiagram(which)", sign)
    v.data.setdefault(group, {})[tag] = d
    assert min(d['buttonGap'], d['insetGap'], d['frameGap']) > 0, (tag, d)
    assert all(-1 < corner[2] < 1 for corner in d['corners'])
    return d


@contextmanager
def embedded(v):
    """Check the inline viewport at the exact same place as fullscreen."""
    p = v.page
    point = pose(p)
    press(p, '#scene-fullscreen')
    p.locator('#scene-fullscreen[aria-pressed=false]').wait_for()
    view(p)
    try:
        yield
    finally:
        press(p, '#scene-fullscreen')
        p.locator('#scene-fullscreen[aria-pressed=true]').wait_for()
        settle(p)
        assert pose(p) == point
