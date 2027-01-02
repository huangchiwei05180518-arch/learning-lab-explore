import assert from 'node:assert/strict';
import * as physics from '../../city/flight/ground-physics.js';
import {operations} from '../../city/flight/ground-tasks.js';
import {record,session} from '../../city/flight/mission-log.js';
import {fixtureAt} from '../../city/architecture/spaceport.js';
import {spaceCentre} from '../../city/architecture/sites.js';
import {stops} from '../../city/architecture/port-plan.js';

const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,[a,b]);
// Representative settings and boundaries. Exercise each possible verdict
// without taking a Cartesian product of the sliders.
const cases={
  weather:[[0,0],[10,45],[10,80],[10,120],[20,120]],
  missionBoard:[[10,0],[60,900],[100,0],[200,2600]],
  tracking:[[200,6],[400,7.67],[1000,9]],
  crewSeal:[[384400,.1],[400,.1],[384400,3.5]],
  crewWindow:[[100,3000],[100,0],[600,2500]],
  studyThrust:[[800,0],[500,4900],[200,10000]],
  recovery:[[0,0],[20,8],[40,25]]
};
let checked=0;
for(const [id,op] of Object.entries(operations)){
  const [[a],[b]]=op.inputs,outcomes=new Set();
  for(const [x,y] of cases[id]){
    const v={[a]:x,[b]:y};
    const {answer,why,summary,setup,meter}=op.read(v);
    assert.ok(op.picks[answer]&&summary&&setup&&why);
    assert.doesNotMatch(summary+setup+why,/undefined|NaN|Infinity/);
    if(meter){
      const [amount,threshold,max]=meter;
      assert.ok(amount>=0&&amount<=max&&threshold>=0&&threshold<=max,JSON.stringify({v,meter}));
    }
    outcomes.add(answer);checked++;
  }
  assert.equal(outcomes.size,op.picks.length,op.name);
}
assert.equal(physics.coast({cutoff:100,up:0}).answer,1);
close(physics.coast({cutoff:200,up:2450}).peak,506.25);
assert.equal(physics.cloud({wind:10,wait:80}).answer,1);
assert.equal(physics.cloud({wind:10,wait:120}).answer,1);
assert.equal(physics.cloud({wind:0,wait:0}).answer,0);
assert.equal(physics.tracking({height:400,speed:7.67}).answer,1);
assert.equal(physics.tracking({height:600,speed:7.67}).answer,2);
for(const distance of [400,10000,384400]){
  const {one,round}=physics.echo({distance,limit:3.5});
  close(one*299792.458,distance);close(round,2*one);
  assert.equal(physics.echo({distance,limit:round}).answer,1);
  assert.equal(physics.echo({distance,limit:round-.00001}).answer,0);
}
for(const height of [100,400,600]){
  const {distance}=physics.sight({height,goal:2000});
  close(Math.cos(distance/6371)*(6371+height),6371);
  assert.equal(physics.sight({height,goal:distance-.01}).answer,1);
  assert.equal(physics.sight({height,goal:distance+.01}).answer,0);
}
for(const mass of [200,500,800]){
  for(const delta of [-1,0,1]){
    const {answer,accel}=physics.liftoff({thrust:mass*9.8+delta*100,mass});
    assert.equal(answer,delta+1);
    close(accel,Math.max(0,delta*100/mass));
  }
}
for(const lean of [0,8,18,25]){
  for(const wind of [0,20,30,40]){
    const {push,answer}=physics.supports({wind,lean});
    const margin=100*(3-9*Math.tan(lean*Math.PI/180))-push*9;
    assert.equal(answer,+(margin<=0));
  }
}
for(const [i,id] of ['missionBoard','crewSeal','crewWindow','studyThrust','recovery','studyFlight'].entries()){
  const [x,z,yaw,pitch]=spaceCentre.pose(stops[i].slice(1));
  assert.equal(fixtureAt({x,z,yaw,pitch,elevation:0})[0],id);
}
const log=session('trial','test',{});
for(const setup of ['1','2','2','3'])record(log,{setup});
assert.deepEqual(log.runs.map(r=>r.setup),['2','3']);
console.log('PASS',checked,'ground configurations, all outcomes, seven experiments, six contacts, bounded log');
