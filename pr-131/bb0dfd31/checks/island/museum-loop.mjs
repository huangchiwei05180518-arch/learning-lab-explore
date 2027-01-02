// Mount, remove and replace an item without changing the classroom,
// catalogue or existing collection. No fixture below is shipped to the island.
import assert from 'node:assert/strict';
import {Raycaster,Vector3} from '../../vendor/three.module.js';
import {fitInterior} from '../../city/architecture/interior-plan.js';
import {rotunda,collections,galleryRise as R,exhibits,museumFloor,museumWalk,doorways,galleryWidth,galleryAt,galleryDevice} from '../../city/architecture/museum-layout.js';
import {roomAdvance,roomWalkable,enterRoom,roomStep,doors} from '../../city/places.js';
import {pathTo} from '../../city/architecture/visits.js';
import {room} from '../../city/architecture/campus-room.js';
import {batchMeshes} from '../../city/world.js';
import {createEquipment} from '../../city/architecture/equipment.js';
import {disposeBlock,sceneBytes,limits} from '../../city/architecture/resources.js';

const walk=museumWalk(),id='museum',p={...enterRoom(id),elevation:0};
assert.deepEqual(exhibits.zones.map(z=>z.id),['sculpture','shadow','industry']);
assert.deepEqual(exhibits.mounted.map(m=>m.frame.id),['city-museum-ribbon','city-museum-shadow','qiaotou-sugar-press']);
const free=(x,z,h=0)=>roomWalkable(id,x,z,h);
const opened=new Set();
const half=galleryWidth/2;
const advance=(...args)=>roomAdvance(id,...args);
const targets=['sculpture','shadow','shadow','sculpture','pottery','industry','steam','rail','whale','rock','reef','sculpture'];
const controlsAt=['city-museum-ribbon','city-museum-shadow','city-museum-shadow','city-museum-ribbon',undefined,'qiaotou-sugar-press'];
assert.equal(walk.stops.length,targets.length);
function visit(i){
  const stop=walk.stops[i],nodes=pathTo(p,walk,stop,advance);
  assert.ok(nodes.length,stop[0]);
  assert.ok(walk.observations.has(stop[0]));
  for(const [tx,tz,h=0] of nodes){
    const start={...p},steps=Math.ceil(Math.hypot(tx-p.x,tz-p.z)/.049);
    for(let k=1;k<=steps;k++){
      const u=start.x+(tx-start.x)*k/steps,v=start.z+(tz-start.z)*k/steps;
      const step=roomStep(p,u,v);
      assert.ok(step&&free(u,v,step.elevation),stop[0]);
      assert.ok(Math.abs(p.elevation-step.elevation)<.018);
      Object.assign(p,step);
      const [x]=museumFloor.local(u,v);
      if(v>-10.04&&Math.abs(Math.abs(x)-half)<.066){
        const d=Math.sign(x),gate=doorways(d).findIndex(a=>Math.abs(v-a.z)<a.half);
        assert.notEqual(gate,-1);
        opened.add([d,gate].join('/'));
      }
    }
    assert.ok(Math.abs(p.elevation-h)<.001);
  }
  p.yaw=stop[3];
  assert.equal(galleryAt(p.x,p.z,p.elevation).id,targets[i]);
  assert.equal(galleryDevice(p)?.[0],controlsAt[i]);
  if(controlsAt[i])for(const elevation of [0,R,2*R]){
    if(elevation!==p.elevation)assert.notEqual(galleryDevice({...p,elevation})?.[0],controlsAt[i]);
  }
}
for(const i of walk.stops.keys())visit(i);
const door=doors.find(b=>b.id===id);
assert.equal(roomStep(p,door.hall.x,.13).room,'');
for(let i=walk.stops.length-2;i>=0;i--)visit(i);
assert.deepEqual(opened,new Set(['1/0','1/1','-1/1','-1/0']));
for(const n of [0,1,2]){
  const h=R*n;
  for(const d of [-1,1]){
    const x=museumFloor.world(half*d,0)[0];
    assert.equal(free(x,-5.08,h),false);
    for(const {z,half:w} of doorways(d)){
      assert.ok(free(x,z,h));
      assert.ok(!free(x,z+d*(w-.03),h));
    }
    assert.equal(free(...museumFloor.world(half*3*d,-3.582),h),false);
  }
  for(const zone of collections[n].halls){
    const z=zone.casework?.[0];
    if(z)assert.ok(!free(...museumFloor.world(zone.centre,z),h));
  }
  const {radius,inner,outer,centre}=rotunda;
  assert.ok(free(...museumFloor.world(0,centre+radius),h));
  for(const r of [0,inner,outer+.087])assert.ok(!free(...museumFloor.world(0,centre-r),h));
  if(n>0)assert.equal(roomStep({...p,elevation:h},door.hall.x,.13),null);
}
const reserve=[...exhibits.byId.entries()].filter(([,e])=>!e.spec);
assert.equal(reserve.length,0);
// Check legacy mounts with a test-only installation. No unoccupied mount ships.
const trial=exhibits.zones.map((zone,i)=>i===2?{...zone,bays:[...zone.bays,['mill-wall',-10.46-4.85,R,-3.195,Math.PI/2]]}:zone);
const dummy={'mill-wall':{body:[-.4,.4,-.26,.26],reach:[-.38,.38,0,.86],view:[0,.73,0,0],
  action:['test','on','off'],caption:'test',note:'test',ports:{inlet:[0,1,.24]},
  load:async()=>()=>{}}};
const one=fitInterior(trial,dummy);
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
for(const level of [0,R,2*R])for(const [label,at] of [['entrance',enterRoom(id).z],['rear',walk.stops[3][2]]]){
  for(const dz of [-.14,0,.14]){
    const z=at+dz;
    for(let i=0;i<=270;i++){
      const pos=museumFloor.world(-galleryWidth*i/270,z);
      assert.ok(free(...pos,level),label+' feet '+pos);
    }
    for(const y of [.79,1.76,2.05]){
      const [x]=museumFloor.world(0,z);
      const ray=new Raycaster(new Vector3(x,y+level,z),new Vector3(-1,0,0),0,galleryWidth);
      const hit=ray.intersectObject(group)[0];
      assert.ok(!hit,label+' geometry '+[y,z,hit?.distance]);
    }
  }
  console.log('PASS walk to west wing',level,label,at);
}
assert.ok(new Raycaster(new Vector3(museumFloor.position[0]-4,1.76,-5.46),
  new Vector3(-1,0,0),0,2.7).intersectObject(group).length);
const target=walk.stops[5],visitor={...p,elevation:target[5],x:target[1],z:target[2],yaw:target[3]};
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
console.log('OK three storeys, two turns, 12 stops both ways through four different openings, no spare mounts, test-only fit, press and release',usage.total);
