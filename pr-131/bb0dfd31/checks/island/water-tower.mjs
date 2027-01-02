// User-facing walk tests live in water_walk.py. Here check the physical
// ground, line of action and two deliberately different decisions.
import assert from 'node:assert/strict';
import {Box3} from '../../vendor/three.module.js';
import {batchMeshes} from '../../city/world.js';
import {builder} from '../../city/district-world.js';
import {walks,fixtureAt,readings,present,build} from '../../city/architecture/water-tower.js';
import {tower,waterWalk,northWalk,bollards,vergeAt,waterBed} from '../../city/architecture/z01-ground.js';
import {lots} from '../../city/architecture/reserves.js';
import {blocks} from '../../city/architecture/blocks.js';
import {streetStep,flightClear,roofAt} from '../../city/walk.js';

const [left,north,right,south]=lots.W;
const entry=blocks.find(b=>b.id===tower.id);
assert.deepEqual(entry.bounds,[left,right,north,south]);
assert.deepEqual(entry.places,[]);
const line=northWalk.slice(0,5).concat(waterWalk);
let length=0,samples=0;
for(const trace of [line,[...line].reverse()]){
  for(let i=1;i<trace.length;i++){
    const [x,z]=trace[i-1],[u,v]=trace[i],d=Math.hypot(x-u,z-v),n=Math.ceil(d/.05);
    if(trace===line)length+=d;
    for(const e of [-.365,0,.365]){
      let prior;
      for(let k=0;k<=n;k++){
        const a=x+(u-x)*k/n+e*(v-z)/d,b=z+(v-z)*k/n-e*(u-x)/d;
        prior??=[a,b];
        assert.equal(streetStep(...prior,0,a,b),0,'blocked walk at '+[a,b]);
        assert.ok(flightClear(a,b,4));
        prior=[a,b];samples++;
      }
    }
  }
}
assert.equal(length.toFixed(2),'59.11');
const {x,z,axis,service,desk,entrance,top}=tower;
assert.equal(roofAt(x,z),top);
for(const [a,b] of [[x,z],[axis,desk],[waterBed.x,waterBed.z],...bollards.map(u=>[u,entrance])]){
  assert.equal(streetStep(a+.07,b+.07,0,a,b),null);
  assert.ok(!flightClear(a,b,0)&&flightClear(a,b,top));
}
assert.ok(!flightClear(x,z,4));
assert.equal(vergeAt(axis,entrance).id,tower.id);
assert.equal(vergeAt(axis,service).id,tower.id);
assert.equal(vergeAt(...waterWalk[3]).id,'water-path');
assert.equal(vergeAt(...northWalk[1]).id,'park-west');

const far=[],near=[];
entry.preview(builder(far));
for(const done of build(near)){}
const group=batchMeshes(near);
for(const model of [batchMeshes(far),group]){
  const box=new Box3().setFromObject(model);
  assert.ok(box.min.x>=left&&box.max.x<=right&&box.min.z>=north&&box.max.z<=south+.13);
  assert.ok(box.max.y<=top+.001&&box.max.y>6.54);
}

const [path]=walks;
const p={x:axis,z:service,mode:'walk',elevation:0,yaw:0,pitch:-.43};
for(const off of [{flying:true},{elevation:1},{yaw:Math.PI},{pitch:1},{z:desk-.82},{x:x+.8},{room:'physics'}]){
  assert.ok(!fixtureAt({...p,...off}));
}
assert.equal(fixtureAt(p)[0],'startRound');
assert.deepEqual(readings.map(r=>r.kPa.toFixed(2)),['28.65','38.46','48.27']);
assert.deepEqual(readings.map(r=>r.head.toFixed(2)),['2.92','3.92','4.92']);
for(const predicted of [false,true]){
  const lesson=path.beginRound();
  const step=(i,note,alt=false)=>{
    lesson.use(p,alt);
    const q=lesson.prompt(p);
    assert.match(q.note,note);
    assert.equal(lesson.waterLevel,i);
    present(group,i);
    const parts=group.children.filter(m=>m.userData.water!==undefined);
    assert.ok(parts.length>=6);
    for(const m of parts)assert.equal(m.visible,m.userData.water===i);
  };
  assert.ok(!/kPa/.test(lesson.prompt(p).note));
  step(0,/28\.65/,predicted);step(0,/會怎樣/,true);
  step(0,/28\.65/,!predicted);
  step(1,predicted?/猜對了/:/上升了/);
  step(2,/48\.27/);
  step(2,/為什麼/);step(2,/出水管/,true);
  step(2,/水柱越高/);step(0,/復原/);
  assert.equal(lesson.fixture(p),null);
  step(0,/會怎樣/,true);
  lesson.leave();
}
console.log('PASS W',length.toFixed(2),'m',samples,'walk samples, return, overflight, both predictions, feedback, gauge and reset');
