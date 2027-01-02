import assert from 'node:assert/strict';
import * as T from '../../vendor/three.module.js';
import {districtById,districtAt} from '../../city/districts.js';
import {droneSeal,challenges} from '../../city/challenge-labels.js';
import {eyeHeight,walkingHeight,habitatTrails,coastline,seaLevel,riverX,riverWidth} from '../../city/terrain.js';
import {sceneBytes} from '../../city/architecture/resources.js';
import {survey,pilot,lens} from '../../city/play/drone-flight.js';
import {droneView} from '../../city/play/drone-view.js';

const eq=(x,y,tol=1e-7)=>assert.ok(Math.abs(x-y)<=tol,[x,y]);
const {entry}=districtById.get(droneSeal.place);
assert.equal(districtAt(...entry.slice(0,2)).id,droneSeal.place);
assert.deepEqual(challenges.filter(s=>s.id==='pilot-drone'),[droneSeal]);
const sites=[...districtById.values()].map(s=>[s.id,s.x,s.z,...s.entry]);
const site=districtById.get(droneSeal.place);
const area=survey({site,coastline,seaLevel});
const gapToTrail=([x,z])=>Math.min(...habitatTrails.flatMap(line=>line.slice(1).map(([u,v],j)=>{
  const [a,b]=line[j],dx=u-a,dz=v-b;
  const f=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
  return Math.hypot(x-a-dx*f,z-b-dz*f);
})));

const {x,z,home,xmin,xmax,zmin,zmax}=area;
for(const [u,v]of [[xmin,zmin],[xmax,zmax],[xmin,zmax],[home.x,home.z], [0,0]]){
  assert.ok(x+u-coastline(z+v)>5);
  assert.ok(gapToTrail([x+u,z+v])>5);
}
// The original water strip ends at the sea, not the river's centreline.
for(let i=33;i<=36;i++)assert.ok(Math.hypot(x+home.x-riverX(i),z+home.z-i)>riverWidth(i)+1.6);
for(const [w,h]of [[320,568],[390,844],[1280,900],[568,320],[280,390]]){
  const {edge,fov}=lens(w,h);
  assert.ok(edge<=w&&edge<h-152);
  for(const d of [3,6]){
    const width=2*d*Math.tan(Math.PI*fov/360)*edge/h;
    eq(width,d);
    const inside=width/2>area.other.x+.434;
    assert.equal(inside,d===6);
    if(!inside)assert.ok(width/2<area.other.x-.434);
  }
}

function exercise(reduced,dt){
  const shots=[];
  let completed=0,blocked=true;
  const g=pilot(area,i=>{if(blocked)return false;shots.push([i,g.s.h,g.s.x,g.s.z]);return true;},
                ()=>completed++,reduced);
  const {s,action}=g;
  function fly(time,x=0,z=0){for(let t=0;t<time;t+=dt)g.advance(dt,x,z);}
  assert.equal(action(),'lift');fly(.5);
  assert.equal(action(),'');assert.ok(s.h>0&&s.h<3);
  fly(1.3);
  assert.equal(action(),'away');
  g.point(-99,99);
  fly(3);eq(s.x,xmin,.12);eq(s.z,zmax,.12);
  fly(.4,-1,1);assert.ok(s.border);eq(s.x,xmin);eq(s.z,zmax);
  g.point(0,0);fly(5);
  assert.ok(s.locked&&s.down);
  g.rise(true);fly(2);assert.equal(action(),'height');
  g.rise(false);assert.equal(action(),'hold');fly(2);
  g.look(false);fly(1);
  assert.equal(action(),'look');fly(1);
  assert.equal(action(),'retry');
  assert.equal(s.photos,0);assert.equal(completed,0);
  blocked=false;
  assert.equal(action(),'first');assert.equal(action(),'height');
  g.rise(true);fly(2,1,0);
  assert.equal(action(),'away');
  g.point(0,0);fly(4);assert.equal(action(),'second');
  assert.deepEqual(shots,[[0,3,0,0],[1,6,0,0]]);
  assert.equal(completed,0);assert.equal(action(),'return');
  assert.equal(action(),'away');
  g.point(home.x,home.z);fly(5);
  assert.equal(action(),'height');g.rise(false);fly(2);g.look(true);fly(1);
  assert.equal(action(),'land');fly(1);assert.equal(completed,0);
  fly(2);assert.equal(s.phase,'done');assert.equal(completed,1);
  assert.equal(action(),'lift');assert.equal(s.photos,0);assert.equal(s.h,0);
}
exercise(false,1/30);exercise(true,.1);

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
    getPixelRatio:()=>scale,setPixelRatio:n=>{scale=n;},setSize(w,h){canvas.width=w*scale;canvas.height=h*scale;},setDynamic(q){active=q.length;},
    render(scene,c){
      scene.updateMatrixWorld(true);
      assert.ok(c.projectionMatrix.elements.every(Number.isFinite));
      assert.ok(c.position.toArray().every(Number.isFinite));
      const {x,y,z}=c.position;
      assert.ok(y>walkingHeight(x,z)+.54);
      draws++;
    }};
  const host={scene,camera,canvas,renderer,coastline};
  const game=pilot(area,()=>true,()=>{});
  const crop=[];
  const prints=[0,1].map(()=>({getContext:()=>({drawImage:(...args)=>crop.push(args)})}));
  function account(group,cpu,tmp,region){
    assert.equal(region,'drone');
    if(!group){peak=0;return;}
    const measure=sceneBytes(group);
    peak=(cpu?measure.cpu:measure.total)+tmp;
    assert.ok(peak>0&&peak<5*1024*1024);
    console.log('Sea, camera and aircraft',cpu?'CPU':'GPU',peak,'bytes');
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
  const make=()=>droneView(host,area,game,account,false,prints);
  if(refuse)assert.throws(make,/test reservation/);
  else{
    const v=make();
    v.transition(.42);
    if(!partial){
      v.transition(1);v.resize();
      while(!v.position(.08)){}
      assert.ok(!gpu?active>0:!renderer.shadowMap.autoUpdate);
      assert.equal(v.capture(0),false);
      const advance=seconds=>{
        for(let n=0;n<seconds*16;n++){game.advance(1/16);v.render(1/16);}
      };
      game.action();advance(2);
      const aim=v.aim();
      v.destination(aim.x,aim.y);
      advance(5);
      assert.ok(game.s.locked);
      for(const i of [0,1]){
        if(i){game.rise(true);advance(2);}
        assert.ok(v.capture(i));
        const [source,dx,dy,w,h,,,dw,dh]=crop[i];
        assert.equal(source,canvas);assert.equal(dw,204);assert.equal(dh,204);
        eq(dx*2+w,canvas.width);eq(dy*2+h,canvas.height);eq(w,h);
        eq(camera.position.y,area.plane+3*(1+i));
        eq(camera.position.x,area.x);eq(camera.position.z,area.z);
        game.action();
      }
    }
    for(const t of [.3,.16,.05,0])v.transition(t,true);
    eq(camera.position.distanceTo(first.position),0);
    assert.ok(draws>=5);
    v.restore();
  }
  assert.ok(prints.every(p=>!p.width&&!p.height));
  assert.ok(scene.fog.color.equals(fog.color));
  eq(scene.fog.density,fog.density);
  assert.equal(disposed,expected);assert.equal(scene.children.length,0);
  assert.equal(active,0);assert.equal(scale,2);assert.equal(peak,0);assert.ok(renderer.shadowMap.autoUpdate&&renderer.shadowMap.enabled);
}
lifetime();lifetime({gpu:false});lifetime({partial:true});lifetime({refuse:true});
assert.deepEqual(sites,[...districtById.values()].map(s=>[s.id,s.x,s.z,...s.entry]));
console.log('PASS same lens and mark at both heights, boundaries, shutter failures, route and resource lifetime');
