// Real firehouse meshes, real stops. Which boards can be read from there?
// Only the sheet artwork is stubbed. Positions and occluders are the city's.
import assert from 'node:assert/strict';
import * as T from '../../vendor/three.module.js';

const text={measureText:s=>({width:20*s.length}),getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)})};
const pen=new Proxy(text,{get:(t,k)=>t[k]??(()=>({addColorStop(){}})),set:()=>true});
globalThis.document={createElement:()=>({getContext:()=>pen})};
globalThis.Path2D=class{};
const {firehouse}=await import('../../city/architecture/firehouse.js');
const {letterPlates,readSigns}=await import('../../city/architecture/sign-legibility.js');
const {eyeHeight}=await import('../../city/terrain.js');
const {walks}=await import('../../city/architecture/visits.js');
const {addWaymarks}=await import('../../city/architecture/waymarks.js');

const model=new T.Group(),parts=[];
for(const _ of firehouse(parts));
model.add(...parts);
letterPlates(model);
model.updateMatrixWorld(true);

const walk=walks.find(w=>w.id==='fire-station');
const W=1190,H=548,camera=new T.PerspectiveCamera(84,W/H,.08,300);
function stand(x,z,yaw,pitch,lift=0){
  camera.position.set(x,eyeHeight+lift,z);
  camera.rotation.set(pitch,yaw,0,'YXZ');
  camera.updateMatrixWorld(true);
}
const at=(name)=>{
  const s=walk.stops.find(s=>s[0]===name);
  assert.ok(s,name);
  stand(s[1],s[2],s[3],s[4],s[5]);
};
function read(zones=[]){
  const seen=[];
  readSigns([model],camera,W,H,zones,r=>{
    const p=r.mesh.geometry.attributes.position,a=new T.Vector3(),b=new T.Vector3();
    a.fromBufferAttribute(p,r.first+1);b.fromBufferAttribute(p,r.first+2);
    seen.push({...r,at:a.add(b).multiplyScalar(.5).applyMatrix4(r.mesh.matrixWorld).clone()});
  });
  return (x,y,z)=>seen.find(s=>s.at.distanceTo(new T.Vector3(x,y,z))<.09);
}
let passed=0;
const clear=(r,name)=>{assert.ok(r&&r.fade<.05,name+' should stay: '+JSON.stringify(r&&[r.fade,r.lost]));passed++;};
const gone=(r,name)=>{assert.ok(r&&r.fade>.95,name+' should fade: '+JSON.stringify(r&&[r.fade,r.lost]));passed++;};

// 01: the third row of the dispatch board is behind the officer and a screen.
at('進門看接報');
let find=read();
clear(find(-22.83,.81,36.42)||find(-22.827,.705,36.42),'front of the dispatch desk');
gone(find(-20.65,1.18,36.06),'03 on the dispatch board');
// 02: from the kit racks the same row is in the open.
at('看消防裝備');
find=read();
clear(find(-20.65,1.18,36.06),'03 seen from the racks');
// 03: the tender stands in front of the cleaning counter.
at('到水箱車駕駛座');
find=read();
{
  const seen=[];
  readSigns([model],camera,W,H,[],r=>seen.push(r));
  assert.ok(seen.some(r=>r.cut<.02&&r.fade>.95),'a board hidden by the vehicle alone');passed++;
}
// 07: only the controls and the canvas edge cut the neighbours short.
at('看救護車');
find=read();
clear(find(-29.33,3.24,37.89),'ambulance bay');
const open=find(-26.36,3.15,37.75);
// A button across the last two characters, wherever this lens puts them.
const mark=new T.Vector3(-25.6,3.155,37.75).project(camera);
const bx=(1+mark.x)*W/2,by=(1-mark.y)*H/2,box=[bx-45,by-25,bx+45,by+25],middle=[-29.33,3.24,37.89];
find=read([box]);
assert.ok(find(-26.36,3.15,37.75).cut>open.cut+.1,'a button over the next bay');passed++;
gone(find(-26.36,3.15,37.75),'tender bay below a button');
clear(find(...middle),'ambulance bay beside a button');
// The state follows the view. Stepping back to an open view restores it.
find=read([[0,0,W,H]]);gone(find(...middle),'covered canvas');
find=read();clear(find(...middle),'restored');

// The shared street nameplate fades on a copy. Other streets keep theirs.
const far=[],other=[];
addWaymarks(far,'civic');addWaymarks(other,'mall');
const plate=far.find(m=>m.userData.lettering),untouched=other.find(m=>m.userData.lettering).material;
const own=plate.material,map=own.map;
const group=new T.Group();group.add(...far);letterPlates(group);group.updateMatrixWorld(true);
assert.equal(untouched,own);assert.notEqual(plate.material,own);assert.equal(plate.material.map,map);
assert.ok(!untouched.userData.plates);passed++;
// Both atlases must really receive the blank-plate lookup.
for(const m of [plate.material,parts.find(m=>m.userData.lettering&&!m.userData.lintel).material]){
  const shader={vertexShader:'#include <uv_vertex>',fragmentShader:'#include <map_fragment>\n#include <color_fragment>'};
  m.onBeforeCompile(shader);
  assert.match(shader.fragmentShader,/mix\(texture2D\(map, ?vMapUv\),textureLod/);
  assert.match(shader.vertexShader,/vPlate=plate/);passed++;
}
const centre=new T.Vector3(),p=plate.geometry.attributes.position,first=plate.userData.lettering[0];
for(let k=0;k<4;k++)centre.add(new T.Vector3().fromBufferAttribute(p,first+k).multiplyScalar(.25));
const look=(dx)=>{
  camera.position.set(centre.x+dx,centre.y,centre.z+5);camera.rotation.set(0,0,0);camera.updateMatrixWorld(true);
  let r;readSigns([group],camera,W,H,[],s=>{if(s.first===first)r=s;});return r;
};
clear(look(0),'nameplate in view');gone(look(9.5),'nameplate across the canvas edge');

const t=performance.now();let n=0;
for(let i=0;i<12;i++)for(const s of walk.stops){stand(s[1],s[2],s[3]+i*.03,s[4],s[5]);readSigns([model],camera,W,H,[]);n++;}
console.log('PASS',passed,'checks ·',((performance.now()-t)/n).toFixed(2),'ms per view');
