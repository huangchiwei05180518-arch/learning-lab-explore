// The old line API, station plans, motion rig and free walking must agree.
import assert from 'node:assert/strict';
import * as T from '../../vendor/three.module.js';
import {batchMeshes} from '../../city/world.js';
import {canWalk} from '../../city/places.js';
import {districtAt} from '../../city/districts.js';
import {metroStations,metroFoot,boardingAt,createMetro,trackX,platformX} from '../../city/metro.js';
import {metroLine as line} from '../../city/architecture/sites.js';
import {platforms} from '../../city/architecture/metro-plan.js';
import {disposeBlock} from '../../city/architecture/resources.js';
import {trailMeshes} from '../../city/district-world.js';
import {metroLevel} from '../../city/architecture/metro-plan.js';
import {pathTo,indoorFloor} from '../../city/architecture/visits.js';
import {build,walks,present,fixtureAt} from '../../city/architecture/metro-studio.js';

const parts=[];
for(const _ of build(parts)){/* use the real generators */}
const group=line.place(batchMeshes(parts));
const coach=group.getObjectByName('metro-coach');
const gates=group.children.filter(m=>m.userData.slide);
const doors=coach.children.filter(m=>m.userData.door);
assert.equal(doors.length,2);
assert.equal(gates.length,4);
const eye=()=>coach.rig.eye.getWorldPosition(new T.Vector3());
const close=(v,w)=>assert.ok(Math.abs(v-w)<1e-6,[v,w].join(' ≠ '));
const y=line.datum;
const advance=(x,z,e,tx,tz)=>{
  const h=indoorFloor(x,z,e,tx,tz);
  return h===0&&!canWalk(tx,tz)?null:h;
};
const terrain=batchMeshes(trailMeshes(line).filter(m=>m.userData.tile!==undefined),24);
const underground=(u,v)=>metroFoot(...line.world(u,v));
let pairs=0;
for(const [i,walk] of walks.entries()){
  const station=metroStations[i],p=platforms[i],{z,stair:s}=p;
  assert.equal(station.id,walk.id);
  assert.equal(boardingAt(station.x,station.z,y),station);
  assert.equal(districtAt(station.x,station.z,y)?.id,station.id);
  assert.notEqual(districtAt(station.x,station.z,0)?.id,station.id);
  assert.equal(districtAt(...station.entry.slice(0,2),0)?.id,station.id);
  for(const level of [0,undefined,y+.05]){
    assert.equal(boardingAt(station.x,station.z,level),null);
    const [,x,z,yaw]=walk.stops[i+1];
    assert.equal(fixtureAt({x,z,yaw,elevation:level}),null);
  }
  for(const [x,v] of p.columns)assert.equal(underground(x,v),false);
  for(const unit of p.fixtures)assert.equal(underground(...unit.position),false);
  for(const [,x,v,yaw,,elevation=0] of walk.stops){
    const start={x,z:v,elevation,yaw};
    assert.equal(advance(x,v,elevation,x,v),elevation);
    if(boardingAt(x,v,elevation))assert.equal(fixtureAt(start),null);
    for(const point of walk.stops){
      if(x===point[1]&&v===point[2])continue;
      assert.ok(pathTo(start,walk,point,advance).length,walk.id+' '+point[0]);
      pairs++;
    }
  }
  let [x,v]=station.entry,e=0;
  const steps=Array.from({length:201},(_,j)=>s.top-.1+(s.end-s.top+.2)*j/200);
  for(const d of [...steps,...steps.slice().reverse()]){
    const [u,w]=line.world(...s.point(d));
    const next=advance(x,v,e,u,w);
    assert.notEqual(next,null,'blocked stairs '+[d,x,v,e]);
    assert.ok(Math.abs(next-e)<.04);
    if(d>s.top&&d<s.end){
      assert.equal(metroLevel(u,w,next),'樓梯');
      assert.equal(canWalk(u,w),false);
      const ray=new T.Raycaster(new T.Vector3(u,2,w),new T.Vector3(0,-1,0));
      assert.equal(ray.intersectObject(terrain).length,0,'uncut turf over lower level');
      assert.equal(advance(...line.world(...s.point(d,s.half+.5)),0,u,w),null);
    }
    [x,v,e]=[u,w,next];
  }
  assert.equal(e,0);
  for(let t=0;t<1;t+=.005){
    assert.ok(canWalk(13,43+t*1.92));
    assert.ok(canWalk(13+t*4.45,44.92));
    assert.ok(canWalk(17.45,44.92+t*6.58));
    assert.equal(underground(20.167,16.2+t*31.6),false);
    assert.equal(underground(trackX,16.2+t*31.6),false);
    assert.equal(boardingAt(...line.world(trackX,z),y),null);
  }
}

let poses=0,trips=0;
for(const dt of [1/120,1/60,.05,.183]){
  const rail=createMetro();
  rail.resetForLesson();
  const [city,school]=metroStations;
  const button=stop=>rail.read(stop.x,stop.z,y)?.action;
  function operate(where,text){
    assert.equal(button(where),text);
    return rail.act(where.x,where.z,y);
  }
  function advanceCoach(end,aboard){
    let previous=rail.z,seconds=0;
    const sign=Math.sign(end.z-previous);
    while(rail.moving()){
      assert.equal(rail.busy(),aboard);
      assert.ok(rail.step(dt));
      seconds+=dt;poses++;
      assert.ok(seconds<4.2);
      assert.ok((rail.z-previous)*sign>=0);
      assert.ok(rail.z>=school.z&&rail.z<=city.z);
      if(rail.z!==city.z&&rail.z!==school.z)assert.equal(rail.open,0);
      assert.ok(rail.open>=0&&rail.open<=1);
      present(group,rail);
      const point=eye();
      close(point.x,line.world(trackX,rail.z)[0]);close(point.y,y+2.12);close(point.z,rail.z);
      for(const m of doors)close(m.position.z,m.userData.door*1.024*rail.open);
      for(const m of gates)close(m.position.z,m.userData.slide*(m.userData.dock===rail.z?rail.open:0));
      assert.equal(group.children.filter(m=>m.visible&&m.userData.signal).length,2);
      const signs=coach.children.filter(m=>m.visible&&m.userData.destination);
      assert.equal(signs.length,2); // one sign at each end
      assert.ok(signs.every(m=>m.userData.destination===rail.destination));
      previous=rail.z;
    }
    const planned=aboard?3.8:2.4;
    assert.ok(seconds>=planned-.0001&&seconds<=planned+dt+.001);
    assert.equal(rail.z,end.z);assert.equal(rail.open,1);
  }
  assert.equal(rail.act(trackX,city.z),false);
  assert.equal(operate(city,'候車'),null);
  assert.equal(rail.act(city.x,city.z),false);
  advanceCoach(city,false);
  for(const [from,to] of [[city,school],[school,city]]){
    const enter=operate(from,'上車');
    assert.equal(enter.x,line.world(trackX,from.z)[0]);
    assert.equal(enter.z,from.z);
    assert.equal(rail.destination,to.id);
    assert.equal(operate(from,'發車'),null);
    assert.equal(rail.act(city.x,city.z),false);
    advanceCoach(to,true);
    const exit=operate(to,'下車');
    assert.equal(exit.x,to.x);
    assert.equal(exit.z,to.z);
    assert.equal(metroFoot(exit.x,exit.z),true);
    assert.equal(rail.busy(),false);
    trips++;
  }
}
assert.equal(line.trackX,trackX);
disposeBlock(group);
console.log('OK',pairs,'station paths,',poses,'door and rail samples,',trips,'trips');
