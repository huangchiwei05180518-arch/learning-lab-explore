// The approach belongs to the airport. Do not narrow the adjoining gallery
// terrace or make a hidden barrier to "fix" overlapping shrubs.
import assert from 'node:assert/strict';
import {airfield,waferLab} from '../../city/architecture/sites.js';
import {airportGardens,plantedEdges} from '../../city/architecture/air-rim.js';
import {canWalk} from '../../city/places.js';
import {shell} from '../../city/architecture/shell.js';
let feet=0;
for(const [x,z,X,Z,w] of plantedEdges){
  const length=Math.hypot(X-x,Z-z),n=Math.ceil(length/.088);
  for(let k=0;k<=n;k++)for(const d of [-w,-w/2,0,w/2,w]){
    const p=airfield.world(x+k/n*(X-x)+(Z-z)*d/length,z+k/n*(Z-z)-(X-x)*d/length);
    assert.ok(!canWalk(...p),'walkable plinth '+p);
    feet++;
  }
}
const list=[],scene=shell(list);
airportGardens(scene);scene.finish();
const ext=waferLab.extension;
if(ext){
  assert.equal(airfield.shifted||waferLab.shifted,false);
  const edge=ext.hall[0];
  let maximum=-Infinity;
  for(const mesh of list){
    const p=mesh.geometry.attributes.position;
    for(let i=0;i<p.count;i++)if(p.getZ(i)>=ext.rear)
      maximum=Math.max(maximum,p.getX(i));
  }
  // Check right through to the end of the airport, including the space
  // beside future exhibits, instead of relying on today's rear wall.
  const clearance=edge-maximum;
  console.log('eastmost planted vertex',maximum,'gallery edge',edge,'gap',clearance);
  assert.ok(clearance>.09,'growth would expose planting through the wall');
  for(let i=0;i<19;i++)for(let j=0;j<18;j++){
    const point=waferLab.world(-16.355+i*.054,ext.aisle+j*.122);
    assert.ok(canWalk(...point),'blocked terrace '+point);
    feet++;
  }
  assert.ok(canWalk(...waferLab.world(-15.92,54.324)));
}
console.log('PASS',feet,'plinth and terrace samples');
