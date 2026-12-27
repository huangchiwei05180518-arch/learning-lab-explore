// Measure both meshes. The roof and the opening above the city entrance
// are never inferred from the plan or from the number of rendered triangles.
import assert from 'node:assert/strict';
import * as T from '../../vendor/three.module.js';
import {shell} from '../../city/architecture/shell.js';
import {stationVault,clockPoint} from '../../city/architecture/terminal-forms.js';
import {stationSite} from '../../city/architecture/sites.js';
import {canopyEdge as edge,canopyHeight as h,ridgeX,canopyFeet,stationWalkDecision} from '../../city/island-station.js';

const [left,right,north,south,ceiling]=stationSite.roofs[0];
const profile=close=>{
  const list=[],builder=shell(list);
  stationVault(builder,close);builder.finish();
  for(const m of list){
    m.updateMatrixWorld(true);
    const {min,max}=new T.Box3().setFromObject(m,true);
    assert.ok(min.x>=left&&max.x<=right&&min.z>=north&&max.z<=south&&max.y<=ceiling,
      JSON.stringify({close,min,max}));
  }
  return list;
};
const low=profile(false),full=profile(true);
const hits=(m,p,d=[0,-1,0],limit=14)=>new T.Raycaster(new T.Vector3(...p),new T.Vector3(...d),0,limit).intersectObjects(m);
let samples=0,daylight=0,glazed=0;
assert.ok(h(ridgeX)>8.8&&h(-10.34)<5.2&&h(10.34)<5.2);
for(let x=-10.166;x<10.315;x+=.323){
  for(let z=-3.518;z<edge(x)-.047;z+=.377){
    const top=hits(full,[x,12,z])[0],far=hits(low,[x,12,z])[0];
    for(const r of [top,far]){
      assert.ok(r,'hole at '+[x,z]);
      assert.ok(Math.abs(r.point.y-h(x,z))<.387,'height at '+[x,z,r.point.y,h(x,z)]);
    }
    if(top.object.material.transparent)daylight++;
    assert.ok(Math.abs(top.point.y-far.point.y)<.235,'LOD at '+[x,z]);
    samples++;
  }
}
assert.ok(daylight>115,daylight);
for(let x=-8.875;x<9;x+=.283){
  const glass=hits(full,[x,3.77,2.022],[0,0,1],1.76);
  assert.ok(glass.some(r=>r.object.material.transparent),'missing glass at '+x);
  if(!glass.some(r=>!r.object.material.transparent))glazed++;
}
assert.ok(glazed>30,glazed);
const [cx,cy,cz]=clockPoint;
assert.ok(cy+.94<h(cx,cz)-.24);
for(const [x,z] of canopyFeet)assert.equal(stationWalkDecision(...stationSite.world(x,z)),false);
for(let x=-2.37;x<=2.37;x+=.2)assert.equal(hits(full,[x,1.61,2],[0,0,1],8).length,0);
console.log('OK',samples,'paired roof rays,',daylight,'clear skylight hits,',glazed,'gable sight lines, clock, door and four footings');
