import assert from 'node:assert/strict';
import {mall} from '../../city/architecture/sites.js';
import {northGate,foodGate,kitchens,rear,table,stools} from '../../city/architecture/annex-plan.js';
import {inspection} from './mall-clearance.mjs';

const {aisle,blocked,report}=inspection();
const mid=(foodGate[0]+foodGate[1])/2,shops=(northGate[0]+northGate[1])/2;
assert.equal(mall.roofAt(...mall.world(mid,26)),7.89);
assert.equal(mall.roofAt(...mall.world(mid,23)),0);
assert.equal(new Set(kitchens.map(k=>k.code)).size,4);
for(const d of [-.32,0,.32]){
  aisle(mid+d,31.045,mid+d,rear+.074);
  aisle(mid+d,rear+.074,mid+d,23.182,0,false);
  aisle(mid+d,23.182,shops+d,23.182,0,false);
  aisle(shops,31.12+d,mid,31.12+d);
  for(const {x,z,side} of kitchens){
    aisle(mid,z+d,x+side*.147,z+d);
    blocked(x-side*.11,z+d);
  }
}
for(const [l,r,n,f] of [table,...stools])blocked((l+r)/2,(n+f)/2);
for(const [l,r,n,f] of stools)aisle(mid,(n+f)/2,l-.147,(n+f)/2);
report();
