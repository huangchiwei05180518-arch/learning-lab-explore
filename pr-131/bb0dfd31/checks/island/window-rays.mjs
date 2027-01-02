// Real glass, grounds, doors and sight lines. Test the buffer as geometry
// on its own, so a building wall cannot accidentally satisfy a sight check.
import assert from 'node:assert/strict';
import * as T from '../../vendor/three.module.js';
import {shell} from '../../city/architecture/shell.js';
import {studio} from '../../city/architecture/studio.js';
import {airfield,civic,mall} from '../../city/architecture/sites.js';
import {airportGardens,plantedEdges} from '../../city/architecture/air-rim.js';
import {airPlan} from '../../city/architecture/air-zones.js';
import {section,vehicles} from '../../city/airport-landside.js';
import {canWalk} from '../../city/places.js';
import {eyeHeight} from '../../city/terrain.js';
import {sceneBytes} from '../../city/architecture/resources.js';

function point(site,x,y,z){
  const [X,Z]=site.world(x,z);
  return new T.Vector3(X,y,Z);
}
function cast(a,b,meshes){
  const dir=b.clone().sub(a),distance=dir.length();
  return new T.Raycaster(a,dir.normalize(),.001,distance).intersectObjects(meshes,false);
}
const meshes=[],s=shell(meshes);
airportGardens(s);
s.finish();
const site=airfield.place(new T.Group().add(...meshes));
site.updateMatrixWorld(true);
const cost=sceneBytes(site);
// The high-detail service lane retracts one row independently during
// landing practice. It shares the fixed planting's material and budget.
assert.ok(cost.total<160*1024,'keep the garden under 160 KiB');
assert.equal(meshes.length,2);
assert.equal(meshes.filter(m=>m.userData.apronGate&&m.userData.localGeometry).length,1);
assert.equal(meshes.filter(m=>m.userData.architecture==='shell').length,1);
assert.equal(meshes[0].material,meshes[1].material);
const far=[],distant=shell(far);
airportGardens(distant,false);distant.finish();
assert.equal(far.length,1,'one static batch when the lane cannot move');
assert.equal(far[0].geometry.index.count,meshes.reduce((n,m)=>n+m.geometry.index.count,0));
assert.ok(sceneBytes(new T.Group().add(...far)).total<160*1024);
assert.ok(new T.Box3().setFromObject(site).max.y<eyeHeight+3-.06);
const {x,z}=vehicles.plane;
const cabin=point(airfield,section.position[0],3.745,section.position[1]-.5);
const nose=point(airfield,x,1.54,z-4.63),tail=point(airfield,x,3.694,z+4.697);
const stops=[
  [mall,-11.7,33,0],[mall,-9.7,37.45,0],[mall,-10.924,33.667,2.55],
  [civic,-39.95,36.7,0],[civic,-36.18,36.8,0],[civic,-38.1,35.9,0]
];
for(const [area,X,Z,y] of stops){
  const a=point(area,X,eyeHeight+y,Z);
  // Three distinct targets, not just the aircraft centre.
  for(const b of [nose,cabin,tail]){
    const hits=cast(a,b,meshes);
    assert.ok(hits.length,JSON.stringify({a,b}));
  }
}
const window=airfield.views.window;
for(const t of [nose,tail])assert.equal(cast(point(airfield,window[0],eyeHeight,window[1]),t,meshes).length,0);
for(const [x,z,X,Z,w] of plantedEdges){
  const len=Math.hypot(X-x,Z-z);
  for(const t of [0,.5,1])for(const d of [-w,0,w]){
    assert.ok(!canWalk(...airfield.world(x+t*(X-x)+(Z-z)*d/len,z+t*(Z-z)-(X-x)*d/len)));
  }
}
for(const [x,z] of [[-18,45],[-18,51],[-30.76,52],[-31,54.85],[-31,55.6]]){
  assert.ok(canWalk(x,z),'blocked terminal approach '+[x,z]);
}
// A small status lamp used to be the only thing visible behind the sign.
// Intersect the cabinet excluding all text, animations and active parts.
for(const [id,x,y,z] of [['claim-1',-.808,1.727,0],['gate-1',-.81,2.042,.018],['tray-belt',-.712,1.862,-.393]]){
  const {frame,spec}=airPlan.mounted.find(m=>m.id===id);
  const list=[],f=studio(list);
  (await spec.load())(f,frame);
  f.finish();
  const solid=list.filter(m=>m.userData.architecture==='shell');
  const rear=new T.Vector3(x,y,z-.346),near=new T.Vector3(x,y,z-.004);
  assert.ok(cast(rear,near,solid).length,id+' missing back');
  assert.equal(cast(new T.Vector3(x,y,z+.23),new T.Vector3(x,y,z),solid).length,0,id+' lamp occluded');
}
console.log('PASS planted approach and clear apron, three lamp backs, screen cost',cost.total);
