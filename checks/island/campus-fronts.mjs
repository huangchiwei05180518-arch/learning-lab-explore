// A few matching measurements at the street detail switch and the course entrance.
import assert from 'node:assert/strict';
import * as T from '../../vendor/three.module.js';
import {blocks} from '../../city/architecture/blocks.js';
import {library,school} from '../../city/architecture/sites.js';
import {readingCeiling} from '../../city/architecture/campus-forms.js';
import {sceneBytes,disposeBlock} from '../../city/architecture/resources.js';
import {builder} from '../../city/district-world.js';
import {batchMeshes} from '../../city/world.js';
import {buildingById} from '../../city/landmarks.js';
import {canWalk} from '../../city/places.js';

assert.ok(readingCeiling(6,0)>readingCeiling(0,0)+1);
assert.ok(readingCeiling(-6,4)>readingCeiling(-6,0));
for(const site of [school,library]){
  const id=site.id, block=blocks.find(b=>b.site===site);
  const [u,z,yaw]=site.entrances[id],x=site.door.reduce((a,b)=>a+b)*.5;
  const [sx,sz]=site.world(u,z);
  assert.ok(Math.abs(x-u)<1e-8);
  assert.equal(yaw,Math.PI);
  assert.ok(canWalk(sx,sz));
  assert.ok(canWalk(...site.world(x,0)));
  assert.equal(site.roofAt(sx,sz),0);
  const {mount}=buildingById.get(id);
  assert.equal(mount[0],u);
  assert.ok(mount[1]>2.5);
  const heights=[];
  for(const near of [false,true]){
    const list=[];
    if(near){
      const room=await block.load();
      for(const _ of room.build(list)){}
    }else block.preview(builder(list));
    const model=site.place(batchMeshes(list,block.tile));
    const max=new T.Box3().setFromObject(model).max.y;
    heights.push(max);
    assert.ok(max<=site.roofAt(...site.world(0,1))&&max<=mount[5]+.01,id+' roof');
    const solids=model.children.filter(m=>m.isMesh&&!m.material.transparent&&!m.userData.active);
    const [toX,toZ]=site.world(x,1.05);
    const range=Math.hypot(toX-sx,toZ-sz);
    const forward=new T.Vector3(toX-sx,0,toZ-sz).normalize();
    // The sign and the inexpensive entrance must both leave a real opening.
    const ray=new T.Raycaster(new T.Vector3(sx,1.55,sz),forward,0,range);
    assert.equal(ray.intersectObjects(solids,false).length,0,id+' threshold');
    const size=sceneBytes(model).total;
    if(!near)assert.ok(size<140*1024);
    console.log(id,near?'inside':'street',size,'B, height',max.toFixed(3));
    disposeBlock(model);
  }
  assert.ok(Math.abs(heights[0]-heights[1])<.05,id+' profile');
}
