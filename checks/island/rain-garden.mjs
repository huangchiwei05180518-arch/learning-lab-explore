// Local walk, desk, water budget and rendered gauge. No browser pose injection.
import assert from 'node:assert/strict';
import {gridHall as site} from '../../city/architecture/sites.js';
import {createRainVisit} from '../../city/rain-visit.js';
import {rainGate,powerStage} from '../../city/power-hall.js';
import {waymarks,buildingById} from '../../city/landmarks.js';
import {budget,compare,answers} from '../../city/careers/rain-model.js';
import {roofWalk,present} from '../../city/architecture/rain-garden.js';
import {walks} from '../../city/architecture/power-studio.js';
import {pathTo} from '../../city/architecture/visits.js';
import {streetStep,flightClear} from '../../city/walk.js';
import {walkingHeight} from '../../city/terrain.js';
import {districtAt} from '../../city/districts.js';
import {canWalk} from '../../city/places.js';
import {batchMeshes} from '../../city/world.js';

const e=site.extension,a=e.garden,visit=createRainVisit();
const seat=([x,z,yaw,pitch])=>({x,z,yaw,pitch,elevation:0,mode:'walk'});
const home=seat(site.pose(e.items.find(t=>t.landing).view));
assert.equal(walks[0].stops.length,18);
const west=seat(rainGate.entry),marker=buildingById.get(rainGate.id);
assert.equal(waymarks.filter(d=>d.id===rainGate.id).length,1);
assert.equal(marker.name,e.flags);
assert.deepEqual(marker.entry,rainGate.entry);
assert.equal(powerStage(west.x,west.z),'sideDoor');
assert.equal(districtAt(west.x,west.z)?.id,'power-hall');
assert.deepEqual(walks[0].stops[walks[0].roofStep].slice(1,5),site.pose(e.items.find(t=>t.landing).view));
const [start,z0]=site.local(west.x,west.z);
assert.equal(z0,e.sideDoor.z);
assert.ok(start<e.sideDoor.x);
const states=new Set();
for(let u=start;u<a.x+.4;u+=.06){
  const [x,z]=site.world(u,z0);
  assert.ok(canWalk(x,z),'blocked west-east walk '+u);
  states.add(powerStage(x,z));
}
assert.deepEqual([...states],['sideDoor','gallery','roofGarden']);
for(const q of [e.sideDoor.lo-.24,e.sideDoor.hi+.24])
  assert.ok(!canWalk(...site.world(e.sideDoor.x,q)),'missing side glass');
assert.equal(visit.route(home),undefined);
assert.equal(visit.fixture(home)[0],'startRain');
visit.begin(true);
const trail=visit.route(home);
assert.equal(trail.id,'green-roof');
const stops=trail.stops;
assert.equal(stops.length,4);
let length=0,samples=0,p=home;
for(const [i,stop] of stops.entries()){
  const nodes=pathTo(p,trail,stop,streetStep);
  assert(nodes.length,stop[0]);
  for(const [u,v] of nodes){
    const {x,z}=p,n=Math.max(1,Math.ceil(Math.hypot(u-x,v-z)*12));
    let h=walkingHeight(x,z);
    for(let j=1;j<=n;j++){
      const xx=x+(u-x)*j/n,zz=z+(v-z)*j/n,k=walkingHeight(xx,zz);
      assert(canWalk(xx,zz),stop[0]+' '+[xx,zz]);
      assert(Math.abs(k-h)<.035,'discontinuity '+[xx,zz,k-h]);
      length+=Math.hypot((u-x)/n,(v-z)/n,k-h);
      h=k;samples++;
    }
    p=seat([u,v]);
  }
  p=seat(stop.slice(1));
  assert.equal(districtAt(p.x,p.z)?.id,'power-hall',stop[0]);
  if(i===3)break;
  assert.equal(visit.route(p),trail);
  assert.deepEqual(visit.fixture(p),['studyRain',a.benches[i][1]]);
  assert.equal(visit.fixture({...p,flying:true}),undefined);
  assert.equal(visit.fixture({...p,yaw:p.yaw+Math.PI}),undefined);
  if(!i){
    assert.equal(walkingHeight(p.x,p.z),a.rise);
    assert.equal(flightClear(p.x,p.z,0),false);
    assert.equal(flightClear(p.x,p.z,5),true);
    visit.log.sample={rain:32};
    assert.equal(visit.route(home),undefined);
    assert.deepEqual(visit.fixture(home),['startRain','繼續試雨']);
    visit.begin(true);
    assert.equal(visit.log.sample.rain,32);
    assert.equal(visit.route(home),trail);
    assert.equal(visit.route(p),trail);
  }
  visit.log.at++;
}
assert.equal(visit.route(home),undefined);
assert.equal(visit.log.at,-1);
for(const [x1,x2,z1,z2] of a.guards)assert.equal(canWalk(...site.world((x1+x2)/2,(z1+z2)/2)),false);

const list=[];
for(const _ of roofWalk(list,a)){}
const group=batchMeshes(list);
const inView=key=>group.children.filter(m=>m.userData.rain===key&&m.visible);
present(group,{});
assert.equal(inView('read').length,0);
assert(inView('blank').length);
assert(group.children.every(s=>Number.isFinite(s.position.y)));
let previous;
for(const [rain,wet,route,roof,stored,out] of [
  [32,false,-1,8,12,12],[32,false,1,8,0,24],[12,true,-1,2,10,0],[12,false,1,8,0,4]
]){
  const s={rain,wet,route,...budget(rain,wet,route)};
  assert.deepEqual([s.roof,s.stored,s.out],[roof,stored,out]);
  assert.equal(rain,roof+stored+out);
  const choices=answers(s);
  assert.equal(new Set(choices).size,3);
  assert(choices.includes(roof+stored));
  if(previous&&rain===32)assert(compare(s,previous).includes('街溝多12 L'));
  previous=s;
  present(group,{...s,show:true,t:.5});
  assert(inView('rain').length);
  assert(!inView('blank').length);
  assert.deepEqual([...new Set(inView('read').map(m=>m.userData.n))],[out]);
  assert.deepEqual([...new Set(inView('branch').map(m=>m.userData.n))],[route]);
  assert.equal(!!inView('spill').length,route===-1&&out>0);
  assert.equal(!!inView('basin').length,stored>0);
  present(group,{...s,show:true,t:1});
  assert.equal(inView('rain').length,0);
}
assert.throws(()=>budget(12,false,0),RangeError);
console.log('PASS rain desk, four readings, dry and wet, bypass and overflow, five barriers,',
  samples,'walk samples,',length.toFixed(2),'m,',group.children.length,'mesh batches');
