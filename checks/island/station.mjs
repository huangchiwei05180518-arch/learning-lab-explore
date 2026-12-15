// Test the actual room, aligned door strokes, walking bypass and vehicle
// movements, including the neighbouring sports hall. No mock WebGL context.
import assert from 'node:assert/strict';
import * as T from '../../vendor/three.module.js';
import {canWalk} from '../../city/places.js';
import {districtAt} from '../../city/districts.js';
import {sportsBounds} from '../../city/sports-integration.mjs?v=city-bia-visible-4';
import {batchMeshes,batchedCampus} from '../../city/world.js';
import {islandStation,stationZoneAt,stationPanels,ticketDesk,ticketMachine,gates} from '../../city/island-station.js';
import {islandPlatforms,islandBoardingAt,createIslandLine,waitZ,railFrame,railLanding} from '../../city/station-line.js';
import {createShuttle,shuttleStops} from '../../city/shuttle.js?v=city-shuttle-1';
import {stationSite as site} from '../../city/architecture/sites.js';
import {walks,fixtureAt,build,present} from '../../city/architecture/station-studio.js';
import {walks as shuttleWalks} from '../../city/architecture/shuttle-studio.js';
import {interchange,pathTo,toShuttle} from '../../city/architecture/visits.js';
import {arrivalNote} from '../../city/architecture/guide-notes.js';
import {sceneBytes,disposeBlock} from '../../city/architecture/resources.js';

const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-5,[a,b].join(' vs '));
const line=createIslandLine(),bus=createShuttle();
const [hall,west,gym]=islandPlatforms,[tour]=walks;
const advance=(x,z,y,a,b)=>canWalk(a,b)&&!bus.blocks(a,b)?0:null;
const walkable=(u,v)=>canWalk(...site.world(u,v));
const local=(u,v)=>({x:site.world(u,v)[0],z:site.world(u,v)[1],yaw:site.heading,elevation:0});
assert.equal(islandStation.name,'知識島嶼站');
assert.equal(stationZoneAt(...islandStation.entry),'站前廣場');
for(const item of [ticketDesk,ticketMachine,...gates])assert.ok(!walkable(...item.position));
for(const [l,r,n,d] of stationPanels)assert.ok(!walkable((l+r)/2,(n+d)/2));
for(const [index,key] of [[0,'isleOffice'],[1,'isleTicket'],[3,'isleGate0'],[7,'toShuttle']]){
  const [,x,z,yaw]=tour.stops[index];
  assert.equal(fixtureAt({x,z,yaw})?.[0],key);
}
let samples=0;
for(let i=0;i<=1000;i++){
  const u=west.z+(hall.z-west.z)*i/1000;
  assert.ok(walkable(u,waitZ));
  assert.ok(!walkable(u,site.track));
  assert.ok(!walkable(u,site.edge));
  assert.equal(districtAt(...site.world(u,waitZ)).id,islandStation.id);
  samples++;
}
const [x,z]=islandStation.entry;
function follow(start,route,index){
  const end=route.stops[index],nodes=pathTo(start,route,end,advance);
  assert.ok(nodes.length,end[0]);
  assert.ok(arrivalNote(end[0]));
  let {x,z}=start;
  for(const [a,b] of nodes){
    const n=Math.ceil(Math.hypot(x-a,z-b)/.018);
    for(let i=1;i<=n;i++){
      const u=x+(a-x)*i/n,v=z+(b-z)*i/n;
      assert.equal(advance(x,z,0,u,v),0,[end[0],u,v].join(' '));
      samples++;
    }
    x=a;z=b;
  }
  return {x,z,yaw:end[3],elevation:0};
}
const exit=follow(local(west.z,waitZ),tour,6);
const curb=follow(follow(exit,tour,7),toShuttle,0);
const shortcut=follow({x,z,elevation:0},toShuttle,0);
const first=shuttleStops[0],back=shuttleWalks[0];
for(const point of [curb,shortcut]){
  close(point.x,first.x);close(point.z,first.z);
  assert.equal(districtAt(point.x,point.z)?.id,'shuttle-old');
  const walk={mode:'walk',...point};
  assert.equal(interchange({...walk,flying:true}),null);
  const direct=follow(point,interchange(walk),0);
  close(direct.x,x);close(direct.z,z);
  assert.equal(fixtureAt(direct)?.[0],'toShuttle');
  const via=follow(point,back,back.stops.length-1);
  assert.ok(tour.near(via));
  follow(via,tour,0);
}
const pieces=[];
for(const _ of build(pieces)){/* finish every stage */}
const station=site.place(batchMeshes(pieces)),campus=batchedCampus();
campus.updateMatrixWorld(true);
const train=station.getObjectByName('island-coach');
assert.ok(train.rig.passenger&&train.rig.door);
// Project the coach AND the adjacent rectangles onto world and train
// axes. During a turn the corners of an axis-aligned box are empty.
function separated(rect,[x,z],angle){
  const [l,r,n,f]=rect;
  const c=Math.cos(angle),s=Math.sin(angle),dx=x-(l+r)/2,dz=z-(n+f)/2;
  return [[1,0],[0,1],[c,-s],[s,c]].some(([a,b])=>{
    const body=Math.abs(a*c-b*s)*5.123+Math.abs(a*s+b*c)*1.251;
    return Math.abs(dx*a+dz*b)>body+Math.abs(a)*(r-l)*.5+Math.abs(b)*(f-n)*.5+.011;
  });
}
let frames=0;
function sync(){
  present(station,line);
  station.updateMatrixWorld(true);
  const eye=train.rig.passenger.getWorldPosition(new T.Vector3());
  const [x,z]=line.position;
  close(eye.x,x);close(eye.z,z);
  const [a,b]=site.local(x,z);
  const [u,v,turn]=railFrame(line.z);
  close(a,u);close(b,v);close(train.rotation.y,turn);
  assert.ok(line.z>=west.z&&line.z<=gym.z);
  assert.equal(canWalk(x,z),false,'walking onto the running line');
  if(line.z<site.bend)assert.ok(b+1.29<site.edge);
  if(line.z>0){
    const body=[x,z];
    for(const [id,rect] of [['gym',sportsBounds],['street',[-44.67,-34.97,28.36,37.35]],
      ['stop',[-51.38,-44.84,41.61,43.82]],
      ['platform',site.bounds([site.platform[0],site.platform[1],site.edge,-2.46])],
      ['sports platform',site.bounds([site.railX+1.305,site.railX+5.24,...site.sportsPlatform.slice(2)])]]){
      assert.ok(separated(rect,body,turn),'train intersects '+id+' at '+body);
    }
  }
  for(const mesh of train.children){
    const {isleDoor}=mesh.userData;
    if(isleDoor)close(mesh.position.x,isleDoor*.753*line.open);
  }
  if(!islandPlatforms.some(p=>p.z===line.z))close(line.open,0);
  frames++;
}
function verifyPlatform(stop){
  const landing=railLanding(stop.id),approach=[landing.x,landing.z];
  assert.ok(canWalk(...approach));
  assert.equal(islandBoardingAt(...approach),stop);
  assert.equal(line.read(...approach).action,'上車');
  sync();
  const door=train.rig.door.getWorldPosition(new T.Vector3());
  const [u,v]=site.local(door.x,door.z);
  if(stop===gym){
    close(v,site.stopZ);close(u,site.railX+1.207);
  }else{
    close(u,stop.z);assert.ok(site.edge-v>0&&site.edge-v<.15);
  }
  const body=new T.Box3().setFromObject(train,true);
  assert.ok(body.min.x>sportsBounds[1]+.5||body.min.z>sportsBounds[3]+.5,'vehicle intersects the sports hall');
  const eye=new T.Vector3(approach[0],1.76,approach[1]);
  const direction=new T.Vector3(door.x,eye.y,door.z).sub(eye);
  const ray=new T.Raycaster(eye,direction.clone().normalize(),.01,direction.length()+.35);
  assert.equal(ray.intersectObject(campus,true).length,0,'neighbouring building hides the door');
  const opaque=ray.intersectObject(station,true).filter(h=>h.object.visible&&!h.object.material.transparent);
  assert.equal(opaque.length,0,'closed leaf or object in open boarding space');
}
assert.equal(line.act(x,z),false);
const stops=[hall,gym,hall,west,hall,gym,hall,west,hall];
for(const [i,a] of stops.slice(0,-1).entries()){
  const b=stops[i+1];
  const loc=railLanding(a.id),dest=railLanding(b.id),from=[loc.x,loc.z],to=[dest.x,dest.z];
  verifyPlatform(a);
  const seat=line.act(...from);
  if(b===west)assert.ok(line.changeDirection());
  assert.equal(line.destination,b.id);
  assert.equal(line.read(seat.x,seat.z).action,'發車');
  assert.deepEqual([seat.x,seat.z],line.position);
  assert.equal(line.act(seat.x,seat.z),null);
  assert.equal(line.act(seat.x,seat.z),false);
  for(let tick=0;line.moving();tick++){
    assert.equal(line.changeDirection(),null);assert.ok(tick<430);line.step(.016);sync();
  }
  assert.equal(line.read(...line.position).action,'下車');
  const away=line.act(...line.position);
  close(to[0],away.x);close(to[1],away.z);
  verifyPlatform(b);
}
// A visitor may walk first and call the car from the other platform.
const other=site.world(west.z,waitZ);
assert.equal(line.read(...other).action,'候車');
assert.equal(line.act(...other),null);
while(line.moving()){line.step(.021);sync();}
verifyPlatform(west);
const sizes=sceneBytes(station);
assert.ok(sizes.total<8*1024*1024);
disposeBlock(station);
console.log('OK',samples,'route samples,',frames,'train frames, all three doors clear, return, approach and shuttle');
