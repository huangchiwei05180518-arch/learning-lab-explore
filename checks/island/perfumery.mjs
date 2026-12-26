import assert from 'node:assert/strict';
import {scents,jewels} from '../../city/architecture/department-plan.js';
import {waitingBench} from '../../city/architecture/mall-plan.js';
import {walks,pathTo} from '../../city/architecture/visits.js';
import {canWalk} from '../../city/places.js';
import {mallWalkElevation} from '../../city/mall-stairs.js';
import {inspection} from './mall-clearance.mjs';
const {blocked,aisle,report}=inspection();

for(const [l,r,n,f] of [scents,jewels,waitingBench]){
  blocked((l+r)/2,(n+f)/2);
  blocked(l-.095,(n+f)/2);
  blocked((l+r)/2,f+.095);
}
for(const d of [-.206,0,.206]){
  aisle(-2+d,31.116,-2+d,37.18);
  aisle(-2,34.146+d,.509,34.146+d);
  aisle(-.202+d,35.36,-.202+d,33.587);
}
const guide=walks.find(g=>g.id==='beauty');
const go=(x,z,h,u,v)=>!canWalk(u,v)?null:mallWalkElevation(x,z,h,u,v);
for(const [x,z] of [[-.9,34.512],[.219,33.73],[.505,34.295],[-1.073,33.575]]){
  const p={x,z,elevation:0};
  for(const stop of guide.stops){
    const route=pathTo(p,guide,stop,go);
    assert.ok(route.length,'no route from '+[p.x,p.z]);
    for(const [u,v] of route){
      const {x:a,z:b}=p,m=Math.ceil(Math.hypot(a-u,b-v)/.012);
      for(let j=1;j<=m;j++){
        const tx=a+(u-a)*j/m,tz=b+(v-b)*j/m;
        assert.equal(go(p.x,p.z,0,tx,tz),0,'clipped counter '+[tx,tz]);
        p.x=tx;p.z=tz;
      }
    }
  }
}
report();
