import assert from 'node:assert/strict';
import {start,free,size,closed,allowed,move,placed,batches} from '../../city/careers/diversion-model.js';

function play(route,swap=false){
  let s=start(swap);
  for(const key of route){
    const n=key==='A'?0:1;
    const t=move(s,n);
    assert.notEqual(t,s);
    assert.equal(placed(t),placed(s)+size(s));
    assert.equal(free(t,0)+free(t,1)+placed(t),7);
    assert.equal(placed(t)+batches.slice(t.log.length).reduce((a,b)=>a+b,0),7);
    assert.deepEqual(t.log.slice(0,-1),s.log);
    s=t;
  }
  return s;
}
const opening=start();
for(const invalid of [-1,2,null,'0',NaN])assert.equal(move(opening,invalid),opening);
const ready=play('BA');
assert.equal(closed(ready,0),true);
assert.equal(allowed(ready,0),false);
assert.equal(move(ready,0),ready);
assert.equal(move(ready,1).phase,'play');
assert.equal(allowed(move(ready,1),0),true);
const split=play('ABB');
assert.deepEqual([free(split,0),free(split,1)],[1,1]);
const blocked=play('BB');
assert.equal(free(blocked,0),3);
assert.equal(blocked.phase,'closure');
assert.equal(split.phase,'split');
for(const terminal of [blocked,split,play('AABB'),play('BABA'),play('ABAB',true)]){
  if(terminal!==split&&terminal!==blocked){
    assert.equal(terminal.phase,'won');
    assert.deepEqual(terminal.taken,terminal.limit);
  }
  assert.equal(move(terminal,0),terminal);
  assert.equal(move(terminal,1),terminal);
}
assert.deepEqual(opening,start());
console.log('PASS 7 conserved pieces, paired moves, closure, fragmentation, alternate solution, flipped board and terminal inputs');
