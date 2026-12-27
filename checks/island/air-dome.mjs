// Walkable thresholds, apron clearance and rain-garden roof in both LODs.
// Cast against the batched triangles, not the analytic shell alone.
import assert from 'node:assert/strict';
import * as T from '../../vendor/three.module.js';
import {blocks} from '../../city/architecture/blocks.js';
import {airfield as site} from '../../city/architecture/sites.js';
import {landsidePlan,rainBasin} from '../../city/airport-landside.js?v=city-airport-landside-1';
import {canopyPoint} from '../../city/architecture/air-rim.js';
import {disposeBlock} from '../../city/architecture/resources.js';
import {canWalk} from '../../city/places.js';
import {builder} from '../../city/district-world.js';
import {batchMeshes} from '../../city/world.js';
import {buildingById} from '../../city/landmarks.js';

const block=blocks.find(b=>b.site===site),terminal=await block.load();
const {cx}=landsidePlan,{x:bx,z:bz,rx,rz}=rainBasin;
const scale=site.heightScale||1;
const world=([x,y,z])=>{
  const [a,b]=site.world(x,z);
  return new T.Vector3(a,(site.datum||0)+y*scale,b);
};
const zenith=buildingById.get('aviation-terminal').mount[5];
const heights=[];
for(const close of [false,true]){
  const list=[];
  if(close){
    for(const _ of terminal.build(list)){}
    for(const m of list)if(m.userData.fromStreet)m.visible=false;
    const room=await terminal.interior.load();
    for(const _ of room.build(list)){}
  }else block.preview(builder(list));
  const model=site.place(batchMeshes(list,block.tile));
  model.updateMatrixWorld(true);
  const glass=[],opaque=[];
  model.traverseVisible(m=>{
    if(m.isMesh)(m.material.transparent?glass:opaque).push(m);
  });
  const all=[...glass,...opaque];
  let rays=0;
  function hit(p,q,meshes=all){
    const from=world(p),delta=world(q).sub(from);
    const ray=new T.Raycaster(from,delta.clone().normalize(),0,delta.length());
    ray.layers.enableAll();rays++;
    return ray.intersectObjects(meshes,false)[0]?.point;
  }
  const values=[];
  let light=0;
  for(let i=0;i<64;i++){
    const theta=2*Math.PI*(i+.347)/64,dx=Math.cos(theta),dz=Math.sin(theta);
    const a=bx+.585*dx,b=bz+.585*dz;
    assert.equal(hit([a,10,b],[a,4.063,b]),undefined,'open eye of the funnel');
    for(const t of [.18,.344,.497,.656,.799,.924]){
      const [x,y,z]=canopyPoint(theta,t);
      const h=hit([x,10,z],[x,3.71,z])?.y;
      assert.ok(Number.isFinite(h),'hole at '+[i,t,x,z]);
      assert.ok(h<site.roofAt(...site.world(x,z))&&h<zenith*scale,'flight envelope');
      if(t===.497){
        assert.ok(h>6.26,'crown not raised');
        values.push(h);
      }
      if(hit([x,10,z],[x,3.72,z],glass))light++;
    }
    assert.ok(!canWalk(...site.world(bx+rx*dx,bz+rz*dz)),'rim collision');
    if(close){
      const u=bx+.595*dx,v=bz+.595*dz;
      assert.ok(hit([u,1.71,v],[bx,1.71,bz],glass),'water skin');
    }
  }
  for(const side of [-1,1])for(let i=0;i<=42;i++){
    const x=cx+side*.576,z=63.386+i*.089;
    assert.ok(canWalk(...site.world(x,z)),'entrance aisle '+[x,z]);
    assert.equal(hit([x,.202,z],[x,2.045,z],opaque),undefined,'overhead clearance '+[x,z]);
  }
  console.log(close?'near':'far',rays,'rays',light,'light',Math.min(...values),Math.max(...values));
  assert.ok(light>200);
  heights.push(values);
  disposeBlock(model);
}
const change=Math.max(...heights[0].map((y,i)=>Math.abs(y-heights[1][i])));
console.log('maximum crown difference',change);
assert.ok(change<.407);
console.log('PASS 128 rim checks, 172 aisle samples, glass and open rain well');
