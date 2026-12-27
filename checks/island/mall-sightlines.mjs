// Look straight through the actual opening. A jamb in the old stair bay
// used to span the new escalator lane, even though feet could walk past.
import assert from 'node:assert/strict';
import {Vector3,Raycaster,DoubleSide,MeshBasicMaterial} from '../../vendor/three.module.js';
import {mall as build} from '../../city/architecture/mall.js';
import {mall} from '../../city/architecture/sites.js';
import {belt,cinemaStair as stairs} from '../../city/mall-stairs.js';
import {campusPaving,northPassages} from '../../city/architecture/annex-plan.js';
import {canWalk} from '../../city/places.js';

const parts=[];
for(const _ of build(parts)){}
const solid=parts.filter(m=>m.userData.architecture!=='light'&&!m.userData.active&&!m.material.transparent);
for(const m of solid){
  m.material=new MeshBasicMaterial({side:DoubleSide});
  m.updateMatrixWorld();
}
let checks=0;
function clear(from,to){
  const p=new Vector3(...from),v=new Vector3(...to).sub(p);
  const ray=new Raycaster(p,v.clone().normalize(),.01,v.length()-.014);
  const hit=ray.intersectObjects(solid,false)[0];
  assert.ok(!hit,'obstruction '+JSON.stringify({from,to,at:hit?.point,part:hit?.object?.userData.architecture}));
  checks++;
}
for(const x of [belt.left+.201,(belt.left+belt.right)/2,belt.right-.201,-4]){
  for(const h of [.49,1.76])clear([x,h,31.4],[x,h,stairs.bottom-.015]);
  assert.ok(canWalk(...mall.world(x,32.41)));
}
// The mezzanine used to mask the 2 and the stair sign has moved. Aim
// at the eight corners of the real sign faces, not points behind the new
// boards. Check the original three approaches and the cinema map entry.
const corners=[];
for(const m of solid){
  const p=m.geometry.getAttribute('position');
  for(let i=0;i<p.count;i++){
    if(Math.abs(p.getZ(i)-(stairs.bottom-.027))>.001)continue;
    const u=p.getX(i),h=p.getY(i);
    if(u>belt.left&&u<stairs.right&&h>2.25&&h<2.8)
      corners.push([u,h,p.getZ(i)]);
  }
}
assert.equal(corners.length,8,'two complete signs at the foot of the stairs');
for(const [x,z] of [[-3.85,31.02],[-4.03,31.4],[-4.78,30.95],mall.entrances.cinema]){
  for(const point of corners)clear([x,1.76,z],point);
}
for(const [x,z] of [[-12,31.36],[-12.23,31.59],[-11.76,31.13]]){
  for(const u of [-12.684,-11.316]){
    for(const h of [1.986,2.243])clear([x,1.76,z],[u,h,33.337]);
  }
}
for(const [a,b] of northPassages){
  for(const z of [campusPaving[2]+.12,campusPaving[3]-.12]){
    const [xw,zw]=mall.world((a+b)/2,z);
    assert.ok(canWalk(xw,zw));
    assert.equal(mall.distance({x:xw,z:zw}),0);
    // Only the final 37 cm are sheltered by the existing overhang.
    assert.equal(mall.roofAt(xw,zw),z<campusPaving[3]-.37?0:7.89);
  }
}
console.log('OK',checks,'arcade sight and passage rays, two open-air landings');
