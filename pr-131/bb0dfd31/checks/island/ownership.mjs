// Deterministically turn around between two animation frames using the same
// builders as the browser. No wall-clock delay or WebGL context required.
import assert from 'node:assert/strict';
import * as T from '../../vendor/three.module.js';
import {createBlocks,blocks} from '../../city/architecture/blocks.js';
import {fire,mall,civic,marketSite,airfield,harbour,clinic,school,farm,gridHall,waferLab,metroLine,spaceCentre} from '../../city/architecture/sites.js';
import {fireLookout,lookoutSide} from '../../city/fire-lookout.js?v=island-streets-1';
import {districtAt} from '../../city/districts.js?v=island-streets-1';
import {arrivalFocus} from '../../city/sky-tags.js';
import {createMetro} from '../../city/metro.js';
import {shuttleStops} from '../../city/shuttle.js?v=city-shuttle-1';
import {limits} from '../../city/architecture/resources.js';
import {fixtureAt} from '../../city/architecture/equipment.js';
import {marketAt} from '../../city/neighborhood-market.js';
import {walks as visits} from '../../city/architecture/visits.js';
import {cinemaStair} from '../../city/mall-stairs.js';

const pending=[],events=[],scene=new T.Scene(),camera=new T.PerspectiveCamera();
globalThis.requestAnimationFrame=cb=>pending.push(cb);
const bindings=new Set(),released=new Set();
const equipment={
  // Free walking never selects the telescope's optical cutaway.
  active(){return false;},
  register(mesh){
    if(mesh.userData.channel||mesh.userData.motion)bindings.add(mesh);
    mesh.geometry?.addEventListener('dispose',()=>released.add(mesh.geometry));
  },
  unregister(mesh){bindings.delete(mesh);}
};
let artificialLoad=0,reserveAtSwap=0,peak=0;
const used=()=>loader.sizes().reduce((sum,r)=>sum+r.total,artificialLoad);
const loader=createBlocks({scene,software:false,equipment,refresh(){},used,measure(phase,id){
  const sizes=loader.sizes();
  if(reserveAtSwap&&phase==='preflight'&&id==='mall')artificialLoad=reserveAtSwap;
  const live=sizes.filter(r=>['near','build'].includes(r.lod)&&!r.id.endsWith('/inside'));
  assert.ok(sizes.filter(r=>r.id.endsWith('/inside')).every(child=>live.some(owner=>child.id===owner.id+'/inside')));
  assert.ok(new Set(live.map(s=>s.id)).size<=1,JSON.stringify(live));
  if(live.length>1)assert.equal(phase,'display-build');
  if(['request','cancel','release'].includes(phase)){
    assert.equal(live.length,0);
    assert.equal(bindings.size,0);
  }
  events.push([phase,id]);
  const total=used();
  peak=Math.max(peak,total);
  return total;
}});
const enter=site=>({mode:'walk',x:site.position[0],z:site.position[1],lift:0,elevation:0});
const atFire=enter(fire),atMall=enter(mall);
function walk(here){
  loader.update(here,'',camera);
}
const busy=()=>loader.sizes().some(r=>r.lod==='build');
async function frame(){
  await new Promise(resolve=>setImmediate(resolve));
  for(const fn of pending.splice(0))fn();
  await Promise.resolve();
}
async function until(ok){
  for(let i=0;i<60&&!ok();i++)await frame();
  assert.ok(ok(),JSON.stringify(events));
}
async function ready(here,id){
  await until(()=>loader.sizes().some(r=>r.id===id&&r.lod==='near'));
  walk(here);
  assert.equal(loader.status(here),'');
  if(id===clinic.id)assert.equal(bindings.size,0,'no indoor controls on the lane');
  else assert.ok(bindings.size>0);
}
const original=blocks.find(b=>b.site===fire);
const load=original.load;
let resume;
const cached=await load();
original.load=()=>new Promise(resolve=>{resume=()=>resolve(cached);});
walk(atFire);
assert.equal(loader.status(atFire),'loading');
walk(atMall);
resume();
original.load=load;
await ready(atMall,'mall');
const mallBytes=loader.sizes().find(r=>r.id==='mall'&&r.lod==='near').total;
assert.deepEqual(events.slice(0,3),[['request','fire'],['cancel','fire'],['request','mall']]);
const previous=[...bindings].map(m=>m.geometry);
let returned=0,temporary=[];
original.load=async()=>{
  const build=await load();
  return function*(pieces){
    const it=build(pieces);
    try{
      it.next();
      for(const part of pieces)part.traverse(mesh=>{
        if(!mesh.isMesh)return;
        temporary.push(mesh.geometry);
        mesh.geometry?.addEventListener('dispose',()=>released.add(mesh.geometry));
      });
      yield;
      yield* it;
    }finally{it.return();returned++;}
  };
};
walk(atFire);
assert.ok(previous.every(g=>released.has(g)),'the old shop stayed registered');
await until(busy);
assert.ok(temporary.length);
walk(atMall);
assert.ok(temporary.every(g=>released.has(g)),'unfinished room retained');
assert.equal(returned,1);
original.load=load;
await ready(atMall,'mall');
walk(atFire);
await ready(atFire,'fire');
const count=events.length;
// A small oscillation at the shared edge should not rebuild either block.
for(let i=0;i<14;i++)walk({mode:'walk',x:-18.35+.1*(i%2),z:36});
assert.equal(events.length,count);
walk(atMall);
await ready(atMall,'mall');
// A direct map arrival must win over the store across the street, even
// when the latter owns the detailed mesh just before the map shortcut.
for(const [site,door] of [[waferLab,'wafer-hall'],[mall,'shopping-centre'],
    [gridHall,'power-hall'],[mall,'clothing-shop'],[waferLab,'wafer-hall'],[mall,'shopping-centre']]){
  const [x,z,yaw]=site.pose(site.entrances[door]);
  const arrival={...enter(site),x,z,yaw};
  walk(arrival);
  await ready(arrival,site.id);
}
// On the way back from the mall a workshop can still own the scene at
// the bend. Yield the memory before the first courtyard tour action.
if(gridHall.extension&&waferLab.extension){
  for(const [site,x,z] of [[gridHall,1.174,58.284],[waferLab,-7,58.45]]){
    const [u,v]=site.world(site.extension.door,site.extension.aisle);
    const behind={...enter(site),x:u,z:v,elevation:0};
    walk(behind);
    await ready(behind,site.id);
    const court={...behind,x,z};
    walk(court);
    assert.ok(!loader.sizes().some(r=>r.lod==='near'||r.lod==='build'));
    assert.equal(loader.status(court),'');
  }
  walk(atMall);
  await ready(atMall,'mall');
}
// One streamed owner across a live ride, then no accessible coach once
// its station is released. No extra mutable trip on the rendering side.
const metro=createMetro();
for(const door of ['metro-centre','metro-campus']){
  const [x,z,yaw]=metroLine.pose(metroLine.entrances[door]);
  const p={...enter(metroLine),x,z,yaw};
  walk(p);
  await ready(p,'metro');
  assert.equal(loader.walkAt(p).id,door);
  assert.equal(loader.present('metro',metro),true);
}
const coach=scene.getObjectByName('metro-coach');
const berth=metroLine.world(metroLine.platformX,metroLine.centreZ);
const track=metroLine.world(metroLine.trackX,metroLine.centreZ);
assert.equal(metro.act(...berth,0),false);
assert.equal(metro.act(...berth,metroLine.datum).x,track[0]);
metro.act(...track,metroLine.datum);
const changes=events.length;
while(metro.moving()){
  metro.step(.1);
  const [x,z]=metro.position;
  // The grade-level visitor at the same coordinates now stands on the
  // spaceport path. Use the real coach elevation, as operateMetro does.
  walk({...enter(metroLine),x,z,elevation:metroLine.datum});
  assert.ok(loader.present('metro',metro));
  assert.equal(coach.position.z,z);
}
assert.equal(events.length,changes);
assert.equal(coach.position.z,21);
const [portX,portZ]=spaceCentre.pose(spaceCentre.entrances.spaceport);
const above={...enter(spaceCentre),x:portX,z:portZ};
assert.ok(metroLine.within(portX,portZ,metroLine.track));
walk({...above,elevation:metroLine.datum});
assert.ok(loader.present('metro',metro));
walk(above);
assert.equal(loader.present('metro',metro),false);
await ready(above,'spaceport');
assert.equal(loader.walkAt(above).id,'spaceport');
// Leave the central doorway to look through either west window. This is
// still the apron, even directly over the B1 tracks at the same X/Z.
{
  const before=events.length;
  for(const dz of [-2.19,2.19,-2.56]){
    for(const offset of [0,1.29,3.03,1.29,0]){
      const p={...above,x:portX+offset,z:portZ+dz};
      assert.ok(spaceCentre.within(p.x,p.z,spaceCentre.approach));
      walk(p);
      assert.ok(loader.sizes().some(r=>r.id==='spaceport'&&r.lod==='near'),JSON.stringify(p));
    }
  }
  assert.equal(events.length,before,'unexpected reload by the west glass');
  const crossing={...above,z:portZ-2.19};
  assert.ok(metroLine.within(crossing.x,crossing.z,metroLine.track));
  const underground={...crossing,elevation:metroLine.datum};
  walk(underground);
  await ready(underground,'metro');
  walk(crossing);
  await ready(crossing,'spaceport');
  // Walk freely, not on the guided transfer. The B1 tracks project into
  // the gap between the two approaches. Even cancelled requests count.
  const curb=[29.11,28.8,28.5,27.96,27.64,27.59,26.15,24.9];
  const first=events.length;
  for(const xs of [curb,[...curb].reverse()]){
    for(const x of xs)walk({...crossing,x});
    const x=xs.at(-1);
    await ready({...crossing,x},x===portX?'spaceport':'sky');
  }
  assert.deepEqual(events.slice(first).filter(([op])=>op==='request').map(([,id])=>id),['sky','spaceport']);
}
walk(atMall);
assert.equal(loader.present('metro',metro),false);
assert.equal(scene.getObjectByName('metro-coach'),undefined);
assert.equal(bindings.size,0);
await ready(atMall,'mall');
// Walking back from the courtyard used to land in a 0.037-unit gap.
// The storefront must take over from the curb at the very same edge as
// the guide. Check both arrival directions, including the observed pose.
{
  const route=visits.find(w=>w.id==='shopping-centre');
  const edge=mall.approach[3];
  for(const [z,id] of [[edge+.05,'shuttle'],[42.1847388,'mall'],[edge,'shuttle'],[edge-.001,'mall']]){
    const p={...atMall,x:-12.10985,z};
    assert.equal(route.near(p),id==='mall','guide at '+z);
    walk(p);
    await ready(p,id);
  }
  await ready(atMall,'mall');
}
// A diagonal walk from M1 used to keep the opposite workshop on screen.
// Both the sewing guide and the market shortcut belong to the awning.
{
  const shop=visits.find(w=>w.id==='clothing-shop');
  const [gx,gz]=gridHall.pose(gridHall.entrances['power-hall']);
  const power={...enter(gridHall),x:gx,z:gz};
  for(const [u,v] of [[8.19441,42.22733],[8.2156,42.29534],[8,mall.shopLanding[3]]]){
    const [x,z]=mall.world(u,v);
    const a={...atMall,x,z},b={...a,elevation:-3};
    walk(power);
    await ready(power,gridHall.id);
    assert.equal(loader.targetAt(a),mall.id);
    assert.equal(shop.near(a),true);
    assert.equal(districtAt(x,z).id,shop.id);
    assert.equal(marketAt(x,z),'approach');
    assert.equal(fixtureAt(a)?.[0],'marketWalk');
    assert.equal(marketAt(x,z,b.elevation),'');
    assert.equal(shop.near(b),false);
    assert.equal(fixtureAt(b),null);
    walk(a);
    await ready(a,mall.id);
    assert.equal(loader.targetAt(power),gridHall.id);
  }
  const [l,r,,s]=mall.shopLanding;
  for(const [u,v] of [[8,s+.001],[l-.001,s],[r+.001,s]]){
    const [x,z]=mall.world(u,v),outside={...atMall,x,z};
    assert.equal(shop.near(outside),false);
    assert.equal(fixtureAt(outside),null);
  }
}
// The public apron runs straight from the shops to the produce stalls.
// Walk it at different offsets, including the measured x=11.6646 seam.
// A single stray metro import would show up even if cancelled before upload.
for(const z of [39.92,40.1572,40.546,40.88,41.03]){
  const start=events.length;
  for(const delta of [1,-1]){
    for(let i=0;i<=80;i++){
      const x=delta===1?10.92+i*.025:12.92-i*.025;
      walk({...atMall,x,z});
    }
  }
  const loads=events.slice(start).filter(([phase])=>phase==='request').map(([,id])=>id);
  assert.deepEqual(loads,['market','mall'],'street z='+z+' loaded '+loads);
  await ready(atMall,'mall');
}
// Turning back from the eastern market post must release even a warm
// metro. The station's ground-floor stairs still own the pavement below.
{
  const [x,z,yaw]=metroLine.pose(metroLine.entrances['metro-centre']);
  const stairs={...enter(metroLine),x,z,yaw};
  walk(stairs);
  await ready(stairs,'metro');
  const start=events.length;
  for(const [u,v] of [[14.299,39.529],[14.318,37.567],[14.49,40.249],[14.348,40.162],[11.387,37.56]]){
    const [x,z]=marketSite.world(u,v);
    const point={...enter(marketSite),x,z};
    walk(point);
    await ready(point,'market');
  }
  assert.deepEqual(events.slice(start).filter(([p])=>p==='request').map(([,id])=>id),['market']);
  walk(stairs);
  await ready(stairs,'metro');
}
// A curb visit across the shopping street must not bring up the
// entire railway just because the road crosses the outside of the bend.
for(const z of [43.58,43.71,43.84]){
  const start=events.length;
  const [curb]=shuttleStops;
  const steps=Math.ceil(Math.abs(curb.x+40.16)/.05);
  const pavement=Array.from({length:steps+1},(_,i)=>({mode:'walk',x:-40.16+(curb.x+40.16)*i/steps,z,elevation:0,lift:0}));
  pavement.push({mode:'walk',x:curb.x,z:curb.z,elevation:0,lift:0});
  for(const p of [...pavement,...pavement.slice().reverse()])walk(p);
  const loads=events.slice(start).filter(([phase])=>phase==='request').map(([,id])=>id);
  assert.ok(loads.includes('shuttle')&&!loads.includes('rail'),[z,loads]);
}
// From the school, pass the plaza shelter before reaching the hospital.
// Coming back, the pavement beyond the stop must not rebuild the clinic.
{
  const curb=shuttleStops.find(s=>s.id==='plaza');
  const [sx,sz]=school.pose(school.entrances.school);
  const [hx,hz]=clinic.pose(clinic.entrances.hospital);
  const street=x=>({...enter(school),x,z:curb.z,yaw:Math.PI/2});
  const gate={...street(sx),z:sz};
  walk(gate);
  await ready(gate,school.id);
  const start=events.length;
  const path=[sx,(sx+curb.x)/2,curb.x+2.6,curb.x,hx].map(street);
  for(const point of [...path,{...street(hx),z:hz},...path.slice().reverse(),gate])walk(point);
  const loads=events.slice(start).filter(([p])=>p==='request').map(([,id])=>id);
  assert.deepEqual(loads,['shuttle','clinic','shuttle','school'],'plaza footpath rebuilt a block beyond the shelter');
  await ready(gate,school.id);
}
// Approaching the sign on foot must not preserve the police sign-in
// task via the old block's hold margin. Check the reverse walk too.
{
  const [x,z]=fireLookout.view;
  const [u,v]=civic.world(...civic.entrances['police-station']);
  const door={...enter(civic),x:u,z:v,yaw:civic.heading};
  const at=(dx,dz)=>{
    const [x,z]=fire.world(fire.lookout.x+dx,fire.lookout.z+dz);
    return {...door,x,z};
  };
  // From the police entry, strafe in front of the board, step closer than
  // the ideal view, back up and strafe back. Check all three UI sources.
  const stops=[at(0,5.37),at(.25,2.88),at(-.81,1.51),{...door,x,z},at(.25,.384),at(.7,1.38)];
  for(const place of [door,...stops,door]){
    const id=place===door?'civic':'fire';
    const target=id==='fire'?'fire-station':'police-station';
    assert.equal(districtAt(place.x,place.z).id,target);
    assert.equal(lookoutSide(place.x,place.z),target);
    assert.equal(arrivalFocus(place)?.id,target);
    assert.equal(loader.targetAt(place),id);
    walk(place);
    await ready(place,id);
    assert.deepEqual(loader.sizes().filter(row=>row.lod==='near').map(row=>row.id),[id]);
    assert.equal(loader.walkAt(place)?.id==='police-station',id==='civic');
  }
  for(const place of [at(0,-.15),at(-1.9,1.51),at(0,6.45)]){
    assert.notEqual(arrivalFocus(place)?.id,'fire-station');
    assert.notEqual(districtAt(place.x,place.z)?.id,'fire-station');
  }
  assert.equal(lookoutSide(...fire.world(-36.5008,40.546)),'police-station');
  assert.equal(lookoutSide(...fire.world(-35.105,43.96)),undefined);
}
// Crossing a doorway releases both mesh controls and non-mesh controls
// such as a live vehicle beacon. No detached route may answer afterwards.
for(const site of [civic,marketSite,civic,marketSite]){
  const here=enter(site);
  walk(here);
  await ready(here,site.id);
  const route=loader.walkAt(here);
  assert.equal(route.id,site===civic?'police-station':'market');
  const [,x,z,yaw]=route.stops[0];
  const target={...here,x,z,yaw};
  assert.equal(loader.fixtureAt(target)[0],site===civic?'queue':'basket');
  if(site===civic)assert.ok([...bindings].some(m=>m.isGroup&&m.userData.channel==='communityLight'));
  const live=[...bindings];
  walk(atMall);
  assert.equal(loader.walkAt(here),undefined);
  assert.equal(loader.fixtureAt(target),undefined);
  assert.ok(live.every(m=>!bindings.has(m)),site.id+' retained controls');
  await ready(atMall,'mall');
}
for(const [site,stop,key] of [[airfield,3,'airDesk'],[harbour,8,'deckLight'],[airfield,6,'airTray'],[airfield,7,'airGate'],[airfield,8,'airClaim'],[airfield,15,'tug'],[harbour,4,'rudder'],
    [clinic,2,'checkIn'],[farm,5,'studyInsects'],[clinic,10,'studyBody'],[farm,11,'cartLight'],
    [gridHall,2,'studyGrid/0'],[waferLab,2,'studyWafer'],[gridHall,4,'gridCall'],[waferLab,11,'waferCall']]){
  const here=enter(site);
  if(site===clinic)[here.x,here.z,here.yaw]=site.pose(site.entrances.hospital);
  walk(here);
  await ready(here,site.id);
  const route=loader.walkAt(here);
  const [,x,z,yaw,,elevation=0]=route.stops[stop];
  const target={...here,x,z,yaw,elevation};
  if(site===clinic&&key==='checkIn'){
    // The last two stops go back out to the pavement and slightly forward
    // to the map arrival. Looking back is still an outdoor-only action.
    const [,sx,sz,syaw]=route.stops[0];
    const street={...here,x:sx,z:sz,yaw:syaw};
    const start=events.length;
    walk(street);
    walk(here);
    const requests=()=>events.slice(start).filter(([p,id])=>p==='interior-request'&&id===site.id+'/inside');
    assert.equal(requests().length,0,'the street view must not rebuild the clinic');
    // A visitor following the west wing signs crosses the first .24 of
    // this apron. Only a sustained approach should warm the main lobby.
    const ahead=d=>walk({...here,x:here.x-d*Math.sin(here.yaw),z:here.z-d*Math.cos(here.yaw)});
    ahead(.1);ahead(.23);
    assert.equal(requests().length,0,'keep the shared apron clear of lobby preloads');
    ahead(.25);
    assert.equal(requests().length,1,'start warming the lobby on approach');
    ahead(.4);
    assert.equal(requests().length,1,'do not request it twice');
  }
  if(site===clinic||site===airfield&&key!=='tug'){
    assert.equal(loader.fixtureAt(target),undefined);
    walk(target);
    await until(()=>loader.status(target)==='');
    assert.equal(loader.sizes().filter(r=>r.id===site.id+'/inside'&&r.lod==='local').length,1);
    if(site===clinic)assert.ok(bindings.size>0,'hospital controls installed');
  }
  assert.equal(loader.fixtureAt(target)[0],key);
  if(site===airfield||site===clinic){
    walk(here);
    assert.ok(!loader.sizes().some(r=>r.id===site.id+'/inside'));
  }
}
for(const [site,input] of [[gridHall,{index:1}],[waferLab,{station:'load',phase:'blank'}]]){
  const here=enter(site);
  walk(here);
  await ready(here,site.id);
  const size=()=>loader.sizes().find(r=>r.id===site.id).total;
  const plain=size(),before=new Set();
  scene.traverse(g=>before.add(g));
  assert.equal(loader.setDisplay(site.id,input),true);
  assert.ok(!loader.setDisplay(site.id,{...input}));
  const shown=size();
  assert.ok(shown>plain);
  let owned=0,freed=0;
  scene.traverse(g=>{
    if(!before.has(g)&&g.isMesh&&!g.geometry.userData.shared){
      owned++;g.geometry.addEventListener('dispose',()=>freed++);
    }
  });
  assert.ok(owned);
  walk(atMall);
  assert.equal(owned,freed);
  await ready(atMall,'mall');
  walk(here);
  await ready(here,site.id);
  assert.equal(size(),shown);
  loader.setDisplay(site.id,null);
  assert.equal(size(),plain);
}
walk({mode:'overview'});
assert.equal(bindings.size,0);
assert.ok(!busy());
// A deliberately full budget cannot admit a new model or leave controls.
artificialLoad=limits.active-1;
const warn=console.warn,errors=[];
console.warn=(...args)=>errors.push(args.at(-1));
try{
  walk(atFire);
  await until(()=>loader.status(atFire)==='failed');
  assert.ok(errors.length===1&&errors[0] instanceof RangeError);
  assert.equal(bindings.size,0);
  assert.equal(loader.sizes().some(r=>r.lod==='near'||r.lod==='build'),false);

  // At one byte over the cap the sign and distant shell must still be
  // there. Returning a byte allows a single retry, without a blank frame.
  artificialLoad=0;
  walk({mode:'overview'});
  walk(atMall);
  const preview=loader.sizes().find(r=>r.id==='mall'&&r.lod==='far');
  const skyline=scene.children.slice();
  const street=loader.sizes().reduce((sum,r)=>sum+r.total,0);
  assert.ok(preview.gpu>1);
  // Node has no label canvases and its staging peak exceeds the GPU
  // handoff. Apply the extra reservation specifically at the swap.
  reserveAtSwap=limits.active-(street-preview.gpu+mallBytes)+1;
  assert.ok(reserveAtSwap>1);
  const first=events.length;
  await until(()=>loader.status(atMall)==='failed');
  assert.deepEqual(events.slice(-2),[['preflight','mall'],['deferred','mall']]);
  assert.equal(loader.waiting(atMall),true);
  assert.ok(errors.length===2&&errors[1] instanceof RangeError);
  assert.deepEqual(scene.children,skyline);
  assert.equal(bindings.size,0);
  walk(atMall);
  await frame();
  assert.equal(events.slice(first).filter(([phase])=>phase==='request').length,0);
  artificialLoad=0;
  reserveAtSwap--;
  assert.equal(loader.retryHere(atMall),true);
  assert.equal(loader.retryHere(atMall),false);
  await ready(atMall,'mall');
  assert.deepEqual(events.slice(-3),[['preflight','mall'],['admit','mall'],['ready','mall']]);
  assert.equal(loader.sizes().reduce((sum,r)=>sum+r.total,artificialLoad),limits.active-preview.cpu);
  assert.equal(loader.retryHere(atMall),false);
  reserveAtSwap=artificialLoad=0;

  // The audited flight: 24.255 MiB asked for, then 23.764 MiB, above the
  // same shop all along. Nobody presses a button and the owner never changes.
  const MiB=1024**2,aloft={...atMall,flying:true,lift:12};
  const requests=from=>events.slice(from).filter(([p,id])=>p==='request'&&id==='mall').length;
  async function settled(){for(let i=0;i<8;i++){await frame();walk(aloft);}}
  // Meter one unrestricted arrival in the air. Its highest total, staging
  // included, is what the same arrival asks for on top of any other load.
  walk({mode:'overview'});
  peak=0;
  walk(aloft);
  await until(()=>loader.sizes().some(r=>r.id==='mall'&&r.lod==='near'));
  const arrival=peak;
  const demand=mib=>{artificialLoad=mib*MiB-arrival;};
  walk({mode:'overview'});
  walk(aloft);
  demand(24.255);
  await until(()=>loader.waiting(aloft));
  assert.equal(loader.status(aloft),'','flight controls stay available');
  assert.ok(errors.at(-1) instanceof RangeError);
  assert.ok(loader.sizes().some(r=>r.id==='mall'&&r.lod==='far'),'silhouette lost');
  let mark=events.length;
  await settled();
  assert.equal(requests(mark),0,'rebuilt without any new room');
  demand(23.764);
  walk(aloft);
  assert.equal(requests(mark),1,'no retry after the usage dropped');
  assert.equal(loader.waiting(aloft),false);
  await until(()=>loader.sizes().some(r=>r.id==='mall'&&r.lod==='near'));
  assert.equal(requests(mark),1);

  // Landing earns exactly one attempt, even if the meter has not moved yet.
  walk({mode:'overview'});
  artificialLoad=0;
  walk(aloft);
  demand(24.255);
  await until(()=>loader.waiting(aloft));
  mark=events.length;
  walk(atMall);
  assert.equal(requests(mark),1,'no retry on landing');
  await until(()=>loader.waiting(atMall));
  assert.equal(loader.status(atMall),'failed');
  for(let i=0;i<8;i++){await frame();walk(atMall);}
  assert.equal(requests(mark),1,'landing must not loop');
  artificialLoad=0;
  walk(atMall);
  await ready(atMall,'mall');
  assert.equal(loader.waiting(atMall),false);

  // A real fault is not a shortage. It waits for the visitor, as before.
  walk({mode:'overview'});
  const shop=blocks.find(b=>b.site===mall),load=shop.load;
  shop.load=async()=>{throw new Error('broken model');};
  walk(aloft);
  await until(()=>events.at(-1)[0]==='failed');
  shop.load=load;
  mark=events.length;
  await settled();
  walk(atMall);
  assert.equal(requests(mark),0);
  assert.equal(loader.waiting(atMall),false);
  assert.equal(loader.status(atMall),'failed');
  assert.equal(loader.retryHere(atMall),true);
  await ready(atMall,'mall');

  // The cinema belongs to visitors upstairs. Shops, the south passage and
  // the bookshop balcony never ask for it. The stairs do.
  const cinema=()=>loader.sizes().find(r=>r.id==='mall/inside'&&r.lod==='local');
  const inMall=(u,v,elevation=0)=>{const [x,z]=mall.world(u,v);return {...atMall,x,z,elevation};};
  const {level,bottom,top,steps}=cinemaStair;
  const door=used();
  mark=events.length;
  for(const p of [inMall(-12,35),inMall(-2,35),inMall(8,35),inMall(-4,bottom-.2),
      inMall(-15,35,level),inMall(-10.5,31.3,level)]){
    walk(p);await frame();walk(p);
    assert.equal(loader.status(p),'');
  }
  assert.deepEqual(events.slice(mark),[],'cinema requested from the shops');
  walk(inMall(-4,bottom+.05,level/steps));
  assert.deepEqual(events.slice(mark).map(([p,id])=>p+' '+id),['interior-request mall/inside']);
  const box=inMall(-4,top+.4,level);
  walk(box);
  assert.equal(loader.status(box),'loading');
  const shops=used();
  await until(cinema);
  walk(box);
  assert.equal(loader.status(box),'');
  assert.ok(loader.showing('mall/inside'));
  assert.ok(loader.present('mall/inside',{swapped:true}));
  const upstairs=cinema().total;
  assert.equal(used(),shops+upstairs);
  for(const key of ['ticket','corn','projector'])
    assert.ok([...bindings].some(m=>m.userData.channel===key),'missing '+key);
  walk(atMall);
  assert.equal(used(),door,'cinema retained after leaving');
  assert.ok(![...bindings].some(m=>m.userData.channel==='ticket'));

  // The same deferral protects it. The shops stay up, and it arrives by itself.
  artificialLoad=limits.active-shops-Math.ceil(upstairs/2);
  walk(box);
  await until(()=>loader.waiting(box));
  assert.equal(loader.status(box),'failed');
  assert.ok(loader.sizes().some(r=>r.id==='mall'&&r.lod==='near'));
  mark=events.length;
  for(let i=0;i<5;i++){await frame();walk(box);}
  assert.deepEqual(events.slice(mark),[]);
  artificialLoad=0;
  walk(box);
  await until(cinema);
  walk(box);
  assert.equal(loader.status(box),'');
  console.log('cinema',(upstairs/MiB).toFixed(3),'MiB of geometry kept out of the shops');
  walk({mode:'overview'});
}finally{console.warn=warn;}
loader.close();
assert.equal(scene.children.length,0);
assert.equal(loader.sizes().length,0);
console.log('OK import cancellation, mid-build turnaround, release, seam, vehicle and route detachment, budget refusal and recovery at the exact cap, deferred flight and landing, cinema on entry, close');
