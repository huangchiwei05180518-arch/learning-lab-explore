// Street-level clearance and actual sight lines. No inspection-only poses in the guide.
import assert from 'node:assert/strict';
import * as T from '../../vendor/three.module.js';
import {build} from '../../city/architecture/civic.js';
import {canWalk} from '../../city/places.js';
import {verandah,separateRoom,attendantFoot,carHome} from '../../city/architecture/civic-plan.js';
import {civicCar} from '../../city/architecture/civic-car.js';
import {civic} from '../../city/architecture/sites.js';

const list=[],solid=[];
for(const _ of build(list)){}
for(const m of list){
  m.updateMatrixWorld(true);
  m.traverse(o=>{if(o.isMesh&&o.visible&&!o.userData.active&&!o.material.transparent)solid.push(o);});
}
let casts=0,feet=0;
function cast(a,b,expect=false){
  const start=new T.Vector3(...a),dir=new T.Vector3(...b).sub(start);
  const ray=new T.Raycaster(start,dir.clone().normalize(),.002,dir.length()-.002);
  const hit=ray.intersectObjects(solid,false)[0]; casts++;
  assert.equal(!!hit,expect,JSON.stringify({a,b,hit:hit?.point}));
}
function foot(x,z,pass){
  feet++;
  assert.equal(canWalk(...civic.world(x,z)),pass,'collision '+[x,z]);
}
const [origin,front]=civic.origin;
for(const offset of [-.493,0,.493]){
  const x=origin+offset;
  for(const y of [1.76,2.05])cast([x,y,38.92],[x,y,35.9]);
  for(let k=0;k<=36;k++)foot(x,35.9+k*.082,true);
  cast([origin+attendantFoot[0],1.71,front+attendantFoot[1]+.414],[x,1.657,38.497]);
}
for(const [x,z] of verandah){
  for(const dx of [-.211,0,.211])for(const dz of [-.211,0,.211])foot(x+dx,z+dz,false);
  cast([x,1.466,z+.588],[x,1.466,z-.588],true);
}
for(const x of [-40.307,origin,-36.033]){
  cast([x,2.055,37.77],[x,4.2,37.77],true);
}
const [l,r,n,f]=separateRoom;
for(let i=0;i<9;i++)for(let j=0;j<15;j++)foot(l+(r-l)*i/8,n+(f-n)*j/14,false);
for(const x of [-42.03,-41.826,-41.665]){
  for(let i=0;i<=80;i++)foot(x,29.99+i*.1,true);
  cast([x,1.76,29.99],[x,1.76,37.99]);
}
for(const d of [-.537,0,.537])for(const y of [1.211,1.725])
  cast([-35.105,1.623,39.02],[-35.105+d,y,37.525]);
const {root}=civicCar();
root.getObjectByName('contact')?.removeFromParent();
root.updateMatrixWorld(true);
const bounds=new T.Box3().setFromObject(root,true);
assert.ok(bounds.min.x>=carHome.x-.92&&bounds.max.x<=carHome.x+.92);
assert.ok(bounds.min.z>=carHome.z-1.824&&bounds.max.z<=carHome.z+1.824);
assert.ok(bounds.min.y>.089&&bounds.min.y<.12&&bounds.max.y<2.27);
console.log('PASS',casts,'casts',feet,'foot samples',JSON.stringify({bounds,carHome}));
