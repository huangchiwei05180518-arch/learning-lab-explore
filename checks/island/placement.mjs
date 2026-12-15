// Node >=22.15. Change only plan parameters during module load. The build,
// movement rules, entrances, route search and controls are the shipping code.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import * as T from '../../vendor/three.module.js';

const edits={
  'sites.js':[
    ['position:[-15,37],heading:0,scale:1','position:[-14.97,37.08],heading:.012,scale:.996'],
    ['position:[-24,34.5],heading:0,scale:1','position:[-23.897,34.67],heading:-.042,scale:.978'],
    ['position:[-2,34.5],heading:0,scale:1','position:[-1.844,34.56],heading:.033,scale:.984']
  ],
  'fixtures.js':[
    ['[-14.569,.11,36.655,Math.PI]','[-14.497,.11,36.576,Math.PI-.052]']
  ]
};
registerHooks({
  load(url,context,next){
    const result=next(url,context),name=new URL(url).pathname.split('/').pop();
    if(!url.includes('/city/architecture/')||!edits[name])return result;
    let source=result.source.toString();
    for(const [from,to] of edits[name]){
      assert.ok(source.includes(from),from);
      source=source.replace(from,to);
    }
    return {...result,source};
  }
});

const {defineSite,fire,mall,frontage,siteFor}=await import('../../city/architecture/sites.js');
const {bookDesk,fixture}=await import('../../city/architecture/fixtures.js');
const {walks,pathTo,indoorFloor}=await import('../../city/architecture/visits.js');
const {fixtureAt}=await import('../../city/architecture/equipment.js');
const {districtById,districtAt}=await import('../../city/districts.js');
const {canWalk}=await import('../../city/places.js');
const {fireLookout,fireLookoutAt}=await import('../../city/fire-lookout.js');
const {waterPoints,units}=await import('../../city/architecture/fire-plan.js');
const {mallRoomAt}=await import('../../city/mall-layout.js');
const {blocks}=await import('../../city/architecture/blocks.js');
const {batchMeshes}=await import('../../city/world.js');

const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,[a,b].join(' != '));
assert.ok(frontage.shifted&&fire.shifted&&mall.shifted);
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
assert.equal(canWalk(fireLookout.x,fireLookout.z),false);
for(const point of waterPoints)assert.equal(canWalk(...point),false);
for(const unit of units)assert.equal(canWalk(...fire.world(unit.x,unit.z)),false);
assert.equal(mallRoomAt(...mall.world(-2,34)),'cinema');
assert.equal(canWalk(...mall.world(...bookDesk.position)),false);
assert.equal(canWalk(...fire.world(-24,37.58)),true);
assert.equal(canWalk(...fire.world(-22.17,37.6)),false);
assert.equal(fire.roofAt(...fire.world(-32,30)),10.83);

function advance(x,z,y,tx,tz){
  const h=indoorFloor(x,z,y,tx,tz);
  return h===0&&!canWalk(tx,tz)?null:h;
}
const start={'mall-balcony':[...mall.world(-9.254,33.601),2.55],cafe:[...mall.world(2.23,34.884),0]};
const devices=new Set();
let steps=0;
for(const walk of walks){
  const site=siteFor.get(walk.id)??mall,record=districtById.get(walk.id);
  if(record){
    const expected=site.pose(site.entrances[walk.id]);
    record.entry.forEach((v,i)=>close(v,expected[i]));
    assert.equal(districtAt(...record.entry).id,walk.id);
    assert.ok(canWalk(...record.entry));
  }
  const [x,z,elevation=0]=start[walk.id]??record.entry.slice(0,2);
  const position={x,z,elevation,yaw:0,pitch:0,mode:'walk'};
  assert.ok(walk.near(position),walk.id);
  for(const stop of walk.stops){
    const route=pathTo(position,walk,stop,advance);
    assert.ok(route.length,walk.id+' / '+stop[0]);
    Object.assign(position,{x:stop[1],z:stop[2],elevation:stop[5]||0});
    const action=fixtureAt(position);
    if(action)devices.add(action[0]);
    steps++;
  }
}
for(const key of ['shutter','water','lift','ticket','corn','stitch','book','brew','projector','music']){
  assert.ok(devices.has(key),key);
}
for(const block of blocks.filter(b=>b.site===fire||b.site===mall)){
  const pieces=[],build=await block.load();
  for(const _ of build(pieces)){/* finish every room */}
  const group=block.site.place(batchMeshes(pieces));
  if(block.site===fire){
    const {x,z,id}=units[0],actual=group.getObjectByName(id).getWorldPosition(new T.Vector3());
    const [u,v]=fire.world(x,z);
    close(actual.x,u);close(actual.z,v);
  }
  group.traverse(mesh=>{if(mesh.isMesh)assert.ok(mesh.userData.localGeometry);});
}
console.log('OK',steps,'relocated stops,',devices.size,'device zones, street, signs, vehicles, oriented footprints');
