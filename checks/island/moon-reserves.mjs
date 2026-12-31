import assert from 'node:assert/strict';
import {waterStart,divideWater,maxTreatment} from '../../city/flight/moon-reserves.js';

// Sample both timing choices, boundary stocks, failure and recovery from a
// single changed setting. No combinatorial sweep.
const run=(s,choice,treat=0)=>{
  const old={...s},r=divideWater(s,choice,treat),n=r.next;
  assert.deepEqual(s,old);
  const supply=!r.missingWater&&!r.missingPower;
  assert.equal(n.water,s.water+(supply?treat-2:0));
  assert.equal(n.condensate,s.condensate-(supply?treat:0)+Number(!n.failed));
  assert.equal(n.energy,s.energy-(supply?treat+Number(choice!=='beds'):0));
  assert.equal(n.drinking+n.garden+n.oxygen+(supply?1:0)-r.short.length,s.drinking+s.garden+s.oxygen);
  assert.ok(Object.values(n).every(n=>n>=0));
  return r;
};
const start=waterStart();
assert.equal(maxTreatment(start),0);
assert.throws(()=>run(start,'beds',1));
const a=run(start,'beds');
assert.deepEqual(a.next,{turn:1,water:4,energy:4,condensate:1,drinking:1,garden:1,oxygen:1,failed:false});
const b=run(a.next,'beds');
assert.equal(b.next.oxygen,0);
assert.ok(!b.next.failed&&!b.passed);
const c=run(b.next,'beds');
assert.deepEqual(c.short,['oxygen']);
assert.ok(c.next.failed&&!c.passed);
assert.throws(()=>run(c.next,'grow'));
const retry=run(c.before,'air');
assert.equal(retry.next.garden,0);
assert.equal(retry.next.energy,3);
assert.ok(!retry.next.failed);
const hold=run(retry.next,'grow');
assert.equal(hold.missingWater,2);
assert.equal(run(hold.before,'grow',1).missingWater,1);
const finish=run(hold.before,'grow',2);
assert.ok(finish.passed);
assert.deepEqual(finish.next,{turn:4,water:0,energy:0,condensate:2,drinking:0,garden:0,oxygen:0,failed:false});
assert.throws(()=>run(finish.next,'beds'));
// Treat earlier and keep enough electricity for the last oxygen split.
const early=run(run(a.next,'air',1).next,'beds',1);
const drain=run(early.next,'grow',1);
assert.equal(drain.missingPower,1);
assert.ok(run(drain.before,'grow').passed);
assert.deepEqual(run(run(start,'grow').next,'grow').short,['drinking']);
assert.deepEqual(run(run(start,'air').next,'air').short,['garden']);
for(const k of ['__proto__','invalid',null])assert.throws(()=>divideWater(start,k));
for(const z of [{turn:4},{turn:-1},{energy:-1},{garden:NaN},{water:.5},{condensate:-1}])
  assert.throws(()=>divideWater({...start,...z},'air'));
for(const value of [3,-1,0.5,NaN])assert.throws(()=>run(hold.before,'grow',value));
console.log('Pass · treatment timing, no use before collection, power and water holds, dry tanks, exact finish and retry.');
