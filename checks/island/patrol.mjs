import assert from 'node:assert/strict';
import {patrol,price,travel,budget} from '../../city/careers/patrol-model.js';

function walk(path,detour=false){
  let s=patrol(detour);
  for(const stop of path){
    const next=travel(s,stop);
    assert.notEqual(s,next);
    assert.equal(next.remaining,s.remaining-price(s,stop));
    assert.deepEqual(next.path,[...s.path,stop]);
    assert.ok(next.remaining>=0&&next.visits===new Set(next.path).size-1);
    s=next;
  }
  return s;
}
const start=patrol();
for(const p of [undefined,'1',NaN,0,2,-1,1.5,12])assert.equal(travel(start,p),start);
assert.equal(start.remaining,budget);
assert.equal(travel(start,1).remaining,budget-1);
const short=walk([3,2,1]);
assert.equal(travel(short,2),short);
const stranded=travel(short,4);
assert.equal(stranded.visits,4);
assert.equal(stranded.phase,'miss');
assert.equal(travel(stranded,0),stranded);
assert.equal(walk([1,0,1,0,1,0,1]).visits,1);
assert.equal(walk([1,0,1,0,1,0,1]).phase,'miss');
const trapped=walk([1,4,3,2],true);
assert.equal(trapped.remaining,1);
assert.equal(trapped.phase,'miss');
assert.equal(travel(trapped,4),trapped);
const closed=walk([4],true);
assert.equal(travel(closed,2),closed);
assert.equal(price(closed,2),0);
assert.equal(price(travel(start,4),2),1);
for(const [path,detour] of [
  [[1,2,4,3,0],false],[[1,4,2,4,3,4,0],false],[[3,2,1,4,0],true]
]){
  const s=walk(path,detour);
  assert.equal(s.remaining,0);
  assert.equal(s.phase,'won');
  assert.equal(travel(s,1),s);
  assert.equal(s.at,0);
}
assert.deepEqual(patrol(),start);
console.log('PASS loop, return budget, repeats, blocked link, alternative path, detour and retry');
