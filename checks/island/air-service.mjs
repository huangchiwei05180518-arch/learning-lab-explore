// Check the real transforms and solids of the static forecourt rigs.
import assert from 'node:assert/strict';
import * as T from '../../vendor/three.module.js';
import {parkedCar,scooter,tug,trolley} from '../../city/architecture/ground-service.js';
import {vehicles,landsidePlan} from '../../city/airport-landside.js';
import {parkedAt} from '../../city/architecture/sites.js';
import {canWalk} from '../../city/places.js';
import {sceneBytes} from '../../city/architecture/resources.js';

const rigs={car:parkedCar(),scooter:scooter(),tug:tug(),dolly:trolley()};
const vector=(...v)=>new T.Vector3(...v);
let rays=0,tests=0,points=0,bytes=0;
function hit(rig,from,to,only){
  const origin=rig.root.localToWorld(vector(...from));
  const delta=rig.root.localToWorld(vector(...to)).sub(origin);
  const ray=new T.Raycaster(origin,delta.clone().normalize(),.0001,delta.length());
  ray.layers.enableAll();rays++;
  return ray.intersectObjects(rig.root.children.filter(only),false).length>0;
}
const solid=m=>m.geometry&&m.name!=='contact'&&!m.userData.active&&!m.material.transparent;
const pane=m=>m.userData.architecture==='glass';
for(const [key,r] of Object.entries(rigs)){
  const pose=vehicles[key],root=r.root;
  root.updateMatrixWorld(true);
  const inverse=root.matrixWorld.clone().invert(),point=vector();
  const bbox=new T.Box3();
  const weight=sceneBytes(root).total;bytes+=weight;
  root.traverseVisible(m=>{
    if(!m.geometry||m.name==='contact')return;
    const verts=m.geometry.getAttribute('position');
    for(let i=0;i<verts.count;i++){
      point.fromBufferAttribute(verts,i).applyMatrix4(m.matrixWorld).applyMatrix4(inverse);
      bbox.expandByPoint(point);points++;
    }
  });
  for(const v of [bbox.min,bbox.max]){
    assert.ok(Math.abs(v.x)<=pose.width*.5&&Math.abs(v.z)<=pose.length*.5,key+' exceeds footprint');
  }
  assert.ok(bbox.min.y>-.002&&bbox.min.y<.02,key+' floating or embedded wheels');
  for(const h of r.hubs){
    assert.ok(Math.abs(h.radius-h.knuckle.position.y)<1e-6);
    assert.equal(h.knuckle.parent,root);
  }
  const inner=pose.width/2-.01;
  for(let i=0;i<=32;i++)for(const direction of [-1,1])for(const axis of [0,1]){
    const [u,v]=axis?[inner*direction,(i/32-.5)*(pose.length-.02)]:
      [inner*direction,(i/32-.5)*(pose.length+.28)];
    const p=root.localToWorld(vector(u+(axis?0:direction*.126),0,v));
    // The dolly's west buffer meets the east wall of the terminal.
    // Compare the edge sample with the wall as well as the other rigs.
    const wall=p.x<landsidePlan.right&&p.x>landsidePlan.left&&p.z>landsidePlan.front;
    const blocked=wall||Object.values(vehicles).some(t=>parkedAt(t,p.x,p.z));
    assert.equal(!canWalk(p.x,p.z),blocked,[key,axis,i,p.toArray()]);
    tests++;
  }
  console.log(key,weight,'B',bbox.getSize(vector()).toArray().map(x=>+x.toFixed(3)));
}
// Future steering must fit the live clearance, including the inside wheel
// at the Ackermann limit. Check both front hubs through a partial revolution.
for(const d of [-1,1]){
  const r=rigs.car;
  r.steering(.73*d);
  for(const distance of [0,.051]){
    r.roll(distance);
    r.root.updateMatrixWorld(true);
    for(const hub of r.hubs.filter(h=>h.steers))hub.hub.traverseVisible(mesh=>{
      if(!mesh.geometry)return;
      const pos=mesh.geometry.getAttribute('position'),p=vector();
      for(let i=0;i<pos.count;i++){
        p.fromBufferAttribute(pos,i).applyMatrix4(mesh.matrixWorld);
        assert.ok(parkedAt(vehicles.car,p.x,p.z),'front tyre outside collision boundary');
      }
    });
  }
  r.roll(-.051);r.steering(0);r.root.updateMatrixWorld(true);
}
for(const r of [rigs.car,rigs.tug]){
  for(const x of [-.225,-.162,0,.172,.283]){
    const y=r===rigs.tug?1.32:1.218;
    const front=[x,y,2.1],inside=[x,y,.562];
    if(r===rigs.tug)inside[2]=.192;
    assert.ok(hit(r,front,inside,pane),'open windscreen');
    assert.ok(!hit(r,front,inside,solid),'fitting at eye height');
    assert.ok(hit(r,[x,.595,2.2],[x,.595,0],solid),'missing bonnet');
  }
}
for(const r of [rigs.car,rigs.scooter,rigs.tug]){
  const eye=r.eye.getWorldPosition(vector()),look=r.eye.getWorldDirection(vector()).negate();
  const ray=new T.Raycaster(eye,look);
  rays++;
  assert.equal(ray.intersectObject(r.root,true).filter(h=>!h.object.material.transparent).length,0,r.root.name);
}
assert.ok(!hit(rigs.scooter,[.38,.58,.147],[-.38,.58,.147],solid),'step-through obstructed');
assert.ok(hit(rigs.scooter,[.38,.58,-.452],[-.38,.58,-.452],solid),'no rear cowl');
assert.ok(hit(rigs.scooter,[.19,.614,.921],[.19,.614,.332],solid),'leg shield missing');
const a=rigs.tug.root.getObjectByName('coupler').getWorldPosition(vector());
const b=rigs.dolly.root.getObjectByName('drawbar').getWorldPosition(vector());
assert.ok(a.distanceTo(b)<1e-6,'coupler misalignment');
for(const y of [.277,.299,.316]){
  const ends=[[.041,y,-1.386],[-.041,y,-1.386]];
  assert.ok(hit(rigs.tug,...ends,m=>m.userData.active===true),'missing locking pin');
  assert.ok(!hit(rigs.tug,...ends,solid),'pin on uncoupled cart');
}
assert.ok(!hit(rigs.dolly,[0,.353,.603],[0,.26,.603],solid),'socket obstructed');
for(const d of [-1,1])assert.ok(hit(rigs.dolly,[d*.063,.353,.603],[d*.063,.26,.603],solid),'empty socket');
console.log('PASS',rays,'rays',tests,'walk points',points,'vertices',bytes,'B, gap',a.distanceTo(b));
