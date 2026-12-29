// Check the production shore and the standing views through the waiting hall.
import assert from 'node:assert/strict';
import {Raycaster,Vector3,Box3} from '../../vendor/three.module.js';
import {harbour as site} from '../../city/architecture/sites.js';
import {vaultTop} from '../../city/architecture/pier-vault.js';
import {blocks} from '../../city/architecture/blocks.js';
import {builder} from '../../city/district-world.js';
import {batchMeshes} from '../../city/world.js';
import {canWalk} from '../../city/places.js';
import {walkingHeight,eyeHeight} from '../../city/terrain.js?v=city-seabed-2';
import {pierPlane as deck,pierHeight,pierIn,pierElevation,pierFloor} from '../../city/passenger-pier.js?v=city-passenger-service-1';
import {ferryCounter,passageChart,helm,hallPosts,benches,serviceObstacle} from '../../city/passenger-service.js?v=city-passenger-service-1';
import {sceneBytes} from '../../city/architecture/resources.js';

const block=blocks.find(b=>b.id==='port'),program=await block.load();
const [course]=program.walks,near=[],far=[];
for(const _ of program.build(near)){}
block.preview(builder(far));
const model=list=>{
  const group=batchMeshes(list),solid=[],glass=[];
  group.updateMatrixWorld(true);
  group.traverseVisible(m=>{
    if(!m.isMesh||m.userData.active||m.userData.architecture==='light')return;
    (m.material.transparent?glass:solid).push(m);
  });
  return {solid,glass,group};
};
const close=model(near),street=model(far);
const covered=typeof program.frameLimit==='function';
let rays=0,walks=0,gap=Infinity;
function hit(parts,x,y,z,dx,dy,dz,r){
  const cast=new Raycaster(new Vector3(x,y,z),new Vector3(dx,dy,dz).normalize(),.001,r);
  cast.layers.enableAll();rays++;
  return cast.intersectObjects(parts,false)[0]?.distance;
}
assert.ok(!site.shifted);
assert.equal(course.stops.length,12);
for(const [i,id] of [[2,'ferryTicket'],[3,'ferryMap'],[4,'rudder'],[8,'deckLight']]){
  const [,x,z,yaw,pitch,elevation=0]=course.stops[i];
  assert.equal(program.fixtureAt({x,z,yaw,pitch,elevation})?.[0],id);
}
// The return arrow must stay visible. Turning back, without a step,
// should put the same control back within reach.
{
  const [,x,z,yaw,pitch,elevation=0]=course.stops[10];
  assert.equal(program.fixtureAt({x,z,yaw,pitch,elevation}),null);
  assert.equal(program.fixtureAt({x,z,yaw:yaw-Math.PI,pitch,elevation})?.[0],'deckLight');
}
// The clear lower panes and the upper fanlights carry glass, never paint.
// The direction panel remains between the two real eye-level views.
for(const [x,v] of [[89.948,91.629],[94.497,93.413]]){
  const z=56.77,y=walkingHeight(v,z)+eyeHeight;
  assert.ok(canWalk(v,z));
  for(const rise of [-.121,.031,.237]){
    let d=Math.hypot(v-x,54.58-z,rise);
    const air=hit(close.solid,v,y,z,x-v,rise,54.58-z,d+.04);
    assert.equal(air,undefined,'blocked sight '+[v,x,rise,air]);
    assert.ok(Math.abs(hit(close.glass,v,y,z,x-v,rise,54.58-z,d+.05)-d)<.009);
  }
}
for(const x of [90.331,94.179]){
  assert.ok(hit(close.glass,x,3.014,55.63,0,0,-1,1.2)>.99);
  assert.ok(serviceObstacle(x,54.58)&&!canWalk(x,54.58));
}
for(const [x,z] of [...hallPosts,...benches]){
  assert.ok(serviceObstacle(x,z)&&!canWalk(x,z));
  walks++;
}
for(const [x,z] of [ferryCounter,passageChart,helm].map(a=>a.position)){
  assert.ok(serviceObstacle(x,z)&&!canWalk(x,z));walks++;
}
// Verify both spans and the rim continuously from above and inside.
for(const [level,m] of [['street',street],['near',close]]){
  for(const z of [54.918,57.203,59.347,61.451]){
    for(let i=0;i<=96;i++){
      const x=88.71+i*(95.808-88.71)/96;
      const h=vaultTop(x,z),y=h+.078-hit(m.solid,x,h+.078,z,0,-1,0,.19);
      assert.ok(Math.abs(y-h)<.049,'profile '+[level,x,z,y,h]);
      const outer=5.6-hit(m.solid,x,5.6,z,0,-1,0,3.21);
      assert.ok(outer<site.roofAt(...site.world(x,z)));
      if(covered){
        // The third line adds a separate folded canopy in the same block.
        const bottom=y+.036+hit(m.solid,x,y+.036,z,0,1,0,.536);
        assert.ok(bottom>y+.072&&outer>=bottom+.106,'roof gap '+[x,z,y,bottom,outer]);
        gap=Math.min(gap,bottom-y);
      }else assert.ok(Math.abs(y-outer)<.001);
    }
    for(const x of [90.074,94.358]){
      const top=2.766+hit(m.solid,x,2.766,z,0,1,0,1.813);
      assert.ok(Math.abs(vaultTop(x,z)-top-.106)<.043,'soffit '+[level,x,z,top]);
    }
  }
  console.log(level,'vertices / memory',sceneBytes(m.group).triangles*3,sceneBytes(m.group).total);
}
if(covered)console.log('Minimum gap between folded canopy and twin vaults (m)',gap);
const bounds=new Box3().setFromObject(close.group.getObjectByName('passenger-ferry'));
// The integrated hall can add several eaves before the ferry. Use
// the actual flight surface at all four vessel corners.
for(const x of [bounds.min.x,bounds.max.x])for(const z of [bounds.min.z,bounds.max.z])
  assert.ok(bounds.max.y<=site.roofAt(...site.world(x,z)),[x,z,bounds.max.y]);
for(let i=0;i<136;i++){
  const x=88.661+i*.061;
  for(const z of [59.688,60.3,60.91]){
    assert.ok(canWalk(x,z),'shelter aisle '+[x,z]);
    const h=walkingHeight(x,z);
    assert.equal(hit(close.solid,x,h+.216,z,0,1,0,1.874),undefined,'headroom '+[x,z]);
    walks++;
  }
}
for(let i=0;i<224;i++){
  const x=deck.foot+.019+i*(deck.walkEnd-deck.foot-.031)/223;
  for(const d of [-.669,0,.669]){
    const z=deck.z+d,step=pierElevation(x-.014,z,x,z);
    assert.ok(pierIn(x,z)&&Math.abs(step-pierHeight(x,z))<.00001);
    assert.equal(hit(close.solid,x,pierFloor(x)+.187,z,0,1,0,1.903),undefined,'deck '+[x,z]);
    walks++;
  }
  for(const s of [-1,1]){
    const u=deck.z+s*.687,v=deck.z+s*.77;
    assert.equal(pierElevation(x,u,x,v),null);
    assert.equal(pierElevation(x,v,x,u),null);
    walks+=2;
  }
}
assert.equal(pierElevation(118,deck.z,118.05,deck.z),null);
console.log('PASS',rays,'rays',walks,'walk/edge samples; two vaulted spans, curved glazing and closed pier');
