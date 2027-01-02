import assert from 'node:assert/strict';
import {evaluateSchedule as run} from '../../city/flight/moon-storm.js';

const send='send',soil='soil';
const late=run([send,soil,send,send,send]);
assert.deepEqual(late.trace.map(r=>r.reading),[0,2,3,0,0]);
assert.equal(late.total,5);
assert.ok(!late.passed);
const early=run([soil,soil,send,send,send]);
assert.deepEqual(early.trace.map(r=>r.reading),[0,1,2,0,0]);
assert.deepEqual(early.trace.map(r=>r.active),[0,1,2,2,2]);
assert.equal(early.files,3);
assert.ok(early.passed);
assert.equal(late.files,4);
const edge=run([soil,send,send,send,send]);
assert.ok(edge.passed&&edge.total===4&&edge.files===4);
const excessive=run([soil,soil,soil,send,send]);
assert.ok(!excessive.passed&&excessive.files===2&&excessive.total===3);
const unprotected=run(Array(5).fill(send));
assert.equal(unprotected.total,7);
assert.ok(!unprotected.passed);
for(const invalid of [[],Array(5),[soil,send,soil,send,'stop']])
  assert.throws(()=>run(invalid),RangeError);
console.log('PASS late shielding, one-change recovery, inclusive exposure and upload limits, lost work, invalid entries.');
