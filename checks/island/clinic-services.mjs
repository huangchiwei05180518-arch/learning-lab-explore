// Fixed-coordinate and continuity checks for the second entrance and the
// west hospital street. Walk and fly through the same public functions.
import assert from 'node:assert/strict';
import {clinic as site,stationSite} from '../../city/architecture/sites.js';
import {interior,walks,fixtureAt} from '../../city/architecture/clinic.js';
import {hospitalPlan as plan} from '../../city/architecture/civic-landmarks/hospital-plan.js';
import {hospitalAreaAt,hospitalInteriorAt} from '../../city/hospital-lobby.js';
import {createCareVisit} from '../../city/care-visit.js';
import {districtAt} from '../../city/districts.js';
import {streetStep,roofAt,flightClear} from '../../city/walk.js';
import {waitAtDoor} from '../../city/architecture/civic-landmarks/hospital-threshold.js';
import {pathTo} from '../../city/architecture/visits.js';
const care=plan.services,{door}=care;
assert.equal(site.entrances.hospital.length,4);
assert.equal(site.id,'clinic');
// This deployed plot is fixed. No catalogue change can consume the
// crossing or the plaza to its east without a fresh site allocation.
assert.deepEqual(site.footprint.slice(0,3),[-5.383,5.383,-26.799]);
assert.deepEqual(site.gallery.room.bounds.slice(0,2),[-4.72,4.72]);
assert.equal(site.bounds(care.street)[0]-stationSite.bounds(stationSite.sportsPlatform)[1]>1.8,true);
assert.equal(walks.length,1);
assert.equal(walks[0].stops.length,22);
const location=local=>{
  const [x,z,yaw=0]=site.pose(local);
  return {x,z,yaw,mode:'walk',elevation:0};
};
const free=(a,b)=>{
  const [x,z]=site.world(a,b);
  return streetStep(x,z,0,x,z)===0;
};
// Enter through the real doorway and walk the public spine all the
// way to the empty centre of the health workshop. The human exhibit
// belongs to the side bay, opposite the eye, not to the door approach.
const tour=walks[0],gallery=site.gallery;
const doorVisit=createCareVisit(),front=location(site.entrances.hospital);
assert.equal(tour.stops[tour.modelStep][0],'正面看人體模型');
assert.ok(pathTo(front,tour,tour.stops[tour.modelStep],streetStep).length);
assert.equal(doorVisit.fixture({...front,yaw:front.yaw+Math.PI}),undefined);
for(const point of [front,location([0,-.515]),location([0,gallery.mid])]){
  for(const yaw of [0,Math.PI/2,Math.PI,-Math.PI/2]){
    assert.notEqual(fixtureAt({...point,yaw})?.[0],'studyBody','the lobby cannot open the model');
  }
}
for(const x of [-.77,0,.77]){
  for(const z of [plan.outer,plan.inner,-.515,-2.773,site.enclosure[2],gallery.mid]){
    assert.ok(free(x,z),'keep the centre aisle clear '+[x,z]);
  }
}
assert.equal(gallery.anatomy[0],gallery.items[2].x);
for(const stop of tour.stops.slice(9,11)){
  assert.equal(hospitalAreaAt(stop[1],stop[2]),gallery.flags);
  assert.equal(interior.contains({x:stop[1],z:stop[2],elevation:0}),true);
  const action=fixtureAt(
    {x:stop[1],z:stop[2],yaw:stop[3],elevation:0});
  assert.equal(action?.[0],'studyBody');
}
assert.deepEqual(tour.backAt.slice(1),site.pose(site.entrances.hospital));
const exit={via:tour.via,clearance:.014};
for(const [,x,z] of tour.stops){
  assert.ok(pathTo({x,z,elevation:0},exit,tour.backAt,streetStep).length,'cannot walk to gate '+[x,z]);
}
assert.equal(care.rooms.length,5);
assert.deepEqual(care.fittings.map(f=>f.kind),['chart','family','curtain','wash','visitor','couch']);
for(const {id,kind,bounds:[l,r,n,f]} of care.fittings){
  const {bounds:[a,b,c,d],view:[x,z]}=care.rooms.find(r=>r.id===id);
  assert.ok(a<=l&&r<=b&&c<=n&&f<=d,kind+' stays inside its room');
  assert.ok(!free((l+r)/2,(n+f)/2),kind+' does not admit the camera');
  for(const [u,v] of [[l,n],[l,f],[r,n],[r,f]])assert.ok(!free(u,v),kind+' corners');
  assert.ok(free(x,z)&&free(x,z-.432)&&free(x,z+.412),id+' has a clear approach');
}
for(const {id,name,view,portal,mount:[a,,b]} of care.rooms){
  const p=location(view);
  assert.equal(hospitalAreaAt(p.x,p.z),name);
  assert.equal(districtAt(p.x,p.z).id,'hospital');
  assert.ok(interior.contains(p)&&hospitalInteriorAt(p.x,p.z));
  assert.ok(!free(a,b)&&free(...view),id);
  assert.ok(free(portal.x,portal.z)&&!free(portal.x-portal.half-.064,portal.z));
  assert.ok(roofAt(p.x,p.z)>=care.precinct.cap&&!flightClear(p.x,p.z,.45));
  const visit=createCareVisit();
  assert.equal(visit.fixture(p)[0],'studyCare');
  const back=visit.route(p);
  assert.equal(back.stops[0][0],'回衛教大廳');
  assert.ok(pathTo(p,back,back.stops[0],streetStep).length);
}
for(const {x,z,half}of care.doors){
  assert.ok(free(x,z)&&!free(x,z-half-.1)&&!free(x,z+half+.1));
}
for(const shift of [-.74,0,.74]){
  const a=door.axis+shift;
  for(const b of [door.outer+.3,door.outer,plan.mid,door.inner,-.06,-1.44]){
    const p=location([a,b]);
    assert.ok(free(a,b));
    if(b<=door.outer)assert.ok(interior.contains(p));
    if(b===plan.mid){
      assert.ok(waitAtDoor(site,p,true,false));
      assert.ok(!waitAtDoor(site,p,true,true));
      assert.ok(!waitAtDoor(site,p,true,false,...site.world(a,b+.05)));
    }
  }
}
for(const kind of ['visit','handoff']){
  const p=location(site.entrances.hospital);
  const visit=createCareVisit(),equipment={active:()=>false,setSwitch(){}};
  assert.equal(visit.entry(p),true);
  assert.deepEqual(visit.fixture(p),['studyCare','選院內路線']);
  visit.desk(p,equipment,()=>{}).start(kind);
  let legs=0;
  while(visit.working){
    const guide=visit.route(p);
    if(!guide)break;
    const step=guide.freeStep(),stop=guide.stops[step];
    const route=pathTo(p,guide,stop,streetStep);
    assert.ok(route.length,stop[0]);
    for(const [tx,tz]of route){
      const {x,z}=p;
      const n=Math.ceil(Math.hypot(tx-x,tz-z)/.035);
      for(let i=1;i<=n;i++){
        const u=x+(tx-x)*i/n,v=z+(tz-z)*i/n;
        assert.equal(streetStep(p.x,p.z,0,u,v),0,stop[0]+' at '+[u,v]);
        Object.assign(p,{x:u,z:v});
      }
    }
    Object.assign(p,{x:stop[1],z:stop[2],yaw:stop[3]});
    if(kind==='visit'&&step===0)visit.counter(true);
    if(step>=1&&step<=3){
      const task=visit.desk(p,equipment,()=>{},()=>{});
      assert.equal(visit.fixture(p)[0],'studyCare');
      task.confirm();task.next();
    }
    assert.ok(++legs<8);
  }
  assert.equal(legs,kind==='visit'?5:6);
  assert.equal(visit.entry(p),true);
  console.log('PASS',kind,legs,'legs to the original gate');
}
