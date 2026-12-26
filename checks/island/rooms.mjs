// An outdoor footprint and an indoor floor can occupy the same (x,z).
// No visual, learning, or collision state should leak through the door.
import assert from 'node:assert/strict';
import {doors,canWalk,enterRoom,outsideDoor,facingDoor,hallAt,roomStep,roomWalkable} from '../../city/places.js';
import {labPlan,labRise} from '../../city/architecture/quantum-layout.js';
import {room} from '../../city/architecture/campus-room.js';
import {defineSite} from '../../city/architecture/sites.js';
import {batchMeshes} from '../../city/world.js';
import {model,measure} from '../../city/shadow/model.mjs';
import {disposeBlock,limits,sceneBytes} from '../../city/architecture/resources.js';

function cross(door,offset){
  const {site,id}=door,here=outsideDoor(id,offset);
  assert.equal(facingDoor(here),id);
  assert.equal(hallAt(here.x,here.z,here.room),'plaza');
  assert.equal(roomStep(here,...site.world(offset,.09)),undefined);
  Object.assign(here,roomStep(here,...site.world(offset,-.08)));
  assert.equal(here.room,id);
  assert.equal(hallAt(here.x,here.z,here.room),id);
  assert.equal(here.yaw,0);
  assert.ok(Math.abs(here.z+.08)<1e-7);
  assert.ok(roomWalkable(id,here.x,here.z));
  const outside=roomStep(here,here.x,.13);
  assert.equal(facingDoor(outside),id);
  assert.equal(outside.room,'');
  const start=site.world(offset,.01);
  const step=roomStep({x:start[0],z:start[1],yaw:site.heading,room:''},...site.world(offset,-.482));
  assert.equal(step?.room,id);
  assert.ok(Math.abs(step.z+.482)<1e-6);
  assert.ok(Math.abs(site.local(outside.x,outside.z)[1]-.13)<1e-7);
  assert.ok(Math.abs(site.local(outside.x,outside.z)[0]-offset)<1e-8);
  // Neither backing through a jamb nor walking through the outer shell
  // from the rear may enter a different scene.
  assert.equal(roomStep(here,door.hall.x+2,.2),null);
  const [x,z]=site.world(0,-.6);
  assert.equal(roomStep({x,z,room:''},...site.world(0,-.1)),undefined);
}
assert.deepEqual(doors.map(d=>d.id).sort(),['art-gallery','museum','physics']);
for(const door of doors){
  const {site,id,hall}=door;
  for(const dx of [-1.1,0,1.1])cross(door,dx);
  for(let a=-3.4;a<3.44;a+=.24)assert.equal(canWalk(...site.world(a,-1)),false);
  const original=enterRoom(id);
  try{
    door.site=defineSite({id,origin:[0,0],position:[81,-61],heading:.853,footprint:site.footprint});
    cross(door,.526);
    assert.deepEqual(enterRoom(id),original);
  }finally{door.site=site;}
  assert.ok(roomWalkable(id,original.x,original.z));
  assert.equal(roomStep(original,...hall.station),null);
  if(id==='museum'){
    assert.ok(roomStep(original,hall.x,-10.22));
    for(const dir of [-1,1])assert.equal(roomStep(original,hall.x+dir*2.35,-10.22),null);
  }else assert.equal(roomStep(original,hall.x,-10.22),null);
  // Both the theatre and the glazed stair hall have a front opening.
  if(id==='museum'||id==='physics'){
    assert.ok(roomStep(original,hall.x+5.15,-2));
    assert.equal(roomStep(original,hall.x+5.15,-5.446),null);
  }else assert.equal(roomStep(original,hall.x+5.15,-2),null);
  if(id==='physics'){
    // The transmission bench now lives on 3F. Its footprint must not
    // block either of the two floors directly below it.
    const meter=labPlan.mounted.find(m=>m.id==='meter');
    const [mx,mz]=meter.frame.position;
    assert.equal(meter.level,2*labRise);
    for(const y of [0,labRise,meter.level])
      assert.equal(roomWalkable(id,hall.x+mx,mz,y),y!==meter.level);
  }
  for(const dir of [-1,1]){
    for(let z=-1;z>=-10;z-=.1)assert.ok(roomWalkable(id,hall.x+dir*3.53,z));
  }
  // Legacy saves have no room field. New street positions always do.
  if(id!=='art-gallery')assert.equal(hallAt(original.x,original.z),id);
  assert.equal(hallAt(original.x,original.z,''),'plaza');
  const build=await room(id),pieces=[];
  for(const _ of build.build(pieces)){/* complete the room */}
  const group=batchMeshes(pieces);
  assert.ok(sceneBytes(group).total<=limits.resident);
  if(id==='museum'||id==='art-gallery'){
    const parts=Object.fromEntries(group.children.map(m=>[m.userData.silhouette,m]));
    const {image,puppet}=parts;
    const centre=image.position.clone();
    for(const n of model.positions){
      build.present(group,n);
      if(n===model.positions[0])centre.copy(image.position);
      assert.ok(image.position.distanceTo(centre)<1e-8);
      assert.ok(Math.abs(image.scale.y/puppet.scale.y-measure(n).magnification)<1e-8);
      assert.ok(Math.abs(image.position.distanceTo(puppet.position)/puppet.scale.y-(model.screenDistance-n))<1e-7);
    }
  }
  disposeBlock(group);
  assert.equal(group.children.length,0);
}
console.log('OK 3 isolated rooms, moved and rotated doors, walkable perimeters, shared shadow model and release');
