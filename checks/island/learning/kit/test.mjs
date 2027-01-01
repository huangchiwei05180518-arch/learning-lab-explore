import {strict as assert} from 'node:assert';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {extract} from './extract.mjs';
import {cardFor,unique} from '../catalog.mjs';
import {root} from '../ground.mjs';
import {observe} from '../../../../city/marker-bench.js';
import {sample} from '../../../../city/scintillation.js';
import {inspect} from '../../../../city/wafer-yield.js';
import {dropTest} from '../../../../city/flight/station-physics.js';

const src=process.argv[2];
const printed=JSON.parse(readFileSync(join(src,'kit.json'),'utf8'));
const kit=extract();
assert.deepEqual(printed,JSON.parse(JSON.stringify(kit)),'Export must replay exactly');
const hash=b=>createHash('sha256').update(b).digest('hex');
for(const [k,v]of Object.entries(kit.evidence))assert.equal(hash(readFileSync(new URL(k,root))),v,k);
assert.deepEqual([kit.diagrams.length,kit.cards.length,kit.voice.length,kit.cases.length],[20,74,6,8]);
const cards=unique(kit.cards);
for(const row of JSON.parse(readFileSync(new URL('data/military-technology.json',root),'utf8')).stops){
  const diagram=kit.diagrams.find(d=>d.id===row.reading.file);
  assert.deepEqual(diagram.at,[row.id]);
  assert.deepEqual(cards.get(row.reading.card).at,[row.id]);
  assert.ok(diagram.observe.endsWith('？')&&diagram.check.length>12);
}
for(const {id,description,name,href,terms}of kit.cards){
  assert.equal(description,cardFor(id).description);
  assert.equal(name,cardFor(id).name);
  assert.equal(new URL(href,kit.base).searchParams.get('card'),id);
  if(terms.length)assert.ok(!terms.includes(name));
}
for(const [label,key]of [['石珊瑚','reef-building-coral'],['海雞冠','soft-coral'],['熱泉管蟲','giant-tubeworm']]){
  assert.ok(cards.get(key).terms.includes(label),label);
}
const forest=kit.diagrams.find(r=>r.id==='ecosystem-forest-story.html');
assert.equal(forest.href,'ecosystem-forest-story-scroll.html#diagram');
assert.equal(forest.credits,'ecosystem-forest-story-scroll.html#sources');
const steps=unique(kit.cases);
for(const [id,step]of steps){
  const [a,b]=step.data;
  assert.deepEqual(Object.keys(a.input).filter(k=>a.input[k]!==b.input[k]),[step.control],id);
  for(const row of [a,b]){
    const v=row.input;
    if(step.group==='physics'){
      assert.equal(row.plot.length,50);
      assert.equal(row.plot.reduce((m,n)=>m+n,0),v.size);
      assert.equal([21,22,27,28].reduce((m,i)=>m+row.plot[i],0),row.value);
    }else if(step.group==='observatory'){
      assert.equal(row.plot.length,201);
      assert.ok(Math.abs(Math.max(...row.plot)-Math.min(...row.plot)-row.value)<.101);
      assert.equal(sample(v.strength,v.ms).swing,row.value);
    }else if(step.group==='spaceport'){
      const expected=v.free?0:.5*9.8*v.elapsed**2;
      assert.ok(Math.abs(expected-row.value)<1e-9);
    }else assert.equal(inspect(v).good,row.value);
  }
}
const values=id=>steps.get(id).data.map(row=>row.value);
assert.deepEqual(values('light'),[11,21]);
assert.deepEqual(values('clean'),[21,18]);
assert.deepEqual(values('exposure'),[32.2,10.6]);
assert.equal(values('mass')[0],values('mass')[1]);
assert.equal(values('frame')[1],0);
assert.equal(dropTest({free:1,push:0}).b.hit,Infinity);
assert.throws(()=>inspect({time:1,heat:3,clean:5}),RangeError);
assert.throws(()=>sample(2,499),RangeError);
assert.throws(()=>observe({},400,101),RangeError);
assert.ok(kit.voice.some(s=>s.id==='labBench'&&s.floor==='1F'));
assert.ok(kit.voice.some(s=>s.id==='labCompare'&&s.floor==='2F'));
const html=readFileSync(join(src,'notebook.html'),'utf8');
assert.deepEqual(JSON.parse(html.match(/id="kit">(.*)<\/script>/)[1]),printed);
assert.ok(!/<(?:img|audio|video|script|link|iframe)\s+(?:src|href)=/.test(html));
console.log('Verified',hash(html),'with',Object.keys(kit.evidence).length,'source digests.');
