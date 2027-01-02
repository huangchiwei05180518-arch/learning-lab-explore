import assert from 'node:assert/strict';
import {inspection} from './mall-clearance.mjs';
import {mall} from '../../city/architecture/sites.js';
import {fixtureAt} from '../../city/architecture/equipment.js';
import {till} from '../../city/architecture/fixtures.js';
import {districtAt} from '../../city/districts.js';
import {mallRoomAt} from '../../city/mall-layout.js';
import {canWalk} from '../../city/places.js';
import {mallWalkElevation} from '../../city/mall-stairs.js';
import {walks,pathTo} from '../../city/architecture/visits.js';

const {blocked,aisle,report}=inspection();
const h=2.55;
const lobby=walks.find(s=>s.id==='cinema');
const control=(x,z,elevation)=>fixtureAt({x,z,elevation})?.[0];
assert.equal(districtAt(-2,41,0).id,'shopping-centre');
assert.equal(mallRoomAt(-2,35),'mall-passage');
assert.equal(districtAt(...till.views[0].slice(0,2),h).id,'cinema');
for(let x=-2.5;x<.57;x+=.2)for(let z=33;z<=36.86;z+=.2)
  assert.equal(control(x,z,0),undefined,'residual ground-floor control');
for(const [i,[x,z]] of till.views.entries()){
  // The film is chosen at the till first, so no loose ticket print here.
  assert.equal(control(x,z,h),[undefined,'corn'][i]);
  assert.equal(control(x,z,0),undefined,'counters must not be operable from below');
  blocked(x,36.65,h);
}
blocked(1.033,35.7);
blocked(-11.002,35.38,h);
blocked(-8.583,34.79,h);
for(const d of [-.128,0,.128]){
  aisle(-2+d,31.17,-2+d,37.164);
  aisle(-2,35.824+d,.385,35.824+d);
  aisle(-6.449+d,31.351,-6.449+d,37.116,h);
  aisle(-6.438,35.475+d,-10.539,35.475+d,h);
  aisle(-6.438,37.12+d,-2.223,37.12+d,h);
  aisle(-10.978,31.33+d,-6.413,31.33+d,h);
}
const advance=(x,z,y,a,b)=>{
  const level=mallWalkElevation(x,z,y,a,b);
  return level===0&&!canWalk(...mall.world(a,b))?null:level;
};
for(const [x,z,elevation] of [[-1.369,30.166,0],[-2,41.51,0],[-8.958,33.635,h],[-6.49,35.49,h]]){
  const route=pathTo({x,z,elevation},lobby,lobby.stops[0],advance);
  assert.ok(route.length,'cannot get to the box office from '+[x,z]);
  assert.equal(route.at(-1)[2],h);
  if(!elevation)assert.ok(route.some(([u,v,y])=>u>=-5&&u<=-3&&v>=36.68&&y===h),'stairs bypassed');
}
assert.deepEqual(lobby.stops.map(s=>s[5]||0),[h,h,h,h,h,h,0]);
report();
