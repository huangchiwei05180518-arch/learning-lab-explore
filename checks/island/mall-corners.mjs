// Exact corner data, without a browser. Run mall-corners.py as well for
// final painted sheets and per-layer hashes across two revisions.
import assert from 'node:assert/strict';
import {BufferAttribute,BufferGeometry,Mesh} from '../../vendor/three.module.js';
import {shareCorners} from '../../city/architecture/compact-facets.js';
import {duringBuild,sceneBytes} from '../../city/architecture/resources.js';
import {buildMall} from '../../city/mall-world.js';
import {fashion} from '../../city/architecture/boutiques.js';
import {foodStreet} from '../../city/architecture/food-street.js';
import {homeFloor} from '../../city/architecture/home-floor.js';
import {atrium,clothing,coffeeStand} from '../../city/architecture/shops.js';
import {southPassage} from '../../city/architecture/mall-passage.js';

const meshes=[],meter={bytes:0,peak:0};
for(const make of [buildMall,fashion,foodStreet,homeFloor,atrium,clothing,coffeeStand,southPassage])make(meshes);
let before=sceneBytes(meshes),corners=0;
// A tiny difference to the number of opaque vertices can double the
// entire index buffer. In Node the sign fallback adds solid faces that
// use a separate atlas in Chromium. Account for each layer independently.
let expected=0,packed=0;
function footprint(m){
  const g=m.geometry,{position:p,color:c}=g.attributes;
  if(!m.userData.architecture||!g.index||!c||p.count<256)return null;
  assert.equal(Object.keys(g.attributes).length,2);
  const a=new Uint32Array(p.array.buffer,p.array.byteOffset,p.array.length);
  const b=c.array,keys=new Set();
  for(let k=0;k<a.length;k+=3)keys.add([a[k],a[k+1],a[k+2],b[k],b[k+1],b[k+2]].join('/'));
  const size=keys.size;
  const stride=size===p.count?g.index.array.BYTES_PER_ELEMENT:size<65535?2:4;
  return {size,stride,bytes:size*15+stride*g.index.count};
}
function verify(mesh){
  const g=mesh.geometry,was=g.clone();
  const need=footprint(mesh);
  const initial=sceneBytes(mesh).geometry;
  duringBuild(meter,()=>shareCorners(mesh));
  if(need){
    assert.equal(g.attributes.position.count,need.size);
    assert.equal(g.index.array.BYTES_PER_ELEMENT,need.stride);
    assert.equal(sceneBytes(mesh).geometry,need.bytes);
    expected+=initial-need.bytes;
    packed+=need.size<65535?1:0;
  }else assert.equal(sceneBytes(mesh).geometry,initial);
  assert.equal(meter.bytes,0);
  if(!g.index)return;
  assert.equal(g.index.count,was.index.count);
  for(const [key,a] of Object.entries(g.attributes)){
    const b=was.attributes[key];
    assert.equal(a.normalized,b.normalized);
    assert.equal(a.array.constructor,b.array.constructor);
    assert.equal(a.itemSize,b.itemSize);
    for(let i=0;i<g.index.count;i++){
      const x=g.index.getX(i),y=was.index.getX(i);
      assert.ok(x<a.count);
      for(let j=0;j<a.itemSize;j++)assert.equal(a.array[x*a.itemSize+j],b.array[y*b.itemSize+j]);
    }
  }
  corners+=g.index.count;
}
for(const m of meshes)verify(m);
const now=sceneBytes(meshes);
assert.equal(now.triangles,before.triangles);
assert.equal(before.geometry-now.geometry,expected);
assert.ok(expected>0&&packed>0);
console.log('verified',expected,'saved bytes,',packed,'16-bit layers');
console.log('PASS',corners,'corners',meshes.length,'layers',before.geometry,'->',now.geometry,
  'geometry bytes',meter.peak,'temporary bytes');

// 65535 is the WebGL primitive restart sentinel. Keep 32-bit indices
// whenever that value or a larger one is needed.
for(const count of [65534,65535,65536,75001]){
  const g=new BufferGeometry(),n=count+1;
  const points=new Float32Array(n*3),colors=new Uint8Array(n*3);
  for(let i=0;i<count;i++)points[i*3]=i;
  points[0]=-0;points[count*3]=-0;
  g.setIndex(new BufferAttribute(Uint32Array.from({length:n},(_,j)=>j),1));
  g.setAttribute('position',new BufferAttribute(points,3));
  g.setAttribute('color',new BufferAttribute(colors,3,true));
  const m=new Mesh(g);m.userData.architecture='shell';
  verify(m);
  assert.equal(g.attributes.position.count,count);
  assert.equal(g.index.array.BYTES_PER_ELEMENT,count<65535?2:4);
  assert.equal(g.index.getX(count),0);
}
console.log('PASS exact remapping across the 16-bit index boundary');
