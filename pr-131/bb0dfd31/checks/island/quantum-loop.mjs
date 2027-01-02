// The actual gate widths, fixtures, detector samples and merged displays
// must agree when walking in either direction, including an empty session.
import assert from 'node:assert/strict';
import {fitInterior} from '../../city/architecture/interior-plan.js';
import {labRuns,labPlan,labFloor,labKeys,labWalk,benchStop,plateDepth,plateHit,plateSlots,labDevice,labZone,labEdge,labBack,labGates,jamb,labWall,labRise as R,stairHall as H,labs,labPort,labNorth,galleryTours} from '../../city/architecture/quantum-layout.js';
import {countColumns,columns,lineBench} from '../../city/architecture/quantum-objects.js';
import {roomAdvance,roomWalkable,enterRoom,roomStep} from '../../city/places.js';
import {pathTo} from '../../city/architecture/visits.js';
import {room} from '../../city/architecture/campus-room.js';
import {batchMeshes} from '../../city/world.js';
import {createEquipment} from '../../city/architecture/equipment.js';
import {disposeBlock,sceneBytes,limits} from '../../city/architecture/resources.js';
import {PerspectiveCamera,Vector3} from '../../vendor/three.module.js';
import {buildSlitParts,detector as screen,slitView,turnPanel} from '../../city/slit-apparatus.js';

const id='physics',walk=labWalk(),p={...enterRoom(id),elevation:0};
const free=(x,z,y=0)=>roomWalkable(id,x,z,y);
const inside=(u,v,y=0)=>free(...labFloor.world(u,v),y);
const advance=(...args)=>roomAdvance(id,...args);
const controlsAt=['labPlate','labBench','labCompare','labGraph','labCopy','studyLine',undefined];
const wings=['prepare','bench','detector','detector','log','electric','bench'];
assert.equal(labDevice(p)[0],'labBench');
assert.equal(walk.stops.length,7);
assert.equal(controlsAt[benchStop],'labBench');
// Fit the complete front labels, including the lower left corner nearest
// the observer. Also check the opposite upper corner of the screen.
for(const [w,h] of [[292,235],[362,261],[390,670],[278,314],[458,354],[1188,549]]){
  const aspect=w/h;
  const {eye,at,fov}=slitView('apparatus',aspect,null,h);
  const lens=new PerspectiveCamera(fov,aspect,.01,100);
  lens.position.set(...eye);lens.lookAt(...at);lens.updateMatrixWorld();
  function framed(x,y,z){
    const q=new Vector3(x,y,z).project(lens);
    assert.ok(Math.abs(q.x)<.95&&Math.abs(q.y)<.94&&Math.abs(q.z)<1,
      JSON.stringify({x,y,z,aspect,q}));
  }
  for(const center of [-1.25,0,1.3])for(const dx of [-.446,.446])for(const dy of [-.109,.109])
    framed(-8+center+dx,.704+dy,-5.2+.965);
  framed(-6.8,2.23,-6.08);
  // All hits are inside the projecting rectangle. Check the whole
  // boundary against reserved corner areas, including HUD enlargement.
  for(const mode of ['apparatus','detector']){
    const cam=slitView(mode,aspect,null,h);
    lens.position.set(...cam.eye);lens.lookAt(...cam.at);lens.fov=cam.fov;
    lens.updateProjectionMatrix();lens.updateMatrixWorld();
    for(const dy of [-.59,.59])for(const dz of [-.75,.75]){
      const point=new Vector3(screen.x-.021,screen.y+dy,screen.z+dz).project(lens);
      const x=w*(1+point.x)/2,y=h*(1-point.y)/2;
      assert.ok(x>0&&x<w&&y<h&&(y>56||x>100&&x<w-100),JSON.stringify({mode,w,h,x,y}));
    }
  }
}
// The 3D fixture turns sideways in this room. Test the bearing from both
// sides of the visitor stop, in world coordinates, not DOM rectangles.
const rack=labPlan.mounted.find(b=>b.frame.id==='labPlate');
function atRack(a,h,b){
  const [x,z]=labFloor.world(...rack.frame.world(a,b));
  return {x,y:(rack.level+h)*labFloor.scale,z};
}
for(const from of [atRack(-.65,1.6,3.45),atRack(.65,1.6,3.45)]){
  for(const {mode,x} of plateSlots){
    for(const [dx,h,b] of [[0,2.44,plateDepth.face],[0,1.37,plateDepth.sign],
        [-.118,1.018,plateDepth.strip],[.49,.892,plateDepth.cap]]){
      assert.equal(plateHit(from,atRack(x+dx,h,b)),mode);
    }
  }
  for(const miss of [[0,0,0],[3,1.4,0],[0,3.8,0],[0,1.4,6]])assert.equal(plateHit(from,atRack(...miss)),null);
}
for(const [i,{cases}] of labs.entries()){
  const y=i*R;
  for(const gate of labGates){
    assert.ok(inside(-labWall,gate,y));
    for(const d of [-1,1])assert.ok(!inside(-labWall,gate+d*(jamb-.08),y));
  }
  for(const d of [-1,1]){
    assert.ok(!inside(d*labWall,-5.99,y));
    assert.ok(!inside(d*8.331,labBack,y));
    assert.ok(inside(d*labPort,labBack,y));
    assert.equal(inside(d*labPort,labNorth,y),d<0&&labRuns[i].active);
    assert.ok(!inside(d*labPort,labRuns[i].back,y));
    for(const z of [-1.93,-8.615]){
      assert.ok(!inside(d*labEdge,z,y));
      if(d<0||(i===1)===(z<-5)){
        assert.ok(inside((labEdge-.67)*d,z,y));
        assert.ok(inside((labEdge-2.44)*d,z,y));
      }
    }
  }
  for(const [,u,v] of cases)assert.ok(!inside(u,v,y));
  for(const rear of [true,false]){
    const z=rear?H.backGate:H.frontGate;
    assert.equal(inside(labWall,z,y),rear===(i===1));
    for(const d of [-1,1])assert.ok(!inside(labWall,z+d*(H.opening-.07),y));
  }
  assert.equal(inside(0,-.05,y),i===0);
}
for(const d of [-1,1])assert.ok(!inside(d*1.28,-5.23));
function move(target,route=walk){
  const nodes=pathTo(p,route,target,advance);
  assert.ok(nodes?.length,target[0]);
  for(const [x,z,y=0] of nodes){
    const from={...p},n=Math.ceil(Math.hypot(x-p.x,z-p.z)/.037);
    for(let k=1;k<=n;k++){
      const tx=from.x+(x-from.x)*k/n,tz=from.z+(z-from.z)*k/n;
      const step=roomStep(p,tx,tz);
      assert.ok(step&&free(tx,tz,step.elevation),target[0]);
      Object.assign(p,step);
    }
    assert.ok(Math.abs(p.elevation-y)<.001);
  }
  p.yaw=target[3];
}
for(const [i,stop] of walk.stops.entries()){
  move(stop);
  assert.ok(walk.observations.get(stop[0]));
  assert.equal(labZone(p).id,wings[i]);
  assert.equal(labDevice(p)?.[0],controlsAt[i]);
  if(controlsAt[i])assert.notEqual(labDevice({...p,yaw:p.yaw+Math.PI})?.[0],controlsAt[i]);
}
assert.equal(roomStep(p,p.x,.14).room,'');
for(const stop of [...walk.stops].reverse())move(stop);
for(const {frame,level} of labPlan.mounted)assert.ok(!inside(...frame.position,level));
for(const [i,tour] of galleryTours().entries()){
  const [x,z]=labFloor.world(labPort,labBack-1.01);
  Object.assign(p,{x,z,elevation:i*R});
  assert.ok(tour.near(p));
  for(const stop of tour.stops)move(stop,tour);
  assert.ok(!tour.near(p));
}
for(const [i,x] of H.flights.entries()){
  for(let j=0;j<H.steps;j++){
    const z=(i?H.back:H.front)+(i?1:-1)*(j+.5)*(H.front-H.back)/H.steps;
    const h=R*(i+(j+1)/H.steps);
    assert.ok(inside(x,z,h));
    assert.ok(!inside(x,z,h+.01));
    for(const d of [-1,1])assert.ok(!inside(x+d*H.width/2,z,h));
  }
}

const spare=[...labPlan.byId].filter(([,v])=>!v.spec);
assert.equal(spare.length,0);
// Check legacy mounts with a test-only installation. No unoccupied mount ships.
const trial=labPlan.zones.map((zone,i)=>i===0?{...zone,bays:[...zone.bays,['tray',-8.06,0,-9.956,0]]}:zone);
const extension=fitInterior(trial,{tray:{
  body:[-.471,.471,-.15,.15],reach:[-.481,.481,.16,1.83],view:[0,1.61,0,0],
  caption:'test',note:'test',action:['sample','on','off'],load:async()=>()=>{}
}},{lookAt:true});
const [,x,z,yaw]=extension.stops[0];
assert.equal(extension.at({x,z,yaw})[0],'sample');
assert.ok(!labPlan.at({x,z,yaw}));
assert.equal(labPlan.stops.length,6);

const interior=await room(id),parts=[];
for(const _ of interior.build(parts)){}
const group=batchMeshes(parts),usage=sceneBytes(group);
assert.ok(usage.total<=limits.resident);
const behind=group.children.filter(m=>m.userData.deskDirection);
assert.ok(behind.length>=4&&behind.every(m=>m.visible));
const deskParts=buildSlitParts('double',[[.42,.49]]);
const readout=[...group.children,...deskParts.children].filter(m=>m.userData.slitPanel);
assert.ok(readout.some(m=>m.parent===group)&&readout.some(m=>m.parent===deskParts));
const untouched=group.children.filter(m=>!m.userData.deskDirection).map(m=>[m,m.visible]);
for(const active of [true,false]){
  turnPanel(group,deskParts,Number(active),active);
  assert.ok(behind.every(m=>m.visible===!active));
  assert.ok(untouched.every(([m,visible])=>m.visible===visible));
  assert.ok(readout.every(m=>m.matrix.equals(readout[0].matrix)));
  assert.equal(readout[0].matrix.elements[0]===1,!active);
}
disposeBlock(deskParts);
const controls=createEquipment(p,null,()=>{},interior.fixtureAt);
group.traverse(mesh=>controls.register(mesh));
move(walk.stops[3]);
const channel='labGraph',variants=group.children.filter(m=>m.userData.channel===channel);
assert.ok(variants.length>0);
controls.sync(true,false);
for(const on of [false,true,false]){
  if(controls.active(channel)!==on)controls.use();
  controls.apply();
  assert.equal(controls.active(channel),on);
  assert.ok(variants.every(m=>m.visible===(m.userData.active===on)));
}

// Read the actual segment heights, not the text equivalent.
const row=(layer,wall)=>group.children.find(m=>m.userData.readout===layer&&m.userData.wall===wall);
const bit=(mesh,i)=>{
  const a=mesh.geometry.attributes.position;
  return a.getY(4*i+2)-a.getY(4*i);
};
const digit=(mesh,d)=>Array.from({length:7},(_,i)=>+(bit(mesh,d*7+i)>.02))
  .reduce((out,b,i)=>out|(b<<i),0);
const plots=row('plot',false),note=row('memory',true),current=row('totals',true),consoleRow=row('totals',false);
function show(session,extra={}){
  interior.present(group,{session,...extra});
  const visible=group.children.filter(m=>m.visible&&m.userData.plate);
  assert.deepEqual([...new Set(visible.map(m=>m.userData.plate))],[session?.mode||'double']);
}
show(null);
// Check the live face geometry, independently of the overlay text.
const needle=name=>group.children.find(m=>m.userData.lineNeedle===name).geometry.attributes.position;
const tip=name=>[...needle(name).array];
const initial=tip('current');
assert.equal(initial.length,12);
lineBench.adjust(200,false);show(null);
assert.notDeepEqual(tip('current'),initial);
const lowHeat=tip('heat'),amps=tip('current');
lineBench.adjust(200,true);show(null);
assert.notDeepEqual(tip('heat'),lowHeat);
assert.deepEqual(tip('current'),amps);
lineBench.adjust(100,false);show(null);
assert.deepEqual(tip('current'),initial);

assert.equal(digit(note,0),64);
assert.equal(digit(current,3),63);
assert.equal(bit(plots,0),0);
const experiments=Object.fromEntries(labKeys.map(key=>[key,{hits:[]}]));
const session={experiments,mode:'marked'};
experiments.single.hits=[[0,.5],[1,0],[1,1]];
experiments.marked.hits=[[.27,.5]];
show(session);
assert.equal(countColumns(session,true).peak,0);
assert.equal(digit(current,3),79);
assert.equal(digit(consoleRow,11),6);
assert.equal(digit(current,0),0);
assert.equal(digit(consoleRow,7),63);
assert.ok(Math.abs(bit(plots,0)-.562)<1e-6);
assert.ok(Math.abs(bit(plots,columns-1)-.281)<1e-6);
experiments.double.hits=[[.5,.7]];
const prefix=countColumns(session,true);
assert.ok(prefix.data.every(row=>row.reduce((a,b)=>a+b)===1));
assert.equal(prefix.data[0][columns-1],1);
show(session,{equal:true,note:[3,0,1]});
assert.equal(bit(plots,0),0);
assert.equal(digit(current,7),6);
assert.equal(digit(note,7),63);
assert.equal(digit(note,11),6);
assert.equal(sceneBytes(group).total,usage.total);
const version=plots.geometry.attributes.position.version;
const opts={equal:true,note:[3,0,1]};
show(session,opts);show(session,opts);
assert.equal(plots.geometry.attributes.position.version,version+1);
show(session,{visitor:enterRoom(id)});
assert.ok(!current.visible&&!note.visible&&consoleRow.visible);
session.mode='single';
for(const key of labKeys)experiments[key].hits=Array(5000).fill([.5,.5]);
show(session);
assert.ok(current.visible&&note.visible);
assert.equal(digit(current,0),109);
assert.equal(digit(current,1),63);
assert.equal(sceneBytes(group).total,usage.total);
const detector=buildSlitParts('marked',[],null,{rows:labKeys.map(k=>experiments[k].hits)});
const largest=sceneBytes([group,detector]);
assert.ok(largest.total<limits.resident);
disposeBlock(detector);
disposeBlock(group,controls);
assert.equal(group.children.length,0);
console.log('OK lab, 3 floors, 48 treads, 6 additional exhibits, 7 instrument stops both ways, no spare mounts, 0/1/prefix/5000, local geometry bytes',usage.total,largest.total);
