// Progress is distance along the route the visitor is actually walking.
// Run from the repository root with node checks/island/footsteps.mjs.
import assert from 'node:assert/strict';
import {createVisit} from '../../city/architecture/visits.js';

const start={mode:'walk',x:0,z:0,elevation:0,yaw:0,pitch:0};
const walk={id:'test-road',ordered:true,via:[[3,0],[3,4]],stops:[['去終點',9,4,-Math.PI/2,0]]};
const place={...start},button={setAttribute(){},dataset:{}};
let closed=false;
const visit=createVisit(place,button,()=>closed?null:0,()=>walk);
visit.sync();
assert.equal(visit.progress,null);
visit.start();
assert.equal(visit.progress.label,'去終點');
assert.equal(visit.progress.percent,0);
const steps=[];
function sample(dt){
  const x=place.x,z=place.z;
  visit.update(dt);
  const d=Math.hypot(place.x-x,place.z-z);
  if(visit.moving){
    const count=visit.progress.percent;
    assert.ok(count>=0 && count<100 && Number.isInteger(count));
    assert.ok(!steps.length||count>=steps.at(-1));
    steps.push(count);
  }
  return d;
}
for(let i=0;i<10;i++)sample(.02);
const stop=[place.x,place.z];
visit.cancel();
assert.equal(visit.progress,null);
assert.equal(sample(.5),0);
assert.deepEqual([place.x,place.z],stop);
visit.start();
assert.equal(visit.progress.percent,0);
closed=true;
assert.equal(sample(.03),0);
assert.equal(visit.progress,null);
assert.equal(button.textContent,'靠近走道再試');
closed=false;
Object.assign(place,start);
visit.sync();
visit.start();
steps.length=0;
let covered=0;
for(let i=0;i<500&&visit.moving;i++){
  covered+=sample([.024,.016,.008][i%3]);
  if(visit.moving){
    assert.ok(Math.abs(visit.progress.percent-100*covered/13)<=1.001);
    if(place.x===3&&place.z===0)assert.equal(visit.progress.percent,23);
    if(place.x===3&&place.z===4)assert.equal(visit.progress.percent,53);
  }
}
assert.equal(visit.progress,null);
assert.ok(Math.abs(covered-13)<1e-8);
assert.ok(new Set(steps).size>=98);
assert.deepEqual([place.x,place.z],[9,4]);
assert.equal(button.textContent,'去終點');
console.log('OK progress, 13 units, 2 turns, cancel, restart, obstruction, arrival');
