import assert from 'node:assert/strict';
import {createJourney,heightAt,climbRate,timeAt,dip,EDGE,ORBIT,DOCK,WINDOW,READY,BOARD} from '../../city/flight/journey.js';
import {calculateSky,observerAt,equator} from '../../city/taiwan-sky.js';
import {rememberSky,skyReference} from '../../city/sky-frame.js';
import {build} from '../../city/architecture/spaceport.js';
import {spaceCentre} from '../../city/architecture/sites.js';
import {hardware} from '../../city/flight/hardware.js';
import {batchMeshes} from '../../city/world.js';
import {Vector3} from '../../vendor/three.module.js';
import {sceneBytes} from '../../city/architecture/resources.js';

function close(a,b,e=.001){
  assert.ok(Math.abs(a-b)<e,[a,b,e]);
}
for(let i=0;i<=5000;i++){
  const t=i/100,h=heightAt(t);
  assert.ok(h>=0&&h<=400);
  if(i)assert.ok(heightAt(t-.01)<h);
  close(timeAt(h),t,.00001);
  assert.ok(climbRate(t)>=0);
  close(climbRate(t),(heightAt(t+.00001)-heightAt(t-.00001))/.00002,.0001);
}
for(const t of [BOARD,READY,0,ORBIT,DOCK,WINDOW])assert.equal(climbRate(t),0);
for(const speed of [1,2,5]){
  const pilot=createJourney();
  while(pilot.read().speed!==speed)pilot.cycle();
  pilot.go(EDGE);
  while(pilot.read().moving)pilot.advance(.137);
  assert.equal(pilot.read().climb,climbRate(EDGE));
  assert.equal(pilot.read().altitude,'100.0');
}
assert.equal(heightAt(EDGE),100);
assert.equal(heightAt(ORBIT),400);
close(dip(100)*180/Math.PI,10.086,.01);
close(dip(400)*180/Math.PI,19.793,.01);
for(const dt of [1/120,1/60,.046,.112,.23]){
  const f=createJourney();
  assert.equal(f.read().t,BOARD);
  const until=(to)=>{
    const t=f.read().t;
    const from=f.read().start;
    for(let i=0;i<=14000&&f.read().moving;i++){
      const before=f.read();
      assert.equal(before.start,from);
      close(before.t+before.remaining,to);
      f.advance(dt);
      assert.ok(f.read().remaining<before.remaining&&f.read().remaining>=0);
    }
    assert.equal(f.read().t,to,t+'→'+to);
    assert.equal(f.read().held,true);
  };
  assert.equal(f.read().start,BOARD);
  until(READY);
  f.next();
  assert.equal(f.read().start,READY);
  f.advance(dt);
  f.togglePause();
  const paused=f.read();
  f.advance(dt);
  assert.deepEqual(f.read(),paused);
  f.togglePause();
  for(const v of [2,5,1]){f.cycle();assert.equal(f.read().speed,v);}
  until(ORBIT);f.next();until(DOCK);f.next();until(WINDOW);
  assert.equal(f.read().h,400);
  for(const to of [READY,0,2,12,22,EDGE,38,ORBIT,54,DOCK,WINDOW]){
    const trip=createJourney();
    trip.advance(dt);
    const previous=trip.read().t;
    trip.go(to,true);
    assert.equal(trip.read().start,previous);
    close(trip.read().remaining,to-previous);
    for(let k=0;k<3200&&trip.read().moving;k++)trip.advance(dt);
    assert.equal(trip.read().t,to);
    const km=trip.read().h,elapsed=trip.read().elapsed;
    trip.returnHome();
    assert.equal(trip.read().h,km);
    for(let k=0;k<3200&&trip.read().moving;k++){
      const prev=trip.read();
      trip.advance(dt);
      const next=trip.read();
      assert.ok(next.h<=prev.h&&next.remaining<prev.remaining&&next.progress>=prev.progress);
    }
    assert.ok(trip.read().done&&trip.read().elapsed>elapsed);
    assert.equal(trip.read().h,0);
  }
}
const stamp=new Date('2026-12-15T21:00Z');
rememberSky(stamp,equator);
assert.equal(skyReference().epoch,+stamp);
for(const loc of [equator,{latitude:90,longitude:0},{latitude:-90,longitude:0},{latitude:-33.87,longitude:151.21}]){
  const above={...loc,elevationMeters:400000};
  assert.equal(observerAt(above).height,400000);
  const a=calculateSky(stamp,[],loc);
  const b=calculateSky(stamp,[],above);
  assert.ok(Math.abs(a.moon.altitude-b.moon.altitude)>.0003);
  assert.equal(a.phase,b.phase);
}
const pieces=[];
for(const ignored of build(pieces)){}
const pad=spaceCentre.place(batchMeshes(pieces));
const before=sceneBytes(pad),flags=pad.children.map(m=>[m.visible,...m.position]);
const data=pad.children.filter(m=>m.userData.spacecraft);
let released=0;
for(const m of data)m.geometry.addEventListener('dispose',()=>released++);
for(let i=0;i<4;i++){
  const equipment=hardware(pad);
  assert.deepEqual(sceneBytes(pad),before);
  for(const t of [BOARD,-5,-2,0,15,22,30,44,ORBIT,DOCK,WINDOW]){
    equipment.prepare(t);
    equipment.update({t,back:false,progress:0,elapsed:t+10,h:heightAt(t)},new Vector3(),0,true,0);
  }
  const owner=new Set(data.map(m=>m.geometry));
  assert.ok(owner.size>=6);
  let shared=0;
  equipment.actors.traverse(m=>{if(owner.has(m.geometry))shared++;});
  assert.equal(shared,data.filter(m=>!['arm','door'].includes(m.userData.spacecraft)).length);
  equipment.dispose();
  assert.equal(released,0);
  assert.deepEqual(pad.children.map(m=>[m.visible,...m.position]),flags);
}
console.log('OK 5001 altitude samples, 55 returns, 4 observer sites, 4 reusable flight rigs');
