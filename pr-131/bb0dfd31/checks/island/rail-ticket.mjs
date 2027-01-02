// Boundary cases for free entry, alighting, wrong destinations and a changed ticket.
import assert from 'node:assert/strict';
import {createIslandLine,railLanding,islandPlatforms} from '../../city/station-line.js';
import {stationRooms,stationModules,stationPlan,waitingPlants,stationWalkDecision} from '../../city/island-station.js';
import {stationSite as site} from '../../city/architecture/sites.js';
import {fitInterior} from '../../city/architecture/interior-plan.js';
import {interior,fixtureAt,walks} from '../../city/architecture/station-studio.js';
import {batchMeshes} from '../../city/world.js';
import {disposeBlock} from '../../city/architecture/resources.js';

const [origin,west,sports]=islandPlatforms;
const line=createIslandLine(),t=line.ticket;
const at=stop=>{
  const {x,z}=railLanding(stop.id);
  return [x,z,0];
};
function ride(from,to){
  assert.equal(line.read(...at(from)).action,'上車');
  line.act(...at(from));
  if(from===origin&&to===west)line.changeDirection();
  assert.equal(line.destination,to.id);
  line.act(...at(from));
  assert.equal(line.read(...at(from)).phase,'riding');
  line.step(20);
  assert.equal(line.read(...at(to)).action,'下車');
  line.act(...at(to));
}
assert.equal(t.choice,sports);
assert.deepEqual(t.stops,[west,origin,sports]);
t.operate('isleGate0',true);
assert.ok(!t.checked);
ride(origin,sports);
ride(sports,origin);
assert.ok(!t.boarded&&!t.complete);
t.remember('  回程  ');
t.operate('isleTicket',true);
t.operate('isleTicket',false);
t.operate('isleGate0',true);
assert.ok(t.issued&&t.checked);
assert.equal(t.select('not-a-station'),false);
assert.equal(t.select(sports.id),false);
assert.ok(t.checked);
assert.equal(t.select(west.id),true);
assert.ok(!t.issued&&!t.checked);
assert.equal(t.memo,'回程');
t.operate('isleTicket',true);
assert.equal(line.read(...at(west)).action,'候車');
assert.ok(!t.complete&&!t.boarded);
t.operate('isleGate0',true);
ride(origin,sports);
assert.equal(t.arrived,sports);
assert.ok(t.boarded&&!t.complete);
ride(sports,origin);
assert.equal(t.arrived,sports);
ride(origin,west);
assert.ok(t.complete&&t.checked&&t.boarded);
ride(west,origin);
assert.equal(t.arrived,west);
t.operate('isleTicket',true);
assert.ok(t.issued&&!t.checked&&!t.boarded&&!t.arrived);
t.operate('isleGate0',true);
t.operate('isleGate0',false);
assert.ok(!t.checked);
assert.equal(createIslandLine().ticket.memo,'');

const [hall]=walks;
assert.equal(hall.stops.length,8);
assert.equal(stationPlan.zones.length,3);
for(const [i,{frame,spec}] of stationPlan.mounted.entries()){
  const [caption,x,z,yaw]=hall.stops[i];
  const pos={x,z,yaw,elevation:0};
  assert.equal(caption,spec.caption);
  assert.ok(interior.area(pos)&&interior.contains(pos));
  assert.equal(fixtureAt(pos)?.[0],frame.id);
  assert.notEqual(fixtureAt({...pos,yaw:yaw+Math.PI})?.[0],frame.id);
  assert.equal(stationWalkDecision(x,z),true);
  assert.equal(stationWalkDecision(...site.world(...frame.position)),false);
}
for(const p of waitingPlants)assert.equal(stationWalkDecision(...site.world(...p)),false);
const bays=[...stationPlan.byId.entries()].filter(([,v])=>!v.spec);
assert.equal(bays.length,3);
for(const [,b] of bays)assert.ok(!stationPlan.blocked(b.pose[0],b.pose[2]));
const [id,{pose:[x,,z]}]=bays[0];
// Test-only fixture. Nothing new is added to the rendered station or the catalogue.
const extended=fitInterior(stationRooms,{...stationModules,[id]:{
  action:['example','test'],body:[-.14,.14,-.03,.03],reach:[-.3,.3,.12,1.25],view:[0,1.15,0,0],caption:'test'
}},{lookAt:true});
assert.equal(extended.stops.length,stationPlan.stops.length+1);
assert.ok(extended.blocked(x,z)&&!stationPlan.blocked(x,z));
assert.equal(extended.at({x,z:z-1.15,yaw:Math.PI})[0],'example');

const module=await interior.load(),pieces=[];
for(const _ of module.build(pieces)){}
const model=site.place(batchMeshes(pieces));
const visible=(key,value)=>model.children.some(m=>m.userData[key]===value&&m.visible);
for(const [stop,stage] of [[west,1],[sports,0]]){
  t.select(stop.id);
  module.present(model,{ticket:t,printing:false});
  assert.ok(visible('routeFor',stop.id)&&!visible('routeFor',stop===west?sports.id:west.id));
  assert.ok(visible('printFor',stop.id)&&visible('railStage',stage));
  module.present(model,{ticket:t,printing:true});
  assert.ok(!visible('printFor',stop.id));
}
t.operate('isleTicket',true);
ride(origin,sports);
module.present(model,{ticket:t,printing:false});
assert.ok(t.complete&&!t.checked);
assert.ok(visible('railStep',0)&&!visible('railStep',1)&&visible('railStep',2));
disposeBlock(model);
console.log('PASS island train, wrong platform and retry, no free stamps, 3 zones and spare bays, live board and printer');
