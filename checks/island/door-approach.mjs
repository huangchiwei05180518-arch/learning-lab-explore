// Exercise both sides of a hall in the site's frame, including the wait for import().
import assert from 'node:assert/strict';
import * as T from '../../vendor/three.module.js';
import {createBlocks} from '../../city/architecture/blocks.js';
import {airfield,stationSite,school,library} from '../../city/architecture/sites.js';
import {limits} from '../../city/architecture/resources.js';
import {interior as terminal} from '../../city/architecture/terminal.js';

const pending=[],events=[],scene=new T.Scene(),camera=new T.PerspectiveCamera();
globalThis.requestAnimationFrame=cb=>pending.push(cb);
const loader=createBlocks({scene,software:false,refresh(){},
  equipment:{register(){},unregister(){}},
  measure(phase,id){
    if(id.endsWith('/inside'))events.push(phase);
    const sum=loader.sizes().reduce((n,r)=>n+r.total,0);
    assert.ok(sum<=limits.active);
    return sum;
  }
});
async function frame(){
  await new Promise(resolve=>setImmediate(resolve));
  for(const fn of pending.splice(0))fn();
}
async function ready(id,lod){
  const ok=()=>loader.sizes().some(r=>r.id===id&&r.lod===lod);
  for(let i=0;i<150&&!ok();i++)await frame();
  assert.ok(ok(),id+' '+lod+' '+events);
}
const child=()=>loader.sizes().filter(r=>r.id.endsWith('/inside'));
const doors=[
  // The first stripe now prefetches the centre lane. Test the narrow
  // opening with its own reach, and the short off-axis approach separately.
  ...terminal.entries.map(({left,right,sill,inward,reach},i)=>
    [airfield,i?right-.44:(left+right)/2,sill,inward,reach]),
  [stationSite,0,stationSite.hall[3],-1,3.4],
  [stationSite,0,stationSite.hall[2],1,1.68],
  ...[school,library].map(s=>[s,(s.door[0]+s.door[1])/2,s.front,1,(s.front-s.lane[2])*.78])
];
for(const [site,center,sill,sign,reach] of doors){
  const yaw=site.heading+(sign>0?Math.PI:0);
  function step(d,opts={},offset=0,vehicle=''){
    const [x,z]=site.world(center+offset,sill-d*sign);
    const p={x,z,mode:'walk',yaw,lift:0,elevation:0,...opts};
    loader.update(p,'',camera,vehicle);
    return p;
  }
  const away=reach+.42,approach=reach-.16;
  step(away);
  await ready(site.id,'near');
  events.length=0;
  step(away);
  step(approach,{yaw:yaw+Math.PI});
  step(approach,{},.31);
  step(approach);
  step(away);
  step(approach,{},0,site.id);
  step(away);
  step(approach,{elevation:1});
  step(away);
  step(approach,{flying:true});
  assert.deepEqual(events,[],'passing or in transit');
  step(away);
  const outside=step(approach);
  assert.equal(loader.status(outside),'');
  assert.equal(loader.interiorAt(outside),undefined);
  step(away);
  assert.deepEqual(events,['interior-request','interior-cancel']);
  await frame();
  assert.deepEqual(child(),[]);
  step(approach);
  await ready(site.id+'/inside','local');
  step(approach,{yaw:yaw+Math.PI/2});
  step(reach+.1);
  assert.equal(loader.interiorAt(outside),undefined);
  assert.equal(child().length,1);
  const inside=step(-.36);
  assert.ok(loader.interiorAt(inside));
  assert.equal(loader.status(inside),'');
  step(.08);
  assert.equal(child().length,1,'sill tolerance');
  step(.32);
  step(.32);
  assert.deepEqual(child(),[]);
  assert.deepEqual(events.filter(e=>!['interior-build','interior-admit'].includes(e)),
    ['interior-request','interior-cancel','interior-request','interior-ready','interior-release']);
  console.log(site.id,'sill',sill,'pass, cancel, re-enter, retreat OK');
}
