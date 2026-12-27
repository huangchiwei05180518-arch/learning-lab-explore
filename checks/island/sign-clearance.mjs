// Verify legibility against the real canopy and door frames. The software
// test checks winding separately. Here an earlier solid hit is a failure.
import assert from 'node:assert/strict';
import * as T from '../../vendor/three.module.js';
import {buildMall,lobbyExit} from '../../city/mall-world.js';
import {mallRooms} from '../../city/mall-layout.js';
import {mall} from '../../city/architecture/sites.js';
import {cinemaStair} from '../../city/mall-stairs.js';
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
  ['street',42.034,front-inset+.101,2.297,1.503,.272]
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

// The end of the free walk can be off centre. At the measured threshold,
// keep both exit words inside the narrow view as well as below the header.
const failures=[];
for(const w of [320,390]){
  const h=w===320?568:844;
  const camera=new T.PerspectiveCamera(98,w/h,.08,300);
  camera.position.set(x-.216,eyeHeight,37.104);
  camera.rotation.set(.067,Math.PI,0,'YXZ');camera.updateMatrixWorld();
  for(const dx of [-.45,.45])for(const dy of [-.45,.45]){
    const p=new T.Vector3(x+dx*width,mid+dy*height,front-inset).project(camera);
    if(Math.abs(p.x)>.98||p.y>.62)failures.push(['exit',w,p.x,p.y]);
  }
}
// Test the actual title and both halves of the suspended board from the
// screen positions reached by foot and by the original cinema entrance.
const [ax,az]=mall.entrances.cinema;
const face=cinemaStair.bottom+.025-.052;
for(const [name,origin,u,y,z,w,h] of [
  ...[40.27,40.595,42.034].map(v=>['title',[x-.215,eyeHeight,v],x,3.204,38.283,2.842,.448]),
  ...[[ax,eyeHeight,az],[-4.073,eyeHeight,31.35]].flatMap(eye=>[
    ['cinema',eye,-3.841,2.53,face,1.09,.325],
    ['escalator',eye,-4.873,2.53,face,.857,.325]
  ])
]){
  let hidden=0;
  const p=new T.Vector3(...origin);
  for(const dx of [-.44,0,.44])for(const dy of [-.42,0,.42]){
    const dir=new T.Vector3(u+w*dx,y+h*dy,z).sub(p),length=dir.length();
    const [hit]=new T.Raycaster(p,dir.normalize()).intersectObjects(solid,false);
    if(!hit||Math.abs(hit.distance-length)>.002)hidden++;
  }
  if(hidden)failures.push([name,origin,hidden]);
}
console.log('Exit projection and obstructions',JSON.stringify(failures));
assert.deepEqual(failures,[]);
