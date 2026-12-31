// A structural check plus selected narrative forks. No browser state overrides.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {firstCall,reply} from '../../city/careers/call-model.js';
const book=JSON.parse(readFileSync(new URL('../../city/careers/empty-chair.json',import.meta.url)));
const allowed=['clock','violin','dusk','list'],names=Object.keys(book.nodes);
const seen=new Set();
function visit(key){
  assert.ok(names.includes(key),key);
  if(seen.has(key))return;
  seen.add(key);
  const node=book.nodes[key];
  if(node.routes)assert.ok(!node.routes.at(-1).when);
  else{
    assert.ok(allowed.includes(node.scene));
    assert.ok(node.line.length&&node.line.length<72);
    if(node.end)assert.ok(!node.choices&&['clear','review'].includes(node.tone));
    else assert.ok(node.time&&node.speaker&&node.ask&&node.choices.length===2);
  }
  for(const c of node.choices||node.routes||[]){
    if(node.choices)assert.ok(c.text?.length>0&&c.text.length<=20);
    for(const [k,v] of Object.entries(c.set||c.when||{})){
      assert.ok(Object.hasOwn(book.variables,k));
      assert.equal(typeof book.variables[k],typeof v);
      if(book.labels[k])assert.ok(Object.hasOwn(book.labels[k],v));
    }
    visit(c.to);
  }
}
visit(book.start);
assert.equal(seen.size,names.length);
const first=firstCall(book);
assert.equal(reply(book,first,-1),first);
assert.equal(reply(book,first,21),first);
const play=(path,at=first)=>[...path].reduce((state,c)=>reply(book,state,Number(c)),at);
const fork=play('101');
assert.equal(fork.key,'teacher');
assert.equal(play('1',fork).key,'found');
assert.equal(play('0',fork).key,'all');
assert.equal(fork.vars.person,'west');
assert.deepEqual(first.vars,book.variables);
for(const [sequence,last] of [['00100','open'],['01100','double'],['1101','case'],['1000','arrival'],['1111','open']]){
  const end=play(sequence);
  assert.equal(end.key,last,sequence);
  assert.equal(reply(book,end,0),end);
}
assert.equal(play('00100').vars.corrected,true);
assert.equal(play('1100').vars.corrected,false);
assert.throws(()=>firstCall({...book,nodes:{square:{routes:[{to:'square'}]}}}));
console.log('OK',seen.size,'reachable narrative nodes, disclosures, paired forks, undo state and six endings');
