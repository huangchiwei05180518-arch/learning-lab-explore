import assert from 'node:assert/strict';
import * as T from '../../vendor/three.module.js';
import {districtById,districtAt} from '../../city/districts.js';
import {skiSeal,challenges} from '../../city/challenge-labels.js';
import {eyeHeight,walkingHeight,habitatTrails} from '../../city/terrain.js';
import {sceneBytes} from '../../city/architecture/resources.js';
import {downhill,piste,stopLength} from '../../city/play/downhill.js';
import {skiView} from '../../city/play/ski-view.js';

const eq=(x,y,tol=1e-7)=>assert.ok(Math.abs(x-y)<=tol,[x,y]);
const {entry}=districtById.get(skiSeal.place);
assert.equal(districtAt(...entry.slice(0,2)).id,skiSeal.place);
assert.deepEqual(challenges.filter(s=>s.id==='sport-ski'),[skiSeal]);
const sites=[...districtById.values()].map(s=>[s.id,s.x,s.z,...s.entry]);
const track=piste({districtById,walkingHeight});
const gapToTrail=([x,z])=>Math.min(...habitatTrails.flatMap(line=>line.slice(1).map(([u,v],j)=>{
  const [a,b]=line[j],dx=u-a,dz=v-b;
  const f=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
  return Math.hypot(x-a-dx*f,z-b-dz*f);
})));
assert.ok(track.length>39&&track.length<41);
for(const d of [0,...track.gates.map(g=>g.d),...track.green,track.length]){
  assert.ok(track.angle(d)>0&&track.angle(d)<.55);
  for(const x of [-4,0,4]){
    assert.ok(track.height(d)-track.ground(x,d)>.28);
    assert.ok(gapToTrail(track.at(x,d))>1.3);
  }
}
eq(stopLength(6),4*stopLength(3));
function exercise({low=false,mode='normal',hz=30}={}){
  let count=0,at=0,last=-1,limit=0;
  const game=downhill(track,()=>count++),s=game.s;
  game.ready(low);
  game.brake();game.steer(1);game.advance(.15);
  assert.equal(s.d,0);assert.equal(s.brake,null);assert.equal(s.aim,0);
  game.start();
  while(s.phase==='run'){
    if(last!==s.passed){last=s.passed;at=s.time;}
    const next=track.gates[last];
    if(next&&mode!=='skip'&&s.time-at>.31)game.steer(next.x);
    if(mode==='early'||(!next&&mode==='normal'&&game.predicted()>track.green[0]+1.6)){
      game.brake();
      const first=s.brake;
      game.advance(.012);game.brake();assert.equal(s.brake,first);
    }
    game.advance(1/hz);
    assert.ok(++limit<30*hz);
    assert.ok(Math.abs(s.x)<3.52);
  }
  const result=structuredClone(s);
  game.start();game.advance(.08);game.steer(-1);game.brake();
  assert.deepEqual(s,result);
  assert.equal(count,mode==='normal'?1:0);
  eq(s.stopped.distance,stopLength(s.stopped.speed),.0002);
  assert.ok(s.d+.96<track.length+7.35);
  assert.ok(s.d-5.08<track.arch-2.15);
  if(mode==='normal'){
    assert.equal(s.passed,3);
    assert.equal(s.phase,'done');
    assert.ok(s.d>=track.green[0]&&s.d<=track.green[1]);
  }else{
    assert.equal(s.phase,'miss');
    assert.equal(s.reason,mode==='skip'?'gate':mode);
  }
  console.log(mode,low?'tuck':'normal',hz,'Hz',s.passed,'gates',s.stopped);
  game.ready();
  assert.equal(s.brake,null);assert.equal(s.d,0);assert.equal(s.passed,0);
  return result.stopped;
}
const base=exercise();
const tuck=exercise({low:true,hz:60});
assert.ok(tuck.distance>base.distance&&tuck.speed>base.speed);
eq(exercise({hz:12}).distance,base.distance,.32);
exercise({mode:'early'});exercise({mode:'skip'});exercise({mode:'late',low:true});

// Render lifecycle without a WebGL context. Check account and release
// for the active rig, a partial exit and a rejected memory reservation.
function lifetime({gpu=true,partial=false,refuse=false}={}){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(72,390/844,.08,300);
  const [x,z,yaw,pitch]=entry;
  camera.position.set(x,walkingHeight(x,z)+eyeHeight,z);
  camera.rotation.set(pitch,yaw,0,'YXZ');
  const first=camera.clone(),canvas={clientWidth:390,clientHeight:844};
  scene.fog=new T.FogExp2(0xcadbd2,.006);
  const fog=scene.fog.clone();
  let scale=2,peak=0,draws=0,active=0,expected=0,disposed=0;
  const renderer={isWebGLRenderer:gpu,shadowMap:{autoUpdate:true,enabled:true},
    getPixelRatio:()=>scale,setPixelRatio:n=>{scale=n;},setSize(){},setDynamic(q){active=q.length;},
    render(scene,c){
      scene.updateMatrixWorld(true);
      assert.ok(c.projectionMatrix.elements.every(Number.isFinite));
      assert.ok(c.position.toArray().every(Number.isFinite));
      const {x,y,z}=c.position;
      assert.ok(y>walkingHeight(x,z)+.65);
      draws++;
    }};
  const host={scene,camera,canvas,renderer};
  const game=downhill(track,()=>{});
  function account(group,cpu,tmp,region){
    assert.equal(region,'ski');
    if(!group){peak=0;return;}
    const measure=sceneBytes(group);
    peak=(cpu?measure.cpu:measure.total)+tmp;
    assert.ok(peak>0&&peak<2*1024*1024);
    console.log('Snow and rig',cpu?'CPU':'GPU',peak,'bytes');
    const resources=new Set();
    group.traverse(m=>{
      if(!m.isMesh)return;
      for(const r of [m.geometry,m.material,m.isInstancedMesh&&m]){
        if(!r||resources.has(r))continue;
        resources.add(r);expected++;
        r.addEventListener('dispose',()=>disposed++);
      }
    });
    if(refuse)throw new RangeError('test reservation');
  }
  const make=()=>skiView(host,track,game.s,account,false);
  if(refuse)assert.throws(make,/test reservation/);
  else{
    const v=make();
    v.transition(.42);
    if(!partial){
      v.transition(1);v.resize();
      while(!v.position(.08)){}
      assert.ok(!gpu?active>0:!renderer.shadowMap.autoUpdate);
      game.start();game.steer(-1.83);
      for(let i=0;i<8;i++){game.advance(.08);v.render(true);}
    }
    for(const t of [.3,.16,.05,0])v.transition(t,true);
    eq(camera.position.distanceTo(first.position),0);
    assert.ok(draws>=5);
    v.restore();
  }
  assert.ok(scene.fog.color.equals(fog.color));
  eq(scene.fog.density,fog.density);
  assert.equal(disposed,expected);assert.equal(scene.children.length,0);
  assert.equal(active,0);assert.equal(scale,2);assert.equal(peak,0);assert.ok(renderer.shadowMap.autoUpdate&&renderer.shadowMap.enabled);
}
lifetime();lifetime({gpu:false});lifetime({partial:true});lifetime({refuse:true});
assert.deepEqual(sites,[...districtById.values()].map(s=>[s.id,s.x,s.z,...s.entry]));
console.log('PASS alpine placement, turn and brake controls, release and original habitat');
