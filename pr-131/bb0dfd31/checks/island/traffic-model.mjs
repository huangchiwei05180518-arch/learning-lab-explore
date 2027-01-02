import assert from 'node:assert/strict';
import {board,total,rounds} from '../../city/careers/traffic-model.js';

// Fixed examples only. Include a hold, reaching zero early, alternate paths,
// a second closure click, a failed run, and a move from an empty row.
const examples=[
  ['HAPBB','111 021 020 000 000','232',0],
  ['BAPHB','101 011 010 010 000','232',0],
  ['AAPBB','011 021 020 000 000','232',0],
  ['PAPBB','110 020 020 000 000','232',0],
  ['AHPBB','011 121 120 100 100','132',0],
  ['BBAPHB','101 011 010 010 000','232',1],
  ['ABBAPBB','011 021 020 000 000','232',2],
  ['HHHHH','111 221 222 222 232','000',0],
  ['AAAAA','011 021 022 022 032','200',0],
  ['BAPBP','101 011 010 000 010','222',0]
];
for(const [sequence,states,counts,blocked] of examples){
  const game=board();
  let errors=0;
  for(const key of sequence){
    const before=game.view();
    const turn=game.choose(key);
    if(turn.error){
      assert.equal(turn.error,'closed');
      assert.deepEqual(game.view(),before);
      errors++;
      continue;
    }
    const {moved,round,available}=turn;
    assert.equal(turn.id,before.run+'-'+(before.log.length+1));
    assert.equal(total(moved),key==='H'?0:Math.min(2,available['ABP'.indexOf(key)]));
    assert.ok(moved.filter(n=>n!==0).length<=1);
    if(!round.open)assert.equal(moved[1],0);
    assert.deepEqual(game.view(),{...before,pending:turn});
    assert.equal(game.choose('H').error,'busy');
    assert.equal(game.finish({...turn}),false);
    assert.equal(game.finish(turn),true);
    assert.equal(game.finish(turn),false);
    const {log,waiting,exited,added,won}=game.view();
    assert.equal(waiting.join(''),states.split(' ')[log.length-1]);
    assert.deepEqual(waiting.map((q,i)=>q+exited[i]),added.map(n=>n+1));
    assert.equal(won,log.length===5&&counts==='232');
  }
  const result=game.view();
  assert.equal(errors,blocked);
  assert.deepEqual(result.added,[1,2,1]);
  assert.equal(result.exited.join(''),counts);
  assert.equal(total(result.waiting)+total(result.exited),7);
  assert.deepEqual(result.log.map(t=>t.round.event).filter(Boolean),['close-v1','open-v1']);
  assert.equal(game.choose('A').error,'done');
  assert.deepEqual(game.view(),result);
}
const first=board();
for(const key of [undefined,['A','P'],'A+P','',-1,'P1','C',null,{capacity:4}]){
  assert.equal(first.choose(key).error,'choice');
}
assert.deepEqual(first.view().round,rounds[0]);
const stale=first.choose('B');
first.cancel();
assert.equal(first.finish(stale),false);
assert.equal(first.choose('B').error,'done');
const next=board(),token=next.choose('B');
assert.notEqual(stale.id,token.id);
assert.equal(next.finish(stale),false);
assert.equal(next.finish(token),true);
assert.deepEqual(next.view().waiting,[1,0,1]);
console.log('PASS',examples.length,'fixed tabletop sequences plus invalid, pending, duplicate, cancel and restart');
