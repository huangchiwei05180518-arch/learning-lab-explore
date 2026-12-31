// A guided route can succeed even if its doors and moving parts are inert.
// Exercise the real merged meshes, interlocks and repeated deliveries here.
import assert from 'node:assert/strict';
import {waferLab} from '../../city/architecture/sites.js';
import {closedAirDoor,vestibule,waferStations,waferStop} from '../../city/architecture/wafer-plan.js';
import {waferWalkDecision} from '../../city/wafer-hall.js';
import {build,fixtureAt,walks} from '../../city/architecture/wafer-studio.js';
import {createEquipment} from '../../city/architecture/equipment.js';
import {limits,sceneBytes,disposeBlock} from '../../city/architecture/resources.js';
import {batchMeshes} from '../../city/world.js';
import {newTrial,measure,monitorReading} from '../../city/wafer-yield.js';

const pieces=[];
for(const _ of build(pieces)){} // consume the staged factory
const group=batchMeshes(pieces);
assert.ok(sceneBytes(group).total<limits.resident);
const [walk]=walks;
const visitor={mode:'walk',elevation:0};
function stand(i){
  const [,x,z,yaw]=walk.stops[i];
  Object.assign(visitor,{x,z,yaw});
}
const drive=createEquipment(visitor,null,()=>{},fixtureAt);
const moving=[];
group.traverse(m=>{
  drive.register(m);
  if(m.userData.motion==='slide')moving.push(m);
});
const at=key=>moving.filter(m=>m.userData.input===key);
function progress(dt){drive.update(dt);drive.apply();}
const {c,outer,clean,bypass,office,shoulder}=vestibule;
const shut=(z,u=c)=>closedAirDoor(...waferLab.world(u,z-.22),...waferLab.world(u,z+.22),drive);
const enter=i=>{stand(i);drive.sync(true);drive.use();drive.apply();};
const open=(u,v)=>waferWalkDecision(...waferLab.world(u,v));

stand(waferStop.air);
assert.equal(fixtureAt(visitor,new Map())[0],'studyDress');
assert.ok(!shut(outer)&&shut(clean));
assert.ok(!shut(clean,c-1.79));
for(const pair of [office,bypass]){
  const u=(pair[0]+pair[1])/2;
  for(let z=clean-.37;z<clean+.54;z+=.06)assert.ok(open(u,z));
}
for(const sign of [-1,1])assert.equal(open(c+sign*shoulder,(outer+clean)/2),false);
enter(waferStop.change);
assert.ok(drive.active('waferGown'));
enter(waferStop.air);
assert.ok(drive.pending('waferAir')&&shut(outer)&&shut(clean));
const doors=at('waferAir');
assert.ok(doors.some(m=>m.position.y>2));
progress(1);
assert.ok(doors.every(m=>m.position.y<.05));
assert.ok(doors.some(m=>Math.abs(m.position.x)>.05));
progress(2);
assert.ok(!shut(outer)&&!shut(clean)&&!drive.pending('waferAir'));
assert.ok(doors.every(m=>m.userData.path.at(-1)[1]===m.position.y));
enter(waferStop.load);
assert.ok(drive.pending('waferBox'));
const carried=at('waferBox');
assert.ok(carried.length>=5);
progress(1.22);
assert.ok(carried.every(m=>m.position.z< -2&&m.position.y===0));
progress(2);
assert.ok(!drive.pending('waferBox')&&carried.some(m=>m.position.y<-.6));
for(const {id,i} of waferStations){
  assert.equal(walk.lessonStops[i-1],waferStop.load+i-1);
  stand(walk.lessonStops[i-1]);
  const done=new Map([['waferBox',true],['waferAir',true],['waferGown',true]]);
  assert.equal(fixtureAt(visitor,done)[0],'studyWafer');
  const key='tool-'+id;
  // A second workpiece must never start halfway through the last stroke.
  for(let cycle=0;cycle<2;cycle++){
    drive.pulse(key);progress(.76);
    assert.ok(at(key).some(m=>m.position.length()>.08),id);
    progress(1);
    assert.ok(at(key).every(m=>m.position.length()<.001)&&!drive.pending(key));
  }
}
const trial=newTrial(true);
for(const [t,good] of [[1,11],[3,21]]){
  trial.settings.time=t;
  assert.ok(measure(trial));
  const {tiles,pass}=monitorReading(trial);
  assert.equal(tiles.length,21);
  assert.equal(new Set(tiles.map(([x,y])=>[x,y].join())).size,21);
  assert.equal(tiles.filter(d=>d[2]).length,good);
  assert.equal(pass,good>=18);
}
drive.clearMotion('waferAir','waferBox');
drive.apply();
assert.ok(shut(clean)&&!shut(outer));
assert.ok(carried.every(m=>m.position.length()<.001));
group.traverse(m=>drive.unregister(m));
disposeBlock(group);
console.log('PASS two doors, visitor and monitor aisles, carrier, 8 repeatable strokes and live inspection count');
