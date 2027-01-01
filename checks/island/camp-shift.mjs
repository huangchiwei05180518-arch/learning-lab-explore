// Exercise the same thresholds, fixtures and derived routes used in the walk.
// The original exhibition has a separate mesh and expansion test (camp-growth).
import assert from 'node:assert/strict';
import {campEntry,campOrigin,campRoof,campRooms,post,atPost,campIndoorAt} from '../../city/camp-exhibition.js';
import {centre,planPost} from '../../city/architecture/camp-post.js';
import {createCampShift} from '../../city/camp-shift.js';
import {streetStep,flightClear} from '../../city/walk.js';
import {districtAt} from '../../city/districts.js';
import {canWalk} from '../../city/places.js';
import {pathTo} from '../../city/architecture/visits.js';

const d=createCampShift();
const venue='camp-visitor';
const walk=d.start();
assert.equal(d.journal.light,1);
assert.equal(d.journal.missing,1);
let [ax,az]=campEntry,metres=0,n=0;
for(const [i,leg] of walk.stops.entries()){
  const [go,x,z,yaw]=leg;
  const path=pathTo({x:ax,z:az,elevation:0},walk,leg,streetStep);
  assert.ok(path.length,go);
  for(const [bx,bz] of path){
    const len=Math.hypot(bx-ax,bz-az);
    const steps=Math.max(1,Math.ceil(len/.103));
    let px=ax,pz=az;
    for(let k=1;k<=steps;k++){
      const x=ax+(bx-ax)*k/steps,z=az+(bz-az)*k/steps;
      assert.equal(streetStep(px,pz,0,x,z),0,go+' '+x+' '+z);
      assert.equal(districtAt(x,z)?.id,venue,go);
      assert.ok(canWalk(x,z),go);
      px=x;pz=z;n++;
    }
    metres+=len;ax=bx;az=bz;
  }
  assert.ok(Math.hypot(ax-x,az-z)<.01,go);
  if(i===post.tables.length)break;
  assert.equal(d.route({x,z}),walk);
  assert.equal(walk.freeStep(),i);
  assert.deepEqual(d.fixture({x,z,yaw}),['studyCampDuty',post.tables[i][1]]);
  assert.ok(!d.workAt({x,z,yaw:yaw+Math.PI})&&!d.workAt({x,z,yaw,flying:true}));
  const receipt=walk.observations.get(go);
  assert.equal(d.feedback({x,z},receipt),receipt);
  d.journal.at++;
  assert.notEqual(d.feedback({x,z},receipt),receipt);
  assert.equal(d.feedback({x:x+2,z},''),'');
  assert.equal(d.feedback({x,z,flying:true},''),'');
}
assert.ok(!d.route({x:ax,z:az})&&d.journal.at===-1);
d.start();
assert.equal(d.journal.light,2);
assert.equal(d.journal.missing,0);
for(const r of post.buildings){
  const [x,z]=centre(r.bounds);
  assert.equal(campIndoorAt(x,z),r.id);
  assert.equal(atPost(x,z),r.id);
  assert.ok(!flightClear(x,z,1)&&flightClear(x,z,5));
  for(const wall of r.walls)assert.equal(canWalk(...centre(wall)),false,r.id);
}
for(const solid of [...post.posts,...post.beds,...post.cabinets,post.mast,post.radio,
  post.desk,post.display,post.kit,...post.trees,...post.crew.map(v=>v.rect)]){
  assert.ok(!canWalk(...centre(solid)),solid.join(','));
}
// The coach stands beside the centre line. Sample the empty outside lane.
const x=post.lanes[0]+2.6,z=centre(post.lanes)[1];
assert.ok(canWalk(x,z)&&flightClear(x,z,.06)&&!campRoof(x,z));
assert.equal(campRoof(1,post.bounds[3]+8),0);
const later=planPost(campRooms.map(r=>({...r,back:r.back+9})),campOrigin);
assert.ok(Math.abs(later.top-post.top-9)<.001);
assert.deepEqual(later.booth,post.booth);
for(let i=1;i<post.tables.length;i++)assert.ok(Math.abs(later.tables[i][3]-post.tables[i][3]-9)<.001);
console.log('PASS',walk.stops.length,'legs',metres.toFixed(2),'m',n,'positions, 3 roof clearances, 4 doors and collection growth');
