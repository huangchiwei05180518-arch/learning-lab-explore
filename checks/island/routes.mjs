// Run with Node 22+. No server, GL context or external packages required.
import assert from 'node:assert/strict';
import * as T from '../../vendor/three.module.js';
import {metroLevel} from '../../city/architecture/metro-plan.js';
import {canWalk} from '../../city/places.js';
import {districtById} from '../../city/districts.js';
import {createShuttle} from '../../city/shuttle.js';
import {courtCrosses} from '../../city/rain-court.js';
import {mallWalkElevation,validMallElevation} from '../../city/mall-stairs.js';
import {fireAdvance,units,pullOut,waterPoints,fireWalls,turnoutSequence,
  incidentStaging,rollDoors,vehicleAt,doorwayOccupied,fireFloorValid} from '../../city/architecture/fire-plan.js';
import {civicCar} from '../../city/architecture/civic-car.js';
import {civicVehicle,serviceCarAt,servicePost,civicDeparture,carHome,dutyAnchors} from '../../city/architecture/civic-plan.js';
import {fixtureAt as pierFixture} from '../../city/architecture/harbour.js';
import {marketDuty,fixtureAt as marketControl} from '../../city/architecture/market.js';
import {vehicles,airPoles,airCounter,airBelt,airBoard,section} from '../../city/airport-landside.js?v=city-airport-landside-1';
import {pierPlane,pierIn,pierHeight,pierFloor} from '../../city/passenger-pier.js?v=city-passenger-service-1';
import {ferryPose,hallPosts,benches,ferryCounter,passageChart,helm} from '../../city/passenger-service.js?v=city-passenger-service-1';
import {walkingHeight} from '../../city/terrain.js?v=city-seabed-2';
import {cartPose,plants,tables} from '../../city/architecture/farm-plan.js';
import {waferStations} from '../../city/architecture/wafer-plan.js';
import {powerBenches} from '../../city/power-hall.js';
import {clinicPoints} from '../../city/hospital-lobby.js';
import {fixtureAt as medical} from '../../city/architecture/clinic.js';
import {civic,marketSite,frontage,busLine,airfield,harbour,clinic,farm,gridHall,waferLab,parkedAt} from '../../city/architecture/sites.js';
import {sportsAdvance,sportsFrom} from '../../city/sports-integration.mjs?v=city-bia-visible-4';
import {market} from '../../city/neighborhood-market.js';
import {rainCourt} from '../../city/rain-court.js';
import {fireEngine} from '../../city/architecture/fire-engine.js';
import {createEquipment,fixtureAt} from '../../city/architecture/equipment.js';
import {fixtureAt as civicControl} from '../../city/architecture/civic.js';
import {arrivalNote} from '../../city/architecture/guide-notes.js';
import {walks,pathTo,createVisit,indoorFloor} from '../../city/architecture/visits.js';
import {blocks} from '../../city/architecture/blocks.js';
import {sceneBytes,limits,disposeBlock} from '../../city/architecture/resources.js';
import {batchMeshes} from '../../city/world.js';

const shuttle=createShuttle();
function advance(x,z,y,tx,tz){
  if(shuttle.blocks(tx,tz)||courtCrosses(x,z,tx,tz))return null;
  const g=sportsAdvance(x,z,y,tx,tz);
  if(g!==undefined)return g;
  const h=indoorFloor(x,z,y,tx,tz);
  return h===0&&!canWalk(tx,tz)?null:h;
}

const origin={
  'mall-balcony':[-9.254,33.601,2.55],
  market:[...marketSite.world(...market.entry),0],
  // The cafe visit starts where the clothing-store guide hands over.
  cafe:walks.find(w=>w.id==='clothing-shop').stops.at(-1).slice(1,3)
};
// A walk planned around a counter can still strand a visitor who walks
// straight at the exit after sewing. Check the full route, including both
// edges of a small aiming tolerance, without the pathfinder.
const fitting=walks.find(w=>w.id==='clothing-shop').stops.find(s=>s[0]==='看縫紉機');
const [shopX,shopZ]=districtById.get('clothing-shop').entry;
assert.ok(Math.abs(fitting[1]-shopX)<.01);
for(const dx of [-.15,0,.15])for(let z=fitting[2];z<shopZ;z+=.15)
  assert.ok(canWalk(shopX+dx,z),'blocked exit past the sewing bench at '+z);

const required={'island-station':'知識島嶼站','power-hall':'電力教學站','wafer-hall':'晶圓學習館',hospital:'教學醫院',garden:'番茄田','aviation-terminal':'航空交通區','passenger-pier':'客運棧橋','police-station':'警察局','fire-station':'消防局','shopping-centre':'購物中心',cinema:'電影院','clothing-shop':'服飾店'};
for(const [id,name] of Object.entries(required)){
  const record=districtById.get(id);
  assert.equal(record.name,name);
  assert.ok(canWalk(...record.entry.slice(0,2)),id+' street entrance blocked');
}

let reached=0;
const local=[];
for(const b of blocks.filter(b=>b.preview)){
  const module=await b.load();
  local.push(...(module.walks||[]));
}
for(const walk of [...walks,...local]){
  const [x,z,elevation=0]=origin[walk.id]??walk.start??districtById.get(walk.id).entry.slice(0,2);
  const current={x,z,elevation,yaw:0,pitch:0,mode:'walk'};
  assert.ok(walk.near(current),walk.id+' entry does not reach the visit control');
  for(const stop of walk.stops){
    const message=walk.id+' '+stop[0];
    const note=arrivalNote(stop[0],walk);
    assert.ok(note.length<=32 && /^[^。！？]+[。！？]$/.test(note),message+' needs one observation');
    const route=pathTo(current,walk,stop,advance);
    assert.ok(route.length,message+' cannot be reached');
    // Sample more densely than the in-game route planner. The path must not
    // cut a corner, clip a chair or jump up the side of a flight of steps.
    for(const [X,Z,Y=0] of route){
      const {x,z}=current;
      const count=Math.ceil(Math.hypot(X-x,Z-z)/.019);
      for(let i=1;i<=count;i++){
        const tx=x+(X-x)*i/count,tz=z+(Z-z)*i/count;
        const h=advance(current.x,current.z,current.elevation,tx,tz);
        assert.notEqual(h,null,message+' collision at '+[tx,tz]);
        assert.ok(Math.abs(h-current.elevation)<.181,message+' discontinuous floor');
        Object.assign(current,{x:tx,z:tz,elevation:h});
      }
      assert.ok(Math.abs(current.elevation-Y)<.001,message+' wrong floor');
    }
    if(walk.id==='fire-station'&&current.elevation>0)assert.ok(fireFloorValid(current.x,current.z,current.elevation),message);
    else if(walk.id==='passenger-pier'&&pierIn(current.x,current.z)){
      assert.ok(Math.abs(current.elevation-pierHeight(current.x,current.z))<.001,message);
    }else if(walk.id.startsWith('metro-')&&current.elevation<0){
      assert.equal(metroLevel(current.x,current.z,current.elevation),'B1',message);
    }else if(walk.id==='sports'){
      const p=sportsFrom(current.x,current.z,current.elevation);
      assert.equal(p.level,current.elevation===0?0:1,message);
    }else assert.ok(validMallElevation(current.x,current.z,current.elevation),message);
    if(walk.id==='police-station'){
      const here={...current,yaw:stop[3]},atBoard=stop[0]==='玩路口棋盤';
      const key=civicControl(here)?.[0];
      assert.equal(key==='studyTraffic',atBoard,message);
      if(stop[0]==='看路口模型')assert.equal(key,'crossing',message);
      if(stop[0]==='轉身確認用品')assert.equal(key,'kit',message);
      if(stop[0]==='看反光背心')assert.notEqual(key,'kit',message);
      if(atBoard)assert.equal(civicControl({...here,yaw:here.yaw+Math.PI}),null,message+' reversed');
    }
    if(walk.id==='fire-station'){
      const here={...current,yaw:stop[3]};
      const atDesk=stop[0]==='進門看接報';
      assert.equal(fixtureAt(here)?.[0]==='studyIntake',atDesk,message);
      assert.equal(fixtureAt(here)?.[0]==='studyDrive',stop[0]==='到水箱車駕駛座',message);
      for(const [name,key] of [['下樓回值勤室','dockRadio'],['找街屋出口','streetExit']]){
        assert.equal(fixtureAt(here)?.[0]===key,stop[0]===name,message);
        if(stop[0]===name){
          assert.notEqual(fixtureAt({...here,yaw:here.yaw+Math.PI})?.[0],key,message+' facing away');
          assert.notEqual(fixtureAt({...here,elevation:here.elevation?0:3.78})?.[0],key,message+' wrong storey');
        }
      }
      if(atDesk||stop[0]==='到水箱車駕駛座'){
        const turn=fixtureAt({...here,yaw:here.yaw+Math.PI});
        assert.equal(turn?.[0]==='studyIntake',!atDesk,message+' reversed');
      }
    }
    reached++;
  }
}
assert.equal(validMallElevation(-12.6,35.5,2.55),false,'floating above atrium');
assert.equal(fireFloorValid(-31,31.2,3.78),false,'standing on the drying shaft');
assert.equal(fireAdvance(-31.8,30.1,1.4,-31.8,31.1),null,'leaping the side rail');
assert.equal(mallWalkElevation(-4,35,1.53,-2.82,35),null);
assert.equal(canWalk(-26.4,34.15),false);
assert.equal(canWalk(-24,37.58),true);
assert.equal(canWalk(-24,34.88),true);
assert.equal(canWalk(-22.17,37.6),false,'walking through desk window');
assert.equal(canWalk(5.8,35),false,'walking through clothes rail');
assert.equal(canWalk(-9.62,35.11),false,'walking through the original long table');
assert.equal(canWalk(-2,32.47),true,'cinema closed to arcade');
assert.equal(fixtureAt({x:-1.15,z:37.21,elevation:2.55}),null,'sound leaked into balcony');
assert.equal(fixtureAt({x:-2.17,z:35.911,elevation:2.55})[0],'music');
assert.equal(fixtureAt({x:-.493,z:37.19,elevation:2.55})[0],'projector');

// The same lift must reach both levels at fixed horizontal coordinates.
const passenger={mode:'walk',x:-9.254,z:33.601,elevation:0};
const elevator=createEquipment(passenger,null,()=>{});
for(const target of [2.55,0]){
  elevator.sync(true);
  elevator.use();
  assert.ok(elevator.riding);
  for(let i=0;i<120;i++)elevator.update(1/60);
  assert.deepEqual([passenger.x,passenger.z,passenger.elevation],[-9.254,33.601,target]);
  assert.ok(validMallElevation(passenger.x,passenger.z,passenger.elevation));
}
const visitor={x:-27.448,z:43.984,yaw:0,pitch:0,elevation:0,mode:'walk'};
const visit=createVisit(visitor,null,advance);
visit.sync();visit.start();visit.update(.02);visit.cancel();
assert.equal(visit.moving,false,'manual input must interrupt the guide');
assert.ok(visitor.z>43,'guide teleported');

// Follow the actual visitor controller through the threshold, the original
// numbered equipment, the optional exterior view and the exact return.
for(const id of ['hospital','passenger-pier']){
  const walk=local.find(w=>w.id===id);
  const [x,z]=districtById.get(id).entry;
  const p={x,z,yaw:0,pitch:0,elevation:0,mode:'walk'};
  const guide=createVisit(p,null,advance,()=>walk);
  guide.sync();
  const stops=walk.stops;
  const order=[...stops.slice(1,-1),stops[0],stops.at(-1)];
  for(const stop of order){
    guide.start();
    assert.equal(guide.progress?.label,stop[0]);
    for(let j=0;j<650&&guide.moving;j++)guide.update(.05);
    assert.ok(!guide.moving&&Math.hypot(p.x-stop[1],p.z-stop[2])<1e-5,stop[0]);
  }
  assert.ok(Math.hypot(p.x-x,p.z-z)<1e-5,id+' did not return');
  guide.start();
  assert.equal(guide.progress.label,stops[1][0]);
  guide.cancel();
  assert.ok(guide.toStation(id,0,null,true));
  assert.equal(guide.progress.label,stops[0][0]);
}

// Separating axes for the rotated, swept vehicle envelope and street objects.
// Compute dimensions from actual scene geometry, including the folded ladder.
function overlap(pose,body,[l,r,n,s],pad=0){
  const f=body.max.z,b=body.min.z,u=body.max.x,v=(f-b)/2;
  const cos=Math.cos(pose.yaw),sin=Math.sin(pose.yaw);
  const x=pose.x+sin*(f+b)/2-(l+r)/2,z=pose.z+cos*(f+b)/2-(n+s)/2;
  const w=(r-l)/2+pad,d=(s-n)/2+pad;
  return Math.abs(x)<w+Math.abs(cos)*u+Math.abs(sin)*v
    &&Math.abs(z)<d+Math.abs(sin)*u+Math.abs(cos)*v
    &&Math.abs(x*cos-z*sin)<u+Math.abs(cos)*w+Math.abs(sin)*d
    &&Math.abs(x*sin+z*cos)<v+Math.abs(sin)*w+Math.abs(cos)*d;
}
const hazards=[...fireWalls,[-35.715,-34.495,37.43,37.59],
  ...waterPoints.map(([x,z])=>[x-.265,x+.265,z-.206,z+.206])];
for(const [x,z] of waterPoints)assert.equal(canWalk(x,z),false);
for(const [x,z] of incidentStaging)assert.equal(canWalk(x,z),true,'incident approach inaccessible');
assert.equal(new Set(turnoutSequence.map(a=>a[0])).size,turnoutSequence.length);

// The contact decal is painted light on the road outside the body.
// Include mirrors, lights, wheels and every other child in swept bounds.
function bodyBounds(root){
  const decal=root.getObjectByName('contact'),body=new T.Box3();
  assert.equal(decal.parent,root);
  assert.ok(decal.material.transparent&&!decal.material.depthWrite);
  for(const part of root.children)if(part!==decal)body.expandByObject(part,true);
  return body.translate(root.position.clone().negate());
}
let sweeps=0;
for(const unit of units){
  const {x,z,id}=unit;
  const rig=fireEngine(unit);
  const {root,eye,hubs}=rig;
  const home={x,z,yaw:0};
  assert.equal(root.name,id);
  assert.equal(hubs.length,4);
  assert.equal(hubs.filter(h=>h.steers).length,2);
  rig.steering(.41);rig.roll(1.25);
  for(const hub of hubs){
    assert.equal(!!hub.knuckle.rotation.y,hub.steers);
    assert.ok(hub.hub.rotation.x>0);
  }
  rig.steering(0);rig.roll(-1.25);
  rig.lights(true);rig.sound(true);
  assert.ok(rig.beacon.visible&&rig.siren.userData.enabled);
  rig.lights(false);rig.sound(false);
  if(id==='water')assert.equal(Object.keys(rig.ports).length,3);
  root.updateMatrixWorld(true);
  const rays=new T.Raycaster(eye.getWorldPosition(new T.Vector3()),new T.Vector3(0,0,1));
  assert.equal(rays.intersectObject(root,true).length,0,id+' driver view blocked');
  const body=bodyBounds(root);
  assert.ok(body.min.y>=-.001,'tyre below road');
  assert.ok(body.max.y+.115<(id==='water'?2.437:2.795),id+' too tall');
  assert.ok(body.max.x<Math.min(x-unit.door[0],unit.door[1]-x),id+' too wide');
  for(const direction of [-1,1]){
    for(let i=-180;i<=360;i++){
      const pose=pullOut(unit,i/180,direction);
      for(const barrier of hazards){
        assert.equal(overlap(pose,body,barrier,.028),false,
          [id,direction,i,'struck obstacle',barrier].join(' '));
      }
      assert.equal(overlap(pose,body,[-43,-19.3,43.79,45]),false,'tyre or overhang on south pavement');
      assert.ok(vehicleAt(unit,pose.x,pose.z,0,pose));
    }
    sweeps++;
  }
  // Visitors and all three independently switchable rolling doors.
  const human={mode:'walk',x,z:39.19,elevation:0};
  const door=createEquipment(human,null,()=>{});
  assert.equal(canWalk(x,37.582),true);
  door.sync(true);door.use();door.update(1.4);
  assert.equal(rollDoors.get(id),0);
  assert.equal(canWalk(x,37.582),false);
  door.sync(true);door.use();door.update(1.4);
  assert.equal(canWalk(x,37.582),true);
  door.sync(true);door.use();human.z=37.732;door.update(.2);
  assert.equal(rollDoors.get(id),1,'shutter hit a visitor');
  rig.setPose({...home,z:37.781});
  assert.ok(doorwayOccupied(unit));
  human.z=39.19;
  door.sync(true);door.use();door.update(1.4);
  assert.equal(rollDoors.get(id),1,'shutter hit a vehicle');
  rig.setPose(pullOut(unit,1.11,1));
  assert.equal(canWalk(x,z),true,'ghost at original bay');
  assert.equal(canWalk(root.position.x,root.position.z),false,'vehicle outside its old building has no collision');
  rig.setPose(home);
}

// Test the actual community-service vehicle, including mirrors. A transparent
// windscreen is allowed to cross the ray between the seat and the road.
{
  const car=civicCar(),{root,hubs,eye}=car;
  root.updateMatrixWorld(true);
  assert.equal(hubs.filter(w=>w.steers).length,2);
  assert.equal(hubs.length,4);
  for(const slope of [-.12,0,.05]){
    const ray=new T.Raycaster(eye.getWorldPosition(new T.Vector3()),new T.Vector3(0,slope,1).normalize());
    assert.equal(ray.intersectObject(root,true).filter(h=>!h.object.material.transparent).length,0);
  }
  const body=bodyBounds(root);
  assert.ok(body.min.y>=-.001&&body.max.y+.094<2.498);
  const {x,z}=carHome;
  assert.ok(serviceCarAt(x+body.max.x,z,0)&&serviceCarAt(x,z+body.max.z,0));
  const barriers=[...hazards,civic.bounds([-41.37,-34.97,civic.footprint[2],37.35]),
    ...servicePost.slice(2).map(z=>civic.bounds([servicePost[0],servicePost[1],z-.075,z+.075])),
    [-49,frontage.sidewalks[0][0],31,43.79],[-44.88,-19.3,43.79,45.07],
    busLine.bounds(busLine.roofs[1])];
  for(let i=-220;i<=440;i++){
    const next=civicDeparture(i/220);
    const [x,z]=civic.world(next.x,next.z);
    for(const barrier of barriers){
      assert.ok(!overlap({x,z,yaw:next.yaw+civic.heading},body,barrier,.036),'service car at '+i+' crossed '+barrier);
    }
    car.setPose(next);
    assert.ok(serviceCarAt(next.x,next.z));
  }
  assert.equal(canWalk(...civic.world(x,z)),true);
  assert.equal(canWalk(...civic.world(civicVehicle.x,civicVehicle.z)),false);
  car.setPose(carHome);
  car.steering(.37);car.roll(1.6);
  for(const w of hubs){
    assert.ok(w.hub.rotation.x>0);
    assert.equal(!!w.knuckle.rotation.y,w.steers);
  }
  car.lights(true);car.sound(true);
  assert.ok(car.beacon.visible&&car.siren.userData.enabled);
  car.sound(false);car.lights(false);
  sweeps++;
}
assert.equal(canWalk(...marketSite.world(...market.entry)),true);
for(const [yaw,key] of [[Math.PI/2,'bag'],[-Math.PI/2,'weigh']]){
  assert.equal(marketControl({x:marketSite.position[0],z:marketSite.position[1],elevation:0,yaw:yaw+marketSite.heading})?.[0],key,'prompt on wrong stall');
}
assert.equal(canWalk(...marketSite.world(...rainCourt.inlet)),false,'walked into the basin');
assert.equal(canWalk(...marketSite.world(market.cx,market.cz)),true,'covered the original hexagon');
for(const [x,z] of marketSite.posts)assert.equal(canWalk(...marketSite.world(x,z)),false,'walked through a post');
for(const [l,r,n,f] of [...marketSite.stalls,...marketSite.stores,marketSite.baskets,marketSite.planter]){
  assert.equal(canWalk(...marketSite.world((l+r)/2,(n+f)/2)),false,'walked through a market fixture');
}
assert.ok(canWalk(...civic.world(-37.729,31.739))&&canWalk(...civic.world(-41.27,30.109)),'public doorway blocked');
assert.ok(!canWalk(...civic.world(-39.01,31.739))&&!canWalk(...civic.world(-41.27,29.048)),'passed through civic wall');

// The same sweep must work in both directions at the pier foot. Side
// entry, running over the end, and walking through a desk must all fail.
{
  const {foot,end,z,walkEnd,walkHalf}=pierPlane;
  for(const x of [foot+.37,foot+2,end-1,walkEnd]){
    const h=pierHeight(x,z);
    assert.ok(Math.abs(walkingHeight(x,z)+h-pierFloor(x))<1e-6);
    assert.equal(advance(x,z+walkHalf-.02,h,x,z+walkHalf+.02),null);
    assert.equal(advance(x,z-walkHalf-.02,0,x,z-walkHalf+.02),null);
  }
  assert.equal(advance(walkEnd-.01,z,pierHeight(walkEnd-.01,z),walkEnd+.02,z),null);
  assert.equal(advance(foot+.08,z,pierHeight(foot+.08,z),foot-.02,z),0);
  assert.ok(advance(foot-.04,z,0,foot+.09,z)!==null);
  for(const [x,z] of [...hallPosts,...airPoles,...benches,...[airCounter,airBelt,airBoard,ferryCounter,helm,passageChart].map(f=>f.position)]){
    assert.ok(!canWalk(x,z),'unblocked fixture '+[x,z]);
  }
  const [x,v,yaw]=helm.views[0];
  for(const [angle,key] of [[yaw,'rudder'],[0,'ferryMap']]){
    assert.equal(pierFixture({x,z:v,yaw:angle})[0],key,'adjacent monitors must follow gaze');
  }
  for(let j=-26;j<=26;j++)assert.ok(canWalk(...section.world(0,j/10)),'blocked cabin aisle');
}

// Both reworked locations share one connector and still have the original
// 15 planting places. Test both directions with the real obstacle resolver.
assert.equal(plants.length,15);
for(const [site,benches] of [[gridHall,powerBenches],[waferLab,waferStations.map(t=>t.bench)]]){
  for(const b of benches)assert.ok(!canWalk(...site.world(...b.position)),b.id);
  assert.ok(canWalk(...site.position));
  for(const side of site.door)assert.ok(!canWalk(...site.world(side,site.front)));
  const hall=local.find(w=>w.id in site.entrances);
  assert.equal(hall.lessonStops.length,benches.length);
  // Try every pair, including returning to loading after a rejected wafer.
  for(const a of hall.lessonStops)for(const b of hall.lessonStops){
    if(a===b)continue;
    const [,x,z,yaw,pitch]=hall.stops[a],place={x,z,yaw,pitch,elevation:0,mode:'walk'};
    const guide=createVisit(place,null,advance,()=>hall);
    guide.sync();
    let reached=0;
    const go=()=>guide.toStation(hall.id,hall.lessonStops.indexOf(b),()=>reached++);
    assert.equal(go(),true);
    assert.equal(go(),false);
    guide.update(.022);guide.cancel();
    assert.equal(reached,0);
    assert.equal(go(),true);
    for(let i=0;i<480&&guide.moving;i++)guide.update(.021);
    assert.equal(reached,1,hall.id+' '+a+' → '+b);
    assert.equal(guide.travelling,undefined);
    assert.ok(Math.hypot(place.x-hall.stops[b][1],place.z-hall.stops[b][2])<.001);
  }
}
for(const point of clinicPoints)assert.ok(!canWalk(...clinic.world(...point.position)),point.id);
for(const point of tables)assert.ok(!canWalk(...farm.world(...point.position)),point.id);
for(const plant of plants)assert.ok(!canWalk(...farm.world(plant.x,plant.z)));
for(const post of [...farm.trellis,...farm.canopy])assert.ok(!canWalk(...farm.world(...post)));
for(const x of [-1.6,1.6])for(let z=-3.2;z<3.2;z+=.03)assert.ok(canWalk(...farm.world(x,z)),[x,z]);
for(let z=7.39;z<20.65;z+=.025)assert.ok(canWalk(-25,z),'lane blocked at '+z);
const desk=clinicPoints.find(p=>p.id==='admission');
const [x,z,yaw]=clinic.pose(desk.views[0]);
assert.equal(medical({x,z,yaw})[0],'checkIn');
assert.equal(medical({x,z,yaw:yaw+Math.PI}),null);
function checkCraft(group,craft){
  for(const [id,pose] of craft){
    const root=group.getObjectByName(id);
    assert.ok(root?.rig,id+' lost its own controls');
    root.updateWorldMatrix(true,true);
    const inverse=root.matrixWorld.clone().invert();
    const v=new T.Vector3();
    root.traverseVisible(mesh=>{
      if(!mesh.geometry||mesh.name==='contact')return;
      const points=mesh.geometry.attributes.position;
      for(let i=0;i<points.count;i++){
        v.fromBufferAttribute(points,i).applyMatrix4(mesh.matrixWorld).applyMatrix4(inverse);
        assert.ok(Math.abs(v.x)<=pose.width/2&&Math.abs(v.z)<=pose.length/2,id+' outside hull '+v.toArray());
      }
    });
    const original={...pose};
    root.rig.setPose({x:original.x,z:original.z,yaw:Math.PI/4});
    assert.ok(parkedAt(pose,pose.x,pose.z));
    assert.ok(!parkedAt(pose,pose.x+pose.width*.4,pose.z-pose.width*.4,0));
    root.rig.setPose(original);
    if(!root.rig.hubs)continue;
    root.rig.steering(.26);root.rig.roll(.77);
    for(const hub of root.rig.hubs){
      assert.ok(hub.hub.rotation.x>0);
      assert.equal(!!hub.knuckle.rotation.y,hub.steers);
    }
    if(id==='bag-trailer')continue;
    const eye=root.rig.eye;
    const ray=new T.Raycaster(eye.getWorldPosition(v),eye.getWorldDirection(new T.Vector3()).negate());
    assert.equal(ray.intersectObject(root,true).filter(h=>!h.object.material.transparent).length,0,id+' driver view');
  }
}

// Exercise the exact near/far builders without a DOM, including disposal
// of private buffers and survival of shared material instances.
for(const block of blocks.filter(b=>b.preview)){
  const mod=await block.load(),build=mod.build||mod,pieces=[];
  for(const _ of build(pieces)){/* drain the frame-sized batches */}
  const group=batchMeshes(pieces);
  assert.ok(sceneBytes(group).total<limits.resident);
  if(block.site===airfield){
    checkCraft(group,[['display-car',vehicles.car],['display-scooter',vehicles.scooter],
      ['luggage-tractor',vehicles.tug],['bag-trailer',vehicles.dolly],['civil-aircraft',vehicles.plane]]);
    const anchor=key=>group.getObjectByName(key).getWorldPosition(new T.Vector3());
    assert.ok(anchor('coupler').distanceTo(anchor('drawbar'))<.001);
  }
  if(block.site===farm)checkCraft(group,[['farm-carrier',cartPose]]);
  if(block.site===harbour)checkCraft(group,[['passenger-ferry',ferryPose]]);
  const anchors=block.site===civic?dutyAnchors:block.site===marketSite?marketDuty:mod.duty;
  if(anchors){
    const duty=group.getObjectByName(block.site===civic?'community-duty':block.id+'-duty');
    assert.equal(new Set(anchors.map(a=>a[0])).size,anchors.length);
    for(const [key,x,y,z] of anchors){
      assert.deepEqual(duty.getObjectByName(key).position.toArray(),[x,y,z]);
    }
  }
  const disposed=new Set(),pooled=new Set(),geometries=new Set();
  group.traverse(m=>{
    if(!m.isMesh)return;
    geometries.add(m.geometry);
    m.geometry.addEventListener('dispose',()=>disposed.add(m.geometry));
    if(m.material.userData.shared)pooled.add(m.material);
  });
  for(const material of pooled)material.addEventListener('dispose',()=>assert.fail('shared finish discarded'));
  disposeBlock(group);
  assert.equal(disposed.size,geometries.size);
  assert.equal(group.children.length,0);
}
console.log('OK',reached,'stops,',sweeps,'swept departures, doors, equipment, lifts and resource ownership');
