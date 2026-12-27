// Keep all four characters visible from the ticket gate. Derive the centre
// of each two-sided sign from the built faces, not a shadow copy of its x.
import {islandPlatforms} from '../../city/station-line.js';
import assert from 'node:assert/strict';
import {Vector3,Raycaster,DoubleSide,MeshBasicMaterial} from '../../vendor/three.module.js';
import {build} from '../../city/architecture/station-studio.js';
import {stationPlan} from '../../city/island-station.js';
const parts=[];
for(const _ of build(parts)){}
const solid=parts.filter(m=>m.isMesh&&m.userData.architecture!=='light'&&!m.userData.active&&!m.material.transparent);
for(const m of solid){
  m.material=new MeshBasicMaterial({side:DoubleSide});
  m.updateMatrixWorld();
}
const [,x,z]=stationPlan.stops[3];
const from=new Vector3(x,1.76,z);
function first(u,y){
 const v=new Vector3(u,y,-5.804).sub(from);
 const ray=new Raycaster(from,v.clone().normalize(),.01,v.length()-.019);
 return ray.intersectObjects(solid,false)[0];
}
function markerEdges(depth){
 const edges=new Set();
 for(const m of solid){
   const p=m.geometry.attributes.position;
   for(let k=0;k<p.count;k++){
     if(Math.abs(p.getZ(k)-depth)<.0001&&Math.abs(p.getY(k)-2.846)<.27)edges.add(p.getX(k));
   }
 }
 assert.equal(edges.size,4);
 return Array.from(edges).sort((a,b)=>a-b);
}
const front=markerEdges(-5.804);
assert.deepEqual(markerEdges(-5.97),front,'both sign faces should match');
const centre=(front[2]+front[3])/2;
assert.ok(Math.abs(centre-islandPlatforms[0].z)<4);
assert.ok(Math.abs((front[0]+front[1])/2-islandPlatforms[1].z)<4);
let checks=0;
// The lettering covers ~1.41 m on the sign. Test a wider rectangle
// including a small amount of sideways movement beside the validator.
for(const offset of [0,-.063,.063]){
 from.x=x+offset;
 for(let i=-8;i<=8;i++){
   for(const y of [2.666,2.846,3.026]){
     const hit=first(centre+i*.1,y);
     assert.ok(!hit,'station pillar over '+islandPlatforms[0].name+' at '+JSON.stringify(hit?.point));
     checks++;
   }
 }
}
console.log('OK',checks,'platform sightlines, back to front edges, frame x',centre.toFixed(3));
