// Ink drawn from solid triangles is not in either texture atlas. A camera
// can clip through the backboard, so depth testing alone cannot hide the
// far inscription. Check both the final geometry and the software renderer.
import assert from 'node:assert/strict';
import * as T from '../../vendor/three.module.js';
import {streetMeshes,trailMeshes} from '../../city/district-world.js';
import {batchMeshes} from '../../city/world.js';
import {softwareRenderer} from '../../city/software.js';
import {fire,marketSite} from '../../city/architecture/sites.js';
import {readingNook} from '../../city/campus-reading.js';

const normal=new T.Vector3(),position=new T.Vector3();
const counts=new Map();
for(const [name,parts] of [['walk',trailMeshes()],['street',streetMeshes()]]){
  const group=batchMeshes(parts,24);
  group.updateMatrixWorld(true);
  for(const m of group.children){
    if(!m.material.userData.inscription)continue;
    assert.equal(m.material.side,T.FrontSide);
    const {attributes:a}=m.geometry;
    const matrix=new T.Matrix3().getNormalMatrix(m.matrixWorld);
    for(let i=0;i<a.position.count;i++){
      normal.fromBufferAttribute(a.normal,i).applyNormalMatrix(matrix);
      position.fromBufferAttribute(a.position,i).applyMatrix4(m.matrixWorld);
      const {x,y,z}=position;
      let id;
      if(name==='street'){
        const market=m.userData.architecture==='street-letters';
        id=market?'market':'fire';
        const yaw=(market?marketSite:fire).heading;
        assert.ok(normal.z*Math.cos(yaw)+normal.x*Math.sin(yaw)>.99);
      }else if(y<.1){
        id='floor';
        assert.ok(normal.y>.99);
        assert.equal(m.userData.architecture,'reading-inlay');
      }else if(y<1.4){
        id='ticket';
        assert.ok(normal.x<-.99);
      }else{
        const shelf=x<(readingNook.A[1]+readingNook.B[0])/2?'A':'B';
        const direction=Math.sign(z-15.43);
        id=shelf+(direction<0?'-aisle':'-return');
        assert.ok(direction*normal.z>.99,id);
      }
      counts.set(id,1+(counts.get(id)||0));
    }
  }
}
assert.deepEqual([...counts.keys()].sort(),[
  'A-aisle','A-return','B-aisle','B-return','fire','floor','market','ticket'
]);
for(const key of ['A','B'])assert.equal(counts.get(key+'-aisle'),counts.get(key+'-return'));

// Reproduce the far stroke of a board after the backing has fallen entirely
// behind the near plane. The edge case straddles that plane at an angle.
const camera=new T.PerspectiveCamera(68,1,.085,12);
camera.updateMatrixWorld();
const ctx={
  createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)};},
  putImageData(frame){this.frame=frame.data;}
};
const wall=new T.Mesh(new T.PlaneGeometry(8,8).translate(0,0,-2),new T.MeshBasicMaterial({color:0x183044}));
function draw(...children){
  const renderer=softwareRenderer({getContext(){return ctx;}},{children});
  renderer.setSize(80,80);
  renderer.render(null,camera);
  return ctx.frame;
}
const plain=draw(wall);
for(const angle of [0,.62]){
  const ink=new T.MeshStandardMaterial({color:0xffebbe});
  ink.userData.inscription=true;
  const stroke=reverse=>{
    const g=new T.PlaneGeometry(.1,.065);
    if(reverse)g.rotateY(Math.PI);
    return new T.Mesh(g.rotateY(angle).translate(0,0,-.088),ink);
  };
  const front=draw(stroke(false),wall);
  assert.ok(front.some((v,i)=>v!==plain[i]));
  assert.deepEqual(draw(stroke(true),wall),plain);
  assert.deepEqual(draw(wall,stroke(true)),plain);
  assert.deepEqual(draw(stroke(true),stroke(false),wall),front);
}
console.log('PASS oriented ink, backed and clipped strokes',Object.fromEntries(counts));
