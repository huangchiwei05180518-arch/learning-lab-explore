// Sample actual control timing and both edges of the marked course.
import assert from 'node:assert/strict';
import {course,skateWorld,onTrack,skateBlocked} from '../../city/architecture/skate-plan.js';
import {ride,steeringSpan} from '../../city/play/roll.js';
import {sceneBytes,disposeBlock} from '../../city/architecture/resources.js';
import {skater} from '../../city/play/skater.js';

const [first,second]=course.gates;
const model=skater();
for(const [s,x] of [[.1,.1],first,second,[course.stop[1],-.1]]){
  const w=skateWorld(s,x);
  const [a,b]=onTrack(...w);
  assert.ok(Math.abs(a-s)+Math.abs(b-x)<1e-8);
  assert.equal(skateBlocked(...w),false);
}
for(const [m,x] of course.gates){
  for(const d of [-1,1]){
    assert.ok(skateBlocked(...skateWorld(m,x+d*course.aperture)));
    assert.ok(!skateBlocked(...skateWorld(m,x+d*course.clearance*.8)));
  }
}
assert.equal(skateBlocked(...skateWorld(course.length)),true);
assert.equal(skateBlocked(...skateWorld(course.grove[0],4.27)),true);
assert.equal(skateBlocked(...skateWorld(course.benches[0],4.05)),true);
assert.ok(sceneBytes(model.root).total<128*1024);
const settle=(g,condition,step=1/60)=>{
  for(let i=0;i<=32/step;i++){
    if(condition())return;
    g.advance(step);
  }
  assert.fail('unexpected end of ride '+JSON.stringify(g.s));
};
const lost=ride();
lost.aim(4);lost.advance(.1);assert.equal(lost.s.goal,steeringSpan);
assert.equal(lost.s.x,0);
lost.aim(0);lost.push();lost.push();
assert.equal(lost.s.actions,1);
settle(lost,()=>lost.s.phase==='miss');
assert.equal(lost.s.gate,0);
assert.match(lost.s.reason,/左/);
lost.reset();assert.equal(lost.s.phase,'rewind');
settle(lost,()=>lost.s.phase==='ready');
assert.equal(lost.s.try,2);assert.equal(lost.s.at,0);
function sample(kicks,stop,dt){
  const log=[],g=ride(e=>log.push(e)),s=g.s;
  g.aim(-1.05);g.push();
  let last=0;
  settle(g,()=>{
    assert.ok(s.at>=last);last=s.at;
    if(s.age>=.86*s.actions&&s.actions<kicks)g.push();
    if(course.gates[s.gate])g.aim(course.gates[s.gate][1]);
    if(s.gate===3&&s.stopAt>=stop&&!s.braking)g.brake(true);
    return s.phase!=='rolling'||s.speed===0;
  },dt);
  assert.equal(s.gate,3);
  assert.equal(log.filter(k=>k==='gate').length,3);
  assert.ok(log.includes('done')===(s.phase==='done'));
  if(s.phase==='done'){
    assert.ok(s.braking===false&&s.at>=course.stop[0]&&s.at<=course.stop[1]);
    console.log(kicks,'kicks',s.at.toFixed(2),'m, braking',s.brakeSpeed.toFixed(2),'m/s over',s.stoppingDistance.toFixed(2),'m');
  }
  for(const t of [first[0],second[0],s.at]){
    const p=g.poseAt(t);
    assert.ok(Math.abs(p.x)<steeringSpan);
    model.pose({...s,roll:t});
    model.root.updateMatrixWorld();
    model.root.traverse(n=>assert.ok(n.matrixWorld.elements.every(Number.isFinite)));
  }
  return g;
}
const early=sample(2,course.stop[0]-1.5,.025);
assert.equal(early.s.phase,'rolling');
assert.equal(early.s.speed,0);assert.ok(early.s.braking);
early.brake(false);early.push();assert.ok(early.s.speed>1);
assert.equal(sample(2,Infinity,1/60).s.phase,'miss');
const slow=sample(2,26.88,1/30),fast=sample(3,26.88,1/12);
assert.equal(slow.s.phase,'done');
assert.equal(fast.s.phase,'done');
assert.ok(fast.s.stoppingDistance>slow.s.stoppingDistance*1.8);
assert.equal(sample(3,26,1/120).s.phase,'done');
const fastSkin=skater(true);
fastSkin.pose(fast.s);
assert.equal(fastSkin.root.children.length,4);
const parts=fastSkin.root.children.filter(m=>m.isInstancedMesh);
assert.equal(parts.reduce((v,n)=>v+n.count,0),80);
assert.equal(fastSkin.extra,2*80*19*4);
const pose0=parts[0].instanceMatrix.array.slice();
fastSkin.pose({...fast.s,kick:.4,speed:2});
assert.notDeepEqual(parts[0].instanceMatrix.array,pose0);
fastSkin.release();disposeBlock(fastSkin.root);
model.release();disposeBlock(model.root);
console.log('PASS independent kicks, gates, drag, stopping, overrun, retry, rider pose and obstacles');
