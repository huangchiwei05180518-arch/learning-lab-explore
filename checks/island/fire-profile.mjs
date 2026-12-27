// Supplement routes.mjs with measured cab, deck and pedestrian clearances.
import assert from 'node:assert/strict';
import * as T from '../../vendor/three.module.js';
import {firehouse} from '../../city/architecture/firehouse.js';
import {fireEngine} from '../../city/architecture/fire-engine.js';
import {units,pullOut,vehicleAt} from '../../city/architecture/fire-plan.js';
import {canWalk} from '../../city/places.js';

const pieces=[];
for(const _ of firehouse(pieces)){}
const solid=[];
for(const root of pieces){
  root.updateMatrixWorld(true);
  root.traverse(m=>{
    if(m.isMesh&&m.visible&&!m.userData.motion&&!m.material.transparent)solid.push(m);
  });
}
const up=new T.Vector3(0,1,0);
let checks=0;
for(let i=0;i<=8;i++)for(let j=0;j<=32;j++){
  const x=-34.59+i*.053,z=37.899+j*.048;
  if(!canWalk(x,z))continue;
  const ray=new T.Raycaster(new T.Vector3(x,.173,z),up,.003,2.331);
  assert.equal(ray.intersectObjects(solid,false).length,0,'head strike under west wing '+[x,z]);
  checks++;
}
assert.ok(checks>255,checks);
console.log('West pier clear at',checks,'walkable points');

const heights=new Map();
for(const u of units){
  const rig=fireEngine(u);
  const {root}=rig;
  root.updateMatrixWorld(true);
  const bounds=new T.Box3();
  for(const item of root.children){
    if(item.name!=='contact')bounds.expandByObject(item,true);
  }
  const local=bounds.clone().translate(root.position.clone().negate());
  const width=bounds.max.x-bounds.min.x;
  const side=Math.min(bounds.min.x-u.door[0],u.door[1]-bounds.max.x);
  const height=local.max.y;
  const top=(u.id==='water'?2.437:2.795)-bounds.max.y;
  assert.ok(top>0&&side>.09,u.id+' too large');
  assert.ok(local.max.z/u.scale<2.39&&local.min.z/u.scale>-(u.id==='ladder'?2.45:2.31));
  const glass=rig.eye.getWorldPosition(new T.Vector3());
  for(const t of [-.166,0,.166]){
    const ray=new T.Raycaster(glass,new T.Vector3(t,0,1).normalize(),.004,5);
    assert.equal(ray.intersectObject(root,true).length,0,u.id+' eye');
  }
  function head(z){
    const ray=new T.Raycaster(new T.Vector3(u.x+.31*u.scale,3.68,u.z+z*u.scale),up.clone().negate());
    return (ray.intersectObject(root,true).find(v=>!v.object.material.transparent).point.y-.115)/u.scale;
  }
  const nose=head(2.036),back=head(-.641);
  if(u.id==='medical')assert.ok(back>2.3&&nose<1.31);
  else assert.ok(nose>1.91);
  // A theoretical opening does not expose a low lamp or projecting lip.
  // Cast up from below all of them at each actual doorway instead.
  let lowest=Infinity;
  for(let i=-9;i<=9;i++)for(let j=0;j<=12;j++){
    const px=u.x+width*i/18;
    const ray=new T.Raycaster(new T.Vector3(px,.186,37.366+j*.041),up,.002,3.103);
    const first=ray.intersectObjects(solid,false)[0];
    if(first)lowest=Math.min(lowest,first.point.y);
  }
  const gap=lowest-bounds.max.y;
  console.log(u.id,'lowest overhead',lowest.toFixed(4),'remaining gap',gap.toFixed(4));
  assert.ok(gap>0&&Number.isFinite(gap),u.id+' clipped canopy or fixture');
  heights.set(u.id,height);
  console.log(u.id,'width, height, side, overhead, profile (unit scale)',[width,height,side,top,nose,back].map(n=>n.toFixed(4)).join(' '));
  // The centreline has to stay in the operating footprint; rig pose,
  // front axle and warning lights travel with the same drawn vehicle.
  for(const sign of [-1,1])for(let i=-32;i<=48;i++){
    const p=pullOut(u,i/32,sign);
    rig.setPose(p);
    const v=rig.beacon.getWorldPosition(new T.Vector3());
    assert.ok(vehicleAt(u,v.x,v.z,0,p));
    for(const h of rig.hubs){
      const a=h.hub.getWorldPosition(new T.Vector3());
      assert.ok(vehicleAt(u,a.x,a.z,0,p));
    }
  }
  rig.setPose(pullOut(u,-1));
}
assert.ok(heights.get('ladder')>heights.get('medical')&&heights.get('medical')>heights.get('water'));
console.log('PASS 3 profiles, 9 eye rays, 486 vehicle poses');
