// Trace the actual opaque public view. Don't rely on signs, curtains,
// equipment state, the weather roof or a forced angle for privacy.
import assert from 'node:assert/strict';
import {Vector3,Raycaster} from '../../vendor/three.module.js';
import {gym} from '../../city/architecture/sites.js';
import {blocks} from '../../city/architecture/blocks.js';
import {disposeBlock} from '../../city/architecture/resources.js';
import {batchMeshes} from '../../city/world.js';
import {eyeHeight,walkingHeight} from '../../city/terrain.js';
import {sportsAirspace,sportsUnderRoof} from '../../city/sports-integration.mjs';
import {streetStep,flightClear,roofAt} from '../../city/walk.js';
import {sportsPlan} from '../../city/architecture/arena-zones.js';
import {pathTo} from '../../city/architecture/visits.js';
import {createEquipment} from '../../city/architecture/equipment.js';
import {basin} from '../../city/sports-integration.mjs';
import {turnstile,concourse,changing,rinseBay,rinsePoint,footBath,hallTurns,poolTurns,showerTurns,returnTurns} from '../../city/architecture/arena-kit.js';

const list=[];
const programme=await blocks.find(b=>b.site===gym).load();
for(const _ of programme.build(list)){}
const inside=await programme.interior.load();
for(const _ of inside.build(list)){}
const model=gym.place(batchMeshes(list,'gym'));
model.updateMatrixWorld(true);
const solid=model.children.filter(m=>m.visible&&m.isMesh&&!m.material.transparent&&
  !m.userData.roofPanel&&!m.userData.motion&&!m.userData.channel&&!m.userData.fromStreet&&m.userData.architecture!=='signs');
function point(x,z,h=0){
  const [u,v]=gym.world(x,z);
  return new Vector3(u,h*gym.heightScale+walkingHeight(u,v),v);
}
function seen(p,q){
  const origin=point(...p);
  origin.y+=eyeHeight;
  const direction=point(...q).sub(origin);
  const limit=direction.length()-.06;
  return !new Raycaster(origin,direction.normalize(),0,limit).intersectObjects(solid,false).length;
}
const targets=[[26.66,26.22],[29.08,26.22],[31.50,26.22],[29.08,28.47],[28.51,17.61],[26.881,17.56]]
  .flatMap(([x,z])=>[.58,1.37,1.84].map(h=>[x,z,h]));
for(const [where,probes] of Object.entries({
  // The concourse replaces the old upper track, seen from every approach.
  concourse:[[0,19.6],[8,19.6],[15.25,19.6],[15.25,24],[16.44,19.6],[13.6,27.8],[11.659,0],[-15.5,0,3*.405]],
  lobby:[[16.44,21],[16.44,20.8],[16.44,19.9],[16.44,20.56],[16.44,22.1],[16.44,22.5]],
  deck:[[24.5,11.04],[19.56,-15.3],[32.5,-15.3],[32.5,10.4],[24.46,12.29],[25.36,12.66],[24.65,12.99],[26.34,12.35],[22.81,12.5]],
  cutaway:[[30,18,18],[29.5,26,18],[26,28,12]],
  facade:[[27,31,0],[35,24,2],[35,23.2,4],[35.4,18,3],[31,31,5]]
})){
  for(const p of probes)for(const dest of targets)
    assert.ok(!seen(p,dest),where+' open line '+p+' to '+dest);
  console.log('PASS no line of sight',where,probes.length*targets.length);
}
assert.ok(seen([24.5,9],[24.68,15.4,1.4]),'the public pool portal stays open');
assert.ok(seen([29.08,23.91],[29.08,26.26,1.4]),'working shower visible from the private aisle');
// The 320 px inline view has a 420 px frame, 98° vertical lens and
// the observation button ends at y=90.59. Aim at the rinse arch from
// the near edge of the deck, matching the reported public viewpoint.
const lintel=changing.lintel;
assert.ok((lintel.y-lintel.height*.5-.064)*gym.heightScale>2.32,'portal headroom');
for(const z of [11.1548,11.39]){
  const up=(lintel.y+lintel.height*.5)*gym.heightScale-eyeHeight;
  const slope=Math.atan2(up,(changing.deck[1]-.395-z)*gym.scale);
  const top=210*(1-Math.tan(slope-.06501)/Math.tan(49*Math.PI/180));
  assert.ok(top>100,'changing name clear of the short-screen HUD at '+z);
}
const [walk]=programme.walks;
const user=(u,v)=>{const [x,z]=gym.world(u,v);return{x,z,elevation:0,mode:'walk',yaw:0,pitch:0};};
const place=user(0,0),equipment=createEquipment(place);
const water=model.children.filter(m=>m.userData.motion==='proximity'&&!m.userData.lock);
assert.equal(water.length,1);
equipment.register(water[0]);
function running(x,z,h=0,flying=false){
  Object.assign(place,user(x,z),{elevation:h,flying});
  equipment.apply();
  return water[0].visible;
}
const px=(footBath[0]+footBath[1])/2;
assert.equal(running(px,13),false);
assert.equal(running(px,15.22),true);
assert.equal(running(px,16,4.6),false);
assert.equal(running(px,16,0,true),false);
assert.equal(running(px,18.05),true);
assert.equal(running(px,20.31),false);
assert.equal(running(26.88,17.566),false);
assert.equal(inside.fixtureAt(user(25.23,17.566)),null,'no locker through the rinse wall');
assert.equal(inside.fixtureAt(user(...changing.locker))[0],'locker');

// Observe the generated route, not a copy of the corners. Ignore the
// bay at which the walk actually ends. Free walking still reaches both.
const at=name=>walk.stops.findIndex(([label])=>label===name);
const locker=at('到更衣區'),out=walk.stops.length-1;
for(const [from,to] of [[locker-1,locker],[locker+2,locker+3],[locker,out]]){
  const [,x,z,,,elevation=0]=walk.stops[from],goal=walk.stops[to];
  const route=pathTo({x,z,elevation},walk,goal,streetStep);
  assert.ok(route.length);
  let prev=[x,z,elevation];
  for(const next of route){
    const n=Math.max(1,Math.ceil(Math.hypot(next[0]-prev[0],next[1]-prev[1])/.1));
    for(let i=0;i<=n&&!prev[2]&&!next[2];i++){
      const local=gym.local(prev[0]+(next[0]-prev[0])*i/n,prev[1]+(next[1]-prev[1])*i/n);
      for(const {frame,spec} of sportsPlan.mounted)
        if(goal[0]!==spec.caption)assert.ok(!frame.reach(frame.id,...local),'shortcut across '+frame.id+' to '+goal[0]);
    }
    prev=next;
  }
  console.log('PASS dry route',goal[0],route.length,'legs');
}
const lobby=[16.44,21],pool=[24.5,11.15];
const route=[turnstile.stop,turnstile.inner,[0,concourse],[16.44,concourse],lobby,...hallTurns,showerTurns[0],changing.locker,...showerTurns,rinsePoint,
  showerTurns.at(-1),...returnTurns,...poolTurns,pool];
function pass(from,to){
  assert.equal(streetStep(...gym.world(...from),0,...gym.world(...to)),0,'turn '+from+' to '+to);
}
for(let i=1;i<route.length;i++){
  pass(route[i-1],route[i]);
  pass(route[i],route[i-1]);
}
for(const start of [lobby,pool,[20.41,21],...Array.from({length:rinseBay.count},(_,i)=>
  [rinseBay.start+(i+.5)*rinseBay.width,rinsePoint[1]+.38])]){
  const p=user(...start);
  const index=walk.freeStep(p,1,false);
  assert.ok([locker,locker+1,locker+2].includes(index),'wayfinding at '+start);
  const steps=pathTo(p,walk,walk.stops[index],streetStep);
  assert.ok(steps.length,'guide from '+start);
  console.log('PASS manual to guide',start,walk.entranceLabel(p,index)||walk.stops[index][0]);
}
assert.equal(walk.freeStep(user(px,21),locker,false),locker,'keep 07 until reaching the bench');
assert.equal(walk.freeStep(user(...changing.locker),locker,false),locker+1);
for(const guided of [false,true]){
  assert.equal(walk.freeStep(user(px,16),locker+2,guided),out,'outbound to the front door');
  assert.equal(walk.freeStep(user(px,21),locker+1,guided),locker+1,'returning to the pool');
}
for(const [from,to] of [[[17,21],[25,21]],[[23.5,12],[29.08,26.16]],[[20,24],[24,24]]]){
  for(const [a,b] of [[from,to],[to,from]])
    assert.equal(streetStep(...gym.world(...a),0,...gym.world(...b)),null,'no cutting through '+a+' to '+b);
}
equipment.unregister(water[0]);
// Cross the actual apron, then fly past the wet rooms. The walkable
// apron and roof share a landing guard, the roof still blocks low flight.
for(const pos of [[0,38.4],[12,38.4],[17.6,38.4],[22,38.4],[26,38.4],[27,17.6],[29,26]]){
  const q=gym.world(...pos);
  assert.ok(sportsAirspace(...q)&&flightClear(...q,31),'air reach '+pos);
  if(pos[1]<30)assert.ok(sportsUnderRoof(...q)&&roofAt(...q)>10&&!flightClear(...q,5));
}
assert.ok(!sportsAirspace(0,0),'landing rules stay local');
disposeBlock(model);
console.log('PASS dry and pool doors, turning clearance, visible rinse, sensor stops off deck');
