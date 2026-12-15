// The old line API, station plans, motion rig and free walking must agree.
import assert from 'node:assert/strict';
import * as T from '../../vendor/three.module.js';
import {batchMeshes} from '../../city/world.js';
import {canWalk} from '../../city/places.js';
import {metroStations,metroFoot,boardingAt,createMetro,trackX,platformX} from '../../city/metro.js';
import {metroLine as line} from '../../city/architecture/sites.js';
import {platforms} from '../../city/architecture/metro-plan.js';
import {disposeBlock} from '../../city/architecture/resources.js';
import {pathTo} from '../../city/architecture/visits.js';
import {build,walks,present,fixtureAt} from '../../city/architecture/metro-studio.js';

const parts=[];
for(const _ of build(parts)){/* use the real generators */}
const group=batchMeshes(parts);
const coach=group.getObjectByName('metro-coach');
const gates=group.children.filter(m=>m.userData.slide);
const doors=coach.children.filter(m=>m.userData.door);
assert.equal(doors.length,2);
assert.equal(gates.length,4);
const eye=()=>coach.rig.eye.getWorldPosition(new T.Vector3());
const close=(v,w)=>assert.ok(Math.abs(v-w)<1e-6,[v,w].join(' ≠ '));
const advance=(_x,_z,_e,x,z)=>canWalk(x,z)?0:null;
let pairs=0;
for(const [i,walk] of walks.entries()){
  const station=metroStations[i],p=platforms[i],{z}=station;
  assert.equal(station.id,walk.id);
  assert.equal(boardingAt(platformX,z),station);
  assert.equal(boardingAt(17.89,z),null);
  for(const [x,v] of p.columns)assert.equal(canWalk(x,v),false);
  for(const unit of p.fixtures)assert.equal(canWalk(...unit.position),false);
  for(const [,x,v,yaw] of walk.stops){
    const start={x,z:v,elevation:0,yaw};
    assert.ok(canWalk(x,v));
    if(boardingAt(x,v))assert.equal(fixtureAt(start),null);
    for(const point of walk.stops){
      if(x===point[1]&&v===point[2])continue;
      assert.ok(pathTo(start,walk,point,advance).length,walk.id+' '+point[0]);
      pairs++;
    }
  }
  for(let t=0;t<1;t+=.005){
    // The old shortcuts remain clear, without stepping inside a new fixture.
    assert.ok(canWalk(13+t*5.74,43));
    assert.ok(canWalk(15.55,12+t*9));
    assert.ok(canWalk(15.55+t*3.14,21));
    assert.ok(canWalk(17.45,42.01+t*9.49));
    assert.equal(metroFoot(20.167,16.2+t*31.6),false);
    assert.equal(metroFoot(trackX,16.2+t*31.6),false);
    assert.equal(boardingAt(trackX,z),null);
  }
}

let poses=0,trips=0;
for(const dt of [1/120,1/60,.05,.183]){
  const rail=createMetro();
  rail.resetForLesson();
  const [city,school]=metroStations;
  const button=stop=>rail.read(stop.x,stop.z)?.action;
  function operate(where,text){
    assert.equal(button(where),text);
    return rail.act(where.x,where.z);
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
      close(point.x,trackX);close(point.z,rail.z);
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
    assert.equal(enter.x,trackX);
    assert.equal(enter.z,from.z);
    assert.equal(rail.destination,to.id);
    assert.equal(operate(from,'發車'),null);
    assert.equal(rail.act(city.x,city.z),false);
    advanceCoach(to,true);
    const exit=operate(to,'下車');
    assert.equal(exit.x,platformX);
    assert.equal(exit.z,to.z);
    assert.ok(canWalk(exit.x,exit.z));
    assert.equal(rail.busy(),false);
    trips++;
  }
}
assert.equal(line.trackX,trackX);
disposeBlock(group);
console.log('OK',pairs,'station paths,',poses,'door and rail samples,',trips,'trips');
