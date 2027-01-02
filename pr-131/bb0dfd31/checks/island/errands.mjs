import assert from 'node:assert/strict';
import {createErrands} from '../../city/errands.js';
import {operations} from '../../city/flight/ground-tasks.js';
import {filterTest,sealTest,energyTest} from '../../city/flight/station-physics.js';

const q=createErrands();
const observed=[];
const stop=q.listen(v=>observed.push(v?.job.id));
assert.equal(q.active,null);
q.submit('weather',1,true,{});
assert.equal(q.active,null);
q.begin(0);
q.begin(1); // never stack missions or change an accepted request
assert.equal(q.active.job.id,'weather');
q.submit('hatch',1,true,{});
q.submit('weather',null,false,{});
assert.equal(q.active.reading,null);
q.finish(true); // shelter cannot fast-forward a job
assert.equal(q.active.rest,false);
q.finish();
assert.equal(q.active,null);
assert.equal(q.offer(0).id,'weather');
stop();
assert.deepEqual(observed,[undefined,'weather',undefined]);

const targets=[
  ['weather',operations.weather.read({wind:20,wait:45}).answer],
  ['crewSeal',operations.crewSeal.read({distance:384400,limit:3}).answer],
  ['crewWindow',operations.crewWindow.read({height:400,goal:1200}).answer],
  ['hatch',Math.sign(sealTest({pressure:101,diameter:1}).difference)+1],
  ['air',Math.sign(filterTest({people:4,capacity:4}).surplus)+1],
  ['power',Math.sign(energyTest({angle:0,load:6}).balance)+1]
];
for(const [i,[key,n]] of targets.entries()){
  const zone=i<3?0:1;
  q.begin(zone);
  assert.equal(q.active.job.id,key);
  q.submit(key,n,false,{});
  assert.equal(q.active.rest,false);
  q.submit(key,1-n,true,{});
  assert.equal(q.active.rest,false);
  q.submit(key,n,true,{summary:key});
  assert.equal(q.active.rest,true);
  q.submit(key,n,false,{summary:'replay'});
  assert.equal(q.active.reading.summary,key);
  q.finish(i===0);
  assert.equal(q.last.shelter,i===0);
  assert.equal(q.active,null);
}
assert.equal(q.offer(0).id,'weather');
assert.equal(q.offer(1).id,'hatch');
console.log('PASS six reachable assignments, zone isolation, wrong guess, wrong target, one accepted at a time, rest and wraparound.');
