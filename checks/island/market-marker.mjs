// Exercise the actual switchable lettering and the fixed hexagon against
// the street and the loaded arcade. Both were splitting across the pier.
import assert from 'node:assert/strict';
import * as T from '../../vendor/three.module.js';
import {eyeHeight} from '../../city/terrain.js';
import {builder} from '../../city/district-world.js';
import {marketSite as site,mall} from '../../city/architecture/sites.js';
import {bazaarRoof} from '../../city/architecture/garden-forms.js';
import {shell} from '../../city/architecture/shell.js';
import {buildNeighborhoodMarket,marketBlocked} from '../../city/neighborhood-market.js';

const frame=[],hex=[],text=[];
function samples(out){
  return xyz=>{
    if(!xyz.some((n,i)=>i%3===1&&n>.5))return;
    const points=[];
    for(let i=0;i<xyz.length;i+=3)points.push(new T.Vector3().fromArray(xyz,i));
    // Look along the two outside edges and across the centre of the ink.
    points.sort((a,b)=>a.x-b.x);
    for(const f of [0,.25,.5,.75,1])out.push(points[Math.floor((points.length-1)*f)]);
  };
}
buildNeighborhoodMarket(builder(frame),samples(hex),samples(text));
assert.equal(hex.length,5);
assert.equal(text.length,5);
const misses=[];
for(const near of [false,true]){
  const roots=[],model=shell(roots);
  bazaarRoof(model,near);model.finish();
  const solids=[];
  for(const node of [...frame,...roots]){
    node.updateMatrixWorld(true);
    node.traverseVisible(m=>{if(m.isMesh&&!m.material.transparent)solids.push(m);});
  }
  const west=site.local(...mall.world(...mall.entrances['clothing-shop'].slice(0,2)));
  for(const [x,z] of [site.entrances.market,west]){
    const from=new T.Vector3(x,eyeHeight,z);
    const visible=p=>{
      const dir=p.clone().sub(from),length=dir.length();
      return !new T.Raycaster(from,dir.normalize(),.001,length-.001).intersectObjects(solids,false).length;
    };
    const clear=[hex,text].map(group=>group.filter(visible).length);
    console.log(near?'hall':'street',[x,z],'visible hexagon and characters (out of 5 each)',clear);
    if(clear.some(n=>n!==5))misses.push([near,x,z,...clear]);
  }
}
assert.deepEqual(misses,[],'market trail sign intersects a support');
for(const p of [...hex,...text]){
  assert.ok(marketBlocked(...site.world(p.x,p.z)),'marker overhangs a walking position');
}
console.log('Market plaque stays within the existing column margin.');
