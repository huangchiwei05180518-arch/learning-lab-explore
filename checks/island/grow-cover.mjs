// Verify the actual polygons at both distances. A crop error at any of
// the four trim lines can leave a seam, or stack two panes in one cell.
import assert from 'node:assert/strict';
import {Box3,Group,Raycaster,Vector3} from '../../vendor/three.module.js';
import {covers,farmCrown} from '../../city/architecture/grow-cover.js';
import {farm} from '../../city/architecture/sites.js';
import {canWalk} from '../../city/places.js';
import {studio} from '../../city/architecture/studio.js';
import {shelter} from '../../city/architecture/greenhouse.js';
import {plants,cartPose,tables} from '../../city/architecture/farm-plan.js';
import {walks,fixtureAt,frameLimit} from '../../city/architecture/farm.js';
import {createVisit} from '../../city/architecture/visits.js';
import {sceneBytes} from '../../city/architecture/resources.js';

let rays=0,positions=0;
function assemble(draw){
  const list=[],s=studio(list);
  draw(s);s.finish();
  const model=new Group().add(...list);
  model.updateMatrixWorld(true);
  return {model,glass:list.filter(m=>m.userData.architecture==='glass'),
    frame:list.filter(m=>m.isMesh&&!m.material.transparent)};
}
function ray(items,x,y,z,dx,dy,dz,d=3){
  const line=new Raycaster(new Vector3(x,y,z),new Vector3(dx,dy,dz).normalize(),.0001,d);
  line.layers.enableAll();rays++;
  return line.intersectObjects(items,false);
}
const [l,r,n,f,h]=farm.roofs[0];
for(const near of [false,true]){
  const {model,glass,frame}=assemble(s=>covers(s,near));
  const bounds=new Box3().setFromObject(model);
  assert.ok(bounds.min.x>=l&&bounds.max.x<=r&&bounds.min.z>=n&&bounds.max.z<=f&&
    bounds.max.y<=h,JSON.stringify(bounds));
  assert.equal(glass.length,1);
  const [mesh]=glass;
  const g=mesh.geometry,point=i=>new Vector3().fromBufferAttribute(g.attributes.position,g.index.getX(i));
  let area=0,laps=0,panes=0;
  for(let i=0;i<g.index.count;i+=3){
    const a=point(i),b=point(i+1),c=point(i+2);
    const triangle=Math.abs(b.sub(a).cross(c.sub(a)).y)/2;
    if(triangle>.0000001)panes++;
    area+=triangle;
  }
  assert.ok(Math.abs(area-8.632*5.848)<.0001,area);
  let crest=0;
  for(let i=0;i<69;i++){
    const x=-4.316+(i+.419)*8.632/69;
    for(let j=0;j<39;j++){
      const z=-2.924+(j+.469)*5.848/39;
      const hits=ray(glass,x,4.05,z,0,-1,0,1.444);
      assert.equal(hits.length,1,'open or doubled join '+[x,z]);
      const y=hits[0].point.y;
      assert.ok(y>=2.691&&y<=3.757,[x,z,y]);
      crest=Math.max(crest,y);
      if(!(j%9)){
        const fromInside=ray(glass,x,1.89,z,0,1,0);
        assert.ok(Math.abs(y-fromInside[0].point.y)<.0001);
      }
    }
  }
  for(const x of [-4.316,0,4.316]){
    for(let j=0;j<60;j++){
      const z=-2.895+j*.098;
      assert.ok(ray(frame,x,3.018,z,0,-1,0,.49).length,'gutter '+[x,z]);
      laps++;
    }
  }
  assert.ok(crest>3.65);
  assert.ok(farmCrown(-2.158,0)===farmCrown(2.158,0));
  console.log(near?'close':'street',panes,'sloped triangles',area.toFixed(5),'square metres projected',
    laps,'gutter checks',crest.toFixed(3),'crown',bounds.max.y.toFixed(3),'frame',sceneBytes(model).total,'B');
}
const hall=assemble(shelter);
const foot=(x,z)=>{positions++;return canWalk(...farm.world(x,z));};
for(const x of [-1.879,-1.6,-1.321,1.321,1.6,1.879]){
  for(let i=0;i<151;i++){
    const z=3.427-i*.043;
    assert.ok(foot(x,z),'aisle '+[x,z]);
    assert.equal(ray(hall.frame,x,.171,z,0,1,0,2.085).length,0,'headroom '+[x,z]);
  }
}
for(const [x,z] of [...farm.trellis,...farm.canopy]){
  assert.ok(!foot(x,z)&&ray(hall.frame,x,2.191,z,0,-1,0,2.2).length);
}
for(const p of plants)assert.ok(!foot(p.x,p.z));
for(const t of tables)assert.ok(!foot(...t.position));
assert.ok(!foot(cartPose.x,cartPose.z));
// The transverse row at z=0 contains four trellis posts. All four
// should be opaque. The space immediately beside them should be open.
for(const z of [-1,-.114,0,.114,1]){
  const hits=ray(hall.frame,-5.117,1.779,z,1,0,0,10.505);
  assert.equal(hits.length,z===0?4:0);
  if(!z)for(const [i,[x]] of farm.trellis.filter(([,u])=>u===0).entries()){
    assert.ok(Math.abs(hits[i].point.x-x)<.044);
  }
}
// Protect both sides of the raised edge. The old guard ended inside the
// roof, at -5.087. Neither the margin nor the awning blocks foot traffic.
let edge=Infinity;
for(const mesh of hall.frame){
  const a=mesh.geometry.getAttribute('position'),v=new Vector3();
  for(let j=0;j<a.count;j++){
    v.fromBufferAttribute(a,j).applyMatrix4(mesh.matrixWorld);
    if(v.y>2.5)edge=Math.min(edge,v.z);
  }
}
assert.ok(edge>=farm.roofs[1][2] && edge<-5.089,edge);
for(const [z,covered] of [[-5.089,true],[-5.125,false]]){
  const u=.04;
  const [panel]=ray(hall.frame,u,1.76,z,0,1,0);
  assert.ok(foot(u,z));
  assert.equal(!!panel,covered);
  const ceiling=farm.roofAt(...farm.world(u,z));
  assert.equal(!!ceiling,covered);
  if(covered)assert.ok(ceiling>=panel.point.y);
}
// The first frame after looking down at drip tubing includes both a
// yaw and a pitch change. Exercise the actual guide with a late frame.
const [route]=walks;
const [pipe,wash]=route.stops.slice(7,9);
const [,x,z,yaw,pitch]=pipe;
const p={mode:'walk',x,z,yaw,pitch,elevation:0,room:'',flying:false};
const guide=createVisit(p,null,(_x,_z,_h,u,v)=>canWalk(u,v)?0:null,()=>route);
guide.sync();
assert.ok(guide.toStation(route.id,8,()=>{},true));
assert.equal(frameLimit(p,false),undefined);
let turn=0,frames=0;
while(guide.moving){
  const before={...p};
  let dt=Math.min(.25,frameLimit(p,true)??.25);
  while(dt>.0001&&guide.moving){
    const step=Math.min(dt,.024);guide.update(step);dt-=step;
  }
  const a=p.yaw-before.yaw;
  turn=Math.max(turn,Math.hypot(Math.atan2(Math.sin(a),Math.cos(a)),p.pitch-before.pitch));
  assert.ok(Math.hypot(p.x-before.x,p.z-before.z)<=.56 && ++frames<100);
}
assert.ok(turn<.53 && Math.hypot(p.x-wash[1],p.z-wash[2])<.001,turn);
console.log('north edge',edge,'pipe to wash',frames,'frames, max rotation',turn);

const order=[null,null,'seedling','drip','studyLeaf','studyInsects','harvest','drip','rinse','studyWash','pack','cartLight',null];
assert.equal(walks[0].stops.length,order.length);
for(const [i,[,x,z,yaw,pitch]] of walks[0].stops.entries()){
  assert.ok(canWalk(x,z));
  if(order[i])assert.equal(fixtureAt({x,z,yaw,pitch})?.[0],order[i]);
}
console.log('PASS',rays,'rays',positions,'walk/obstacle samples',order.length,'stations');
