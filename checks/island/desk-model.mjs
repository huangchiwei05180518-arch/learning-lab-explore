import assert from 'node:assert/strict';
import {message,budget,intake,missing,record,bulletin,desk,demand,revise,fill,submit} from '../../city/careers/desk-model.js';

const run=(s,fn,...args)=>{
  const snapshot=JSON.stringify(s);
  const res=fn(s,...args);
  assert.equal(JSON.stringify(s),snapshot,'Input changed');
  if(res.error)assert.equal(res.state,s);
  return res;
};
for(const [seq,left,gaps,rejected] of [
  ['LOUW',0,'',0],['LOWU',0,'',0],['OLWU',0,'',0],
  ['LOXW',0,'U',0],['LOPW',1,'U',0],['LOWXU',0,'U',1],
  ['WLOWU',0,'',1],['LLOUW',0,'',1],['LOUPW',2,'W',1],['LOWUP',0,'',1],
  ['LPOP',3,'UW',0]
]){
  let s=intake(),blocked=0;
  for(const id of seq){
    const result=run(s,record,id);
    blocked+=Number(!!result.error);
    s=result.state;
    assert(s.left>=0&&s.left+s.spent===5);
    assert.equal(s.turn,s.moves.length);
    assert.equal(s.turn>=2,s.version===message);
  }
  assert.deepEqual([s.finished,s.passed,s.left,missing(s).join(''),blocked],[true,!gaps,left,gaps,rejected]);
}
const midway=record(record(intake(),'L').state,'O').state;
assert(run(midway,bulletin,message).error);
assert(run({...midway,left:1,spent:4},record,'W').error);
for(const k of [null,'bad','__proto__',{id:'W',cost:-1}])assert(run(midway,record,k).error);
assert(!midway.finished);

for(const [picks,v,w,dv,dw] of [
  [[1,1,1],5,4,1,0],[[1,2,1],4,6,0,0],[[2,2,1],3,8,0,1],[[2,2,2],4,6,0,0],
  [[2,1,2],5,4,1,0]
]){
  let s=desk();
  const [a,b,c]=picks;
  assert(run(s,submit).error);
  assert(run(s,fill,2,c,message).error);
  assert(run(s,revise,message).error);
  s=run(s,fill,1,b).state;
  assert(!s.version);
  s=run(s,fill,0,a).state;
  assert.equal(s.version,message);
  assert(run(s,revise,message).error);
  assert(run(s,fill,2,c,'weather-v0').error);
  assert(run(s,submit).error);
  s=run(s,fill,2,c,message).state;
  const inputs=JSON.stringify(s);
  const change=run(s,fill,2,c===1?2:1,message).state;
  s=run(change,fill,2,c,message).state;
  assert.equal(inputs,JSON.stringify(s));
  const bill=demand(s);
  assert.deepEqual(bill.used,[v,w]);assert.deepEqual(bill.lack,[dv,dw]);
  bill.used.forEach((n,i)=>assert.equal(n+bill.extra[i],budget[i]+bill.lack[i]));
  s=run(s,submit).state;
  assert.equal(s.passed,!dv&&!dw);assert(s.finished);
  assert(run(s,submit).error&&run(s,fill,0,1).error);
}
for(const [i,choice] of [[-1,0],[3,1],[1,{choice:1,cost:-1}],[1,3],[0,0]])
  assert(run(desk(),fill,i,choice).error);
console.log('PASS handover, update, shortage, repeated input, retry, ledger and final-state boundaries');
