// Stop, resume and itinerary ownership. No room, stamp or route is inferred
// from visiting a location. The browser walk covers the real measurements.
import assert from 'node:assert/strict';
import {actions,stops,routeStops,firstPending,plazaDirection,nextInPlaza,freeWalk,setFreeWalk,setTrip} from '../../city/first-route.js?v=island-streets-1';
import {plazaSeal,passportSeals,challenges} from '../../city/challenge-labels.js?v=1';
import {lightPlan} from '../../city/learning-lights.js?v=1';
import {complete,learned} from '../../city/learning-record.js';
import {exteriorLeg,turnNotice} from '../../city/island-trail.js';
import {planFor} from '../../city/itinerary.js';
globalThis.window=new EventTarget();
assert.equal(nextInPlaza(),stops[0]);
const fork={centerWay:'plaza',campusWay:'entrance'};
assert.equal(plazaDirection(fork),'');
setFreeWalk(true);
assert.ok(freeWalk());
assert.deepEqual(routeStops(),[]);
assert.equal(firstPending(),undefined);
const trip=planFor(['museum','orbit'],20);
setTrip(trip);
assert.ok(!freeWalk());
assert.equal(routeStops(),trip.front);
assert.deepEqual(routeStops(),[stops[1]]);
assert.equal(firstPending(),stops[1]);
assert.equal(plazaDirection(fork),'');
setTrip(null);
assert.ok(freeWalk());
complete(actions.physics);
assert.equal(nextInPlaza(),stops[1]);
setFreeWalk(false);
assert.equal(routeStops(),stops);
assert.match(plazaDirection(fork),/博物館/);
for(const other of [{inRoom:'physics'},{door:'museum'},{elevation:-3},{district:'school'},{guiding:true},{centerWay:'street'}]){
  assert.equal(plazaDirection({...fork,...other}),'');
}
complete(actions['power-hall']);
assert.equal(nextInPlaza(),stops[1]);
complete(actions.museum);
assert.equal(nextInPlaza(),undefined);
assert.ok(!learned(plazaSeal.id));
assert.equal(passportSeals.length,challenges.length+1);
assert.equal(new Set(passportSeals.map(g=>g.id)).size,passportSeals.length);
assert.equal(plazaSeal.place,'plaza');
const lights=lightPlan();
complete(plazaSeal.id,true);
assert.deepEqual(lightPlan(),lights);
for(const [from,to,turns] of [
  ['physics','museum',['過美術館往東']],
  ['museum','power-hall',['沿廣場往西','轉往學校西側','沿步道往南','路口往東轉']]
]){
  const {path}=exteriorLeg(from,to);
  assert.equal(path.length,turns.length+1);
  for(const [i,[x,z]] of path.entries()){
    const leg=path.slice(i);
    assert.equal(turnNotice({x:x+5.8,z},leg,to),turns[i]||'');
    assert.equal(turnNotice({x:x+6,z},leg,to),'');
    assert.equal(turnNotice({x,z},leg,'physics'),'');
  }
}
console.log('PASS plaza guide, itinerary, distinct passport mark and turn boundaries');
