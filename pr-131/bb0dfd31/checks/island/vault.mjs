import assert from 'node:assert/strict';
import {pads,walkOff,landing,ledge,ascent,trial,airTime,speeds} from '../../city/play/vault-run.js';
import {runner,bodyPose} from '../../city/play/runner.js';
import {mats} from '../../city/play/vault-kit.js';
import {course} from '../../city/architecture/skate-plan.js';
import {sceneBytes,duringBuild,disposeBlock} from '../../city/architecture/resources.js';

const near=(a,b,eps=.00001)=>assert.ok(Math.abs(a-b)<eps,`${a} != ${b}`);
assert.deepEqual(pads.map(p=>p.at),course.gates.map(p=>p[0]));
assert.ok((speeds[1]-speeds[0])*airTime>landing+walkOff);
for(const [i,p] of pads.entries()){
  near(ascent(i,0),0);near(ascent(i,p.time),0);
  near(ascent(i,p.time*.25),ascent(i,p.time*.75));
  near(p.target-p.line,p.speed*p.time);
}
near(pads[0].time,pads[2].time);
near(ascent(0,airTime/2),ascent(2,airTime/2));
let marks=0;
function until(t,done,hz){
  for(let i=0;i<hz*15&&!done();i++)t.advance(1/hz);
  assert.ok(done(),JSON.stringify(t.s));
}
for(const hz of [12,60]){
  const t=trial(()=>marks++),s=t.s;
  const wait=fn=>until(t,fn,hz);
  const back=()=>{t.retry();wait(()=>s.phase==='ready');};
  function finish(){wait(()=>['miss','ready','done'].includes(s.phase));}
  function inTime(){
    t.run();wait(()=>t.delta()>=0);
    assert.ok(t.inZone());t.jump();finish();
  }
  const old=marks;
  t.jump();assert.equal(s.phase,'ready');
  t.run();t.advance(.5);t.jump();finish();
  assert.equal(s.reason,'early');back();
  t.run();finish();assert.equal(s.reason,'late');back();
  t.pace();inTime();assert.equal(s.reason,'long');
  near(s.land-s.launch,2.7);near(s.at,s.land);assert.ok(s.error>landing);back();
  t.pace();inTime();assert.equal(s.index,1);
  t.pace();near(t.speed(),3.5);inTime();assert.equal(s.index,2);
  inTime();assert.equal(s.reason,'short');near(s.land-s.launch,1.8);near(s.at,s.land);
  assert.ok(s.error< -landing);assert.equal(marks,old);
  const at=s.from;back();
  assert.equal(s.results.length,2);near(s.at,at);
  t.pace();inTime();assert.equal(s.phase,'done');
  assert.equal(marks,old+1);
  near(s.results[0].range,1.8);near(s.results[2].range,2.7);near(s.at,s.land);
  t.jump();t.advance(.5);t.run();assert.equal(marks,old+1);
  back();near(s.at,0);assert.equal(s.results.length,0);
}

// Inspect both limiting takeoffs and the central one over the foam block.
const p=pads[1],at=p.at;
for(const timing of [-walkOff,0,walkOff]){
  const launch=p.line+timing;
  const crossing=(at-launch)/(p.speed*p.time);
  for(const u of [.1,.14,.21,crossing,.75,.83,.88,.94]){
    const d=p.speed*p.time*u;
    const body=bodyPose({index:1,phase:'fly',at:launch+d,stride:launch-8.15,
      age:p.time*u,air:u,v:p.speed,drop:ascent(1,p.time*u)});
    if(u===crossing)near(body.limb(1).wrist[1],ledge.height+.04,.006);
    for(const side of [-1,1]){
      const {knee,ankle}=body.limb(side);
      for(const [node,front,back,bottom] of [[knee,.11,.10,.085],[ankle,.226,.08,.118]]){
        const x=node[0]+launch+d-at;
        if(x-back<ledge.width/2&&x+front> -ledge.width/2)
          assert.ok(node[1]-bottom>ledge.height,[timing,u,node].join('/'));
      }
    }
  }
}
const meter={bytes:0,peak:0};
const floor=duringBuild(meter,mats);
assert.equal(meter.bytes,0);
const bytes=sceneBytes(floor).total+meter.peak;
assert.ok(bytes<1024*1024);
floor.forEach(piece=>disposeBlock(piece));
for(const gpu of [false,true]){
  const t=trial(),r=runner(gpu,t.s);
  t.run();t.advance(.3);r.frame();
  if(gpu)assert.equal(r.root.children.length,2);
  for(const m of r.root.children)assert.ok((m.instanceMatrix?.array||m.matrix.elements).every(Number.isFinite));
  r.release();disposeBlock(r.root);
}
console.log('Three pads, four failure reasons, repeat, vault contact and range OK. Mats incl. scratch:',bytes,'B');
