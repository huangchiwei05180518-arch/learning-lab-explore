// Test the actual room, aligned door strokes, walking bypass and vehicle
// movements, including the neighbouring sports hall. No mock WebGL context.
import assert from 'node:assert/strict';
import * as T from '../../vendor/three.module.js';
import {canWalk} from '../../city/places.js';
import {districtAt} from '../../city/districts.js';
import {sportsBounds} from '../../city/sports-integration.mjs?v=city-bia-visible-4';
import {batchMeshes,batchedCampus} from '../../city/world.js';
import {islandStation,stationZoneAt,stationPanels,ticketDesk,ticketMachine,gates} from '../../city/island-station.js';
import {islandPlatforms,islandBoardingAt,createIslandLine,waitZ} from '../../city/station-line.js';
import {createShuttle,shuttleStops} from '../../city/shuttle.js?v=city-shuttle-1';
import {stationSite as site} from '../../city/architecture/sites.js';
import {walks,fixtureAt,build,present} from '../../city/architecture/station-studio.js';
import {walks as shuttleWalks} from '../../city/architecture/shuttle-studio.js';
import {pathTo,toShuttle} from '../../city/architecture/visits.js';
import {arrivalNote} from '../../city/architecture/guide-notes.js';
import {sceneBytes,disposeBlock} from '../../city/architecture/resources.js';

const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-5,[a,b].join(' vs '));
const line=createIslandLine(),bus=createShuttle();
const [hall,west]=islandPlatforms,[tour]=walks;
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
  assert.equal(districtAt(point.x,point.z)?.id,islandStation.id);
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
let frames=0;
function sync(){
  present(station,line);
  station.updateMatrixWorld(true);
  const eye=train.rig.passenger.getWorldPosition(new T.Vector3());
  const [x,z]=line.position;
  close(eye.x,x);close(eye.z,z);
  const [a,b]=site.local(x,z);
  close(a,line.z);close(b,site.track);
  assert.ok(a>=west.z&&a<=hall.z);
  assert.ok(b+1.29<site.edge);
  for(const mesh of train.children){
    const {isleDoor}=mesh.userData;
    if(isleDoor)close(mesh.position.x,isleDoor*.753*line.open);
  }
  if(line.z!==hall.z&&line.z!==west.z)close(line.open,0);
  frames++;
}
function verifyPlatform(stop){
  const approach=site.world(stop.z,waitZ);
  assert.equal(islandBoardingAt(...approach),stop);
  assert.equal(line.read(...approach).action,'上車');
  sync();
  const door=train.rig.door.getWorldPosition(new T.Vector3());
  const [u,v]=site.local(door.x,door.z);
  close(u,stop.z);assert.ok(site.edge-v>0&&site.edge-v<.15);
  const body=new T.Box3().setFromObject(train,true);
  assert.ok(body.min.z>sportsBounds[3]+.5,'vehicle intersects the sports hall');
  const eye=new T.Vector3(approach[0],1.76,approach[1]);
  const direction=new T.Vector3(door.x,eye.y,door.z).sub(eye);
  const ray=new T.Raycaster(eye,direction.clone().normalize(),.01,direction.length()+.35);
  assert.equal(ray.intersectObject(campus,true).length,0,'neighbouring building hides the door');
  const opaque=ray.intersectObject(station,true).filter(h=>h.object.visible&&!h.object.material.transparent);
  assert.equal(opaque.length,0,'closed leaf or object in open boarding space');
}
assert.equal(line.act(x,z),false);
for(let i=0;i<6;i++){
  const a=i%2?west:hall,b=i%2?hall:west,from=site.world(a.z,waitZ),to=site.world(b.z,waitZ);
  verifyPlatform(a);
  const seat=line.act(...from);
  assert.equal(line.read(seat.x,seat.z).action,'發車');
  assert.deepEqual([seat.x,seat.z],line.position);
  assert.equal(line.act(seat.x,seat.z),null);
  assert.equal(line.act(seat.x,seat.z),false);
  for(let tick=0;line.moving();tick++){
    assert.ok(tick<360);line.step(.016);sync();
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
console.log('OK',samples,'route samples,',frames,'train frames, both doors clear, return, approach and shuttle');
