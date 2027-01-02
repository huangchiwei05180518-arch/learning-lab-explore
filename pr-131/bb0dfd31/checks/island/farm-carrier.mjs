// Check model-space motion without changing the island controller.
import assert from 'node:assert/strict';
import {Box3,Vector3,Raycaster,Group} from '../../vendor/three.module.js';
import {farmCart} from '../../city/architecture/garden-tools.js';
import {cartPose,gardenBlocked} from '../../city/architecture/farm-plan.js';
import {farm} from '../../city/architecture/sites.js';
import {sceneBytes} from '../../city/architecture/resources.js';
import {parkedCarrier} from '../../city/architecture/grow-cover.js';
import {shell} from '../../city/architecture/shell.js';

const rig=farmCart(),root=rig.root;
const {x,z,length,width}=cartPose;
// Look back from the mall after the working equipment has been released.
// Only the exterior should remain. It has to fit in the same parking bay.
const pieces=[],far=shell(pieces);
parkedCarrier(far);far.finish();
const distant=new Group().add(...pieces);
distant.updateMatrixWorld(true);
const parking=new Box3().setFromObject(distant,true);
assert.ok(parking.min.x>=x-width/2&&parking.max.x<=x+width/2);
assert.ok(parking.min.z>=z-length/2&&parking.max.z<=z+length/2);
assert.ok(Math.abs(parking.min.y-cartPose.y)<.01&&parking.max.y-cartPose.y>1.76);
assert.ok(sceneBytes(pieces).total<32*1024);
const frontRay=(x1,y1,z1,z2)=>new Raycaster(new Vector3(x+x1,cartPose.y+y1,z+z1),
  new Vector3(0,0,-1),0,z1-z2).intersectObjects(pieces,true);
assert.ok(frontRay(0,.63,1.4,.5).length&&frontRay(0,1.75,1.4,0).length);
assert.equal(frontRay(0,1.35,1.4,-.3).length,0);
console.log('Street carrier',sceneBytes(pieces).total,'B',parking.min.toArray(),parking.max.toArray());

assert.equal(root.name,'farm-carrier');
assert.equal(rig.hubs.length,4);
assert.deepEqual(rig.hubs.map(h=>h.steers),[false,false,true,true]);
assert.deepEqual(root.getObjectByName('harvest-load').position.toArray(),[0,.812,-.694]);
assert.deepEqual(root.getObjectByName('charge').position.toArray(),[-.494,.53,-.522]);
assert.deepEqual(rig.seat.position.toArray(),[0,1.462,-.023]);
rig.lights(true);
root.updateMatrixWorld(true);
const inv=root.matrixWorld.clone().invert(),swept=new Box3(),v=new Vector3();
function sample(p){
  const b=new Box3();
  p.traverseVisible(m=>{
    if(!m.isMesh||m.name==='contact')return;
    const t=inv.clone().multiply(m.matrixWorld),a=m.geometry.attributes.position;
    for(let j=0;j<a.count;j++)b.expandByPoint(v.fromBufferAttribute(a,j).applyMatrix4(t));
  });
  swept.union(b);return b;
}
const fixed=sample(root);
let turns=0,min=1,max=-1;
for(let j=-10;j<=10;j++){
  rig.steering(.073*j);
  for(const {knuckle,steers} of rig.hubs)assert.equal(Math.sign(knuckle.rotation.y),steers?Math.sign(j):0);
  for(let i=0;i<49;i++){
    rig.roll(2*Math.PI*.193/49);
    root.updateMatrixWorld(true);
    for(const {hub,knuckle,radius} of rig.hubs){
      assert.equal(knuckle.position.y,radius);
      const b=sample(hub);
      min=Math.min(min,b.min.y);max=Math.max(max,b.min.y);
      turns++;
    }
  }
}
console.log('fixed',JSON.stringify(fixed),'swept',JSON.stringify(swept),'gap',min,max);
assert.ok(min>-.00001&&max<.0032);
assert.ok(swept.min.z>=-length/2&&swept.max.z<=length/2&&
  swept.min.x>=-width/2&&swept.max.x<=width/2);
assert.equal(swept.max.y,fixed.max.y);
rig.steering(0);rig.lights(false);root.updateMatrixWorld(true);
const origin=rig.eye.getWorldPosition(new Vector3());
const panels=root.children.filter(m=>m.userData.architecture==='glass');
const solid=root.children.filter(m=>m.isMesh&&!m.material.transparent);
assert.equal(panels.length,1);
let rays=0;
function hits(list,from,to){
  const dir=to.clone().sub(from);
  const ray=new Raycaster(from,dir.clone().normalize(),.002,dir.length());
  ray.layers.enableAll();rays++;
  return ray.intersectObjects(list,false);
}
const local=(x,y,z)=>root.localToWorld(new Vector3(x,y,z));
for(let i=-5;i<=5;i++){
  for(let j=-4;j<=2;j++){
    const end=local(i*.119,1.462+.153*j,1.238);
    assert.ok(hits(panels,origin,end).length);
    assert.equal(hits(solid,origin,end).length,0,'driver '+[i,j]);
  }
}
for(const a of [-1,1]){
  for(let i=-2;i<=3;i++)for(let j=-3;j<=1;j++){
    const end=local(a*1.711,1.462+.223*j,.197*i);
    assert.equal(hits(solid,origin,end).length,0,'lateral sight line '+[a,i,j]);
  }
  for(let j=-4;j<=4;j++){
    assert.ok(gardenBlocked(...farm.world(x+width*.499*a,z+length*j*.12)));
    assert.ok(gardenBlocked(...farm.world(x+width*j*.12,z+length*.499*a)));
  }
  const lamps=root.children.filter(m=>m.userData.channel==='cartLight'&&Math.sign(new Box3().setFromObject(m).getCenter(new Vector3()).x-x)===a);
  assert.deepEqual(lamps.map(m=>m.userData.active),[false,true]);
  for(const lamp of lamps){
    const start=local(.301*a,.62,1.881),end=local(.301*a,.62,.914);
    const [light]=hits([lamp],start,end),[opaque]=hits(solid.filter(m=>m.userData.channel!=='cartLight'),start,end);
    assert.ok(light&&(!opaque||light.distance<opaque.distance));
  }
}
for(const a of [-1,1])for(let i=-1;i<=1;i++){
  const [hit]=hits(solid,local(.216*i,1.315,-.685+.106*a),local(.216*i,.667,-.685+.106*a));
  assert.ok(hit&&hit.point.y-root.position.y>.891&&hit.point.y-root.position.y<1);
}
console.log('PASS',turns,'wheel poses',rays,'rays',sceneBytes(root).total,'B');
