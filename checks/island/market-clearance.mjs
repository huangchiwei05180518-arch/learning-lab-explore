// The normal tour follows the centre aisle. A free walk along either
// edge must also keep the camera out of the posts and direction boards.
import assert from 'node:assert/strict';
import * as T from '../../vendor/three.module.js';
import {marketSite as market,skyDeck as sky} from '../../city/architecture/sites.js';
import {bazaarRoof} from '../../city/architecture/garden-forms.js';
import {shell} from '../../city/architecture/shell.js';
import {build} from '../../city/architecture/sky-studio.js';
import {meter,orrery} from '../../city/architecture/sky-plan.js';
import {eyeHeight,walkingHeight} from '../../city/terrain.js';
import {canWalk} from '../../city/places.js';
import {roofAt} from '../../city/walk.js';

const issues=[];
function expect(test,message){
  if(!test)issues.push(message);
}
function solid(list){
  const meshes=[];
  for(const root of list){
    root.updateMatrixWorld(true);
    root.traverseVisible(m=>{if(m.isMesh&&!m.material.transparent)meshes.push(m);});
  }
  return meshes;
}
function cast(meshes,point,dir,length){
  return new T.Raycaster(new T.Vector3(...point),new T.Vector3(...dir),.001,length)
    .intersectObjects(meshes,false)[0];
}

for(const near of [false,true]){
  const list=[],model=shell(list);
  bazaarRoof(model,near);model.finish();
  const frames=solid(list);
  for(const x of [11.562,14.142]){
    // Opposing rays meet the two faces of the new foot. Check the eye
    // between them, then check the approach just in front of the margin.
    for(const z of [37.41,32.78]){
      const a=cast(frames,[x,eyeHeight,z-.18],[0,0,1],.18);
      const b=cast(frames,[x,eyeHeight,z+.18],[0,0,-1],.18);
      assert.ok(a&&b,'missing arcade support at '+[x,z]);
      expect(!canWalk(...market.world(x,z)),'walk inside '+[near,x,z]);
    }
    assert.ok(canWalk(...market.world(x,37.54)),'open pavement '+x);
  }
}
for(const x of [11.71,12.866,13.99]){
  assert.ok(canWalk(...market.world(x,37.41)),'entry width '+x);
}

const list=[];
for(const _ of build(list)){}
const deck=solid(list);
// The twinkle meter now hangs below the north board. Keep the old eye
// rays: the meter must stop the walker exactly where it interrupts them.
// The strip beside the meter and the south sign remain passable.
const [north,south]=sky.westSigns;
for(const [board,offsets] of [[north,[meter.z,meter.z+.42,-1.087,-.95]],[south,[.76,.801,1.087]]]){
  for(const z of offsets){
    const [x,worldZ]=sky.world(board.x,z);
    const occupied=Math.abs(z-meter.z)<meter.width/2;
    assert.equal(canWalk(x,worldZ),!occupied,'clearance below sign '+z);
    const eye=walkingHeight(x,worldZ)+eyeHeight;
    for(const d of [-1,1]){
      const start=board.x-d*.30;
      const p=cast(deck,[start,eye,z],[d,0,0],.60);
      expect(!!p===occupied,'meter at eye height '+[d,z]);
      const head=cast(deck,[start,board.y,z],[d,0,0],.60);
      expect(!!head,'no overhead board '+[d,z]);
    }
    expect(roofAt(x,worldZ)>2.72,'insufficient headroom for raised sign '+z);
  }
}
const beside=meter.z+meter.width/2+.18;
for(const d of [-1,1]){
  const pos=sky.world(meter.x,beside);
  assert.ok(canWalk(...pos),'path beside the twinkle meter');
  assert.ok(!cast(deck,[meter.x-d*.30,walkingHeight(...pos)+eyeHeight,beside],[d,0,0],.60));
}
for(const point of [sky.world(north.x,0),sky.pose(orrery.views[0]).slice(0,2)]){
  assert.ok(canWalk(...point),'instrument or centreline blocked');
  assert.equal(roofAt(...point),0,'flight blocked beyond the boards');
}
assert.deepEqual(issues,[]);
console.log('PASS both detail levels, four arch feet, open aisle, two overhead signs and clear flight lane');
