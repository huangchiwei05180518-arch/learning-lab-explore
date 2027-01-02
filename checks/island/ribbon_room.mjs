// Geometry and timing checks. Use the indoor work after the normal batching
// transform. Compare the mesh rim against the independent Möbius equation.
import assert from 'node:assert/strict';
import {PerspectiveCamera,Vector3,Euler} from '../../vendor/three.module.js';
import {room} from '../../city/architecture/campus-room.js';
import {batchMeshes,ribbonPose} from '../../city/world.js';
import {rimPoints,plinthLens} from '../../city/ribbon-room.js';
import {createRibbonPlayback} from '../../city/ribbon-view.js';
import {disposeBlock} from '../../city/architecture/resources.js';
import {museumFloor,exhibits} from '../../city/architecture/museum-layout.js';

const items=[];
for(const _ of(await room('museum')).build(items)){}
const model=batchMeshes(items);
assert.equal(model.children.filter(m=>m.material.userData.trace).length,1);
const rim=rimPoints(model),points=rim.points;
const [x,z]=museumFloor.world(...exhibits.mounted[0].frame.position);
assert.deepEqual(rim.center.toArray(),[x,ribbonPose.y,z]);
assert.ok(points[0].distanceTo(points.at(-1))<1e-5);
assert.ok(Math.abs(points[0].distanceTo(points[(points.length-1)/2])-1.1)<.001);
for(const k of [0,1,2]){
  const expected=new Vector3(1.29+(k===1?-.55:.55),0,0)
    .applyEuler(new Euler(...ribbonPose.rotation)).add(rim.center);
  assert.ok(points[k*(points.length-1)/2].distanceTo(expected)<.001);
}
for(const [w,h]of [[320,302],[390,534],[870,810],[284,244],[580,305]]){
  const camera=new PerspectiveCamera(60,w/h,.08,300);
  for(const [a,b]of [[0,4.38],[1.152,-3.426],[-3,.1],[3,-.01]]){
    const eye=new Vector3(x+a,1.69,z+b);
    const aim=plinthLens(eye,rim,{clientWidth:w,clientHeight:h});
    aim(camera);
    camera.updateProjectionMatrix();camera.updateMatrixWorld();
    assert.ok((camera.position.z-z)*b>0);
    for(const [i,v]of points.entries()){
      const p=v.clone().project(camera);
      assert.ok(Math.abs(p.z)<1);
      const gap=Math.min((1-Math.abs(p.x))*w,(1-Math.abs(p.y))*h)/2;
      assert.ok(gap>=(i?12.99:20.99),JSON.stringify({gap,w,h,a,b,i}));
    }
  }
}
disposeBlock(model);

let pose,timer,report;
const playback=createRibbonPlayback({frame(cb){timer=cb;return 1;},
  cancel(){timer=null;},reduced:()=>false,report(r){report=r;},draw(x){pose=x;}});
assert.equal(pose,0);
playback.advance();timer(0);timer(650);assert.equal(pose,.25);
playback.seek(.45);assert.equal(timer,null);assert.equal(pose,.45);
playback.advance();timer(660);timer(2091);assert.equal(pose,1);
assert.ok(report.status.includes('相對側'));
playback.seek(1.6);playback.advance();timer(2100);timer(3141);
assert.equal(pose,2);assert.ok(report.status.includes('回到起點'));
playback.advance();timer(3200);assert.equal(pose,0);
playback.stop();playback.seek(1);assert.equal(pose,0);
console.log('PASS original mesh, opposite edge, closure, portrait / landscape, interrupt and resume');
