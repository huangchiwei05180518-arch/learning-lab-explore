import assert from 'node:assert/strict';
import {packs} from '../../city/discovery.js';
import {firstGoals,ground,orbit} from '../../city/passport-targets.js';
import {civicSeals,fireSeals} from '../../city/challenge-labels.js';

assert.deepEqual(packs.map(([name])=>name),['廣場','街區','控制室','太空站']);
// Three discovery prompts per area, even as new optional challenges are added.
const neighborhood=['fire-intake','fire-orders','civic-crossing'];
const available=[...fireSeals,...civicSeals];
for(const key of neighborhood)assert.equal(available.filter(s=>s.id===key).length,1,key);
const targets=[[...firstGoals.keys()],neighborhood,
  ground.filter(row=>row[3]===0).map(row=>row[0]),orbit.slice(0,3).map(row=>row[0])];
const ids=new Set();
packs.forEach(([name,list],i)=>{
  assert.equal(list.length,3);
  assert.deepEqual(list.map(([id])=>id),targets[i]);
  for(const [id,act,clue,hint] of list){
    assert(!ids.has(id));ids.add(id);
    assert(act.length>0&&act.length<=6&&clue.length>5&&hint.length>5);
    assert(!/https?:|knowledge-city|地圖|導航|data-place/.test(clue+hint));
  }
});
assert.equal(ids.size,12);
console.log('PASS 4 areas × 3 unique passport actions, no destination links');
