import assert from 'node:assert/strict';
import {createBench,measure,watts} from '../../city/power/line-model.js';
import {comparison} from '../../city/power/line-bench.js';

const bench=createBench();
assert.ok(!bench.figures);
assert.equal(bench.now.current,10);
assert.equal(bench.now.heat,100);
bench.adjust(200,false);
assert.equal(bench.now.current,5);
assert.equal(bench.now.heat,25);
assert.equal(bench.now.received,975);
assert.match(comparison(bench.now,bench.saved),/四分之一/);
bench.remember();
bench.adjust(200,true);
assert.equal(bench.saved.heat,25);
assert.equal(bench.now.current,bench.saved.current);
assert.equal(bench.now.heat,50);
assert.match(comparison(bench.now,bench.saved),/較長/);
bench.adjust(100,false);
assert.match(comparison(bench.now,bench.saved),/四倍/);
for(const [volts,long] of [[100,true],[210,false],[400,true],[400,false]]){
  const a=measure(volts,long);
  assert.ok(Math.abs(volts*a.current-watts)<1e-9);
  assert.equal(a.heat+a.received,watts);
  assert.ok(a.current<=10&&a.heat<=200&&a.received>0);
}
for(const n of [0,99,401,NaN])assert.throws(()=>measure(n),RangeError);
console.log('PASS 1 kW DC, double voltage, short and long circuits, cached comparison, both limits, power balance.');
