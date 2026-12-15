// Run with Node 22+. No server, GL context or external packages required.
import assert from 'node:assert/strict';
import * as T from '../../vendor/three.module.js';
import {canWalk} from '../../city/places.js';
import {districtById} from '../../city/districts.js';
import {createShuttle} from '../../city/shuttle.js';
import {courtCrosses} from '../../city/rain-court.js';
import {mallWalkElevation,validMallElevation} from '../../city/mall-stairs.js';
import {fireAdvance,units,pullOut,waterPoints,fireWalls,turnoutSequence,
  incidentStaging,rollDoors,vehicleAt,doorwayOccupied,fireFloorValid} from '../../city/architecture/fire-plan.js';
import {fireEngine} from '../../city/architecture/fire-engine.js';
import {createEquipment,fixtureAt} from '../../city/architecture/equipment.js';
import {walks,pathTo,createVisit} from '../../city/architecture/visits.js';
import {blocks} from '../../city/architecture/blocks.js';
import {sceneBytes,limits,disposeBlock} from '../../city/architecture/resources.js';
import {batchMeshes} from '../../city/world.js';

const shuttle=createShuttle();
function advance(x,z,y,tx,tz){
  if(shuttle.blocks(tx,tz)||courtCrosses(x,z,tx,tz))return null;
  const f=fireAdvance(x,z,y,tx,tz),h=f===undefined?mallWalkElevation(x,z,y,tx,tz):f;
  return h===0&&!canWalk(tx,tz)?null:h;
}

const origin={
  'mall-balcony':[-9.254,33.601,2.55],
  cafe:[2.23,34.884,0]
};
const required={'fire-station':'消防局','shopping-centre':'購物中心',cinema:'電影院','clothing-shop':'服飾店'};
for(const [id,name] of Object.entries(required)){
  const record=districtById.get(id);
  assert.equal(record.name,name);
  assert.ok(canWalk(...record.entry.slice(0,2)),id+' street entrance blocked');
}

let reached=0;
for(const walk of walks){
  const [x,z,elevation=0]=origin[walk.id]??districtById.get(walk.id).entry.slice(0,2);
  const current={x,z,elevation,yaw:0,pitch:0,mode:'walk'};
  assert.ok(walk.near(current),walk.id+' entry does not reach the visit control');
  for(const stop of walk.stops){
    const message=walk.id+' '+stop[0];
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
    else assert.ok(validMallElevation(current.x,current.z,current.elevation),message);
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
  const body=new T.Box3().setFromObject(root,true).translate(root.position.clone().negate());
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

// Exercise the exact near/far builders without a DOM, including disposal
// of private buffers and survival of shared material instances.
for(const block of blocks.filter(b=>b.preview)){
  const build=await block.load(),pieces=[];
  for(const _ of build(pieces)){/* drain the frame-sized batches */}
  const group=batchMeshes(pieces);
  assert.ok(sceneBytes(group).total<limits.resident);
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
