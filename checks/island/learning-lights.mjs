import assert from 'node:assert/strict';
import {sceneBytes} from '../../city/architecture/resources.js';
import {landmarks} from '../../city/landmarks.js';
import {ground,orbit} from '../../city/passport-targets.js';
import {moonSeals,fireSeals,civicSeals,sportSeals,coastSeals,pilotSeals,skiSeal,droneSeal,twinkleSeal,recallSeal,challenges,fieldDesks} from '../../city/challenge-labels.js?v=1';

// A test-only EventTarget exercises the same mark event and disposal.
const bus=new EventTarget();
const handlers=new Set();
globalThis.addEventListener=(type,f)=>{
  if(type==='island-learned')handlers.add(f);
  bus.addEventListener(type,f);
};
globalThis.removeEventListener=(type,f)=>{
  if(type==='island-learned')handlers.delete(f);
  bus.removeEventListener(type,f);
};
globalThis.dispatchEvent=e=>bus.dispatchEvent(e);
const {entranceRail}=await import('../../city/architecture/learning-rail.js');
const lights=await import('../../city/learning-lights.js?v=1');
const {complete}=await import('../../city/learning-record.js');
const {lightPlan}=lights;
const plans=lightPlan(()=>false);
assert.equal(plans.lit,0);
assert.equal(plans.buildings.size,14);
assert.equal(plans.circuits.length,19);
assert.deepEqual(plans.circuits.map(g=>g.total),[2,1,1,7,5,moonSeals.length,fireSeals.length,civicSeals.length,sportSeals.length,coastSeals.length,pilotSeals.length,1,1,1,1,1,3,1,1]);
const ids=plans.circuits.flatMap(g=>g.tasks.map(([id])=>id));
assert.equal(new Set(ids).size,15+challenges.length);
assert.equal(lightPlan(()=>true).lit,19);
const physics=lightPlan(id=>id===recallSeal.id).buildings.get(recallSeal.place);
assert.equal(physics.level,1);
assert.equal(lightPlan(id=>id===recallSeal.id||id==='electron-slits').buildings.get(recallSeal.place).level,2);
const observer=lightPlan(id=>id===twinkleSeal.id);
assert.equal(observer.buildings.get('observatory').level,2);
assert.equal(observer.buildings.get('fire-station').level,0);
assert.equal(observer.lit,1);
const dispatch=lightPlan(k=>fireSeals.some(s=>s.id===k));
assert.equal(dispatch.buildings.get('fire-station').level,2);
assert.equal(dispatch.lit,1);
const driving=lightPlan(k=>k==='fire-drive');
assert.equal(driving.buildings.get('fire-station').level,1);
assert.equal(driving.lit,1);
const camera=lightPlan(id=>id===droneSeal.id);
assert.equal(camera.buildings.get('ecosystem-coast').level,2);
assert.equal(camera.buildings.get('ecosystem-alpine').level,0);
assert.equal(camera.lit,1);
const ski=lightPlan(id=>id===skiSeal.id);
assert.equal(ski.buildings.get('ecosystem-alpine').level,2);
assert.equal(ski.buildings.get('aviation-terminal').level,0);
assert.equal(ski.lit,1);
const pilot=lightPlan(id=>id==='pilot-crosswind');
assert.equal(pilot.buildings.get('aviation-terminal').level,2);
assert.equal(pilot.buildings.get('passenger-pier').level,0);
assert.equal(pilot.lit,1);
const ride=lightPlan(id=>id==='sport-cycle');
assert.equal(ride.buildings.get('passenger-pier').level,2);
assert.equal(ride.buildings.get('sports').level,0);
assert.equal(lightPlan(k=>k==='fire-intake').buildings.get('fire-station').level,1);
assert.equal(lightPlan(k=>k==='city-museum-ribbon').buildings.get('museum').level,2);
assert.equal(lightPlan(k=>k==='museum'||k==='spaceport'||k==='power-hall').lit,0);
const keys=new Set();
for(const part of [ground,orbit,moonSeals.map(s=>[s.id])]){
  for(const [k] of part)keys.add(k);
  const snapshot=lightPlan(id=>keys.has(id));
  const group=snapshot.buildings.get('spaceport');
  assert.equal(snapshot.lit,keys.size===7?1:keys.size===12?2:3);
  assert.equal(group.level,keys.size===12+moonSeals.length?2:1);
  assert.equal(group.progress,snapshot.lit+' / 3 區');
}
for(const desk of fieldDesks){
  const done=lightPlan(k=>desk.seals.some(s=>s.id===k));
  assert.equal(done.lit,1);
  assert.equal(done.buildings.get(desk.place).level,desk.place==='camp-visitor'?2:1);
}
assert.equal(lightPlan(k=>k==='camp-day').buildings.get('camp-visitor').level,1);
const before=handlers.size;
let shared,peak=0;
for(const d of landmarks){
  const here=plans.buildings.get(d.id);
  if(!here){assert.equal(entranceRail(d),undefined);continue;}
  for(const lod of d.owner==='plaza'?['far']:['near','far']){
    const rail=entranceRail(d,lod);
    const g=rail.geometry;
    const positions=g.attributes.position;
    assert.equal(handlers.size,before+1);
    assert.equal(rail.userData.lit,lod==='far'&&d.owner!=='plaza'?here.flags.length:0);
    const version=positions.version;
    if(shared)assert.equal(rail.material,shared);
    shared=rail.material;
    assert.ok(!shared.map&&shared.userData.shared);
    if(lod!=='far'||d.owner==='plaza'){
      complete('not-a-measurement');
      assert.equal(positions.version,version);
      let lit=0;
      for(const part of here.parts){
        for(const [id] of part.tasks){
          complete(id);complete(id);
          assert.equal(rail.userData.lit,++lit);
          assert.equal(positions.version,version+lit);
        }
      }
    }
    g.computeBoundingBox();
    assert.ok(g.boundingBox.min.y>2.4&&g.boundingBox.max.y<4);
    assert.ok([...positions.array].every(Number.isFinite));
    const tint=g.attributes.color;
    assert.ok(tint.normalized&&tint.array instanceof Uint8Array);
    assert.equal(tint.count,positions.count);
    // The light yellow centre of the last lens is present at both LODs.
    assert.ok(tint.getX(tint.count-1)===1&&tint.getY(tint.count-1)>.9);
    assert.ok(tint.getZ(tint.count-1)>.4&&tint.getZ(tint.count-1)<.5);
    assert.ok(sceneBytes(rail,true).total<=16*1024);
    const size=sceneBytes(rail);
    peak=Math.max(peak,size.total);
    assert.equal(size.textures,0);
    console.log(d.id,lod,rail.userData.lit,'cells',size.total,'B');
    g.dispose();
    assert.equal(handlers.size,before);
  }
}
// The alpine trail has a directory lamp, without a building or facade.
assert.equal(lights.lights.lit,17);
assert.equal(lights.lights.buildings.get(skiSeal.place).level,0);
complete(skiSeal.id);complete(skiSeal.id);
assert.equal(lights.lights.lit,18);
assert.equal(lights.lights.buildings.get(droneSeal.place).level,0);
complete(droneSeal.id);complete(droneSeal.id);
assert.equal(lights.lights.lit,19);
assert.ok(peak<=16*1024);
console.log('PASS no arrival credit, 19 circuits,',ids.length,'measurements, per-block geometry disposal, one material');
