import assert from 'node:assert/strict';
import {prompts} from '../../city/exhibit-questions.js';
import {measure} from '../../city/shadow/model.mjs';
import {pressReading} from '../../city/qiaotou/press-model.mjs';
import {labKeys} from '../../city/architecture/quantum-layout.js';

const keys=['city-museum-ribbon','city-museum-shadow','qiaotou-sugar-press','city-double-slit'];
assert.deepEqual(Object.keys(prompts),keys);
const seen=new Set();
for(const [id,questions] of Object.entries(prompts)){
  assert.equal(questions.length,3);
  for(const [q,a,[label,url],go,plate] of questions){
    assert.ok(q.endsWith('？')&&!seen.has(q));
    seen.add(q);
    assert.ok(label&&go&&a.length>=20&&a.length<95);
    assert.equal(new URL(url).protocol,'https:');
    if(id==='city-double-slit')assert.ok(labKeys.includes(plate));
    else assert.equal(plate,undefined);
  }
}
const shadow=prompts[keys[1]];
for(const d of [2,4])assert.ok(shadow[2][1].includes(measure(d).shadowHeight+' 格'));
assert.ok(shadow[1][1].includes(measure(3).shadowHeight+' 格'));
const press=pressReading(1);
assert.ok(prompts[keys[2]][0][1].replaceAll('的','').includes(press.juice.slice(2)));
assert.ok(prompts[keys[2]][0][1].includes(press.fiber.slice(1)));
console.log('12 unique questions · 4 existing exhibits · active control targets · model samples OK');
