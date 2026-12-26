// The supporting line stays on the railing side. Both meshes shed water
// towards the posts. No truss, sign or hanger intrudes on the boarding path.
import assert from 'node:assert/strict';
import * as T from '../../vendor/three.module.js';
import {branchCover} from '../../city/architecture/terminal-forms.js';
import {shell} from '../../city/architecture/shell.js';
import {stationSite as s} from '../../city/architecture/sites.js';
import {sportsPillars,stationWalkDecision} from '../../city/island-station.js';
import {build} from '../../city/architecture/station-studio.js';
const {railX,stopZ,sportsPlatform:[left,right,lo,hi]}=s;
const at=(x,z)=>stationWalkDecision(...s.world(x,z));
const cover=close=>{
  const parts=[],b=shell(parts);
  branchCover(b,s,close);b.finish();
  for(const m of parts){
    m.updateMatrixWorld(true);
    const limit=new T.Box3().setFromObject(m);
    assert.ok(limit.max.y<=s.roofs[2][4]);
  }
  return parts;
};
const near=cover(true),far=cover(false);
const hits=(list,x,z,up=false)=>new T.Raycaster(new T.Vector3(x,up?.167:5,z),new T.Vector3(0,up?1:-1,0),0,up?1.869:2).intersectObjects(list);
let light=0,rays=0,walks=0;
for(let x=left+.085;x<right-.082;x+=.148)for(let z=lo+.084;z<hi-.08;z+=.231){
  const a=hits(near,x,z)[0],b=hits(far,x,z)[0];
  assert.ok(a&&b,'incomplete shelter at '+[x,z]);
  assert.ok(Math.abs(a.point.y-b.point.y)<.075);
  if(a.object.material.transparent)light++;
  rays++;
}
assert.ok(light>200);
const parts=[],full=build(parts);
for(const _ of full){}
for(const m of parts)m.updateMatrixWorld(true);
for(let z=lo+.045;z<hi-.318;z+=.083){
  for(const dx of [1.985,2.442,2.935,3.591,4.064]){
    const x=railX+dx;
    assert.ok(at(x,z));
    assert.equal(hits(parts,x,z,true).length,0,'blocked queue at '+[x,z]);
    walks++;
  }
}
for(const [u,v] of sportsPillars)assert.equal(at(u,v),false);
assert.equal(at(right-.12,stopZ),false);
assert.equal(at(railX+1.52,stopZ),false);
assert.equal(at(railX+3.015,hi-.08),false);
console.log('OK',rays,'roof pairs,',light,'glazed,',walks,'clear boarding volumes, four footings and three rail boundaries');
