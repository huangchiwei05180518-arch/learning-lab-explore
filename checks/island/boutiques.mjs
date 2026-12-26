import assert from 'node:assert/strict';
import {mall} from '../../city/architecture/sites.js';
import {northGate,boutiques,rear,northWalls} from '../../city/architecture/annex-plan.js';
import {inspection} from './mall-clearance.mjs';
const {aisle,blocked,report}=inspection();
const mid=(northGate[0]+northGate[1])/2;
assert.equal(mall.roofAt(...mall.world(mid,26)),7.89);
assert.equal(mall.roofAt(...mall.world(mid,23)),0);
assert.deepEqual(boutiques.map(d=>d.style),['linen','sport','evening']);
for(const d of [-.27,0,.27]){
  aisle(mid+d,31.045,mid+d,rear+.074);
  aisle(mid+d,rear+.074,mid+d,23.182,0,false);
  aisle(mid+d,23.182,11.9,23.182,0,false);
  aisle(11.9,23.182,11.9,27.96,0,false);
  for(const {z,entry} of boutiques)aisle(mid,z+d,entry,z+d);
}
for(const {x,z,w,stock:[l,r,n,f]} of boutiques){
  blocked((l+r)/2,(n+f)/2);
  for(const d of [-1,1])blocked(x,z+d*(w/2-.092));
}
for(const [l,r,n,f] of northWalls)blocked((l+r)/2,(n+f)/2);
report();
