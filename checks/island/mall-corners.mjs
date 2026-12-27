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
import {lobby,filmHall} from '../../city/architecture/cinema.js';

const meshes=[],meter={bytes:0,peak:0};
for(const make of [buildMall,fashion,foodStreet,homeFloor,atrium,clothing,coffeeStand,lobby,filmHall])make(meshes);
let before=sceneBytes(meshes),corners=0;
function verify(mesh){
  const g=mesh.geometry,was=g.clone();
  duringBuild(meter,()=>shareCorners(mesh));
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
assert.ok(before.geometry-now.geometry>640*1024);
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
