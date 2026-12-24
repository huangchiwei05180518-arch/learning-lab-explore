import assert from 'node:assert/strict';
import {dropTest,horizonTest,sealTest,filterTest,energyTest} from '../../city/flight/station-physics.js';

const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,[a,b].join(' vs '));
const old=dropTest({elapsed:.30});
near(old.a.down,.441);
near(old.b.down,0);
assert.equal(old.b.hit,Infinity);
assert.equal(old.first,0);
near(dropTest({field:1,elapsed:.30}).a.down,.0729);
assert.ok(dropTest({field:2}).g>8.66&&dropTest({field:2}).g<8.69);
let samples=0;
// Classroom defaults, minimum/maximum gap and push, mass-only pair,
// drift and both gravity extremes. Probe the instant of contact explicitly.
for(const [field,gap,push,free,mass] of [
  [0,.6,0,1,1],[1,.6,1.2,1,1],[0,.1,1.2,1,.25],
  [1,.7,.6,0,2],[2,.4,0,0,.25],[2,.4,0,0,2],[2,.7,.6,1,1]
]){
  const v={field,gap,push,free,mass},r=dropTest(v),{a,b,g}=r;
  near(a.hit,Math.sqrt(2*gap/g));
  near(b.weight,a.weight*mass);
  if(free&&!push)assert.equal(b.hit,Infinity);
  else near(b.hit*push+.5*(free?0:g)*b.hit**2,gap);
  if(!free&&!push)assert.equal(r.first,1);
  const edge=Math.min(a.hit,b.hit);
  for(const elapsed of [0,.30,edge-1e-5,edge,edge+1e-5,1.2]){
    const next=dropTest({...v,elapsed});
    near(next.a.down,Math.min(gap,.5*g*elapsed**2));
    near(next.b.down,Math.min(gap,push*elapsed+(free?0:.5*g*elapsed**2)));
    for(const q of [next.a,next.b])assert.ok(q.down>=0&&q.down<=gap);
    samples++;
  }
}
assert.equal(dropTest({gap:.6,push:1.2}).first,0);
assert.equal(dropTest({gap:.1,push:1.2,field:1}).first,2);
console.log('PASS',samples,'positions, units, mass, three fields, both boundary conditions and inertial drift');

for(const [diameter,delta] of [[.6,-16],[1,-7],[1,0],[1.4,9]]){
  const pressure=101+delta,result=sealTest({pressure,diameter});
  near(result.force,delta*1000*Math.PI*diameter**2/4);
  near(result.difference,delta);
  near(sealTest({pressure,diameter:diameter*2}).force,result.force*4);
}
for(const [people,capacity] of [[1,1],[4,3],[4,4],[4,5],[6,0],[1,8]]){
  const {surplus,left}=filterTest({people,capacity});
  assert.equal(left+Math.min(people,capacity),people);
  assert.equal(surplus,capacity-people);
}
for(const load of [1,4,8,10]){
  assert.equal(energyTest({angle:90,load}).generation,0);
  assert.equal(energyTest({angle:60,load}).balance,4-load);
  let prev=Infinity;
  for(const angle of [0,5,45,60,85,90]){
    const {generation,balance}=energyTest({angle,load});
    assert.ok(generation<prev&&generation>=0);
    assert.ok(Math.abs(balance-generation+load)<=.00000051);
    prev=generation;
  }
}
for(const minute of [0,15,30,45,60,75,90]){
  let prev=0;
  for(const height of [100,400,600]){
    const {angle,distance,x,y,night}=horizonTest({height,minute});
    near(Math.hypot(x,y),49*(1+height/6371));
    near((6371+height)*Math.cos(angle),6371);
    near(angle*6371,distance);
    assert.ok(distance>prev);
    if([0,45,90].includes(minute))assert.equal(night,minute===45);
    prev=distance;
  }
}
console.log('PASS hatch pressure / force, daily CO₂ balance, solar projection, tangent and day/night diagram');
