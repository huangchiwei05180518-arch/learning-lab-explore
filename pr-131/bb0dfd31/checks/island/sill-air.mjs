// Match the new street-side projections to the walk and flight envelopes.
// Test both sides of each boundary and the open return through both doors.
import assert from 'node:assert/strict';
import {MeshBasicMaterial,DoubleSide,Vector3,Raycaster} from '../../vendor/three.module.js';
import {school} from '../../city/architecture/sites.js';
import {blocks} from '../../city/architecture/blocks.js';
import {canWalk,pavilionRoof,doors,roomStep} from '../../city/places.js';
import {eyeHeight} from '../../city/terrain.js';
import {buildPavilion} from '../../city/architecture/plaza-forms.js';
import {batchMeshes} from '../../city/world.js';
const material=new MeshBasicMaterial({side:DoubleSide});
function surfaces(objects){
  return objects.filter(m=>m.isMesh&&!m.userData.active).map(m=>{
    m.updateMatrixWorld(true);m.material=material;return m;
  });
}
const errors=[];
const expect=(ok,...label)=>{if(!ok)errors.push(label.join(' '));};
const parts=[];
const near=await blocks.find(b=>b.site===school).load();
for(const _ of near.build(parts)){}
const fins=surfaces(batchMeshes(parts).children);
for(const side of [-1,1])for(const u of [1.57,2.696,3.822]){
  const x=side*u;
  const hit=new Raycaster(new Vector3(x,eyeHeight,-.9),new Vector3(0,0,1),.001,.63)
    .intersectObjects(fins,false)[0];
  assert.ok(hit&&hit.point.z<-.35,'Expected an actual vertical blade');
  for(const z of [-.304,hit.point.z,-.62])expect(!canWalk(...school.world(x,z)),'window',x,z);
  assert.ok(canWalk(...school.world(x,-.75)));
}
for(const x of [-.77,0,.77])for(const z of [-1.12,-.62,-.31,0,.29])
  assert.ok(canWalk(...school.world(x,z)),['school entrance',x,z]);
const door=doors.find(d=>d.id==='art-gallery');
const edge=[];buildPavilion(edge,door);
const panels=surfaces(edge);
let farthest=0,highest=0;
for(const part of panels){
  const pos=part.geometry.attributes.position;
  for(let i=0;i<pos.count;i++){
    const z=pos.getZ(i),y=pos.getY(i);
    if(y>eyeHeight)farthest=Math.max(farthest,z);
    highest=Math.max(highest,y);
  }
}
assert.ok(farthest>1&&highest>5.5&&highest<door.roof);
const [px,pz]=door.site.world(1.1,.91);
const hit=new Raycaster(new Vector3(px,eyeHeight+3,pz+1),new Vector3(0,0,-1),0,1.12)
  .intersectObjects(panels,false)[0];
assert.ok(hit&&hit.point.z>pz-.02,'The daylight tube must remain visible');
for(const x of [-3.51,-1.84,0,1.1,1.84,3.51]){
  for(const z of [.748,.91,farthest,farthest+.17])
    expect(pavilionRoof(...door.site.world(x,z))>=highest,'fly',x,z);
  assert.equal(pavilionRoof(...door.site.world(x,farthest+.33)),0);
  assert.ok(canWalk(...door.site.world(x,.81)));
}
for(const x of [-1.35,0,1.35]){
  const [a,b]=door.site.world(x,.13);
  assert.ok(canWalk(a,b));
  const entry=roomStep({x:a,z:b,yaw:0},...door.site.world(x,-.06));
  assert.equal(entry.room,door.id);
  const exit=roomStep(entry,entry.x,.13);
  assert.equal(exit.room,'');assert.ok(Math.hypot(exit.x-a,exit.z-b)<1e-5);
}
console.log('School 6 fins, 3 free paths. Art entrance width, height and street projection',door.half*2,highest,farthest);
assert.deepEqual(errors,[]);
