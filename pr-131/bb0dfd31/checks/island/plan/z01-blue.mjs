// Walkability cannot prove an ambulance fits. Sweep the actual rear axle,
// mirrors, jambs and turn including columns below the upper fire gallery.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {rollDoors,units,waterPoints,vehicleSections,wheelFrame,fireWalls,garageObstacles,poseOf} from '../../../city/architecture/fire-plan.js';
import {responseUnit as unit,responseRoute,returnRoute,redX,dockX,refugeX,traceLine} from '../../../city/architecture/priority-lane.js';
import {Box3} from '../../../vendor/three.module.js';
import {fireEngine} from '../../../city/architecture/fire-engine.js';
import {streetStep} from '../../../city/walk.js';
import {fire,farm,mall,civic,clinic,airfield,school,street} from '../../../city/architecture/sites.js';
import {stops} from '../../../city/architecture/shuttle-plan.js';
import {shuttlePose,shuttleEnvelope as bus,shuttleLength} from '../../../city/shuttle.js';
import {span,box,clearance,closest} from './swept.mjs';

const round=v=>Math.round(v*10000)/10000;
const k=unit.scale,axle=wheelFrame.rear*k;
const vehicle=p=>vehicleSections(unit).map(([w,a,b],i)=>span(p,w*k,axle+a*k,axle+b*k,i?'mirror':'body'));
const fixture=r=>r.bounds?r.bounds(r.footprint):r;
const point=(x,z,w,h,name)=>({x,z,w,h,name,yaw:0});
const gallery=fire.gallery;
const supports=gallery.items.flatMap(({z,at,end})=>{
  const [u,v]=fire.world(-(gallery.x+gallery.half-.248),-z);
  return [
    point(u,v,.233,.257,'pier'),
    box([u-.12,u+.12,v-(end-at)*.43-.12,v+.12],'side brace'),
    box([u-.12,-gallery.x+1.935,v-.12,v+.12],'cross brace')
  ];
});
const shuttle=(leg,d)=>{
  const p=shuttlePose(leg,d);
  return span(p,bus.halfWidth,-bus.halfLength,bus.halfLength,'bus stop '+leg+'/'+Math.round(d));
};
const parked=[shuttle(0,0),shuttle(0,shuttleLength(0)),shuttle(1,shuttleLength(1))];
const guard=[
 ...fireWalls.map(w=>box(fire.bounds(w),'jamb')),
 ...garageObstacles.map(w=>box(fire.bounds(fixture(w)),'equipment')),
 ...units.filter(u=>u!==unit).flatMap(u=>vehicleSections(u).map(([w,a,b])=>span(poseOf(u),w*u.scale,a*u.scale,b*u.scale,u.id))),
 ...waterPoints.map(([x,z])=>point(x,z,.28,.21,'hydrant')),
 ...[mall,civic,farm,clinic,school,airfield].map(s=>box(s.bounds(s.footprint),s.id)),
 box(clinic.bounds(clinic.services.street),'red porch'),
 ...supports,point(-18,13,.118,.118,'plane tree'),
 ...stops[1].parts.map(f=>box(fixture(f),'stop furniture')),
 point(refugeX,18.11,.45,4.26,'pedestrian'),
 ...parked
];
const path=[responseRoute,returnRoute].map(segments=>traceLine(segments,.045));
const result=path.map((frames,i)=>{
 let d=0,gap=0;
 for(const [j,p]of frames.entries()){
   d+=p.m;
   if(!j)continue;
   const q=frames[j-1],angle=Math.abs(Math.atan2(Math.sin(p.yaw-q.yaw),Math.cos(p.yaw-q.yaw)));
   // A change of gear preserves both heading and body location.
   gap=Math.max(gap,Math.hypot(p.x-q.x,p.z-q.z));
   assert.ok(angle<.015&&gap<=.04501,JSON.stringify([q,p]));
 }
 const checks=closest(frames,vehicle,guard);
 return {leg:i?'return':'outbound',length:d,gap,samples:frames.length,checks,frames:frames.map(({x,z,yaw,reverse})=>[x,z,yaw,Number(reverse)])};
});
for(const leg of result)console.log(leg.leg,round(leg.length),leg.checks.slice(0,8).map(r=>r.name+' '+round(r.gap)+' near '+round(r.x)+'/'+round(r.z)).join(', '));

import {roadway} from './corridor-mesh.mjs';
const geo=await roadway(['fire','mall','farm','clinic','shuttle','street'],[unit.id,'teaching-shuttle'],-41,-15,9,45,.231,2.49);
function meshTest(frames,pieces,margin){
  let struck=0,first;
  for(const p of frames)for(const r of pieces(p)){
    const tr=geo.probe(r,margin);
    if(tr){
      struck++;
      first??={owner:tr.owner,part:r.name,x:round(p.x),z:round(p.z),mount:tr.p.map(v=>v.toArray().map(round))};
    }
  }
  return {struck,first};
}
console.log('triangles',geo.triangles);

const busPath=[0,1].map(i=>{
  const total=shuttleLength(i),steps=Math.ceil(total/.065);
  return Array.from({length:steps+1},(_,j)=>({...shuttlePose(i,j*total/steps),m:j?total/steps:0}));
});
const coach=p=>[span(p,bus.halfWidth,-bus.halfLength,bus.halfLength,'shuttle')];
const unitAt=[path[0][0],path[0].at(-1)].flatMap(vehicle);
const crossing=busPath.map((frames,i)=>{
  // Compare the bus with the rig at both ends, plus moving both in the
  // same lane as a negative control. Shared turns require a phase change.
  const passing=closest(frames,coach,unitAt);
  const joined=frames.filter((p,j)=>j%3===0).flatMap(coach);
  const clash=closest(path[0].filter((p,j)=>j%4===0),vehicle,joined)[0];
  const overlap=meshTest(frames.filter(({x,z})=>x>=-39&&x<=-16&&z<=42.08),coach,0);
  return {leg:i,poses:frames.length,passing,clash,overlap};
});
const negative=meshTest(path[0].filter(p=>p.reverse).map(p=>({...p,x:redX})),vehicle,0);
const rig=fireEngine(unit);
const original={...poseOf(unit)};
const bounds=new Box3().setFromObject(rig.root,true);
const rigHeight=bounds.max.y-bounds.min.y;
assert.ok(rigHeight+.17<2.49&&rollDoors.get(unit.id)===1);
const run=path.map((frames,i)=>{
  const uncovered=[],wheelbase=(wheelFrame.rear+wheelFrame.front)*k;
  const obs=meshTest(frames,vehicle,.055);
  let maxSteer=0,previous=null,turns=0;
  for(const p of frames){
    const {x,z,yaw,m}=p;
    const c=Math.cos(yaw),s=Math.sin(yaw);
    const delta=previous?yaw-previous.yaw:0;
    const steer=m?Math.atan(wheelbase*Math.atan2(Math.sin(delta),Math.cos(delta))/(p.reverse?-m:m)):0;
    rig.steering(steer);
    if(Math.abs(steer)>.001)turns++;
    maxSteer=Math.max(maxSteer,Math.abs(steer));
    rig.roll(p.reverse?-m:m);
    rig.setPose({x:x+s*axle,z:z+c*axle,yaw});
    // Only test the public road, not the footprint of the moving truck
    // itself inside the firehouse. Keep original parked state for walkers.
    Object.assign(poseOf(unit),original);
    for(const q of rig.hubs){
      const v=q.hub.getWorldPosition(rig.root.position.clone());
      if(v.z<37.78&&fire.within(v.x,v.z,fire.footprint,.08))continue;
      if(streetStep(v.x,v.z,0,v.x,v.z)===null)uncovered.push([round(v.x),round(v.z)]);
    }
    previous=p;
  }
  console.log(i,'rig',round(rigHeight),'max steer',round(maxSteer),'off',uncovered.length,uncovered[0],uncovered.at(-1),'mesh',obs);
  return {mesh:obs,uncovered,maxSteer,turns};
});
rig.setPose(original);
console.log('bus',crossing.map(c=>[round(c.passing[0].gap),round(c.clash.gap),c.overlap]));
console.log('negative aligned with red door',negative);
if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify({result,crossing,run,guard,negative,dockX,redX,refugeX,triangles:geo.triangles,rigHeight},(k,v)=>typeof v==='number'?round(v):v));
for(const [i,leg]of result.entries()){
  assert.ok(leg.checks[0].gap>.13,leg.leg+' obstructed by '+leg.checks[0].name);
  assert.equal(run[i].mesh.struck,0,JSON.stringify(run[i].mesh));
  assert.ok(run[i].turns>0&&run[i].maxSteer<.73);
  assert.deepEqual(run[i].uncovered,[],'wheel outside paved or admitted surface');
  const a=leg.frames.at(-1),b=result[1-i].frames[0];
  assert.ok(Math.hypot(a[0]-b[0],a[1]-b[1])<.00001&&Math.cos(a[2]-b[2])>.999999);
}
assert.ok(negative.struck>0&&negative.first.owner==='fire','lost original pier control');
for(const leg of crossing){
  assert.ok(leg.passing[0].gap>1&&leg.clash.gap<0,'shared lane requires alternating traffic');
  assert.equal(leg.overlap.struck,0);
}
for(let z=12.72;z<22.26;z+=.08)for(const sign of [-1,0,1]){
  const x=refugeX+sign*.35;
  assert.equal(streetStep(x,z-.08,0,x,z),0,'blocked public refuge '+[x,z]);
}
console.log('PASS both directions, offside mirror, red door dogleg, shared bus phases, foot return');
