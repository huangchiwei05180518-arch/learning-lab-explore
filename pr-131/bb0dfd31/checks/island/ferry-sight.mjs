// Cast through the actual two-sided passenger windows and both pilot houses.
// Verify the hull, lamp and mooring coordinates against the working pier.
import assert from 'node:assert/strict';
import {Box3,Vector3,Raycaster,Group} from '../../vendor/three.module.js';
import {sceneBytes} from '../../city/architecture/resources.js';
import {blocks} from '../../city/architecture/blocks.js';
import {harbour,parkedAt} from '../../city/architecture/sites.js';
import {ferryPose} from '../../city/passenger-service.js?v=city-passenger-service-1';
import {passengerFerry} from '../../city/architecture/ferry.js';
import {pierPlane} from '../../city/passenger-pier.js?v=city-passenger-service-1';
import {pierDeck} from '../../city/architecture/pier-deck.js';
import {ferryProfile} from '../../city/architecture/ferry-rim.js';
import {studio} from '../../city/architecture/studio.js';
import {builder} from '../../city/district-world.js';
import {seaLevel,eyeHeight} from '../../city/terrain.js?v=city-seabed-2';

const rig=passengerFerry(),boat=rig.root,bow=ferryPose;
const data=[],s=studio(data);
pierDeck(s);s.finish();
const near=boat.children.filter(m=>m.isMesh),dock=new Group().add(...data);
const solids=near.filter(m=>!m.material.transparent&&!m.userData.channel);
const glass=near.filter(m=>m.material.transparent);
const lamps=near.filter(m=>m.userData.channel==='deckLight');
const rails=data.filter(m=>!m.material.transparent);
const far=[];
ferryProfile(builder(far),bow);
const street=new Group().add(...far);
for(const m of [dock,boat,street])m.updateMatrixWorld(true);
const world=(x,y,z)=>boat.localToWorld(new Vector3(x,y,z));
let rays=0,walk=0;
const port=blocks.find(b=>b.site===harbour);
const program=await port.load();
const cast=(from,to,items)=>{
  const v=to.clone().sub(from),dist=v.length();
  const r=new Raycaster(from,v.normalize(),.001,dist);
  r.layers.enableAll();rays++;
  return r.intersectObjects(items,true);
};
function bounds(root){
  const box=new Box3().setFromObject(root);
  // Keep the strict footprint check when another canopy subdivides
  // the shore. A position in the roof array is not a vessel identifier.
  const roof=harbour.roofs.find(([l,r,n,f])=>
    box.min.x>l&&box.max.x<r&&box.min.z>n&&box.max.z<f);
  assert.ok(roof&&box.max.y<=roof[4],JSON.stringify(box));
  for(const x of [box.min.x,box.max.x])for(const z of [box.min.z,box.max.z]){
    assert.equal(harbour.roofAt(...harbour.world(x,z)),roof[4],[x,z]);
  }
  assert.ok(box.max.z<pierPlane.z-pierPlane.half);
  return box;
}
const original={...bow};
assert.equal(lamps.length,4);
assert.equal(boat.name,'passenger-ferry');
for(const [id,point] of Object.entries({
  helm:[-.441,3.357,.862],eye:[-.441,3.62,1.076],light:[-1.52,3.262,.938],
  mooring:[-1.084,1.589,-4.691],motor:[0,-.306,-4.798]
})){
  assert.deepEqual(boat.getObjectByName(id).position.toArray(),point,id);
}
// Compare the tapered ends and their hull heights in both representations.
for(const root of [boat,street]){
  const box=bounds(root);
  let edges=0;
  for(const a of [-1,1])for(const z of [-4.91,-3.5,-1,0,1,3.5,4.91]){
    const first=cast(world(a*2.6,.692,z),world(0,.692,z),[root])[0];
    const second=cast(world(-a*2.6,.692,-z),world(0,.692,-z),[root])[0];
    assert.ok(first&&second&&Math.abs(first.distance-second.distance)<.002);
    assert.ok(first.distance>(Math.abs(z)>4.9?.99:.48));
    assert.ok(first.distance<(Math.abs(z)>4.9?1.421:.81));
    edges++;
  }
  const use=sceneBytes(root);
  console.log(root===boat?'near':'street',edges,'pairs',use.triangles,'triangles',use.total,'B',box.getSize(new Vector3()).toArray());
}
// Both rails remain separate. The standing passenger has a continuous
// line to the opposite shore through every window bay.
for(let j=0;j<8;j++){
  const z=(j-3.5)*.806;
  for(const dx of [-.109,0,.109]){
    for(const h of [1.839,1.97,2.168]){
      const p=world(-2.213,h,z+dx),q=world(2.213,h,z+dx);
      assert.equal(cast(p,q,solids).length,0,'wall behind cabin glass '+[j,dx,h]);
      assert.equal(cast(p,q,glass).length,2,'missing opposite pane');
    }
  }
}
// The original eye mount faces through the forward windscreen. The
// return pilot has the same field of view in the reverse direction.
for(const a of [-1,1]){
  for(const x of [-.512,-.436,-.389,-.052,.061,.407,.537]){
    for(const y of [3.492,3.62,3.739]){
      const p=world(-.441*a,3.62,a*1.076),q=world(x*a,y,a*2.489);
      assert.equal(cast(p,q,solids).length,0,'bridge view '+[a,x,y]);
      assert.equal(cast(p,q,glass).length,1);
    }
  }
  const u=world(-1.084,1.589,a*4.691);
  const h=u.clone().add(new Vector3(0,.206,0)),low=u.clone().add(new Vector3(0,-.159,0));
  assert.ok(cast(h,low,solids).length,'missing bitt');
  assert.ok(cast(h,low,rails).length,'unmoored');
  for(let j=0;j<34;j++){
    const z=a*2.676*j/33;
    for(const x of [-1.397,1.397]){
      assert.ok(cast(world(x,2.596,z),world(x,2.491,z),solids).length,'no promenade');
      assert.equal(cast(world(x,2.579,z),world(x,2.965,z),solids).length,0,'blocked route');
      walk++;
    }
    assert.ok(cast(world(0,1.169,z),world(0,1.021,z),solids).length);
    assert.equal(cast(world(0,1.138,z),world(0,2.273,z),solids).length,0,'cabin aisle');
    walk++;
  }
}
const [,x,z,yaw]=program.walks[0].stops[8];
assert.equal(program.fixtureAt({x,z,yaw})?.[0],'deckLight');
const eye=new Vector3(x,pierPlane.deckY+eyeHeight,z);
for(const active of [false,true]){
  const lights=lamps.filter(l=>l.userData.active===active);
  for(const offset of [-.054,0,.049]){
    const target=world(-1.52,3.262+offset,.938);
    assert.ok(cast(eye,target,lights).length,'missing starboard lamp');
    assert.equal(cast(eye,target,[...solids,...rails]).length,0,'blocked starboard lamp '+offset);
  }
}
for(const yaw of [0,Math.PI/4,Math.PI]){
  rig.setPose({...original,yaw});
  assert.ok(parkedAt(bow,bow.x,bow.z));
  for(const a of [-1,1]){
    const p=world(1.473,0,4.091*a);
    assert.ok(parkedAt(bow,p.x,p.z,0));
    const q=world(0,0,5.39*a);
    assert.ok(!parkedAt(bow,q.x,q.z,0));
  }
}
rig.setPose(original);
assert.deepEqual(bow,original);
assert.equal(boat.position.y,seaLevel);
console.log('PASS',rays,'rays',walk,'deck and aisle checks, 8 open sight lines, 2 distinct pilot houses, 2 connected ropes');
