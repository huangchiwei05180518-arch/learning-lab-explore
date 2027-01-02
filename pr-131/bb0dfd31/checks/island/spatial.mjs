// Guard against a visually invisible batching regression that makes every
// view of the island submit every terrain cell and shifted building.
import assert from 'node:assert/strict';
import * as T from '../../vendor/three.module.js';
import {overview,plazaTargets,plazaSigns} from '../../city/places.js';
import {batchMeshes} from '../../city/world.js';
import {trailMeshes} from '../../city/district-world.js';
import {terrainHeight,landscape} from '../../city/terrain.js?v=city-seabed-2';

// The poster buttons load before the renderer. Verify their projected
// anchor points for narrow, large, and fullscreen aspect ratios.
for(const ratio of [.41,.68,.82,1,1.48,1.85,2.06,2.8,3.37]){
  const view=overview(ratio),camera=new T.PerspectiveCamera(view.fov,ratio,.08,300);
  camera.position.fromArray(view.eye);camera.lookAt(...view.at);camera.updateMatrixWorld(true);
  for(const {id,px,py,depth} of plazaSigns(ratio)){
    const projected=new T.Vector3(...plazaTargets[id].sign).project(camera);
    assert.ok(depth>=.08&&depth<=300);
    assert.ok(Math.abs(px-projected.x)<1e-8&&Math.abs(py-projected.y)<1e-8,id);
  }
}
const shape=new T.BoxGeometry(),paint=new T.MeshStandardMaterial();
const input=[0,1,75,80].map(x=>{
  const m=new T.Mesh(shape,paint);
  // A parent transform was baked into the matrix. position is still zero.
  m.matrix.makeTranslation(x,0,0);
  return m;
});
const shifted=batchMeshes(input,24);
assert.equal(shifted.children.length,2);
assert.equal(shifted.children[0].geometry.index.count,2*shape.index.count);
assert.equal(shifted.children[1].geometry.attributes.position.getX(0),75.5);
assert.equal(input[2].position.x,0);

const terrain=trailMeshes().filter(m=>m.userData.tile!==undefined);
const {west,north,east,south}=landscape,step=3.3;
const width=Math.ceil((east+40-west)/step),depth=Math.ceil((south+24-north)/step);
const view=batchMeshes(terrain,24);
const all=new Map();
function add(p,n,i,color){
  const a=[0,1,2].map(j=>new T.Vector3().fromBufferAttribute(p,i+j));
  const u=Math.round((a[1].x-west)/step),v=Math.round((a[0].z-north)/step);
  const t=u+v*width;
  assert.ok(u>=0&&u<width&&v>=0&&v<depth);
  const dx=Math.min(west+(u+1)*step,east+40),dz=Math.min(north+(v+1)*step,south+24);
  const x=west+u*step,z=north+v*step;
  const first=Math.abs(a[0].x-x)<.001&&Math.abs(a[0].z-z)<.001;
  const key=t+(first?0:width*depth);
  const expected=first?[[x,z],[x,dz],[dx,z]]:[[dx,z],[x,dz],[dx,dz]];
  const normal=new T.Triangle(...a).getNormal(new T.Vector3());
  a.forEach((point,j)=>{
    const [px,pz]=expected[j];
    assert.ok(Math.abs(point.x-px)<.001&&Math.abs(point.z-pz)<.001);
    assert.ok(Math.abs(point.y-terrainHeight(px,pz))<.001);
    assert.ok(new T.Vector3().fromBufferAttribute(n,i+j).distanceTo(normal)<.009);
  });
  assert.ok(!all.has(key),'duplicate terrain triangle');
  all.set(key,color);
}
const byPoint=new Map();
for(const m of terrain){
  const {position}=m.geometry.attributes;
  const {r,g,b}=m.material.color;
  const colors=[r,g,b].map(v=>Math.round(v*65535));
  for(let i=0;i<position.count;i+=3){
    const key=[position.getX(i),position.getZ(i),position.getX(i+1)].join('/');
    byPoint.set(key,colors);
  }
}
for(const m of view.children){
  const g=m.geometry,{position:p,normal:n,color:c}=g.attributes;
  g.computeBoundingBox();
  const size=g.boundingBox.getSize(new T.Vector3());
  assert.ok(size.x<=16*step+.001&&size.z<=16*step+.001,'unbounded cell');
  for(let i=0;i<g.index.count;i+=3){
    const idx=g.index.getX(i);
    assert.equal(g.index.getX(i+1),idx+1);
    assert.equal(g.index.getX(i+2),idx+2);
    const color=byPoint.get([p.getX(idx),p.getZ(idx),p.getX(idx+1)].join('/'));
    for(let j=0;j<3;j++)assert.deepEqual(Array.from(c.array.subarray(3*(idx+j),3*(idx+j+1))),color);
    add(p,n,idx,color);
  }
}
assert.equal(all.size,width*depth*2);
console.log('OK',all.size,'terrain triangles,',view.children.length,'small bounds, original colours, normals and elevation');
