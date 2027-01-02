// Physical tests use the same fixtures, measured silhouettes and route
// planner as the island, including a test-only installation.
import assert from 'node:assert/strict';
import {fitInterior} from '../../city/architecture/interior-plan.js';
import {artRun,artPlan,artWalk,artWork,artZone,opening,stageWall,stageRear,wingEdge,back} from '../../city/architecture/art-layout.js';
import {roomWalkable,enterRoom,roomStep} from '../../city/places.js';
import {pathTo} from '../../city/architecture/visits.js';
import {room} from '../../city/architecture/campus-room.js';
import {batchMeshes} from '../../city/world.js';
import {createEquipment} from '../../city/architecture/equipment.js';
import {disposeBlock,sceneBytes,limits} from '../../city/architecture/resources.js';
import {model,measure} from '../../city/shadow/model.mjs';

const id='art-gallery',walk=artWalk(),p={...enterRoom(id),elevation:0};
const free=(x,z)=>roomWalkable(id,x,z);
const advance=(_x,_z,_h,x,z)=>free(x,z)?0:null;
const shadow='city-museum-shadow',picked=[shadow,'artCutout','artRulers','artRail',shadow,undefined];
const wings=['theatre','craft','panorama','light','theatre','theatre'];
assert.equal(artWork(p)[0],shadow);
assert.equal(walk.stops.length,6);
for(const d of [-1,1]){
  const u=stageWall*d;
  assert.ok(free(u,opening.z));
  assert.ok(!free(u,opening.z+d*(opening.half-.11)));
  assert.ok(!free(u,-6));
  assert.ok(!free(wingEdge*d,-2.5));
  assert.ok(free((wingEdge-.67)*d,-2.5));
  assert.ok(!free(2.99*d,-8.69));
  assert.ok(free(3.6*d,-8.69));
  assert.ok(free(u,stageRear-1.05));
  assert.ok(!free(1.25*d,stageRear));
  assert.equal(free(8.12*d,back),d>0&&artRun.active);
  assert.ok(!free(8.12*d,artRun.back));
}
function move(target){
  const nodes=pathTo(p,walk,target,advance);
  assert.ok(nodes.length,target[0]);
  for(const [x,z] of nodes){
    const n=Math.ceil(Math.hypot(x-p.x,z-p.z)/.037);
    for(let k=1;k<=n;k++){
      assert.ok(free(p.x+(x-p.x)*k/n,p.z+(z-p.z)*k/n),target[0]);
    }
    Object.assign(p,{x,z});
  }
  p.yaw=target[3];
}
for(const [i,stop] of walk.stops.entries()){
  move(stop);
  assert.ok(walk.observations.get(stop[0]));
  assert.equal(artZone(p).id,wings[i]);
  assert.equal(artWork(p)?.[0],picked[i]);
  if(picked[i])assert.equal(artWork({...p,yaw:p.yaw+Math.PI}),null);
}
assert.equal(roomStep(p,0,.14).room,'');
for(const stop of [...walk.stops].reverse())move(stop);
for(const {frame} of artPlan.mounted)assert.ok(!free(...frame.position));

const spare=[...artPlan.byId].filter(([,v])=>!v.spec);
assert.equal(spare.length,0);
// Check legacy mounts with a test-only installation. No unoccupied mount ships.
const trial=artPlan.zones.map((zone,i)=>i===1?{...zone,bays:[...zone.bays,['fabric',-9.23,0,-.53,Math.PI]]}:zone);
const extension=fitInterior(trial,{fabric:{
  body:[-.471,.471,-.15,.15],reach:[-.481,.481,.16,1.83],view:[0,1.61,0,0],
  caption:'test',note:'test',action:['sample','on','off'],load:async()=>()=>{}
}},{lookAt:true});
const [,x,z,yaw]=extension.stops[0];
assert.equal(extension.at({x,z,yaw})[0],'sample');
assert.ok(!artPlan.at({x,z,yaw}));
assert.equal(artPlan.stops.length,4);
const interior=await room(id),parts=[];
for(const _ of interior.build(parts)){}
const group=batchMeshes(parts),usage=sceneBytes(group);
assert.ok(usage.total<=limits.resident);
const controls=createEquipment(p,null,()=>{},interior.fixtureAt);
group.traverse(mesh=>controls.register(mesh));
for(const i of [1,2]){
  move(walk.stops[i]);
  const channel=picked[i],variants=group.children.filter(m=>m.userData.channel===channel);
  assert.ok(variants.length>0);
  controls.sync(true,false);
  for(const on of [false,true,false]){
    if(controls.active(channel)!==on)controls.use();
    controls.apply();
    assert.equal(controls.active(channel),on);
    assert.ok(variants.every(m=>m.visible===(m.userData.active===on)));
  }
}
const rows=group.children.filter(m=>m.userData.artDistance);
assert.deepEqual([...new Set(rows.map(m=>m.userData.artDistance))],model.positions);
const puppet=group.children.find(m=>m.userData.silhouette==='puppet');
const screen=group.children.find(m=>m.userData.silhouette==='image');
for(const d of [...model.positions,2]){
  interior.present(group,d);
  assert.ok(rows.every(m=>m.visible===(m.userData.artDistance===d)));
  assert.ok(Math.abs(screen.scale.y/puppet.scale.y-measure(d).magnification)<1e-7);
}
disposeBlock(group,controls);
assert.equal(group.children.length,0);
console.log('OK art, both directions, 4 occupied mounts, 6 stops, 2 switches and shared rail',usage.total);
