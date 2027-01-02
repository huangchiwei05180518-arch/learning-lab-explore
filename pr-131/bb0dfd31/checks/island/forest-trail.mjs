// Render the real scenery, without the independent species observations.
import assert from 'node:assert/strict';
import {districts,districtAt,districtById} from '../../city/districts.js';
import {districtMeshes} from '../../city/district-world.js';
import {onHabitatTrail,walkingHeight} from '../../city/terrain.js';

let trees=0;
for(const p of districts.filter(p=>['broadleaf','mixed','conifer'].includes(p.terrain))){
  const [x,z,yaw]=p.entry;
  const trunks=districtMeshes({...p,observations:[]},new Map())
    .filter(o=>o.geometry.type==='CylinderGeometry');
  assert.ok(trunks.length,p.id);
  for(const {position:t} of trunks){
    assert.ok(!onHabitatTrail(t.x,t.z,1.6),[p.id,t.x,t.z]);
    trees++;
  }
  if(!p.band&&p.id!=='ecosystem-forest')continue;
  assert.equal(districtAt(x,z).id,p.id);
  // The first few steps, without adjusting the camera, follow the path.
  for(const d of [1,3,5])assert.ok(onHabitatTrail(x-d*Math.sin(yaw),z-d*Math.cos(yaw),.85),[p.id,d]);
}

const summit=districtById.get('mountain-band-alpine');
const [x,z]=summit.entry;
assert.equal(districtAt(x,z).id,summit.id);
for(const rock of districtMeshes(summit,new Map()).filter(o=>o.geometry.type==='IcosahedronGeometry')){
  assert.ok(Math.abs(rock.position.x-x)>rock.scale.x,'central rock');
}
// Sample either side of the old cutoff, then the walk to the overlook.
const jump=(a,b)=>Math.abs(walkingHeight(x,a)-walkingHeight(x,b));
assert.ok(jump(-112.01,-111.99)<.01);
const steps=Array.from({length:65},(_,i)=>jump(z-i/5,z-(i+1)/5));
const max=Math.max(...steps);
assert.ok(max<.16,max);
console.log('PASS',trees,'background trees clear of paths, six approaches, headwater max rise per 20 cm',max);
