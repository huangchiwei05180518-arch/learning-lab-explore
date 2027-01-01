// Node >=22.15. Change only plan parameters during module load. The build,
// movement rules, entrances, route search and controls are the shipping code.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import * as T from '../../vendor/three.module.js';

const edits={
  'sports-program.js':[["'east-centre'","'east-outer'"]],
  'sites.js':[
    ['position:[-7.62,21.88],heading:0,scale:1','position:[-7.53,21.94],heading:.008,scale:1.002'],
    ['position:[8,16.68],heading:0,scale:1','position:[8.015,16.662],heading:-.008,scale:.999'],
    ['position:[-52,-8.35],heading:Math.PI/2','position:[-51.91,-8.307],heading:Math.PI/2+.004'],
    ['position:[-72.4,46.8],heading:0,scale:1','position:[-72.27,46.74],heading:.007,scale:1.002'],
    ['position:[-45.9,44.05],heading:0,scale:1','position:[-45.922,44.101],heading:.0016,scale:.999'],
    ['position:[29.5,32],heading:0,scale:1','position:[29.575,31.93],heading:.023,scale:.991'],
    ['1.15,[5.25,45.4]','1.15,[5.14,45.56]'],
    ['1.13,[-8,45.4]','1.13,[-8.047,45.542]'],
    ['position:[-15,37],heading:0,scale:1','position:[-14.97,37.08],heading:.012,scale:.996'],
    ['position:[-24,34.5],heading:0,scale:1','position:[-23.897,34.67],heading:-.042,scale:.978'],
    ['position:[-40.42,34.5],heading:0,scale:1','position:[-40.435,34.398],heading:.021,scale:.997'],
    ['position:[14.1,34.3],heading:0,scale:1','position:[14.29,34.375],heading:-.039,scale:.982'],
    ['position:[-31,65],heading:0,scale:1','position:[-30.96,65.32],heading:.032,scale:.964'],
    ['position:[95.7,60.3],heading:0,scale:1','position:[95.84,60.25],heading:.012,scale:1.02'],
    ['position:[-25,8],heading:0,scale:1','position:[-25.19,7.98],heading:.019,scale:.991'],
    ['position:[0,16],heading:0,scale:1','position:[.113,16.015],heading:-.022,scale:1.007'],
    ['position:[0,0],heading:0,scale:1','position:[-.147,.062],heading:.044,scale:1.012'],
    ['[11.475,11.949,35.519,36.924]','[11.495,11.969,35.597,37.002]'],
    ['[13.566,14.15,32.909,34.915]','[13.596,14.18,32.946,34.952]'],
    ['position:[-2,34.5],heading:0,scale:1','position:[-1.844,34.56],heading:.033,scale:.984']
  ],
  'metro-plan.js':[
    ['16.83:15.044','16.921:15.094'],
    ['17.35:16.645','17.367:16.728']
  ],
  'wafer-collection.js':[
    ['[-10.74,46.20,1','[-10.62,46.25,1'],
    ['[-5.27,47.39,-1','[-5.19,47.42,-1']
  ],
  'power-collection.js':[
    ['[8.166,46.694,-half]','[8.065,46.796,-half+.056]'],
    ['[2.33,46.694,half]','[2.399,46.735,half-.034]']
  ],
  'health-collection.js':[
    ['[-3.256,.108,-2.197,0]','[-3.275,.108,-2.182,.042]'],
    ['[2.678,.108,-6.157,0]','[2.711,.108,-6.126,.027]']
  ],
  'farm-plan.js':[
    ['[-3.631,.136,-4.593,0]','[-3.672,.136,-4.576,-.031]'],
    ['[1.693,.136,-4.584,0]','[1.649,.136,-4.563,.018]']
  ],
  'civic-plan.js':[
    ['[-2.473,1.80,.702,.516]','[-2.397,1.719,.702,.516]'],
    ['[1.907,-1.877,1.845,.891]','[1.85,-1.952,1.845,.891]'],
    ['[1.481,-4.898,2.457,.662]','[1.409,-4.843,2.457,.662]']
  ],
  'airport-landside.js':[
    ['[-40.647,.097,68.258,half]','[-40.591,.097,68.243,half+.059]']
  ],
  'passenger-service.js':[
    ['[95.103,.194,56.74,-Math.PI/2]','[95.053,.194,56.664,-Math.PI/2-.041]']
  ],
  'fixtures.js':[
    ['[-14.569,.11,36.655,Math.PI]','[-14.497,.11,36.576,Math.PI-.052]']
  ]
};
registerHooks({
  load(url,context,next){
    const result=next(url,context),name=new URL(url).pathname.split('/').pop();
    if(!url.includes('/city/')||!edits[name])return result;
    let source=result.source.toString();
    for(const [from,to] of edits[name]){
      assert.ok(source.includes(from),from);
      source=source.replace(from,to);
    }
    return {...result,source};
  }
});

const {defineSite,school,library,gym,fire,mall,frontage,siteFor,civic,marketSite,airfield,harbour,healthLane,clinic,farm,gridHall,waferLab,metroLine,busLine,stationSite}=await import('../../city/architecture/sites.js');
const {bookDesk,fixture}=await import('../../city/architecture/fixtures.js');
const {walks,pathTo,indoorFloor,interchange,toShuttle}=await import('../../city/architecture/visits.js');
const {fixtureAt}=await import('../../city/architecture/equipment.js');
const {districtById,districtAt}=await import('../../city/districts.js');
const {sportsAdvance,sportsDoor,worldSports,sportsFrom}=await import('../../city/sports-integration.mjs');
const {canWalk}=await import('../../city/places.js');
const {fireLookout,fireLookoutAt}=await import('../../city/fire-lookout.js');
const {waterPoints,units}=await import('../../city/architecture/fire-plan.js');
const {mallRoomAt}=await import('../../city/mall-layout.js');
const {blocks}=await import('../../city/architecture/blocks.js');
const {batchMeshes}=await import('../../city/world.js');
const {createMetro,metroStations,boardingAt}=await import('../../city/metro.js');
const {campusWayAt}=await import('../../city/campus-wayfinding.js');
const {shoreRoute,shoreRouteStage}=await import('../../city/shore-route.js');

const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,[a,b].join(' != '));
assert.ok([school,library,gym,frontage,fire,mall,civic,marketSite,airfield,harbour,healthLane,clinic,farm,gridHall,waferLab,metroLine,busLine,stationSite].every(s=>s.shifted));
for(const heading of [0,.28,Math.PI/2,Math.PI,-1.152]){
  const site=defineSite({id:'rotated',parent:frontage,origin:[6,-9],position:[50,45],
    scale:1.375,heading,footprint:[-1,7,-9,1]});
  const [x,z]=site.world(3,1);
  site.local(x,z).forEach((v,i)=>close(v,[3,1][i]));
  const group=site.place(new T.Group());
  const point=new T.Vector3(3,2.55,1).applyMatrix4(group.matrixWorld);
  close(x,point.x);close(point.y,2.55);close(z,point.z);
  close(site.distance({x,z}),0);
  const [a,b]=site.world(3,2);
  close(site.distance({x:a,z:b}),site.scale);
  assert.ok(!site.within(a,b));
}
const counter=fixture('angled',[1,2,3,Math.PI/4],[-2,2,-.3,.3]);
assert.ok(counter.within(...counter.world(1,0)));
assert.ok(!counter.within(...counter.world(0,.6)),'axis-aligned box trapped a visitor');
assert.equal(fireLookoutAt(...fireLookout.view),'observe');
assert.equal(districtAt(...fireLookout.view).id,'fire-station');
assert.equal(districtAt(...civic.pose(civic.entrances['police-station']).slice(0,2)).id,'police-station');
assert.equal(canWalk(fireLookout.x,fireLookout.z),false);
for(const point of waterPoints)assert.equal(canWalk(...point),false);
for(const unit of units)assert.equal(canWalk(...fire.world(unit.x,unit.z)),false);
assert.equal(mallRoomAt(...mall.world(-2,34)),'mall-passage');
assert.equal(canWalk(...mall.world(...bookDesk.position)),false);
assert.equal(canWalk(...fire.world(-24,37.58)),true);
assert.equal(canWalk(...fire.world(-22.17,37.6)),false);
assert.equal(fire.roofAt(...fire.world(-32,30)),fire.tower.head+1.91);

function advance(x,z,y,tx,tz){
  const court=sportsAdvance(x,z,y,tx,tz);
  if(court!==undefined)return court;
  const h=indoorFloor(x,z,y,tx,tz);
  return h===0&&!canWalk(tx,tz)?null:h;
}
// Walk the transfer legs and school paths after independently moving the bus and both
// rail lines. A link must finish on the relocated entrance, never the track.
for(const [a,from,b,to] of [
  [metroLine,'metro-campus',school,'school'],
  [school,'school',library,'library'],
  [library,'library',gym,'sports'],
  [gym,'sports',stationSite,'island-sports'],
  [busLine,'shuttle-old',stationSite,'island-station'],
  [stationSite,'island-station',busLine,'shuttle-old'],
  [metroLine,'metro-centre',busLine,'shuttle-shops'],
  [busLine,'shuttle-shops',metroLine,'metro-centre']
]){
  const [x,z]=a.pose(a.entrances[from]);
  const place={mode:'walk',x,z,elevation:0};
  const route=a===stationSite?toShuttle:interchange(place);
  const [label,tx,tz]=route.stops[0];
  const [gx,gz]=b.pose(b.entrances[to]);
  close(tx,gx);close(tz,gz);
  const points=pathTo(place,route,route.stops[0],advance);
  assert.ok(points.length,label);
  close(points.at(-1)[0],gx);close(points.at(-1)[1],gz);
}
const {rainCourt,courtBlocked,courtAt}=await import('../../city/rain-court.js');
const {marketAt,isMarketLocation}=await import('../../city/neighborhood-market.js');
const {civicRoomAt}=await import('../../city/civic-rooms.js');
assert.equal(courtBlocked(...marketSite.world(...rainCourt.inlet)),true);
assert.equal(courtAt(...marketSite.world(rainCourt.pathX,rainCourt.visitZ)),'observe');
assert.equal(marketAt(...marketSite.world(...marketSite.origin)),'hub');
// The HUD must stay on the market until visitors leave its shared approach,
// including the narrow strip beside each post on a relocated plan.
const [westPost,eastPost,,frontPost]=marketSite.approach;
const atMarket=(x,z)=>marketAt(...marketSite.world(x,z));
for(const x of [westPost+.001,11.387,14.339,eastPost-.001]){
  assert.equal(atMarket(x,37.56),'entry');
  assert.equal(atMarket(x,frontPost-.001),'entry');
  assert.notEqual(atMarket(x,frontPost+.001),'entry');
}
for(const x of [westPost-.001,eastPost+.001,8])assert.notEqual(atMarket(x,37.56),'entry');
assert.notEqual(atMarket(marketSite.origin[0],32.68),'entry');
// The cart and rear aisle have no separate station names. The observation
// stop at the inlet keeps its more specific heading.
for(const [x,z,inside] of [[12.372,32.505,true],[12.241,31.339,true],[12.506,30.823,true],[8,42.034,false]]){
  const [u,v]=marketSite.world(x,z);
  assert.equal(isMarketLocation({marketSite:marketSite.within(u,v,marketSite.approach),
    court:courtAt(u,v),market:marketAt(u,v)}),inside);
}
assert.equal(isMarketLocation({mode:'still',market:'entry'}),true);
assert.equal(isMarketLocation({market:'approach'}),false);
assert.equal(civicRoomAt(...civic.world(-37.711,30.363)),'police-station');
assert.equal(canWalk(...civic.world(-41.27,29.048)),false);
assert.equal(canWalk(...civic.world(-41.27,30.196)),true);
// The gym has two coordinate systems. Relocate and rotate just the lot,
// then check that public door, workshop physics and architecture still agree.
assert.deepEqual([sportsDoor.x,sportsDoor.z,sportsDoor.yaw,sportsDoor.pitch],gym.pose(gym.entrances.sports));
for(const [x,z] of [[-25,9],[24.5,6.4],[7.78,13.1]]){
  const [u,y,v]=worldSports(x,0,z);
  const point=sportsFrom(u,v,y);
  const [a,b]=gym.world(x,z);
  assert.ok(Math.hypot(a-u,b-v,point.x-x,point.z-z)<1e-7);
}
const programs=await Promise.all(blocks.filter(b=>[school,library,gym,civic,marketSite,airfield,harbour,clinic,farm,gridHall,waferLab,metroLine,busLine,stationSite].includes(b.site)).map(b=>b.load()));
const start={
  market:[...marketSite.world(...marketSite.entrances.market),0],
  'mall-balcony':[...mall.world(-9.254,33.601),2.55],
  cafe:walks.find(w=>w.id==='clothing-shop').stops.at(-1).slice(1,3)
};
const devices=new Set();
let steps=0;
for(const walk of [...walks,...programs.flatMap(m=>m.walks)]){
  const site=siteFor.get(walk.id)??mall,record=districtById.get(walk.id);
  if(record){
    const expected=site.pose(site.entrances[walk.id]);
    record.entry.forEach((v,i)=>close(v,expected[i]));
    assert.equal(districtAt(...record.entry).id,walk.id);
    assert.ok(canWalk(...record.entry));
  }
  const [x,z,elevation=0]=start[walk.id]??walk.start??record.entry.slice(0,2);
  const position={x,z,elevation,yaw:0,pitch:0,mode:'walk'};
  assert.ok(walk.near(position),walk.id);
  for(const stop of walk.stops){
    const route=pathTo(position,walk,stop,advance);
    assert.ok(route.length,walk.id+' / '+stop[0]);
    Object.assign(position,{x:stop[1],z:stop[2],yaw:stop[3],elevation:stop[5]||0});
    const action=programs.map(m=>m.fixtureAt(position)).find(Boolean)||fixtureAt(position);
    if(action)devices.add(action[0]);
    steps++;
  }
}
for(const key of ['shutter','water','lift','ticket','corn','stitch','book','brew','projector','music',
  'queue','parcel','crossing','dispatch','kit','communityLight','basket','bag','weigh','stock','inlet',
  'airDesk','airBelt','airBoard','airTray','airGate','airClaim','cabinBin','tug','ferryTicket','ferryMap','rudder','deckLight',
  'shuttleOffice','oldBusPlan','oldBusCall','plazaBusPlan','plazaBusCall','shopsBusPlan','shopsBusCall',
  'centreTicket','centreOffice','centreReader','centreBoard','campusTicket','campusOffice','campusReader','campusBoard',
  'studyGrid',...Array.from({length:5},(_,i)=>'studyGrid/'+i),'studyWafer','waferCall','gridCall',
  'question','classWeigh','airFlow','bookQuery','studyC03','scanLoan','libraryShade','sortBooks',
  'gymPass','netLine','locker','span','fence','serve',
  'checkIn','tracing','film','soap','wheelchair','studyBody',
  'seedling','drip','studyLeaf','studyInsects','harvest','rinse','studyWash','pack','cartLight']){
  assert.ok(devices.has(key),key);
}
for(const block of blocks.filter(b=>b.preview)){
  const pieces=[],module=await block.load(),build=module.build||module;
  for(const _ of build(pieces)){/* finish every room */}
  // The rear yard streams separately but shares the two gallery buildings'
  // world coordinates. Its work stations must follow the longer gallery.
  if(block.id==='water-tower'){
    const {tower}=await import('../../city/architecture/z01-ground.js');
    const {lots:{W:[west,north,east,south]}}=await import('../../city/architecture/reserves.js');
    assert.deepEqual(block.bounds,[west,east,north,south]);
    const bounds=new T.Box3().setFromObject(batchMeshes(pieces));
    assert.ok(bounds.min.x>=west&&bounds.max.x<=east&&bounds.min.z>=north);
    // The southern pair of bollards straddles the threshold by its radius.
    assert.ok(bounds.max.z<=south+.124&&Math.abs(bounds.max.y-tower.top)<.001);
    assert.ok(canWalk(tower.axis,tower.service)&&!canWalk(tower.x,tower.z));
    continue;
  }
  if(!block.site){
    const {post}=await import('../../city/camp-exhibition.js');
    assert.equal(block.id,'camp-yard');
    assert.deepEqual(block.bounds,post.bounds);
    const group=batchMeshes(pieces);
    const box=new T.Box3().setFromObject(group);
    for(const [,action,x,z] of post.tables.slice(1)){
      assert.ok(box.min.x<x&&x<box.max.x&&box.min.z<z&&z<box.max.z,action);
      assert.equal(districtAt(x,z)?.id,'camp-visitor');
      assert.ok(canWalk(x,z));
    }
    continue;
  }
  const group=block.site.place(batchMeshes(pieces));
  if(block.site===fire){
    const {x,z,id}=units[0],actual=group.getObjectByName(id).getWorldPosition(new T.Vector3());
    const [u,v]=fire.world(x,z);
    close(actual.x,u);close(actual.z,v);
  }
  if(block.site===metroLine){
    const [a,b]=metroStations,rail=createMetro();
    const {world,platformX,trackX,centreZ,campusZ,heading}=metroLine;
    const entry=world(metroLine.entrances['metro-centre'][0],centreZ+.24);
    shoreRoute.city.forEach((v,i)=>close(v,entry[i]));
    assert.equal(shoreRouteStage(...entry),'city');
    assert.equal(campusWayAt(...world(15.55,13.5)),'gate');
    assert.equal(campusWayAt(b.x,b.z),'platform');
    for(const stop of [a,b])assert.equal(boardingAt(stop.x,stop.z,metroLine.datum),stop);
    const start=rail.act(a.x,a.z,metroLine.datum);
    close(start.yaw,heading);
    close(start.x,world(trackX,centreZ)[0]);
    close(start.z,world(trackX,centreZ)[1]);
    assert.equal(rail.act(start.x,start.z),null);
    const coach=group.getObjectByName('metro-coach');
    for(let i=0;i<100&&rail.moving();i++){
      rail.step(.049);
      module.present(group,rail);
      const eye=coach.rig.eye.getWorldPosition(new T.Vector3());
      const [x,z]=rail.position;
      close(x,eye.x);close(z,eye.z);
      assert.equal(boardingAt(x,z,metroLine.datum),null);
    }
    const exit=rail.act(...rail.position);
    close(exit.x,world(platformX,campusZ)[0]);
    close(exit.z,world(platformX,campusZ)[1]);
    close(exit.yaw,heading+Math.PI/2);
    assert.ok(canWalk(exit.x,exit.z));
  }
  if(module.duty){
    for(const [id,u,y,v] of module.duty){
      const [x,z]=block.site.world(u,v);
      const actual=group.getObjectByName(block.id+'-duty').getObjectByName(id).getWorldPosition(new T.Vector3());
      close(x,actual.x);close(y*(block.site.heightScale??1)+(block.site.datum||0),actual.y);close(z,actual.z);
    }
  }
  group.traverse(mesh=>{if(mesh.isMesh)assert.ok(mesh.userData.localGeometry);});
}
console.log('OK',steps,'relocated stops,',devices.size,'device zones, street, signs, vehicles, oriented footprints');
