// A few boundary inputs and measured paths. No writes to the learning store.
import assert from 'node:assert/strict';
import * as T from '../../vendor/three.module.js';
import {driveSeal,challenges,fireSeals} from '../../city/challenge-labels.js';
import {shuttleEnvelope,shuttlePose,shuttleLength} from '../../city/shuttle.js?v=city-shuttle-1';
import {fire} from '../../city/architecture/sites.js';
import {fireEngine} from '../../city/architecture/fire-engine.js';
import {poseOf,pullOut,vehicleAt,waterPoints,doorwayOccupied,rollDoors} from '../../city/architecture/fire-plan.js';
import {fixtureAt} from '../../city/architecture/equipment.js';
import {walks,pathTo} from '../../city/architecture/visits.js';
import {streetStep} from '../../city/walk.js';
import {sceneBytes} from '../../city/architecture/resources.js';
import {course as p,unit,position,contact,practice} from '../../city/play/drive-motion.js';
import {driveView} from '../../city/play/drive-view.js';

const close=(a,b,e=1e-7)=>assert.ok(Math.abs(a-b)<e,[a,b]);
assert.deepEqual(challenges.filter(s=>s.id==='fire-drive'),[driveSeal]);
assert.equal(fireSeals.length,3);
const bus=shuttlePose(1,shuttleLength(1));
assert.ok(p.east+p.length+p.post+.38<bus.x-shuttleEnvelope.halfLength);
const {x,z}=unit,original={...poseOf(unit)};
const walk=walks.find(w=>w.id===driveSeal.place);
const [,u,v,yaw,pitch]=walk.stops[2],seat={x:u,z:v,yaw,elevation:0};
assert.deepEqual(fixtureAt(seat),['studyDrive','開水箱車']);
assert.equal(fixtureAt({...seat,yaw:yaw+Math.PI})[0],'studyIntake');
assert.notEqual(fixtureAt({...seat,elevation:3.78})?.[0],'studyDrive');
assert.notEqual(fixtureAt({...seat,z:38.2})?.[0],'studyDrive');
for(const open of [1,0]){
  // From a search or passport link, a diagonal used to just catch the
  // jamb at (-25.17,37.40). Check intermediate positions away from the
  // graph's normal sample points. Retain access through the pedestrian door.
  rollDoors.set(unit.id,open);
  let [x,z]=fire.pose(fire.entrances[driveSeal.place]);
  const path=pathTo({x,z,elevation:0},walk,walk.stops[2],streetStep);
  assert.ok(path.length>1);
  for(const [a,b] of path){
    const n=Math.ceil(Math.hypot(a-x,b-z)/.008);
    for(let j=n;j>0;j--){
      const tx=x+(a-x)/j,tz=z+(b-z)/j;
      assert.equal(streetStep(x,z,0,tx,tz),0,[x,z,tx,tz]);
      x=tx;z=tz;
    }
  }
  close(x,u);close(z,v);
}
rollDoors.set(unit.id,1);
// The clearance for the direct link must not send the original guided
// visitor back out of the ladder bay before reaching the rescue tools.
const [,bayX,bayZ]=walk.stops[8];
const tools=pathTo({x:bayX,z:bayZ,elevation:0},walk,walk.stops[9],streetStep);
assert.ok(tools.length && tools.every(([,z])=>z<fire.front));
assert.equal(contact({x:waterPoints[0][0],z:waterPoints[0][1]+1.04,yaw:Math.PI/2}),'hydrant');
for(const side of [1,-1]){
  for(const t of [-1,0,.5,1,1.5]){
    const d=t<=0?(t+1)*p.axle:p.axle+Math.min(t,1)*p.arc+Math.max(t-1,0)*2.94;
    const a=position(d,side,p.axle),b=pullOut(unit,t,side);
    for(const k of ['x','z','yaw'])close(a[k],b[k]);
    assert.equal(contact(a),undefined);
    assert.ok(vehicleAt(unit,a.x,a.z,0,a));
  }
  for(const delta of [-p.zone,0,p.zone]){
    const at=p.axle+delta;
    for(const d of [0,.61,p.arc/2,p.arc-.01,p.arc,p.arc+3]){
      const q=position(at+d,side,at);
      assert.equal(contact(q),undefined);
      if(d>=p.arc)continue;
      for(const advance of [0,p.base]){
        const a=side*p.track,b=advance-p.rear;
        const dx=q.x+a*Math.cos(q.yaw)+b*Math.sin(q.yaw)-x-side*p.radius;
        const dz=q.z-a*Math.sin(q.yaw)+b*Math.cos(q.yaw)-p.line-delta;
        close(Math.hypot(dx,dz),advance?p.front:p.back);
      }
    }
  }
}
assert.equal(p.difference.toFixed(1),'1.0');
function drive(side,offset,stop,dt=.05,reaction=.33){
  const g=practice(0),{s}=g;
  g.action('left');g.advance(3);assert.equal(s.d,0);
  g.action('go');g.action('go');g.advance(.54);assert.equal(s.d,0);
  assert.equal(s.leg,'opening');
  g.advance(.8);assert.equal(s.leg,'ready');
  g.action('go');g.advance(.7);
  s.paused=true;
  const snap={...s};g.action('right');g.advance(4);assert.deepEqual(s,snap);
  s.paused=false;
  g.action('brake');g.advance(1.2);assert.equal(s.speed,0);assert.equal(s.leg,'run');
  g.action('go');
  let delay=0;
  for(let i=0;i<30/dt&&s.leg==='run';i++){
    if(side&&!s.side&&s.d>=p.axle+offset)g.action(side);
    if(stop&&g.cue()&&(delay+=dt)>=reaction)g.action('brake');
    g.advance(dt);
    assert.equal(contact(g.pose()),undefined);
  }
  if(s.leg==='miss')return s.reason;
  assert.equal(s.leg,'done');
  assert.equal(s.speed,0);
  assert.ok(Math.abs(g.remaining())<1.08);
  close(g.pose().yaw,side==='left'?Math.PI/2:-Math.PI/2);
  close(g.pose(0).x,x);close(g.pose(0).z,z);
  g.reset();
  assert.equal(s.leg,'locked');
  assert.equal(s.d,0);
  return 'parked';
}
assert.equal(contact(position(.94,-1,0)),undefined);
assert.equal(contact(position(1.06,-1,0)),'bay');
assert.equal(drive('left',-2,true),'door');
assert.equal(drive('right',.68,true),'kerb');
assert.equal(drive('',0,false),'kerb');
assert.equal(drive('left',0,false),'past');
assert.equal(drive('left',-.312,true,.1),'parked');
assert.equal(drive('right',.273,true,1/30),'parked');
// Real touch input on the CPU fallback arrived 1.11 s after the cue.
assert.equal(drive('right',0,true,.1,1.5),'parked');
assert.equal(drive('left',0,true,1/30,2.6),'past');

function resources(gpu,refuse){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(68,390/844,.08,300);
  const rig=fireEngine(unit);
  scene.add(rig.root);
  camera.position.set(u,1.76,v);camera.rotation.set(pitch,yaw,0,'YXZ');
  const home=rig.root.position.clone(),start=rig.eye.getWorldPosition(new T.Vector3());
  const canvas={clientWidth:390,clientHeight:844};
  const draw=[],released=new Set(),resources=new Set();
  let ratio=1.5,active=0,bytes=0,gate=0;
  const renderer={isWebGLRenderer:gpu,shadowMap:{autoUpdate:true,enabled:true},
    getPixelRatio:()=>ratio,setPixelRatio:n=>{ratio=n;},
    setDynamic(items){active=items.length;},setSize(){},
    render(scene,c){
      scene.updateMatrixWorld(true);
      assert.ok(c.projectionMatrix.elements.every(Number.isFinite));
      assert.ok(c.position.toArray().every(Number.isFinite));
      draw.push(c.position.clone());
    }};
  const g=practice(0);
  rollDoors.set(unit.id,0);
  function account(field,software,tmp,key){
    assert.equal(key,'drive');
    if(!field){bytes=0;return;}
    const stats=sceneBytes(field);
    bytes=(software?stats.cpu:stats.total)+tmp;
    assert.ok(bytes>0&&bytes<1024*1024);
    console.log(gpu?'WebGL':'CPU',bytes,'additional practice bytes including scratch');
    field.traverse(m=>{
      if(!m.isMesh)return;
      for(const r of [m.geometry,m.material,m.material.map]){
        if(!r||r.userData.shared||resources.has(r))continue;
        resources.add(r);r.addEventListener('dispose',()=>released.add(r));
      }
    });
    if(refuse)throw new RangeError('quota');
  }
  const make=()=>driveView({canvas,scene,camera,rig,renderer,apply:()=>{gate++;}},g,account,false);
  if(refuse)assert.throws(make,/quota/);
  else{
    const v=make();
    v.transition(.3);v.transition(1);v.resize();
    assert.equal(active>0,!gpu);
    g.action('go');g.advance(1.3);v.render(.1,0,false);
    assert.equal(rollDoors.get(unit.id),1);
    assert.ok(gate);
    g.action('go');
    g.advance(2.65);v.render(.1,0,true);
    assert.ok(doorwayOccupied(unit));
    const moving=poseOf(unit);
    assert.ok(vehicleAt(unit,moving.x,moving.z));
    assert.ok(!vehicleAt(unit,x,z));
    g.action('left');g.advance(.1);v.render(.1,0,true);
    assert.ok(rig.hubs.filter(h=>h.steers).every(h=>h.knuckle.rotation.y>0));
    assert.ok(rig.hubs.every(h=>h.hub.rotation.x>0));
    const rew=v.rewind();
    rew.draw(rew.duration);assert.equal(rollDoors.get(unit.id),0);
    assert.ok(rig.root.position.equals(home));
    assert.ok(draw.length>5);v.restore();
  }
  assert.ok(resources.size&&released.size===resources.size);
  assert.deepEqual(scene.children,[rig.root]);
  assert.equal(active+bytes,0);assert.equal(ratio,1.5);
  assert.equal(renderer.shadowMap.enabled,true);
  assert.equal(renderer.shadowMap.autoUpdate,true);
  assert.deepEqual(poseOf(unit),original);assert.equal(rollDoors.get(unit.id),0);
  assert.equal(rig.beacon.visible,false);
  assert.ok(rig.eye.getWorldPosition(new T.Vector3()).equals(start));
  for(const h of rig.hubs){close(h.knuckle.rotation.y,0);close(h.hub.rotation.x,0);}
}
resources(true,false);resources(false,false);resources(true,true);
rollDoors.set(unit.id,1);
console.log('PASS water tender, bay/door clearance, both bends, wheel paths, brakes, early/late steering, return, disposal and refusal');
