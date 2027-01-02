// The follow camera shares the real street mesh. A wide, turned or
// reset view must still see every original face which crosses that view.
import assert from 'node:assert/strict';
import * as T from '../../vendor/three.module.js';
import {trackPass} from '../../city/play/track-pass.js';

const scene=new T.Scene(),gym=new T.Group(),camera=new T.PerspectiveCamera(65,.48,.08,68);
gym.position.set(2,0,-1);
gym.rotation.y=.21;
scene.add(new T.HemisphereLight(),new T.DirectionalLight(),gym);
function field(){
  const g=new T.BufferGeometry(),coords=[],indices=[];
  for(let j=-20;j<=20;j++)for(let i=-20;i<=20;i++){
    const base=coords.length/3;
    coords.push(i-.4,0,j,i+.4,0,j,i,1,j);
    indices.push(base,base+1,base+2);
  }
  // A face spanning both side planes has no inside vertex.
  coords.push(-28,0,-4,28,0,-4,0,50,-4);
  indices.push(indices.length,indices.length+1,indices.length+2);
  g.setAttribute('position',new T.Float32BufferAttribute(coords,3));
  g.setIndex(indices);
  return g;
}
function piece(g=field()){
  const o=new T.Mesh(g,new T.MeshBasicMaterial());
  o.userData.architecture='shell';gym.add(o);
  return o;
}
const main=piece(),shared=piece(),other=piece(shared.geometry),remote=piece(),glass=piece();
remote.position.x=240;
glass.material.transparent=true;
const clipped=piece();clipped.geometry.setDrawRange(3,30);
const gate=piece();gate.userData.skate='arch';
const m=new T.MeshStandardMaterial({color:0xeaddc1});
m.userData.ground=true;
const floor=new T.Mesh(new T.PlaneGeometry(18,36),m);
floor.rotation.x=-Math.PI/2;gym.add(floor);
scene.updateMatrixWorld();
const g=main.geometry,original=g.index.array.slice(),coords=g.attributes.position;
const pass=trackPass(scene,gym,new T.Sphere(new T.Vector3(),94));
assert.equal(pass.bytes,original.byteLength+coords.count);
let released=0;
function check(x,z,yaw,aspect,roll=0){
  camera.aspect=aspect;
  camera.updateProjectionMatrix();
  camera.position.set(x,1,z);
  camera.rotation.set(-.11,yaw,roll,'YXZ');
  camera.updateMatrixWorld();
  pass.frame(camera);
  assert.ok(g.drawRange.count>0&&g.drawRange.count<original.length);
  const shown=new Set(g.index.array.subarray(0,g.drawRange.count));
  const projection=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    .multiply(main.matrixWorld);
  const p=new T.Vector3();
  let visible=0;
  for(let i=0;i<coords.count;i++){
    p.fromBufferAttribute(coords,i).applyMatrix4(projection);
    if(Math.max(Math.abs(p.x),Math.abs(p.y),Math.abs(p.z))>1)continue;
    assert.ok(shown.has(i));visible++;
  }
  if(!yaw)assert.ok(shown.has(coords.count-1));
  assert.ok(visible>5);
  for(const mesh of [shared,other,remote,glass,gate])assert.equal(mesh.geometry.drawRange.count,Infinity);
  assert.deepEqual(clipped.geometry.drawRange,{start:3,count:30});
  assert.ok(floor.material.isMeshBasicMaterial);
  return g.index.version;
}
const v=check(0,0,0,.48);
assert.equal(check(.01,0,0,.48),v);
assert.ok(check(.4,-1,.28,2.13,.045)>v);
check(-5,-6,Math.PI,.65,-.03);
function intact(){
  assert.equal(floor.material,m);
  assert.equal(g.drawRange.count,Infinity);
  assert.deepEqual(g.index.array,original);
  assert.deepEqual(g.index.updateRanges,[]);
}
pass.reset();intact();
check(0,0,0,.48);
floor.material.addEventListener('dispose',()=>released++);
pass.dispose();intact();pass.dispose();
assert.equal(released,1);
console.log('Follow camera: narrow, reused, landscape, reversed, reset, re-entered. Shared and moving meshes untouched.');
