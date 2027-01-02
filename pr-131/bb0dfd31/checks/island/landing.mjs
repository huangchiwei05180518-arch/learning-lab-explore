// Keep the original rig stationary in the site data. Move its existing
// Object3D only during the landing lesson, and restore on *every* exit.
import assert from 'node:assert/strict';
import * as T from '../../vendor/three.module.js';
import {vehicles,section} from '../../city/airport-landside.js';
import {airfield} from '../../city/architecture/sites.js';
import {build} from '../../city/architecture/terminal.js';
import {sceneBytes,disposeBlock} from '../../city/architecture/resources.js';
import {approach,strip,drift,bearing} from '../../city/play/approach.js';
import {landingView} from '../../city/play/landing-view.js';
import {eyeHeight} from '../../city/terrain.js';

const eq=(x,y,epsilon=1e-7)=>assert.ok(Math.abs(x-y)<=epsilon,[x,y]);
const data={...vehicles.plane};
const poses=structuredClone(section.views);
function sample({wind=1.4,steps=-2,lift=8.5,delay=0,rate=30,reason=''}) {
  let stamped=0;
  const game=approach(()=>stamped++),s=game.s;
  game.lineUp(wind);
  game.advance(1);game.turn(2);game.lift();
  assert.equal(s.phase,'ready');assert.equal(s.trim,0);assert.equal(s.flare,null);
  game.start();
  game.advance(delay);game.turn(steps);
  if(lift!==null){
    game.advance(lift-delay);game.lift();
    const first=s.flare;
    game.advance(.01);game.lift();assert.equal(s.flare,first);
  }
  for(let i=0;s.phase==='final'&&i<rate*18;i++)game.advance(1/rate);
  assert.equal(stamped,0);
  assert.equal(s.reason,reason);
  assert.equal(s.phase,reason?'miss':'roll');
  const landing={...s.result};
  if(!reason){
    assert.ok(Math.abs(landing.x)+strip.wheel<=strip.width/2-strip.inset);
    assert.ok(landing.d>=strip.last&&landing.d<=strip.first);
    assert.ok(landing.sink<=strip.maxSink);
    assert.ok(Math.abs(landing.dx)<=1.8);
  }
  game.advance(20);game.advance(2);
  assert.equal(stamped,reason?0:1);
  if(!reason){
    assert.equal(s.phase,'done');
    for(const key of ['d','x','h','yaw','speed'])eq(s[key],0);
  }
  game.lineUp();
  assert.equal(s.result,null);assert.equal(s.time,0);assert.equal(s.flare,null);
  return landing;
}
const east=sample({}),west=sample({wind:-1.4,steps:2,rate:60});
eq(east.x,-west.x);eq(east.time,west.time);eq(east.d,west.d);
assert.ok(east.wind*east.time>strip.width&&Math.abs(east.x)<.7);
const hard=sample({wind:2.8,steps:-4,rate:22});
eq(drift(bearing(hard.wind),hard.wind),0);
assert.ok(Math.abs(hard.dx)<.02);
sample({steps:0,reason:'outside'});
sample({steps:8,wind:2.8,reason:'drift'});
sample({delay:3.3});
sample({delay:3.6,reason:'side'});
sample({lift:null,reason:'sink'});
sample({lift:2,reason:'long'});
sample({lift:(strip.height-strip.flareAt)/strip.sink});
sample({lift:(strip.height-strip.lastLift)/strip.sink});
sample({lift:9.8,reason:'late'});
console.log('Crosswind and flare samples OK. Mirror error',east.x+west.x,'strong-wind lateral speed',hard.dx);

const models=[];
for(const step of build(models)){ /* exhaust the normal block loader */ }
const scene=new T.Scene();
scene.fog=new T.FogExp2(0xb7deed,.025);
const local=airfield.place(new T.Group().add(...models));
scene.add(local);scene.updateMatrixWorld(true);
const plane=scene.getObjectByName('civil-aircraft'),origin=plane.position.clone();
const rotation=plane.quaternion.clone(),fog=scene.fog.clone();
const gates=local.children.filter(m=>m.userData.apronGate);
const gateY=gates.map(m=>m.position.y);
assert.equal(gates.length,2);
const buffers=new Map();
scene.traverse(m=>{
  if(m.isMesh&&m.geometry.index){
    const g=m.geometry;
    buffers.set(g,{src:g.index.array.slice(),range:{...g.drawRange}});
  }
});
const camera=new T.PerspectiveCamera(58,390/844,.08,420);
const [x,z,yaw,pitch]=airfield.pose(section.views[2]);
camera.position.set(x,eyeHeight,z);
camera.rotation.set(pitch,yaw,0,'YXZ');
const first=camera.clone(),canvas={clientWidth:390,clientHeight:844};
let scale=2,frames=0,owned=0,disposed=0;
const renderer={isWebGLRenderer:true,shadowMap:{autoUpdate:true},
  getPixelRatio:()=>scale,setPixelRatio:n=>{scale=n;},setSize(){},
  render(scene,c){
    scene.updateMatrixWorld(true);
    assert.ok(c.projectionMatrix.elements.every(Number.isFinite));
    assert.ok(c.position.toArray().every(Number.isFinite));
    frames++;
  }};
const host={scene,plane,canvas,renderer,camera};
function restored(){
  assert.deepEqual({...vehicles.plane},data);
  assert.deepEqual(section.views,poses);
  assert.deepEqual(plane.position,origin);assert.ok(plane.quaternion.equals(rotation));
  assert.deepEqual(gates.map(m=>m.position.y),gateY);
  assert.ok(scene.fog.color.equals(fog.color)&&fog.density===scene.fog.density);
  assert.deepEqual(local.children,models);
  assert.equal(scale,2);assert.ok(renderer.shadowMap.autoUpdate);
  for(const [g,{src,range}] of buffers){
    assert.deepEqual(g.index.array,src);
    assert.deepEqual(g.drawRange,range);
  }
  assert.equal(disposed,owned);
}
const game=approach(()=>{}),s=game.s;
let extra=0;
function account(group,cpu,tmp,region){
  assert.equal(region,'plane');
  extra=group?sceneBytes(group,cpu).total+tmp:0;
  if(group)group.traverse(m=>{
    if(!m.isMesh)return;
    assert.ok(m.userData.localGeometry);
    owned++;
    m.geometry.addEventListener('dispose',()=>disposed++);
  });
}
const view=landingView(host,s,account,false);
assert.ok(extra>0&&extra<2*1024*1024);
console.log('Training field + isolated terminal temporary peak',extra,'bytes');
view.transition(.4);view.transition(1);
for(let i=0;i<115&&!view.position(1/40);i++){}
assert.ok(plane.position.z>origin.z+320);
assert.ok([...buffers].some(([g,{src}])=>g.drawRange.count<src.length));
for(const m of gates)assert.ok(new T.Box3().setFromObject(m).max.y<0);
assert.deepEqual(vehicles.plane,data);
game.start();game.turn(-2);game.advance(8.5);game.lift();
for(const t of [.5,2,1,4,4,4]){
  game.advance(t);view.render();
  if(s.d>=6)for(const m of gates)assert.ok(new T.Box3().setFromObject(m).max.y<0);
}
assert.equal(s.phase,'done');
eq(plane.position.distanceTo(origin),0);
view.transition(.5,true);view.transition(0,true);
eq(camera.position.distanceTo(first.position),0);
view.restore();restored();assert.equal(extra,0);
// Interrupted turn into the approach, mid-air escape and budget failure.
for(const partial of [true,false]){
  game.lineUp();camera.copy(first);
  const retry=landingView(host,s,account,false);
  retry.transition(partial?.28:1);
  if(!partial){
    while(!retry.position(.05)){}
    game.start();game.turn(1);game.advance(2.5);
    retry.render();
  }
  assert.ok(retry.returnTime()>0);
  retry.transition(.08,true);retry.transition(0,true);
  retry.restore();restored();
}
assert.throws(()=>landingView(host,s,(group,...args)=>{
  account(group,...args);
  if(group)throw Error('budget refusal');
},false),/budget refusal/);
restored();
console.log('Restored',buffers.size,'terminal buffers,',disposed,'field geometries disposed,',frames,'pose checks');
disposeBlock(scene);
