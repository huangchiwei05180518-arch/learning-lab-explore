// The memory route must keep using the production mounts, treads and door.
import assert from 'node:assert/strict';
import {anchors,answer,matchedPair,questions} from '../../city/physics-trail.js';
import {labWalk,labDevice,labRise,comparisonMonitor} from '../../city/architecture/quantum-layout.js';
import {enterRoom,roomAdvance,roomStep} from '../../city/places.js';
import {pathTo} from '../../city/architecture/visits.js';
import {recallSeal,challenges} from '../../city/challenge-labels.js';
import {slitView} from '../../city/slit-apparatus.js';

const steps=anchors(),walk=labWalk(),room=recallSeal.place;
assert.deepEqual(steps.map(s=>s.id),['labPlate','labBench','labCompare','labGraph','labCopy','exit']);
assert.equal(challenges.filter(c=>c.id===recallSeal.id).length,1);
assert.equal(walk.stops.length,7); // Free walk retains its third-floor power table.
assert.equal(walk.stops[5][0],'到輸電實驗台');
assert.ok(steps.every(s=>s.note&&s.title&&s.go));
const p={...enterRoom(room),elevation:0};
const advance=(...args)=>roomAdvance(room,...args);
const up=new Set(),down=new Set();
for(const [i,target] of steps.entries()){
  const {id,stop,x,z,yaw,pitch,y}=target;
  assert.deepEqual(walk.stops[stop].slice(1,5),[x,z,yaw,pitch]);
  const nodes=pathTo(p,walk,walk.stops[stop],advance);
  assert.ok(nodes?.length,id);
  const levels=y>p.elevation?up:y<p.elevation?down:null;
  for(const [a,b] of nodes){
    const sx=p.x,sz=p.z,n=Math.ceil(Math.hypot(sx-a,sz-b)/.057);
    for(let j=1;j<=n;j++){
      const q=roomStep(p,sx+(a-sx)*j/n,sz+(b-sz)*j/n);
      assert.ok(q&&Math.abs(q.elevation-p.elevation)<.21,id);
      if(q.elevation>0&&q.elevation<labRise)levels?.add(q.elevation);
      Object.assign(p,q);
    }
  }
  Object.assign(p,{yaw,pitch});
  assert.ok(Math.hypot(x-p.x,z-p.z,y-p.elevation)<.002,id);
  if(i<5)assert.equal(labDevice(p)?.[0],id);
  if(id==='labCompare'){
    const monitor=comparisonMonitor(p);
    assert.ok(Math.hypot(monitor.x-x,monitor.z-z)<3.8);
    for(const a of [.84,1.25,1.87]){
      const {eye,at}=slitView('detector',a,monitor);
      assert.ok(eye[1]>labRise&&at[1]>labRise);
      assert.ok(Math.hypot(eye[0]-x,eye[2]-z)<.72);
    }
  }else assert.equal(comparisonMonitor(p),null);
}
assert.ok(up.size>=20);
assert.deepEqual(up,down);
for(let i=0;i<90&&p.room;i++){
  const q=roomStep(p,p.x-Math.sin(p.yaw)*.066,p.z-Math.cos(p.yaw)*.066);
  assert.ok(q);Object.assign(p,q);
}
assert.equal(p.room,'');
assert.ok(p.z<.067);

const a={rate:100,size:400,upper:20,lower:31},b={...a,rate:0,lower:13};
const trial={previous:a,current:b,savedRound:0,round:0};
for(const bad of [{previous:null},{round:1},{current:{...b,size:800}},{current:{...b,rate:100}}]){
  assert.equal(matchedPair({...trial,...bad}),null);
}
const good={counts:[400,400,400],pair:matchedPair(trial),guess:'不會',correct:0};
assert.deepEqual(good.pair,[a,b]);
assert.notEqual(good.pair[1],b);
for(const bad of [{pair:null},{guess:''},{counts:[400,399,401]}])assert.deepEqual(questions({...good,...bad}),[]);
for(const [from,to] of [[0,100],[100,0],[50,75],[25,0]]){
  const ledger={...good,pair:[{...a,rate:from},{...b,rate:to}]};
  const quiz=questions(ledger);
  assert.equal(quiz.length,3);
  assert.equal(quiz[1].options[quiz[1].answer],from+'%');
  for(const [i,q] of quiz.entries()){
    assert.equal(new Set(q.options).size,q.options.length);
    assert.ok(!answer(ledger,(q.answer+1)%q.options.length));
    assert.ok(ledger.hint&&!ledger.sealed);
    assert.equal(ledger.correct,i);
    assert.ok(answer(ledger,q.answer));
    assert.equal(ledger.hint,'');
    assert.equal(!!ledger.sealed,i===quiz.length-1);
  }
  assert.ok(!answer(ledger,0)&&ledger.correct===3);
}
console.log('OK 6 fixed stops,',up.size,'intermediate stairs both ways, 2F detector, continuous exit, paired samples and recall');
