// No canvas required. Exercise the exact station modules, including their
// shaders' input geometry and the collision rectangles used on the site.
import assert from 'node:assert/strict';
import * as T from '../../vendor/three.module.js';
import {orbitalStation} from '../../city/flight/orbital-station.js';
import {deckPlan,clearDeck,stationInterior} from '../../city/flight/station-interior.js';
import {duringBuild,disposeBlock,sceneBytes} from '../../city/architecture/resources.js';

const stats={peak:0,bytes:0};
const assembly=duringBuild(stats,orbitalStation),station=assembly.lab;
const power=station.getObjectByName('Solar wings');
const visit=stationInterior(power);
const {scene,windows,cabin,meter}=visit;
assert.equal(stats.bytes,0);
assert.equal(meter.bytes,0);
assert.equal(scene.getObjectByName('Photovoltaic blankets').geometry,
  station.getObjectByName('Photovoltaic blankets').geometry,'Panel buffers must be borrowed');
const total=sceneBytes([station,scene,windows]);
const outer=sceneBytes(station);
const inside=sceneBytes([cabin,windows]);
assert.equal(total.geometry,outer.geometry+inside.geometry,'Duplicate station buffers');
assert.ok(outer.triangles<28000&&inside.triangles<46000);
assert.ok(total.total+meter.peak<8*1024*1024);
for(const root of [station,scene,windows]){
  root.updateMatrixWorld(true);
  root.traverse(m=>{
    if(!m.isMesh)return;
    const g=m.geometry;
    for(const a of Object.values(g.attributes))assert.ok(a.array.every(Number.isFinite),m.name);
    assert.ok(g.index.array.every(i=>i<g.attributes.position.count),m.name);
    g.computeBoundingBox();
    assert.ok(Number.isFinite(g.boundingBox.min.x));
  });
}
const [a,b,c,d]=deckPlan.passage,[e,f,g,h]=deckPlan.laboratory;
const [start,z0]=deckPlan.entry;
// Full geometry also matters between the ray samples. A near-plane
// corner never extends beyond 7.5 cm, even on an ultrawide screen.
const hulls=[deckPlan.passage,deckPlan.laboratory].flatMap(([x0,x1,z0,z1])=>{
  const slab=(y0,y1)=>new T.Box3(new T.Vector3(x0,y0,z0),new T.Vector3(x1,y1,z1));
  return [slab(.08,1.96),slab(deckPlan.eye,deckPlan.eye).expandByScalar(.075)];
});
const tri=new T.Triangle();
for(const block of [cabin,windows])block.traverse(m=>{
  if(!m.isMesh)return;
  const {index,attributes:{position}}=m.geometry;
  for(let i=0;i<index.count;i+=3){
    tri.setFromAttributeAndIndices(position,index.getX(i),index.getX(i+1),index.getX(i+2));
    for(const point of [tri.a,tri.b,tri.c])point.applyMatrix4(m.matrixWorld);
    assert.ok(hulls.every(box=>!box.intersectsTriangle(tri)),m.name+' entered the walkable volume');
  }
});
const ray=new T.Raycaster();
const cast=(x,z,dx,dz,y=deckPlan.eye,dy=0,root=cabin)=>{
  ray.set(new T.Vector3(x,y,z),new T.Vector3(dx,dy,dz).normalize());
  return ray.intersectObject(root,true)[0]?.distance??Infinity;
};
// Uninterrupted clearance at eye, waist and ankle heights. Walk nearest
// both jambs of the side hatch and through each threshold in both directions.
for(const y of [.09,.86,deckPlan.eye,1.941]){
  for(const x of [a+.002,start,b-.002]){
    assert.ok(cast(x,z0,0,-1,y)>z0-c-.36,'Obstructed corridor at '+[x,y]);
    assert.ok(cast(x,c+.08,0,1,y)>d-c-.41,'Obstructed return at '+[x,y]);
  }
  for(const z of [g+.03,-1,h-.03]){
    assert.ok(cast(0,z,1,0,y)>f-.1,'Obstructed lab entry at '+[y,z]);
    assert.ok(cast(f-.25,z,-1,0,y)>f-.26,'Obstructed lab exit at '+[y,z]);
  }
}
for(let i=0;i<300;i++){
  const t=i/300;
  const z=c+.01+(d-c-.02)*t,X=e+.01+(f-e-.02)*t;
  assert.ok(clearDeck(0,z)&&clearDeck(X,-1));
  assert.ok(!clearDeck(a-.01,z)&&!clearDeck(X,c-.1));
}
assert.ok(!clearDeck(0,c-.01)&&!clearDeck(0,d+.01)&&!clearDeck(f+.01,-1));
assert.ok(!clearDeck(f-.05,g-.02)&&!clearDeck(f-.05,h+.02));
assert.ok(clearDeck(0,deckPlan.observationAt-.1)&&clearDeck(deckPlan.experimentAt+.1,-1));
// The view through the centre and all six side lights is real space.
assert.equal(cast(0,-10,0,-1),Infinity);
for(let i=0;i<6;i++){
  const theta=(i+.5)*Math.PI/3;
  assert.equal(cast(0,-10,1.7*Math.cos(theta),-3.22,deckPlan.eye,1.21*Math.sin(theta)),
    Infinity,'Cupola spoke blocks a pane '+i);
}
assert.ok(cast(0,3.6,0,1)<1.48,'Missing closed hatch');
assert.ok(cast(0,-4,1,0)<2.05,'Missing corridor wall');
assert.ok(cast(0,-4,-1,0)<2.05,'Missing corridor wall');
assert.ok(cast(0,-10.102,-1,0,1.589)===Infinity,'Side window blocked');
// Strafe across the entrance without tapping "look at equipment". The
// diagram and header must fit the portrait lens with a margin even if a
// held movement button takes one or two extra frames to release.
for(const x of [4.17,4.64,f-.002])for(const z of [-1,-1.8]){
  const depth=z+4.565;
  for(const u of [3.985,5.295])for(const y of [1.009,2.042,2.37]){
    const dx=u-x,dy=y-deckPlan.eye;
    const distance=cast(x,z,dx,-depth,deckPlan.eye,dy);
    assert.ok(Math.abs(distance-Math.hypot(dx,depth,dy))<.002,'Blocked lab diagram at '+[x,z,u,y]);
    for(const [width,height] of [[320,568],[320,720],[390,844]]){
      const scale=width/(.89*depth);
      const column=width/2+dx*scale,row=height/2-dy*scale;
      assert.ok(column>=12&&column<=width-12&&row>60&&row<height-190,
        'Lab display cropped at '+[width,height,x,z,u,y]);
    }
  }
}
const ground=cabin.getObjectByName('Fixed chamber'),fall=cabin.getObjectByName('Falling chamber');
const first=fall.position.y;
assert.ok(ground.position.z<fall.position.z&&ground.position.y===first);
visit.release(.3);
assert.ok(Math.abs(ground.position.y-first+.441)<1e-8&&fall.position.y===first);
visit.release(0);
assert.equal(ground.position.y,first);
// The visitor owns its geometry, but never the flight's power truss.
const disposed=new Set();
for(const root of [station,cabin,windows])root.traverse(m=>{
  if(!m.isMesh)return;
  for(const obj of [m.geometry,m.material])obj.addEventListener('dispose',()=>disposed.add(obj));
});
visit.dispose();
assert.ok(disposed.has(ground.geometry)&&!windows.children.length);
power.traverse(m=>{if(m.isMesh)assert.ok(!disposed.has(m.geometry)&&!disposed.has(m.material));});
const blanket=station.getObjectByName('Photovoltaic blankets').geometry;
// Release the opaque hull but never the shared wing. Repeated frames of
// a held dock must not construct a second copy of the exterior.
assert.ok(meter.peak<1.4*1024**2);
for(let i=0;i<2;i++){
  const shell=station.getObjectByName('Pressure hull, lab, cupola and arm');
  let released=0;
  shell.geometry.addEventListener('dispose',()=>released++);
  assert.equal(assembly.board(),power);
  assert.equal(assembly.board(),power);
  assert.equal(released,1);
  assert.equal(station.children.length,1);
  assert.ok(!disposed.has(blanket));
  assert.ok(outer.total-sceneBytes(station).total>1.4*1024**2);
  assert.ok(duringBuild(stats,assembly.restore));
  assert.ok(!assembly.restore());
  assert.deepEqual(sceneBytes(station),outer);
  assert.equal(station.getObjectByName('Photovoltaic blankets').geometry,blanket);
}
disposeBlock(station);
assert.ok(disposed.has(blanket));
console.log('PASS docking shell, deck, windows, labs and disposal',JSON.stringify({
  outer:outer.triangles,cabin:inside.triangles,uniqueBuffers:total.geometry,build:[stats.peak,meter.peak]
}));
