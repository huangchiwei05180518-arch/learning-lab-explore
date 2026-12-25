// The ball court and lane spans remain usable beneath a continuous new
// envelope. Sample the portal, each side of the floor and one roof light.
import assert from 'node:assert/strict';
import * as T from '../../vendor/three.module.js';
import {blocks} from '../../city/architecture/blocks.js';
import {gym,gymSign} from '../../city/architecture/sites.js';
import {sceneBytes,disposeBlock} from '../../city/architecture/resources.js';
import {builder} from '../../city/district-world.js';
import {batchMeshes} from '../../city/world.js';
import {canWalk} from '../../city/places.js';
import {buildingById} from '../../city/landmarks.js';
import {sportsAdvance,sportsUnderRoof,sportsSign,sportsSkyFloor,worldSports} from '../../city/sports-integration.mjs';

const block=blocks.find(b=>b.site===gym);
const {mount}=buildingById.get('sports');
const [sx,sz]=gym.pose(gym.entrances.sports);
assert.deepEqual(mount.slice(0,3),gymSign);
assert.deepEqual(sportsSign,worldSports(...gymSign));
assert.ok(!sportsUnderRoof(sx,sz));
for(const [x,z] of [[0,32.54],[-29,29.8],[34,-24],[12,-24.8],[0,-7]]){
  const p=gym.world(x,z);
  assert.ok(sportsUnderRoof(...p)&&sportsSkyFloor(...p)>gym.roof,'flight over '+[x,z]);
}
for(const x of [-2.6,0,2.6,-3.5,3.5,12]){
  const out=gym.world(x,29.5),inside=gym.world(x,29.3);
  assert.equal(sportsAdvance(...out,0,...inside),Math.abs(x)<3?0:null,'door at '+x);
}
for(const side of [-1,1]){
  for(const [u,z] of [[3.55,30.29],[6,30.02],[18,30.02],[37.29,10]]){
    const dest=gym.world(u*side,z);
    assert.equal(canWalk(...dest),false,'exterior clearance at '+[u*side,z]);
    assert.equal(sportsAdvance(...gym.world(u*side,z+.18),0,...dest),null);
  }
  assert.ok(canWalk(...gym.world(2.6*side,30.32)),'free edge of portal');
  assert.ok(canWalk(...gym.world(6*side,31.04)),'lateral approach');
}
assert.ok(gym.ceiling(6,29)>gym.ceiling(6,-23)+3.8);
assert.ok(gym.ceiling(30,4)<gym.ceiling(0,4)-5);

const heights=[];
for(const near of [false,true]){
  const list=[];
  if(near){
    const room=await block.load();
    for(const _ of room.build(list)){}
    assert.ok(list.some(m=>m.userData.fromStreet));
    assert.ok(!list.some(m=>m.userData.channel==='gymPass'||m.userData.channel==='serve'));
    for(const m of list)if(m.userData.fromStreet)m.visible=false;
    const indoor=await room.interior.load();
    for(const _ of indoor.build(list)){}
  }else block.preview(builder(list));
  const model=gym.place(batchMeshes(list,block.tile));
  const height=new T.Box3().setFromObject(model).max.y;
  heights.push(height);
  assert.ok(height<=gym.roof&&height<=mount[5]*gym.heightScale,'flight clearance');
  const solids=model.children.filter(m=>m.visible&&m.isMesh&&!m.material.transparent&&!m.userData.active);
  const hits=(x,y,z,dx,dy,dz,meshes=solids)=>{
    const start=new T.Vector3(...worldSports(x,y,z));
    const vector=new T.Vector3(...worldSports(x+dx,y+dy,z+dz)).sub(start);
    const ray=new T.Raycaster(start,vector.clone().normalize(),0,vector.length());
    return ray.intersectObjects(meshes,false);
  };
  for(const x of [-2.42,0,2.42])assert.equal(hits(x,1.56,38.4,0,0,-10.3).length,0,'portal');
  if(near){
    // From the running deck to the open end of the gallery. The
    // clerestory, unlike the teaching cutaway, must survive roof removal.
    const glass=model.children.filter(m=>m.isMesh&&m.material.transparent&&m.userData.architecture==='glass');
    const skin=glass.filter(m=>m.userData.roofPanel);
    const windows=glass.filter(m=>!m.userData.roofPanel);
    assert.ok(skin.length&&windows.length);
    for(const x of [-13.5,0,13.5])for(const z of [-18.4,18.4])
      assert.equal(hits(x,5.85,z,0,1,0).length,0,'clear running deck');
    assert.ok(hits(1.07,9.5,28.6,0,0,2,windows).length,'street clerestory glazing');
    assert.ok(hits(2.08,20,-7,0,-10,0,skin).length,'glass over the court');
    assert.equal(hits(2.08,20,-7,0,-10,0).length,0,'real roof opening');
    assert.ok(hits(2.08,20,0,0,-10,0).length,'retained solid crown');
    assert.ok(model.children.some(m=>m.userData.channel==='span'&&m.userData.active));
  }
  const size=sceneBytes(model).total;
  assert.ok(size<(near?7*1024*1024:135*1024));
  console.log('PASS',near?'hall':'street',size,'B, height',height.toFixed(3));
  disposeBlock(model);
}
assert.ok(Math.abs(heights[0]-heights[1])<.11,'consistent outline');
