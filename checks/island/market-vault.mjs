// Real openings in the arch, cable glazing in both directions and clear
// head height between the stalls. Use the existing aisle and court.
import assert from 'node:assert/strict';
import * as T from '../../vendor/three.module.js';
import {marketSite as site} from '../../city/architecture/sites.js';
import {arch,bazaarRoof} from '../../city/architecture/garden-forms.js';
import {harvest} from '../../city/architecture/market-inlay.js';
import {build} from '../../city/architecture/market.js';
import {shell} from '../../city/architecture/shell.js';
import {canWalk} from '../../city/places.js';
import {sceneBytes} from '../../city/architecture/resources.js';

let casts=0,feet=0;
function cast(objects,start,end,pass){
  const a=new T.Vector3(...start),dir=new T.Vector3(...end).sub(a);
  const ray=new T.Raycaster(a,dir.clone().normalize(),.001,dir.length());
  const hit=ray.intersectObjects(objects,false)[0];
  casts++;
  assert.equal(!!hit,pass,JSON.stringify({start,end,hit:hit?.point}));
}
const list=[],vault=shell(list);
bazaarRoof(vault,true);vault.finish();
const glass=list.filter(m=>m.material.transparent);
const stone=list.filter(m=>!m.material.transparent);
const inside=[],art=shell(inside);
harvest(art);art.finish();
const [x]=site.origin,[,,back,front]=site.plot;
for(const z of [front,back]){
  for(const d of [-.41,.127,.409]){
    const a=[x+d,3.465,z-.415],b=[x+d,3.465,z+.415];
    cast(glass,a,b,true);
    cast(stone,a,b,false);
  }
}
for(const west of [false,true]){
  for(const k of [1,2,4,5,7]){
    const z=back-.082+(front-back+.197)*(k+.5)/8;
    for(const row of [1,7]){
      const i=west?row:19-row;
      function mid(offset){
        const a=arch(i,z,offset),b=arch(i+1,z,offset);
        return a.map((v,n)=>(v+b[n])*.5);
      }
      cast(glass,mid(-.11),mid(.54),true);
      cast(stone,mid(-.11),mid(.54),false);
      cast(inside,mid(.57),mid(-.11),false);
    }
  }
  for(const z of [back+1.134,front-1.102])
    cast(inside,[x,1.643,z],arch(west?4.5:15.5,z,-.16),true);
}
assert.equal(inside.length,1);
const model=[];
for(const _ of build(model)){}
const solid=[];
for(const root of model){
  root.updateMatrixWorld(true);
  root.traverseVisible(m=>{if(m.isMesh&&!m.material.transparent&&!m.userData.active)solid.push(m);});
}
for(const offset of [-.367,0,.367]){
  for(let i=0;i<=140;i++){
    // The rear gate ends on the approach to the rain court. Its inlet
    // and the sky table are separate from this covered aisle.
    const point=site.world(x+offset,31.318+.062*i);
    assert.ok(canWalk(...point),'aisle '+point);feet++;
  }
  for(const y of [1.097,1.774,1.913])
    cast(solid,[x+offset,y,39.98],[x+offset,y,31.753],false);
}
console.log('PASS',casts,'rays',feet,'samples, inlay',sceneBytes(inside[0]).total,'B');
