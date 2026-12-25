// Mount, remove and replace an item without changing the classroom,
// catalogue or existing collection. No fixture below is shipped to the island.
import assert from 'node:assert/strict';
import {Raycaster,Vector3} from '../../vendor/three.module.js';
import {fitInterior} from '../../city/architecture/interior-plan.js';
import {exhibits,museumFloor,museumWalk,doorways,galleryWidth,galleryAt,galleryDevice} from '../../city/architecture/museum-layout.js';
import {roomWalkable,enterRoom,roomStep,doors} from '../../city/places.js';
import {pathTo} from '../../city/architecture/visits.js';
import {room} from '../../city/architecture/campus-room.js';
import {batchMeshes} from '../../city/world.js';
import {createEquipment} from '../../city/architecture/equipment.js';
import {disposeBlock,sceneBytes,limits} from '../../city/architecture/resources.js';

const walk=museumWalk(),id='museum',p={...enterRoom(id),elevation:0};
assert.deepEqual(exhibits.zones.map(z=>z.id),['sculpture','shadow','industry']);
assert.deepEqual(exhibits.mounted.map(m=>m.frame.id),['city-museum-ribbon','city-museum-shadow','qiaotou-sugar-press']);
const free=(x,z)=>roomWalkable(id,x,z);
const opened=[];
const half=galleryWidth/2;
const advance=(_x,_z,_h,x,z)=>free(x,z)?0:null;
for(const [i,stop] of walk.stops.entries()){
  const nodes=pathTo(p,walk,stop,advance);
  assert.ok(nodes.length,stop[0]);
  assert.ok(walk.observations.has(stop[0]));
  for(const [tx,tz] of nodes){
    const [u]=museumFloor.local(p.x,p.z),[v]=museumFloor.local(tx,tz);
    for(const d of [-1,1]){
      const x=half*d;
      if((u-x)*(v-x)>=0)continue;
      const z=p.z+(x-u)*(tz-p.z)/(v-u);
      assert.ok(free(museumFloor.world(x,z)[0],z));
      opened.push([d,doorways(d).findIndex(a=>Math.abs(z-a.z)<a.half)]);
    }
    p.x=tx;p.z=tz;
  }
  p.yaw=stop[3];
  assert.equal(galleryAt(p.x,p.z).id,['sculpture','shadow','shadow','sculpture','industry','sculpture'][i]);
  assert.equal(galleryDevice(p)?.[0],['city-museum-ribbon','city-museum-shadow','city-museum-shadow',
    'city-museum-ribbon','qiaotou-sugar-press',undefined][i]);
}
assert.deepEqual(opened,[[1,0],[1,1],[-1,1],[-1,0]]);
for(const d of [-1,1]){
  const x=museumFloor.world(half*d,0)[0];
  assert.equal(free(x,-5.08),false);
  for(const {z,half:w} of doorways(d)){
    assert.ok(free(x,z));
    assert.ok(!free(x,z+d*(w-.03)));
  }
  assert.equal(free(...museumFloor.world(half*3*d,-3.582)),false);
}
const door=doors.find(b=>b.id===id);
assert.equal(roomStep(p,door.hall.x,.13).room,'');
const reserve=[...exhibits.byId.entries()].filter(([,e])=>!e.spec);
assert.deepEqual(reserve.map(([key])=>key),['north-wall','wing-panel','mill-wall']);
const dummy={'mill-wall':{body:[-.4,.4,-.26,.26],reach:[-.38,.38,0,.86],view:[0,.73,0,0],
  action:['test','on','off'],caption:'test',note:'test',ports:{inlet:[0,1,.24]},
  load:async()=>()=>{}}};
const one=fitInterior(exhibits.zones,dummy);
assert.equal(one.stops.length,1);
assert.equal(one.ports.length,1);
const [,cx,cz,yaw]=one.stops[0];
assert.equal(one.at({x:cx,z:cz,yaw})[0],'test');
const [x,,z]=one.byId.get('mill-wall').pose;
assert.equal(one.blocked(x,z),true);
assert.equal(exhibits.blocked(x,z),false);
assert.equal(exhibits.stops.length,3);
const program=await room(id),parts=[];
for(const _ of program.build(parts)){}
const group=batchMeshes(parts),usage=sceneBytes(group);
assert.ok(usage.total<=limits.resident);
// Reproduce the two direct lines a visitor sees by the sculpture. Sample
// feet and actual triangles independently, with the original wall as a
// negative control. A sign above a filled portal must not pass this check.
group.updateMatrixWorld(true);
for(const [label,at] of [['entrance',enterRoom(id).z],['rear',walk.stops[3][2]]]){
  for(const dz of [-.14,0,.14]){
    const z=at+dz;
    for(let i=0;i<=270;i++){
      const pos=museumFloor.world(-galleryWidth*i/270,z);
      assert.ok(free(...pos),label+' feet '+pos);
    }
    for(const y of [.79,1.76,2.05]){
      const [x]=museumFloor.world(0,z);
      const ray=new Raycaster(new Vector3(x,y,z),new Vector3(-1,0,0),0,galleryWidth);
      const hit=ray.intersectObject(group)[0];
      assert.ok(!hit,label+' geometry '+[y,z,hit?.distance]);
    }
  }
  console.log('PASS walk straight to the mill from',label,at);
}
assert.ok(new Raycaster(new Vector3(museumFloor.position[0]-4,1.76,-5.46),
  new Vector3(-1,0,0),0,2.7).intersectObject(group).length);
const target=walk.stops[4],visitor={...p,x:target[1],z:target[2],yaw:target[3]};
const controls=createEquipment(visitor,null,()=>{},program.fixtureAt);
group.traverse(mesh=>controls.register(mesh));
controls.sync(true,false);
controls.apply();
const variations=group.children.filter(m=>m.userData.channel==='qiaotou-sugar-press');
assert.ok(variations.length>1);
for(const on of [false,true,false]){
  if(controls.active('qiaotou-sugar-press')!==on)controls.use();
  controls.apply();
  assert.equal(controls.active('qiaotou-sugar-press'),on);
  assert.ok(variations.every(m=>m.visible===(m.userData.active===on)));
}
disposeBlock(group,controls);
console.log('OK six stops through four different openings, three reserved bays, insertion and removal, press and release',usage.total);
