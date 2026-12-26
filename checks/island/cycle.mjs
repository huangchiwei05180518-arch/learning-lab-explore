// Geometry, gearing and grading at representative edges, independent of the HUD.
import assert from 'node:assert/strict';
import {build,walks} from '../../city/architecture/harbour.js';
import {harbour} from '../../city/architecture/sites.js';
import {rack,rackBlocked,cycleAccess,rackWalk} from '../../city/architecture/cycle-plan.js';
import {batchMeshes} from '../../city/world.js';
import {sceneBytes,disposeBlock} from '../../city/architecture/resources.js';
import {radius,arm,crankX,crankY} from '../../city/architecture/cycle-rack.js';
import {leg} from '../../city/play/cycle-rider.js';
import {cycling,wheel,course,turnLimit} from '../../city/play/gears.js';

const near=(a,b,eps=1e-7)=>assert.ok(Math.abs(a-b)<eps,`${a} ≠ ${b}`);
const dist=(a,b)=>Math.hypot(...a.map((n,i)=>n-b[i]));
near(radius*2*Math.PI,wheel);
for(const side of [-1,1])for(const theta of [0,Math.PI*.5,Math.PI*1.5,2*Math.PI]){
  const {foot,knee,hip,ankle}=leg(side,theta);
  near(foot[0],crankX+side*arm*Math.cos(theta));
  near(foot[1]-.054,crankY-side*arm*Math.sin(theta));
  near(dist(knee,hip),.432);
  near(dist(ankle,knee),.422);
}
const block=[];
Array.from(build(block));
const model=batchMeshes(block);
const bike=model.getObjectByName('pier-cycle');
assert.ok(bike?.userData.drive);
assert.equal(model.children.filter(m=>m.name==='pier-cycle').length,1);
function pose(){
  model.updateMatrixWorld(true);
  const positions=[];
  bike.traverse(m=>positions.push(...m.matrixWorld.elements));
  return positions;
}
const parked=pose();
bike.userData.drive(.6,1,.23,2);
assert.notDeepEqual(pose(),parked);
bike.userData.park();
assert.deepEqual(pose(),parked);
const bytes=sceneBytes(model).total;
assert.ok(bytes<3*1024**2);
disposeBlock(model);
assert.equal(walks[0].stops.length,12);
const [x,z]=harbour.world(rack.x,rack.z);
assert.ok(rackBlocked(x,z));
const [,u,v]=rackWalk.stops[0];
assert.ok(!rackBlocked(u,v));
assert.equal(cycleAccess({mode:'walk',x:u,z:v}),'rack');
assert.equal(cycleAccess({mode:'walk',x:u,z:v,flying:true}),'');
const c=course();
assert.ok(c.length>56&&c.length<57);
near(c.at(0).x,rack.x);near(c.at(0).z,rack.z);
assert.ok(c.sample(4).grade>.03&&c.sample(c.length-4).grade<-.03);
assert.ok(c.warn<c.bend&&c.bend<c.out&&c.out<c.length);
assert.ok(c.scratch<16*1024);
function reach(g,done,hz=30){
  for(let n=0;n<hz*48&&!done();n++)g.advance(1/hz);
  assert.ok(done(),JSON.stringify(g.s));
}
const a=cycling(),b=cycling();
b.shift();
for(const rider of [a,b]){
  rider.s.m=4;rider.pedal();rider.advance(.5);
}
assert.ok(a.s.v>b.s.v&&b.s.v>0);
a.shift();near(a.s.partial,0);
a.pedal();
const {m,angle}=a.s;
a.advance(.25);
assert.ok(a.s.m>m);
near(a.s.angle,angle);
assert.deepEqual(a.s.records,[0,0]);
a.brake();a.advance(1);near(a.s.v,0);
a.pedal();a.advance(.1);assert.ok(a.s.v>0);
// The visible one-decimal reading and the pass limit must agree.
for(const [v,phase] of [[turnLimit+.04,'riding'],[turnLimit+.06,'miss']]){
  const t=cycling();
  Object.assign(t.s,{phase:'riding',v,m:c.bend-.0001});
  t.advance(.0002);assert.equal(t.s.phase,phase);
}
for(const hz of [30,60]){
  let earned=0;
  const g=cycling(()=>earned++),{s,loop}=g;
  const to=fn=>reach(g,fn,hz);
  g.pedal();to(()=>s.m>=loop.warn);g.brake();to(()=>s.phase==='miss');
  assert.equal(s.reason,'missing');assert.equal(earned,0);
  assert.deepEqual(s.records,[2.1,0]);
  g.restart();to(()=>s.phase==='ready');
  near(s.m,0);assert.deepEqual(s.records,[0,0]);
  g.pedal();to(()=>s.records[0]);g.shift();to(()=>s.phase==='miss');
  assert.equal(s.reason,'fast');assert.ok(s.arrivalSpeed>turnLimit);assert.equal(earned,0);
  g.restart();to(()=>s.phase==='ready');near(s.m,loop.warn-4);
  assert.deepEqual(s.records,[2.1,4.2]);
  g.pedal();to(()=>s.m>=loop.warn);g.brake();to(()=>s.m>loop.bend);
  assert.ok(s.slow&&s.v<=turnLimit);
  g.steer(2);to(()=>s.m>loop.out);
  assert.ok(s.lateral>0&&s.lateral<=.314&&!s.slow);
  g.steer(0);g.shift();to(()=>s.phase==='done');
  near(s.m,loop.length);
  g.brake();g.pedal();g.advance(.5);
  assert.equal(earned,1);
}
console.log('Pier · 12 existing stops · ride',c.length.toFixed(2),'m ·',bytes,'B · 1:1 / 2:1, coast, turn, retry and completion OK');
