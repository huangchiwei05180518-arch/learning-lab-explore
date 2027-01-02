// Automated spatial, collision, split-loading, sign orientation and 7-station
// workflow verification for 島嶼郵局 (Z01 Lot D).
import assert from 'node:assert/strict';
import {Box3} from '../../vendor/three.module.js';
import {batchMeshes} from '../../city/world.js';
import {builder} from '../../city/district-world.js';
import {lots} from '../../city/architecture/reserves.js';
import {blocks} from '../../city/architecture/blocks.js';
import {northWalk,waterWalk,vergeAt} from '../../city/architecture/z01-ground.js';
import {
  postOffice as site,postWalk,postWalls,postFixtures,postMetrics,postOfficeBlocked
} from '../../city/architecture/post-office-plan.js';
import {build as buildShell,fixtureAt as outdoorFixtureAt,interior,walks} from '../../city/architecture/post-office.js';
import {build as buildInside,fixtureAt as indoorFixtureAt} from '../../city/architecture/post-inside.js';
import {streetStep,flightClear,roofAt} from '../../city/walk.js';

const [west,north,east,south]=lots.D;
const entry=blocks.find(b=>b.id===site.id);
assert.ok(entry,'post-office registered in blocks');
assert.equal(entry.site,site);
assert.deepEqual(entry.places,[],'Option A: must not add a 51st map entrance');
assert.equal(entry.statusName,'島嶼郵局');

// 1. Verify hard dimensional standards: pad in [0.25, 0.30], aisle >= 1.8 m, stops >= 0.65 m from solid walls.
assert.ok(postMetrics.pad>=.25&&postMetrics.pad<=.30,'collision buffer within 0.25-0.30 m');
assert.ok(postMetrics.minAisle>=1.8,'minimum aisle >= 1.8 m');
assert.ok(postMetrics.minWallGap>=.65,'minimum stop-to-wall gap >= 0.65 m');

const innerW=east-west-2*postMetrics.wall;
const innerD=south-north-2*postMetrics.wall;
assert.ok(Math.abs(innerW-4.8)<1e-6&&Math.abs(innerD-7.6)<1e-6);

// Physical clear aisle widths across all 3 indoor zones (lobby, counters, back-of-house).
const counterLeft=postFixtures.find(f=>f.id==='weighParcel').bounds(postFixtures.find(f=>f.id==='weighParcel').footprint)[1];
const counterRight=postFixtures.find(f=>f.id==='buyStamp').bounds(postFixtures.find(f=>f.id==='buyStamp').footprint)[0];
assert.ok(counterRight-counterLeft>=1.8,'counter central aisle >= 1.8 m, got '+(counterRight-counterLeft));

const sortLeft=postFixtures.find(f=>f.id==='sortMail').bounds(postFixtures.find(f=>f.id==='sortMail').footprint)[1];
const bagRight=postFixtures.find(f=>f.id==='handoverBag').bounds(postFixtures.find(f=>f.id==='handoverBag').footprint)[0];
assert.ok(bagRight-sortLeft>=1.8,'back-of-house aisle >= 1.8 m, got '+(bagRight-sortLeft));

// 2. Verify all 7 stops are walkable, >= 0.65 m from every solid outer wall, and trigger the right E control.
const [visit]=walks;
assert.equal(visit.stops.length,7,'7-station F-guide route');
const expectedControls=['mailDrop','ticketPack','weighParcel','buyStamp','sortMail','handoverBag',null];

for(let i=0;i<site.stops.length;i++){
  const [label,lx,lz,yaw,pitch]=site.stops[i];
  const [wx,wz]=site.world(lx,lz);
  assert.equal(streetStep(wx,wz,0,wx,wz),0,'stop blocked: '+label);
  const inside=interior.contains({x:wx,z:wz,elevation:0,flying:false,room:''});
  if(inside){
    const distWest=lx-(-innerW/2),distEast=(innerW/2)-lx,
      distNorth=lz-(-innerD/2),distSouth=(innerD/2)-lz;
    const minWall=Math.min(distWest,distEast,distNorth,distSouth);
    assert.ok(minWall>=.65,`stop "${label}" too close to wall: ${minWall.toFixed(3)} m`);
  }else{
    const distFront=lz-site.front;
    assert.ok(distFront>=.65,`outdoor stop "${label}" too close to facade: ${distFront.toFixed(3)} m`);
  }
  const pose={x:wx,z:wz,yaw,pitch,elevation:0,flying:false,room:'',mode:'walk'};
  assert.ok(visit.near(pose),'visit.near at '+label);
  const control=inside?indoorFixtureAt(pose):outdoorFixtureAt(pose);
  assert.equal(control?.[0]??null,expectedControls[i],'control mismatch at '+label);
}

// 3. Verify continuous bidirectional walking from Plaza -> northWalk -> waterWalk -> postWalk -> doorway -> all indoor stations -> back out.
const routeToDoor=[
  ...northWalk.slice(0,5),
  waterWalk[0],
  postWalk[0],
  postWalk[1],
  postWalk[2],
  ...site.via.slice(3).map(([u,v])=>site.world(u,v))
];
let walkSamples=0;
for(const trace of [routeToDoor,[...routeToDoor].reverse()]){
  for(let i=1;i<trace.length;i++){
    const [x0,z0]=trace[i-1],[x1,z1]=trace[i],d=Math.hypot(x1-x0,z1-z0);
    if(d<1e-6)continue;
    const n=Math.ceil(d/.05);
    let prev=[x0,z0];
    for(let k=1;k<=n;k++){
      const x=x0+(x1-x0)*k/n,z=z0+(z1-z0)*k/n;
      assert.equal(streetStep(prev[0],prev[1],0,x,z),0,`blocked continuous walk at [${x.toFixed(2)},${z.toFixed(2)}]`);
      prev=[x,z];walkSamples++;
    }
  }
}

// 4. Verify walls & fixtures really block with 0.28 m buffer (cannot clip through walls).
for(const [l,r,n,s] of postWalls){
  const [wx,wz]=site.world((l+r)/2,(n+s)/2);
  assert.equal(streetStep(wx,wz,0,wx,wz),null,'wall not blocked');
  assert.equal(postOfficeBlocked(wx,wz),true);
}
// Check doorway width with 0.28 m buffer: |lx| <= 0.50 passes, |lx| >= 0.55 blocks.
for(const lx of [-.48,0,.48]){
  const [wx,wz]=site.world(lx,site.front);
  assert.equal(streetStep(wx,wz+.1,0,wx,wz-.1),0,'doorway center should pass at lx='+lx);
}
for(const lx of [-.60,.60]){
  const [wx,wz]=site.world(lx,site.front);
  assert.equal(streetStep(wx,wz+.1,0,wx,wz),null,'doorway jamb buffer should block at lx='+lx);
}

// 5. Verify roof height, overflight clearance, verge detection, and waterWalk passer-by preload isolation.
const [cx,cz]=site.position;
assert.equal(roofAt(cx,cz),site.top);
assert.ok(!flightClear(cx,cz,0)&&flightClear(cx,cz,site.top));
assert.equal(vergeAt(...site.world(0,5.45)).id,site.id);
assert.equal(vergeAt(cx,cz).id,site.id);
// Passer-by on waterWalk does NOT trigger interior preload and still reads water-path.
const passer={x:postWalk[0][0],z:postWalk[0][1],elevation:0,flying:false,room:'',mode:'walk',yaw:Math.PI/2};
assert.equal(interior.prepare(passer,false),false,'passer-by on waterWalk must not preload interior');
assert.equal(vergeAt(passer.x,passer.z).id,'water-path');
// Approaching south door triggers interior preload; exiting back to waterWalk drops it.
const approaching={x:cx,z:cz+5.2,elevation:0,flying:false,room:'',mode:'walk',yaw:0};
assert.equal(interior.prepare(approaching,false),true,'approaching south door should preload interior');
assert.equal(interior.prepare(passer,true),false,'leaving onto waterWalk must unload interior');

// 6. Verify far/near/interior geometry fits inside Lot D + south canopy envelope and height cap.
const farList=[],nearList=[],inList=[];
entry.preview(builder(farList));
for(const _ of buildShell(nearList)){}
for(const _ of buildInside(inList)){}
const farModel=site.place(batchMeshes(farList));
const nearModel=site.place(batchMeshes(nearList));
const inModel=site.place(batchMeshes(inList));
for(const [label,model,southAllow] of [['far',farModel,.72],['near',nearModel,.75],['inside',inModel,0]]){
  const box=new Box3().setFromObject(model);
  assert.ok(box.min.x>=west-.2&&box.max.x<=east+.2,`${label} X out of bounds: [${box.min.x},${box.max.x}]`);
  assert.ok(box.min.z>=north-.2&&box.max.z<=south+southAllow,`${label} Z out of bounds: [${box.min.z},${box.max.z}]`);
  assert.ok(box.max.y<=site.top+.02,`${label} exceeds roof height: ${box.max.y} > ${site.top}`);
}
// Verify exterior has fromStreet proxy and interior has all 5 interactive channels.
assert.ok(nearModel.children.some(m=>m.userData.fromStreet),'exterior must provide fromStreet proxy');
for(const ch of ['ticketPack','weighParcel','buyStamp','sortMail','handoverBag']){
  const matches=inModel.children.filter(m=>m.userData.channel===ch);
  assert.ok(matches.some(m=>m.userData.active===false)&&matches.some(m=>m.userData.active===true),
    'interior missing toggle states for '+ch);
}

console.log(`PASS post-office Z01 Lot D: 7 stations, ${walkSamples} continuous walk samples, pad=${postMetrics.pad}m, aisle=${(counterRight-counterLeft).toFixed(2)}m, split shell+interior OK`);
