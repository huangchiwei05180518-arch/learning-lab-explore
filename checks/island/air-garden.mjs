// Run from the project root. These are geometric sight lines, not snapshots.
import assert from 'node:assert/strict';
import * as T from '../../vendor/three.module.js';
import {blocks} from '../../city/architecture/blocks.js';
import {airfield as site} from '../../city/architecture/sites.js';
import {landsidePlan,rainBasin,vehicles,landsideDecision,apron,airCounter} from '../../city/airport-landside.js?v=city-airport-landside-1';
import {airPlan} from '../../city/architecture/air-zones.js';
import {canopyPoint} from '../../city/architecture/air-rim.js';
import {sceneBytes,disposeBlock} from '../../city/architecture/resources.js';
import {canWalk} from '../../city/places.js';
import {builder} from '../../city/district-world.js';
import {batchMeshes} from '../../city/world.js';
import {buildingById} from '../../city/landmarks.js';
import {arrivalFocus} from '../../city/sky-tags.js';

const block=blocks.find(b=>b.site===site),course=await block.load();
const {cx}=landsidePlan,{x:bx,z:bz,rx,rz}=rainBasin;
const toWorld=([x,y,z])=>{
  const [u,v]=site.world(x,z);
  return new T.Vector3(u,(site.datum||0)+y*(site.heightScale||1),v);
};
const [x,z,yaw]=site.pose(site.entrances['aviation-terminal']);
assert.equal(arrivalFocus({x,z,yaw}),buildingById.get('aviation-terminal'));
assert.ok(canWalk(x,z)&&!site.roofAt(x,z),'public apron');
assert.equal(course.walks[0].stops.length,18);
// The uncut boarding pass and the suspended plate must fit at the real
// service stop, including the slimmest portrait ratio of the test set.
{
  const [,x,z,yaw,pitch]=course.walks[0].stops[3];
  const camera=new T.PerspectiveCamera(98,390/844,.08,300);
  camera.position.set(x,1.76,z);
  camera.rotation.set(pitch,yaw,0,'YXZ');
  camera.updateMatrixWorld();
  for(const [l,r,h,d] of [[-1.233,1.233,2.584,-.309],[-.029,.865,1.487,.29]]){
    for(const a of [l,r]){
      const [u,v]=airCounter.world(a,d);
      const p=toWorld([u,h+.097,v]).project(camera);
      assert.ok(Math.abs(p.x)<.96&&Math.abs(p.y)<.55&&p.z<1,'portrait counter '+p.toArray());
    }
  }
}
assert.ok(!canWalk(...site.world(...apron.sock)),'windsock base');
assert.equal(airPlan.byId.size,airPlan.mounted.length);
assert.equal(airPlan.mounted.length,3);
const gate=airPlan.mounted.find(m=>m.id==='gate-1').frame;
const gatePlace=(u,v)=>site.world(...gate.world(u,v));
const gateUse={x:gate.views[0][0],z:gate.views[0][1],yaw:gate.views[0][2]};
const gateState=new Map([['airGate',true]]);
assert.equal(airPlan.at(gateUse,gateState,new Map([['airGate',{}]]))[0],'airGate');
assert.ok(!canWalk(...gatePlace(0,0)),'closed while opening');
airPlan.at(gateUse,gateState);
for(const v of [-.921,-.48,0,.4,.721])assert.ok(canWalk(...gatePlace(0,v)),'open aisle');
for(const u of [-.626,.626])assert.ok(!canWalk(...gatePlace(u,0)),'solid reader post');
assert.equal(airPlan.at({x:gate.position[0],z:gate.position[1]},gateState),null,'cannot close from inside');
airPlan.at(gateUse,new Map());
assert.ok(!canWalk(...gatePlace(0,0)),'narrow passage closed again');
for(const [u,v] of [[bx,bz],[bx+rx,bz],[bx,bz+rz]]){
  assert.equal(landsideDecision(...site.world(u,v)),false,'solid basin edge');
  assert.ok(!canWalk(...site.world(u,v)));
}
for(const [u,v] of [[cx,63.2],[cx-.616,bz],[cx+.616,bz],[bx,bz-rz-.326],[bx,bz+rz+.326]])
  assert.ok(canWalk(...site.world(u,v)),'edge aisle '+[u,v]);
for(const angle of [0,Math.PI*.5,Math.PI,Math.PI*1.5]){
  const [x,y,z]=canopyPoint(angle,0);
  assert.ok(Math.abs(Math.hypot(x-bx,z-bz)-.776)<.001);
  assert.ok(y>3);
}
for(const near of [false,true]){
  const list=[];
  if(near){
    for(const _ of course.build(list)){}
    for(const mesh of list)if(mesh.userData.fromStreet)mesh.visible=false;
    const room=await course.interior.load();
    for(const _ of room.build(list)){}
  }
  else block.preview(builder(list));
  const model=site.place(batchMeshes(list,block.tile));
  model.updateMatrixWorld(true);
  const bounds=new T.Box3().setFromObject(model);
  const bytes=sceneBytes(model).total;
  console.log(near?'near':'street',bounds.max.y.toFixed(3),bytes,'B');
  const solid=[],glass=[];
  model.traverseVisible(node=>{
    if(node.isMesh)(node.material.transparent?glass:solid).push(node);
  });
  const hits=(p,q,set=solid)=>{
    const start=toWorld(p),direction=toWorld(q).sub(start),far=direction.length();
    return new T.Raycaster(start,direction.normalize(),0,far).intersectObjects(set,false);
  };
  const clear=(p,q,label)=>{
    const objects=hits(p,q);
    assert.ok(!objects.length,label+' '+JSON.stringify(objects[0]?.point));
  };
  const [ex,ez]=site.entrances['aviation-terminal'];
  const [sx,sy,sz,,width]=buildingById.get('aviation-terminal').mount;
  // A pole that reads as a thin line on a plan can hide a whole glyph.
  for(const t of [-.48,-.25,0,.25,.48]){
    clear([ex,1.656,ez],[sx+width*t,sy,sz-.018],'apron to entrance lettering');
  }
  for(const dx of [-.61,0,.61]){
    clear([cx+dx,1.611,61.914],[cx+dx,1.611,66.704],'aisle through door');
  }
  assert.ok(bounds.max.y<site.roofAt(...site.world(bx,bz)),'roof below flight floor');
  assert.ok(hits([bx+.068,5.5,bz+1.11],[bx+.068,3.1,bz+1.11],glass).length,'daylight over water');
  const window=site.views.window,start=[window[0],1.641,window[1]];
  const target=[vehicles.plane.x,1.509,vehicles.plane.z-2.771];
  clear(start,[cx+4.729,1.609,67.025],'window open toward apron');
  assert.ok(hits(start,target,glass).length,'real pane in front of plane');
  assert.ok(!canWalk(...site.world(cx+4.256,66.736)),'do not walk through glass');
  if(near)clear([cx,1.613,64.218],[cx,1.892,69.038],'board visible between seats');
  disposeBlock(model);
}
console.log('PASS open terminal, arrival, aisle beside the well, skylight, counters and view of aircraft');
