// Add, move, rotate and unmount an activity through the same loader as the
// gym, without changing the hall, the workshop or shared catalogue.
import assert from 'node:assert/strict';
import * as T from '../../vendor/three.module.js';
import {arenaZones,sportsPlan,mountSports} from '../../city/architecture/arena-zones.js';
import {programme} from '../../city/architecture/sports-program.js';
import {gym} from '../../city/architecture/sites.js';
import {studio} from '../../city/architecture/studio.js';
import {gymBlocked,sportsZone} from '../../city/sports-integration.mjs';
import {disposeBlock} from '../../city/architecture/resources.js';
import {servicePath} from '../../city/architecture/table-tennis.js';
import {fixtureAt,walks,interior} from '../../city/architecture/gym.js';
const spec=programme['east-centre'];
const [visit]=walks;
const blank=mountSports(arenaZones,{});
assert.equal(blank.byId.size,3);
assert.deepEqual([blank.stops,blank.ports,blank.mounted],[[],[],[]]);
assert.equal(visit.stops.at(-1)[0],'循大廳回正門');
assert.equal(visit.stops.at(-2)[0],spec.caption);
assert.equal(visit.stops.length,14);
assert.equal(visit.stops.at(-3)[0],programme['east-inner'].caption);
assert.throws(()=>mountSports(arenaZones,{lost:spec}),/Unknown/);
assert.throws(()=>mountSports(arenaZones,{'east-centre':spec,'east-outer':spec}),/Duplicate/);

async function show(plan){
  const list=[],s=studio(list);
  (await plan.renderer())(s);
  s.finish();
  const g=new T.Group();if(list.length)g.add(...list);
  return g;
}
// Even with three modules of this size, their full padded bounds fit: two
// between the foyer rail and the changing-room aisle, the spare one
// between the west wall, the desk line and the spectator route.
const limits=[...blank.byId.values()].map(({pose:[x,,z,yaw]})=>{
  const [l,r,a,b]=spec.body,[n,f]=yaw?[-b,-a]:[a,b];
  const [west,east,north,south]=x<0?[-16.16,-10.13,18.5,25.13]:[3.82,14.9,20.3,27];
  assert.ok(x+l-.09>west&&x+r+.09<east&&z+n-.09>north&&z+f+.09<south);
  return [x+l-.09,x+r+.09];
}).sort((a,b)=>a[0]-b[0]);
assert.ok(limits.every(([start],i)=>!i||limits[i-1][1]<start));
const empty=await show(blank);
assert.equal(empty.children.length,0);
for(const key of ['east-inner','east-centre','east-outer','rotated']){
  const plan=key==='rotated'?mountSports([{id:'demo',bays:[[key,7,1,3,Math.PI/2]]}],{[key]:spec})
    :mountSports(arenaZones,{[key]:spec});
  const {frame}=plan.mounted[0];
  const [x,z]=frame.position;
  assert.ok(plan.blocked(x,z)&&!blank.blocked(x,z));
  const [label,u,v,yaw]=plan.stops[0];
  assert.equal(label,spec.caption);
  assert.deepEqual(plan.at({x:u,z:v,yaw}),spec.action);
  assert.ok(!plan.blocked(u,v)&&!plan.at({x:u,z:v,yaw:yaw+Math.PI}));
  assert.equal(blank.at({x:u,z:v,yaw}),null);
  assert.equal(plan.ports.length,3);
  if(key!=='rotated'){
    for(const [id,{pose:[a,,b]}] of plan.byId){
      assert.equal(plan.blocked(a,b),id===key,'only the selected bay is solid');
    }
    assert.equal(gymBlocked(x,z),key==='east-centre'||key==='east-inner','production bay');
    for(const point of [[x,x<0?19.4:27.42],[x,x<0?24.95:21.29],[x-2.485,z],[x+2.485,z]]){
      assert.ok(!plan.blocked(...point),'aisle '+point);
    }
  }
  const group=await show(plan);
  const moving=group.children.find(m=>m.userData.motion==='slide');
  assert.ok(moving&&moving.userData.input===spec.action[0]);
  const samples=servicePath(frame),start=samples[0];
  const contacts=samples.filter(p=>Math.abs(p[1]-.811)<1e-5);
  assert.equal(contacts.length,2);
  assert.ok(contacts[0][0]<0&&contacts[1][0]>0);
  assert.ok(samples.find(p=>Math.abs(p[0])<.06)[1]-.051>.76+.1525,'crosses net');
  const [a,b]=frame.world(start[0],start[2]);
  for(const [i,index] of [8,24].entries()){
    const [,px,py,pz]=frame.ports[i+1];
    const [dx,dy,dz]=moving.userData.path[index];
    assert.ok(Math.hypot(a+dx-px,start[1]+frame.mount()[1]+dy-py-.051,b+dz-pz)<1e-6);
  }
  const bounds=new T.Box3().setFromObject(group);
  assert.ok(!bounds.isEmpty());
  console.log('PASS',key,'body',frame.position,'view',[u,v],'ports',plan.ports.map(r=>r[0]));
  disposeBlock(group);
}
const [,x,z,yaw,pitch]=visit.stops.at(-2);
const visitor={x,z,yaw,pitch,elevation:0,mode:'walk'};
assert.deepEqual(fixtureAt(visitor),spec.action);
assert.ok(sportsZone(x,z,0).endsWith(spec.area));
assert.ok(interior.contains(visitor));
assert.equal(visit.freeStep(visitor,0),visit.stops.length-1);
assert.deepEqual(sportsPlan.mounted.map(b=>b.frame.id),['fence','serve']);
const [,u,v,turn,tilt]=visit.stops.at(-3);
const guest={...visitor,x:u,z:v,yaw:turn,pitch:tilt};
assert.deepEqual(fixtureAt(guest),programme['east-inner'].action);
assert.ok(sportsZone(u,v,0).endsWith(programme['east-inner'].area));
assert.equal(visit.freeStep(guest,0),visit.stops.length-2);
const hall=await show(sportsPlan);
assert.ok(hall.children.some(m=>m.userData.practice==='fence'));
assert.ok(hall.children.some(m=>m.userData.channel==='fence'&&m.userData.active));
disposeBlock(hall);
console.log('PASS empty, collision, marker, guidance, service path and orientation');
