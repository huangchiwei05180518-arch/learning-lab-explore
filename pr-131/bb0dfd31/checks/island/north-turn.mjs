// The library's optional side trip crosses a public pavement, not either
// of the two stores facing it. Check actual paving at the turn and doors.
import assert from 'node:assert/strict';
import {Vector3,Raycaster} from '../../vendor/three.module.js';
import {library,mall,skyDeck,metroLine} from '../../city/architecture/sites.js';
import {interchange} from '../../city/architecture/visits.js';
import {northPassages} from '../../city/architecture/annex-plan.js';
import {trailMeshes} from '../../city/district-world.js';
import {paving} from '../../city/ground-finish.js';
import {canWalk} from '../../city/places.js';

const {axis,bend,apron,turn}=skyDeck.walkway;
const [tx,tz]=skyDeck.pose(skyDeck.entrances.observatory);
const [x,z]=library.pose(library.entrances.library);
const forward=interchange({x,z,elevation:0,mode:'walk'},'sky');
const back=interchange({x:tx,z:tz,elevation:0,mode:'walk'},'sky');
assert.deepEqual(forward.via.slice(-2),[[axis,bend],[tx,bend]]);
assert.deepEqual(forward.via,back.via.slice().reverse());
const lanes=trailMeshes(metroLine).filter(m=>m.material?.color?.getHex()===paving);
for(const lane of lanes)lane.updateMatrixWorld();
let n=0;
function check(u,v){
  const probe=new Raycaster(new Vector3(u,.25,v),new Vector3(0,-1,0),0,.251);
  const hits=probe.intersectObjects(lanes,false);
  assert.equal(new Set(hits.map(h=>h.object)).size,1,'one public pavement at '+[u,v]);
  assert.ok(Math.abs(hits[0].point.y-.088)<.001);
  assert.ok(canWalk(u,v),'no door or window blocking '+[u,v]);
  assert.ok(!mall.roofAt(u,v),'outside the mall at '+[u,v]);
  n++;
}
for(const side of [-.28,0,.28]){
  for(const u of [axis+.04,apron[0],...northPassages.map(([a,b])=>mall.world((a+b)/2,0)[0]),apron[1],tx-.02]){
    check(u,bend+side);
  }
  for(const v of [turn+1.25,apron[2]-.01,apron[2]+.01])check(axis+side,v);
  for(const v of [apron[3]-.01,apron[3]+.01,tz-.17])check(tx+side,v);
}
console.log('OK',n,'public pavement samples, both north gates and reciprocal library route');
