// Exercise real rig parts and public movement rules, without a renderer.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../../vendor/three.module.js';
import {batchMeshes} from '../../city/world.js';
import {canWalk} from '../../city/places.js';
import {forecourtSolids} from '../../city/forecourt-rest.js?v=city-forecourt-rest-1';
import {shuttleStops,shuttlePose,shuttleLength,shuttleStopAt,shuttleEnvelope,createShuttle} from '../../city/shuttle.js?v=city-shuttle-1';
import {build,walks,present,fixtureAt} from '../../city/architecture/shuttle-studio.js';
import {stops,braces,besideBus} from '../../city/architecture/shuttle-plan.js';
import {pathTo,toShuttle} from '../../city/architecture/visits.js';
import {disposeBlock} from '../../city/architecture/resources.js';

const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,[a,b].join(' ≠ '));
const parts=[];
for(const _ of build(parts)){/* real stage yields */}
const group=batchMeshes(parts);
const coach=group.getObjectByName('teaching-shuttle');
const {rig}=coach;
const doors=coach.children.filter(m=>m.userData.busLeaf);
assert.equal(doors.length,4);
assert.equal(rig.hubs.length,4);
for(const name of ['driver-seat','driver-view','passenger-eye','reverse-seat','manifest','side-door-1','side-door--1']){
  assert.ok(coach.getObjectByName(name),name);
}
const walkable=(x,z)=>canWalk(x,z);
const {halfLength,halfWidth}=shuttleEnvelope;
// A map arrival, the transfer and the curb walk must all show the same
// open door from the sidewalk, clear of the nearest corner of the coach.
const curb=shuttleStops[0],vehicle=shuttlePose(0,0);
const curbView=toShuttle.stops[0].slice(1);
const course=JSON.parse(readFileSync(new URL('frontage.json',import.meta.url),'utf8'));
assert.deepEqual(course.shuttle.waypoints.at(-1),[curb.x,curb.z,'shuttle',curb.name]);
assert.deepEqual(curbView,walks[0].stops.at(-2).slice(1));
assert.deepEqual(curbView.slice(0,3),[curb.x,curb.z,curb.yaw]);
const dx=vehicle.x-curb.x,dz=vehicle.z-curb.z;
const distance=Math.hypot(dx,dz);
assert.ok(distance-Math.hypot(halfWidth,halfLength)>1.5);
assert.ok(-(dx*Math.sin(curb.yaw)+dz*Math.cos(curb.yaw))/distance>.99);
let sweeps=0,frames=0,paths=0;
for(const {x,z} of forecourtSolids)assert.ok(!walkable(x,z));
for(const [x,z] of braces)assert.ok(!walkable(x,z));
for(const [i,plan] of stops.entries()){
  const stop=shuttleStops[i];
  assert.equal(shuttleStopAt(stop.x,stop.z),i);
  assert.ok(besideBus(stop)&&walkable(stop.x,stop.z));
  for(const part of plan.parts){
    assert.ok(!walkable(...part.position),part.id);
    if(!part.views.length)continue;
    const [x,z,yaw]=part.views[0];
    assert.equal(fixtureAt({x,z,yaw})?.[0],part.id);
    assert.notEqual(fixtureAt({x,z,yaw:yaw+Math.PI})?.[0],part.id);
  }
  if(i===2)break;
  // Sample edges and centre as well as all four corners through each
  // curve, including the two ends where the curved street joins the kerb.
  const length=shuttleLength(i),n=Math.ceil(length/.05);
  for(let j=0;j<=n;j++){
    const {x,z,yaw}=shuttlePose(i,j*length/n),s=Math.sin(yaw),c=Math.cos(yaw);
    for(const u of [-halfWidth,0,halfWidth])for(const v of [-halfLength,0,halfLength]){
      const a=x+c*u+s*v,b=z-s*u+c*v;
      assert.ok(walkable(a,b),[i,j,a,b].join(' '));sweeps++;
    }
  }
}
const bus=createShuttle();
const advance=(_x,_z,_h,x,z)=>!bus.blocks(x,z)&&walkable(x,z)?0:null;
function pose(){
  present(group,bus);
  const {pose:p,open,platform}=bus;
  close(p.u,coach.position.x);close(p.v,coach.position.z);close(p.y,coach.position.y);
  for(const mesh of doors){
    const {busLeaf,busSide}=mesh.userData;
    const active=platform===1?-1:1;
    close(mesh.position.z,busSide===active?open*.454*busLeaf:0);
  }
  if(platform===-1)close(open,0);
  for(const {hub,radius,knuckle} of rig.hubs){
    close(hub.rotation.x,p.travel/radius);
    if(Math.abs(p.steer)>.01)assert.ok(Math.abs(knuckle.rotation.y)>.005);
  }
  for(const m of coach.children){
    const target=m.userData.busDestination;
    if(target!==undefined)assert.equal(m.visible,target===bus.destination);
  }
  const position=rig.passenger.getWorldPosition(new T.Vector3());
  close(position.x,p.x);close(position.z,p.z);close(position.y,p.y+1.529);
  frames++;
}
for(const [i,walk] of walks.entries()){
  const {x,z}=shuttleStops[i];
  pose();
  assert.equal(bus.platform,i);
  assert.equal(bus.open,1);
  assert.ok(!bus.blocks(x,z)&&bus.blocks(bus.pose.x,bus.pose.z));
  const stations=[walk.start,...walk.stops.slice(0,-1).map(row=>row.slice(1,3))];
  for(const [x,z] of stations)for(const target of walk.stops){
    if(Math.hypot(target[1]-x,target[2]-z)<.003)continue;
    assert.ok(pathTo({x,z,elevation:0},walk,target,advance).length,[walk.id,x,z,target[0]].join(' '));
    paths++;
  }
  assert.equal(bus.action(-200,-200),false);
  if(i===2){
    assert.equal(bus.state(x,z).to,'plaza');break;
  }
  const parked=bus.pose;
  assert.equal(bus.state(x,z).action,'搭接駁車');
  assert.equal(bus.action(x,z),null);
  close(parked.body,bus.pose.body);close(parked.travel,bus.pose.travel);
  assert.equal(bus.action(x,z),false);
  let prev=bus.pose,samples=0;
  while(bus.riding()){
    assert.ok(++samples<1100);
    const dt=[.009,.016,.038,.072][samples%4];
    bus.step(dt);pose();
    const p=bus.pose,dist=Math.hypot(p.x-prev.x,p.z-prev.z);
    assert.ok(dist<=dt*7.001);
    if(dist>1e-5)close(bus.open,0);
    prev=p;
  }
  assert.equal(bus.state(x,z).phase,'arrived');
  assert.equal(bus.open,1);
  const exit=bus.action(x,z),next=shuttleStops[i+1];
  close(exit.x,next.x);close(exit.z,next.z);
  assert.ok(!bus.aboard()&&walkable(exit.x,exit.z)&&!bus.blocks(exit.x,exit.z));
}
// Both directions share the same curve. Calling an empty bus never
// boards the visitor, and at the intermediate stop either end is selectable.
function ride(i,j,alternate=false,call=false){
  const {x,z}=shuttleStops[i];
  assert.equal(bus.action(x,z,alternate),null);
  let n=0;
  while(bus.riding()){
    assert.ok(++n<1300);
    assert.equal(bus.aboard(),!call);
    const prev=bus.pose;
    bus.step(.027);pose();
    assert.ok(Math.hypot(bus.pose.x-prev.x,bus.pose.z-prev.z)<.19);
  }
  if(call){
    assert.equal(bus.state(x,z).phase,'ready');
    assert.equal(bus.platform,i);
  }else{
    assert.equal(bus.state(x,z).to,shuttleStops[j].id);
    const out=bus.action(x,z);
    close(out.x,shuttleStops[j].x);close(out.z,shuttleStops[j].z);
    if(j===0)assert.deepEqual([out.x,out.z,out.yaw,out.pitch],curbView);
  }
}
ride(2,1);ride(1,0);
ride(2,2,false,true);ride(2,1);ride(1,2,true);
ride(0,0,false,true);ride(0,1);ride(1,0,true);
disposeBlock(group);
console.log('OK',paths,'curb paths,',sweeps,'body samples,',frames,'cabin, door and steering frames');
