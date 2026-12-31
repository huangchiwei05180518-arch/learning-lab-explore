// Boundary and one-factor comparisons. No fabricated learning records.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {newTrial,inspect,measure} from '../../city/wafer-yield.js';
import {createWaferLine,waferSteps} from '../../city/wafer-line-model.mjs';
import {challenges,waferSeal} from '../../city/challenge-labels.js';
import {learned} from '../../city/learning-record.js';
import {waferStationById,gownRack} from '../../city/architecture/wafer-plan.js';
import {waferLab as site} from '../../city/architecture/sites.js';
import {waferWalkDecision} from '../../city/wafer-hall.js';

const old=createWaferLine();
for(const step of waferSteps){
  assert.ok(old.perform(step.id,0).ok);
  if(step.id==='inspect')assert.ok(old.perform('probe').ok);
}
const before=old.snapshot();
assert.equal(before.workId,'W001·B2');
assert.equal(before.phase,'qualified');
assert.equal(before.dies.length,9);
assert.equal(waferStationById.get('test').i,8);
const [x,z]=gownRack.position;
const [meet]=gownRack.views;
assert(gownRack.reach('take',meet[0],meet[1]));
assert.notEqual(waferWalkDecision(...site.world(meet[0],meet[1])),false);
assert.equal(waferWalkDecision(...site.world(x,z)),false);
assert.notEqual(waferWalkDecision(...site.world((site.door[0]+site.door[1])/2,z)),false);

const trial=newTrial(true);
assert.equal(newTrial(false).settings.clean,3);
assert.ok(measure(trial));
assert.equal(trial.current.good,11);
assert.equal(trial.current.pass,false);
assert.equal(measure(trial),false);
trial.settings.time=2;
assert.ok(measure(trial));
assert.equal(trial.previous.good,11);
assert.equal(trial.current.good,16);
assert.equal(trial.current.pass,false);
trial.settings.time=3;
assert.equal(trial.current.settings.time,2);
assert.ok(measure(trial));
assert.equal(trial.current.good,21);
assert.equal(trial.previous.good,16);
assert.equal(trial.current.pass,true);
trial.settings.clean=2;
measure(trial);
assert.equal(trial.current.pass,false);
trial.settings.clean=3;
measure(trial);
assert.equal(trial.count,5);
assert.equal(trial.previous.good,15);
assert.equal(trial.current.good,18);
assert.equal(trial.current.pass,true);
for(const [time,heat,clean,n] of [[3,1,4,13],[3,5,4,13],[5,3,4,11],[1,5,1,0],[3,3,1,12]]){
  assert.equal(inspect({time,heat,clean}).good,n);
}
assert.throws(()=>inspect({time:NaN,heat:1,clean:1}),RangeError);
assert.throws(()=>inspect({time:1,heat:1,clean:5}),RangeError);
assert.deepEqual(old.snapshot(),before);
assert(!learned(waferSeal.id));
assert.equal(challenges.filter(g=>g.id===waferSeal.id).length,1);
const records=JSON.parse(readFileSync(new URL('../../data/d4-qiaotou-pilot.json',import.meta.url))).records;
assert.equal(records.filter(r=>r.id===waferSeal.id).length,1);
assert.equal(records.find(r=>r.id===waferSeal.id).href,'knowledge-city.html?exhibit='+waferSeal.place);
console.log('PASS locker, original 8 stations, separate scoring, threshold, retry and single experiment record');
