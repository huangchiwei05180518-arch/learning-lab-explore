import assert from 'node:assert/strict';
import {athlete,reach,stance,target,tipForward} from '../../city/architecture/fencing.js';
import {bout,spacing,inRange} from '../../city/play/footwork.js';
const geometry={oval(){},tube(){}};
for(const f of [0,.42,1]){
  for(const d of [-1,1]){
    const [x]=athlete(geometry,d,0,{lunge:f});
    assert.ok(Math.abs(d*x-tipForward(f))<1e-7);
  }
}
assert.equal(inRange(0),false);
assert.ok(spacing(1)<reach&&spacing(0)>reach);
for(const dt of [1/24,1/60]){
  const notices=[];
  const game=bout(name=>notices.push(name));
  const {act,start,tick,s}=game;
  function until(phase){
    for(let n=0;s.phase!==phase&&n<6/dt;n++)tick(dt);
    assert.equal(s.phase,phase);
  }
  function wait(t){for(let n=0;n<t/dt;n++)tick(dt);}
  function stamp(){return notices.filter(n=>n==='award').length;}
  start();act('attack');until('short');
  const short=game.pose();
  const miss=stance-target-athlete(geometry,1,short.at,short.player)[0];
  assert.ok(miss>.2&&miss<.29);
  until('miss');assert.ok(s.note.includes(Math.round(miss*100)));
  assert.equal(s.points,0);
  start();act('advance');act('attack');until('touch');
  const p=game.pose();
  const tip=athlete(geometry,1,p.at,p.player);
  assert.ok(Math.abs(stance-tip[0]-target)<.001,'tip stops on the jacket');
  assert.ok(tip[1]>1.02&&tip[1]<1.34);
  until('scored');assert.equal(s.points,1);
  start();act('back');until('miss');assert.equal(s.round,2);
  start();until('incoming');until('late');until('miss');
  start();until('incoming');act('back');until('counter');act('attack');until('miss');
  assert.equal(s.points,1);
  start();until('incoming');act('back');until('counter');
  act('advance');wait(.35);act('attack');until('scored');assert.equal(s.points,2);
  start();act('guard');until('miss');
  start();until('incoming');act('guard');until('riposte');until('miss');
  assert.equal(stamp(),0);
  start();until('incoming');act('guard');until('riposte');
  act('attack');until('touch');assert.equal(stamp(),0);
  until('award');wait(.4);assert.equal(stamp(),1);
  start();assert.ok(s.free);assert.equal(s.points,0);
  for(let i=1;i<=3;i++){
    until('incoming');
    if(i===1){act('back');until('counter');act('advance');}
    else{act('guard');until('riposte');}
    act('attack');until(i===3?'finish':'scored');assert.equal(s.points,i);
    start();
  }
  for(let i=1;i<=3;i++){
    until(i===3?'finish':'miss');assert.equal(s.opponent,i);start();
  }
  assert.equal(stamp(),1);
  console.log('PASS',Math.round(1/dt),'Hz, measured gap, three drills, early/late/retry, choice of defence and both match outcomes');
}
