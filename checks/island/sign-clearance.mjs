// Verify legibility against the real canopy and door frames. The software
// test checks winding separately. Here an earlier solid hit is a failure.
import assert from 'node:assert/strict';
import * as T from '../../vendor/three.module.js';
import {buildMall,lobbyExit} from '../../city/mall-world.js';
import {mallRooms} from '../../city/mall-layout.js';
import {eyeHeight} from '../../city/terrain.js?v=city-seabed-2';
const mesh=[];
buildMall(mesh);
const solid=mesh.filter(m=>!['glass','light'].includes(m.userData.architecture));
for(const m of solid){
  m.material=new T.MeshBasicMaterial({side:T.DoubleSide});
  m.updateMatrixWorld();
}
// Include both near positions measured just inside the door on phones.
// Test the actual plaque even when the lintel moves relative to its wall.
const {front,x}=mallRooms.find(r=>r.id==='shopping-centre');
const {inset,y:mid,width,height}=lobbyExit;
assert.ok(mid-.337/2>=2.05&&width>=.9&&height>=.23);
for(const [name,eyeZ,z,y,w,h] of [
  ...[35.169,36.953,37.017].map(v=>['exit '+v,v,front-inset,mid,width,height]),
  ['street',42.034,38.33,2.297,1.503,.272]
]){
  const origin=new T.Vector3(x,eyeHeight,eyeZ);
  for(const dx of [-.46,0,.46])for(const dy of [-.46,0,.46]){
    const target=new T.Vector3(x+dx*w,y+dy*h,z);
    const delta=target.clone().sub(origin);
    const distance=delta.length();
    const [hit]=new T.Raycaster(origin,delta.normalize()).intersectObjects(solid,false);
    assert(hit&&Math.abs(hit.distance-distance)<.002,[name,dx,dy,hit?.distance,distance].join(' '));
  }
  console.log('PASS',name,'face and edges clear of canopy');
}
