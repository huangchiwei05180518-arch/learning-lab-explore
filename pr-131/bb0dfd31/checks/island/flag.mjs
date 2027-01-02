import assert from 'node:assert/strict';
import {start,send,select,orders,remaining,stock} from '../../city/careers/flag-model.js';

function trip(s,port,dose){
  const a=send(select(select(s,'port',port),'dose',dose));
  assert.equal(a.rides+a.history.length,stock.rides);
  assert.equal(a.drops+a.spent+remaining(start())-remaining(a),stock.drops);
  return a;
}
const home=start();
for(const [k,bad] of [['port',0],['port',6],['port',2.5],['dose',0],['dose',3],['dose',NaN],['bad',1]]){
  assert.equal(select(home,k,bad),home);
}
const none={...home,dose:2,drops:1};assert.equal(send(none),none);
const miss=trip(home,5,2);
assert.equal(miss.phase,'miss');
assert.equal(miss.last.land,6);assert.equal(miss.reason,'drops');assert.equal(miss.spent,2);
assert.equal(send(miss),miss);
const short=trip(home,4,1);
assert.equal(short.phase,'ready');
assert.equal(trip(short,1,1).phase,'miss');
const deposit=trip(home,2,1);
assert.equal(deposit.round,1);assert.equal(deposit.drops,4);
const half=trip(deposit,5,1);
assert.equal(half.filled,1);assert.equal(half.round,1);
assert.equal(half.last.shift,-1);
const win=trip(trip(half,3,1),3,1);
assert.equal(win.phase,'done');assert.equal(win.rides,0);assert.equal(win.drops,1);
assert.equal(win.round,orders.length);assert.equal(send(win),win);
assert.deepEqual(win.history.map(t=>t.shift),[1,-1,1,-1]);
const rescue=trip(trip(trip(short,4,1),3,2),3,1);
assert.equal(rescue.phase,'done');assert.equal(rescue.rides,0);assert.equal(rescue.drops,0);
const exact=trip(trip(deposit,5,2),1,1);
assert.equal(exact.phase,'done');assert.equal(exact.drops,1);assert.equal(exact.rides,1);
const waste=trip(home,2,2);
assert.equal(waste.spent,1);assert.equal(waste.last.got,1);
const late=trip(waste,4,1);
assert.equal(late.phase,'miss');assert.equal(late.last.got,0);
const attempts=trip(trip(deposit,5,1),1,1);
assert.equal(attempts.reason,'rides');
assert.deepEqual(start(),home);
console.log('PASS real choices, two boundary columns, drift, partial fill, conserving drops, shortage, recovery and finality');
