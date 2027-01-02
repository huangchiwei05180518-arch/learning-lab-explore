// Static clearance check plus the actual F walk and E equipment reach.
import assert from 'node:assert/strict';
import {spaceCentre as site,skyDeck} from '../../city/architecture/sites.js';
import {walks,portDoor,devices,stationAt} from '../../city/architecture/port-plan.js';
import {createVisit,indoorFloor,interchange,pathTo} from '../../city/architecture/visits.js';
import {walks as telescope} from '../../city/architecture/sky-studio.js';
import {districtAt,districtById} from '../../city/districts.js';
import {canWalk} from '../../city/places.js';
import {walkingHeight} from '../../city/terrain.js';
import {arrivalNote} from '../../city/architecture/guide-notes.js';

const start=skyDeck.pose(skyDeck.entrances.observatory);
const pose=([x,z,yaw,pitch])=>({x,z,yaw,pitch,mode:'walk',elevation:0});
const walk=walks[0];
const place=pose(start),advance=(x,z,y,tx,tz)=>{
  const h=indoorFloor(x,z,y,tx,tz);
  return h===0&&!canWalk(tx,tz)?null:h;
};
const guide=createVisit(place,null,advance,p=>walk.near(p)?walk:null);
const frames=[];
function check(approach,name){
  guide.sync();
  guide.start(approach);
  assert.ok(guide.moving,'No path to '+name);
  for(let i=0;i<1200&&guide.moving;i++){
    const before={...place};
    guide.update(.02);
    assert.ok(Math.hypot(place.x-before.x,place.z-before.z)<=.055);
    assert.ok(canWalk(place.x,place.z),'obstacle on '+name);
    assert.ok(Math.abs(walkingHeight(place.x,place.z)-walkingHeight(before.x,before.z))<.032);
    frames.push({...place});
  }
  assert.ok(!guide.moving);
  assert.equal(guide.feedback(),arrivalNote(name));
  assert.ok(guide.feedback(),name);
}
assert.deepEqual(portDoor,districtById.get(site.id).entry);
assert.equal(districtAt(...portDoor.slice(0,2)).id,site.id);
assert.equal(districtAt(...start.slice(0,2)).id,'observatory');
check(interchange(place,'port'),'步行到太空中心');
const controls=devices.map(([d])=>d.id);
for(const [i,[name,...view]] of walk.stops.entries()){
  check(undefined,name);
  assert.deepEqual(place,pose(view));
  const action=stationAt(site.locate(place))?.[0];
  if(action)assert.equal(action,controls.shift(),name);
  if(i!==3&&i<6)assert.ok(action,name);
  assert.ok(pathTo(place,walk,walk.stops[5],advance).length,'No boarding shortcut from '+name);
}
assert.equal(controls.length,0);
for(const [unit] of devices)assert.equal(canWalk(...site.world(...unit.position)),false,unit.id);
for(const p of [site.pad,site.mast])assert.equal(canWalk(...site.world(...p)),false);
check(interchange(place,'port'),'步行回觀月台');
assert.deepEqual(place,pose(start));
for(const local of [walk,telescope[0]])for(const [name,...view] of local.stops){
  const p=pose(view);
  const path=interchange(p,'port',local);
  assert.ok(path&&pathTo(p,path,path.stops[0],advance).length,'No connection from '+name);
}
console.log('Walked both ways and all '+walk.stops.length+' local stops, '+frames.length+' samples');
