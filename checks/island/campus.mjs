// Node 22+. Walkable diagrams, local-frame placements, and lens clearance in the
// generated meshes. A missing collision box must not make a guide pass through a wall.
import assert from 'node:assert/strict';
import * as T from '../../vendor/three.module.js';
import {school,library,gym,stationSite,metroLine,siteFor} from '../../city/architecture/sites.js';
import {indoorFloor,interchange,pathTo} from '../../city/architecture/visits.js';
import {blocks} from '../../city/architecture/blocks.js';
import {sightlines} from '../../city/architecture/building-view.js';
import {builder} from '../../city/district-world.js';
import {schoolEquipment,libraryEquipment,readingList,campusBlocked} from '../../city/architecture/learning-plan.js';
import {sceneBytes,disposeBlock,limits} from '../../city/architecture/resources.js';
import {arrivalNote} from '../../city/architecture/guide-notes.js';
import {districtAt,districtById} from '../../city/districts.js';
import {readingArticle,readingNook,readingAt} from '../../city/campus-reading.js';
import {eyeHeight,walkingHeight} from '../../city/terrain.js';
import {courtCrosses} from '../../city/rain-court.js';
import {canWalk} from '../../city/places.js';
import {createShuttle} from '../../city/shuttle.js';
import {batchMeshes} from '../../city/world.js';
import {gymBlocked,sportsAction,sportsAdvance,sportsDoor,sportsUnderRoof,worldSports} from '../../city/sports-integration.mjs';
import {biaStation,biaCard} from '../../city/body-composition-data.mjs';

const shuttle=createShuttle();
function advance(x,z,y,u,v){
  if(shuttle.blocks(u,v)||courtCrosses(x,z,u,v))return null;
  const g=sportsAdvance(x,z,y,u,v);
  if(g!==undefined)return g;
  const h=indoorFloor(x,z,y,u,v);
  return h===0&&!canWalk(u,v)?null:h;
}
const campus=[metroLine,school,library,gym,stationSite];
const labels=['metro-campus','school','library','sports','island-sports'];
const points=campus.map((site,i)=>{
  const id=labels[i],entry=site.pose(site.entrances[id]);
  assert.equal(siteFor.get(id),site,id);
  const [x,z,yaw,pitch]=entry;
  if(site===gym)assert.ok(Math.hypot(sportsDoor.x-x,sportsDoor.z-z)<1e-6);
  else assert.deepEqual(entry,districtById.get(id).entry);
  return {x,z,yaw,pitch,elevation:0,mode:'walk'};
});
let samples=0,clearances=0;
function travel(current,walk,stop,meshes=[]){
  const route=pathTo(current,walk,stop,advance);
  assert.ok(route.length,stop[0]);
  const p={...current};
  for(const [X,Z,Y=0] of route){
    // The planner can span flat floor, stairs and the landing in a
    // single leg. Break the clearance ray whenever the floor slope changes.
    const start={...p},joints=[start];
    let rise;
    const count=Math.ceil(Math.hypot(X-p.x,Z-p.z)/.018);
    for(let i=1;i<=count;i++){
      const tx=start.x+(X-start.x)*i/count,tz=start.z+(Z-start.z)*i/count;
      const h=advance(p.x,p.z,p.elevation,tx,tz);
      assert.notEqual(h,null,stop[0]+' at '+[tx,tz]);
      assert.ok(Math.abs(h-p.elevation)<.143,stop[0]+' floor discontinuity');
      if(i>1&&Math.abs(h-p.elevation-rise)>1e-6)joints.push({...p});
      rise=h-p.elevation;
      Object.assign(p,{x:tx,z:tz,elevation:h});samples++;
    }
    assert.ok(Math.abs(p.elevation-Y)<.001,stop[0]);
    if(!meshes.length)continue;
    joints.push(p);
    for(let k=1;k<joints.length;k++)for(const level of [.9,eyeHeight,1.965]){
      const lamp=q=>new T.Vector3(q.x,walkingHeight(q.x,q.z)+q.elevation+level,q.z);
      const a=lamp(joints[k-1]),b=lamp(joints[k]);
      const ray=new T.Raycaster(a,b.clone().sub(a).normalize(),.001,a.distanceTo(b));
      const hit=ray.intersectObjects(meshes,false)[0];
      assert.ok(!hit,stop[0]+' intersects '+(hit?.object.userData.architecture||'object')+' at '+hit?.point.toArray());
      clearances++;
    }
  }
  return {...p,yaw:stop[3],pitch:stop[4]};
}
let meridian=points[2];
for(const target of ['步行到觀月台','步行回圖書館']){
  const walk=interchange(meridian,'sky');
  assert.equal(walk.stops[0][0],target);
  assert.ok(arrivalNote(target));
  const path=pathTo(meridian,walk,walk.stops[0],advance);
  assert.equal(path.length,walk.via.length+1,'sky walk must stay on pavement');
  meridian=travel(meridian,walk,walk.stops[0]);
}
assert.ok(Math.hypot(meridian.x-points[2].x,meridian.z-points[2].z)<.001);
for(const d of [-1,1]){
  for(let i=d>0?0:4;i+d>=0&&i+d<5;i+=d){
    const walk=interchange(points[i],d<0);
    assert.deepEqual(walk.links,[campus[i],campus[i+d]]);
    assert.ok(arrivalNote(walk.stops[0][0]));
    assert.equal(pathTo(points[i],walk,walk.stops[0],advance).length,walk.via.length+1,'shortcut off paving');
    const dest=travel(points[i],walk,walk.stops[0]);
    assert.ok(Math.hypot(dest.x-points[i+d].x,dest.z-points[i+d].z)<.001,walk.id);
    assert.ok(!interchange({...points[i],flying:true},d<0));
  }
}

// From behind the two wings the eye was crossing the mall. A finite
// sightline must hide it in that direction and restore it in the reverse.
const mall=blocks.find(b=>b.id==='mall'),shapes=[];
mall.preview(builder(shapes));
const neighbour=mall.site.place(batchMeshes(shapes,64));
for(const site of [school,library]){
  const obscures=sightlines(site,0,3);
  for(const z of [-13,19]){
    const [x,v]=site.world(0,z);
    assert.equal(obscures(neighbour,new T.Vector3(x,5.1,v)),z>0,site.id+' mall sightline');
  }
}
disposeBlock(neighbour);

for(const i of [1,2,3]){
  const site=campus[i],b=blocks.find(b=>b.site===site),m=await b.load();
  const list=[];for(const _ of m.build(list)){}
  if(m.interior){
    for(const mesh of list)if(mesh.userData.fromStreet)mesh.visible=false;
    const inside=await m.interior.load();
    for(const _ of inside.build(list)){}
  }
  const model=site.place(batchMeshes(list,b.tile));
  model.updateMatrixWorld(true);
  const solids=model.children.filter(o=>o.visible&&o.isMesh&&!o.material.transparent&&!o.userData.active);
  assert.ok(m.inspect&&solids.some(o=>o.userData.roofPanel),site.id);
  const occupy=sceneBytes(model);
  assert.ok(occupy.total<limits.resident);
  const [walk]=m.walks;
  let cursor=points[i];
  for(const stop of walk.stops){
    cursor=travel(cursor,walk,stop,solids);
    assert.ok(walk.near(cursor),stop[0]);
    if(site===gym){
      const operation=sportsAction(cursor.x,cursor.z,cursor.elevation);
      const action={'到分析儀前':'bia','到籃球場試投':'basket','到池邊試游':'southEntry'}[stop[0]];
      if(action)assert.equal(operation,action);
    }else assert.equal(districtAt(cursor.x,cursor.z).id,site.id);
  }
  for(const [x,z,h] of site.trees){
    const point=site.world(x,z);
    assert.ok(!canWalk(...point)&&site.roofAt(...point)>=h,site.id+' tree collision');
  }
  if(site===gym){
    for(const [x,y,z] of [[0,0,0],[15.23,2,-8],[-22.75,1.2,11.55],[0,2.90,12.3],[24.5,-.9,6.4]]){
      const [u,v]=gym.world(x,z);
      assert.ok(new T.Vector3(...worldSports(x,y,z)).distanceTo(new T.Vector3(u,y*gym.heightScale,v))<1e-6);
    }
    assert.ok(sportsUnderRoof(...gym.world(0,31.61)));
    assert.ok(!sportsUnderRoof(points[i].x,points[i].z));
    assert.ok(gymBlocked(biaStation.x,biaStation.z));
    assert.ok(!gymBlocked(biaStation.spawnX,biaStation.spawnZ));
  }else{
    assert.ok(site.roofAt(...site.world(0,-1))>4);
    assert.equal(site.roofAt(points[i].x,points[i].z),0);
    // Transparent panes in the actual openings, not billboard landscapes.
    const samples=Array.from({length:50},(_,n)=>n/50);
    const rays=samples.map(t=>{
      const [x,z]=site.world((site===school?2.721:4.13)+(t-.5)*1.67,1.49);
      const ray=new T.Raycaster(new T.Vector3(x,eyeHeight,z),new T.Vector3(0,0,-1),.001,2.4);
      return ray.intersectObjects(model.children.filter(o=>o.isMesh&&!o.userData.active),false);
    });
    assert.ok(rays.filter(h=>h.length&&h.every(hit=>hit.object.material.transparent)).length>=9,site.id+' has no real window');
    for(const machine of site===school?schoolEquipment:libraryEquipment){
      const [x,z,yaw,pitch]=site.pose(machine.views[0]);
      const p={mode:'walk',x,z,yaw,pitch,elevation:0};
      assert.ok(campusBlocked(...site.world(...machine.position)),machine.id);
      assert.ok(canWalk(x,z),machine.id);
      const returned=m.fixtureAt(p,new Map([['scanLoan',true]]))?.[0];
      const key=m.fixtureAt(p)?.[0];
      assert.equal(key,machine.id==='bookReturn'?'sortBooks':machine.id);
      if(machine.id==='bookReturn')assert.equal(returned,'bookReturn');
      if(machine.id==='scanLoan')assert.equal(returned,'studyC03');
    }
  }
  disposeBlock(model);
}
assert.equal(readingList[1][2],readingArticle);
assert.ok(biaCard.includes('card='+readingList[2][2]));
const [ax,bx,az,bz]=readingNook.read;
assert.equal(readingAt((ax+bx)/2,(az+bz)/2),'read');
assert.ok(canWalk((ax+bx)/2,(az+bz)/2));
const aisle=(readingNook.A[0]+readingNook.B[1])/2;
for(const [x,z] of [[(ax+bx)/2,(az+bz)/2],[ax,az],[bx,bz],[aisle,readingNook.plot[2]+.15]]){
  assert.equal(districtAt(x,z)?.id,'library','outdoor reading area belongs to the library');
}
assert.notEqual(districtAt(aisle,readingNook.plot[2]-.25)?.id,'library','keep the shared approach public');
console.log('OK',samples,'footsteps,',clearances,'body sweeps in 3 models, 10 street walks, open windows, isolated fixtures and shared references');
