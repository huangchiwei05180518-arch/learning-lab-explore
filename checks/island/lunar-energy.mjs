import assert from 'node:assert/strict';
import {run,daylight,initial,balance,startPlan,reason} from '../../city/flight/lunar-energy.js';
for(const [id,sun,longest] of [['plain',14,336],['ridge',20,48],['shadow',0,672]]){
  const d=daylight(id);
  assert.deepEqual([d.strip.length,d.sunny,d.longest],[28,sun,longest]);
}
// Fixed worked examples. The final three fields refer to a hypothetical
// uninterrupted trace, including time beyond the playable stopping point.
for(const [site,panels,capacity,load,dusk,gap,end,missing,lost] of [
  ['plain',1,48,.25,[48],528,0,36,48],
  ['plain',1,96,.25,[96],null,12,0,0],
  ['plain',2,96,.50,[96],528,0,72,84],
  ['plain',2,192,.50,[180],null,12,0,0],
  ['ridge',1,48,.25,[42,48,48,48],null,36,0,48],
  ['shadow',3,192,.25,[12],48,0,156,0],
  ['plain',1,192,.50,[12],360,0,156,0],
  ['plain',1,192,.25,[96],null,12,0,0]
]){
  const r=run({site,panels,capacity,load});
  assert.deepEqual(r.entries.map(e=>e.charge),dusk);
  assert.equal(r.firstGap,gap);
  assert.equal(r.steps.length,672);
  assert.equal(r.stop,gap===null?672:gap+1);
  assert.equal(r.passed,gap===null);
  assert.equal(r.steps[0].before,initial);
  assert.equal(initial,12);
  assert.ok(reason(r).length>10);
  for(const [i,s] of r.steps.entries()){
    assert.equal(s.start,i);
    assert.equal(s.before,i?r.steps[i-1].charge:initial);
    assert.equal(s.charge,s.before+s.power-s.load+s.short-s.excess);
    assert.ok(s.charge>=0&&s.charge<=capacity);
    if(site==='shadow')assert.equal(s.power,0);
  }
  if(gap!==null){
    assert.equal(r.steps[gap-1].charge,0);
    assert.equal(r.steps[gap-1].short,0);
    assert.ok(r.steps[gap].short>0);
  }
  const last=r.steps.at(-1);
  assert.deepEqual([last.charge,last.unmet,last.spill],[end,missing,lost]);
  console.log(site,panels,capacity,load,'first dark',dusk[0],'played',r.stop,'h',r.passed?'PASS':'deficit');
}
assert.deepEqual(balance(.25,0,.25,48),{charge:0,unmet:0,spill:0});
assert.deepEqual(balance(0,0,.25,48),{charge:0,unmet:.25,spill:0});
assert.deepEqual(balance(48,.5,.25,48),{charge:48,unmet:0,spill:.25});
for(const bad of [{site:'moon'},{capacity:0},{load:0},{panels:0},{panels:4},{load:NaN}]){
  assert.throws(()=>run({...startPlan(),...bad}),RangeError);
}
console.log('PASS 8 examples, 3 hourly boundaries and invalid inputs');
