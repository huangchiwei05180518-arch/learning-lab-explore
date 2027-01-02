// Run in a second source tree containing only the requested roster edit.
// No overrides of the walking engine, the municipality or the room factory.
import assert from 'node:assert/strict';
import * as T from '../../../vendor/three.module.js';
import {clinic as site} from '../../../city/architecture/sites.js';
import {canWalk} from '../../../city/places.js';
import {hospitalInteriorAt,clinicPoints} from '../../../city/hospital-lobby.js';
import {hospitalPlan as plan,planHospital} from '../../../city/architecture/civic-landmarks/hospital-plan.js';
import {healthWorks} from '../../../city/architecture/health-collection.js';
import {units} from '../../../city/architecture/civic-landmarks/hospital-units.js';
import {doorTravel,waitAtDoor} from '../../../city/architecture/civic-landmarks/hospital-threshold.js';
import {blocks} from '../../../city/architecture/blocks.js';
import {pathTo,indoorFloor} from '../../../city/architecture/visits.js';
import {batchMeshes} from '../../../city/world.js';
import {builder} from '../../../city/district-world.js';
import {sceneBytes,disposeBlock} from '../../../city/architecture/resources.js';
import {hospitalWindows} from './hospital-windows.mjs';

const expected=Number(process.argv[2]??0);
assert.equal(units.length,expected);
const block=blocks.find(b=>b.site===site),course=await block.load(),interior=await course.interior.load();
const [route]=course.walks;
assert.equal(route.stops.length,13+expected+(healthWorks.length?6+healthWorks.length:0));
assert.equal(clinicPoints.length,7+expected);
assert.equal(plan.openings.length,expected);
const [x,z,yaw,pitch]=site.pose(site.entrances.hospital);
const place={x,z,yaw,pitch,elevation:0,mode:'walk'};
const walkable=(u,v)=>canWalk(...site.world(u,v));
const advance=(x,z,y,u,v)=>canWalk(u,v)?indoorFloor(x,z,y,u,v):null;
let segments=0;
for(const stop of route.stops){
  const path=pathTo(place,route,stop,advance);
  assert.ok(path.length,stop[0]);
  for(const [u,v] of path){
    const n=Math.ceil(Math.hypot(place.x-u,place.z-v)/.01);
    for(let i=1;i<=n;i++){
      assert.ok(canWalk(place.x+(u-place.x)*i/n,place.z+(v-place.z)*i/n),'path '+stop[0]);
      segments++;
    }
    Object.assign(place,{x:u,z:v});
  }
}
assert.deepEqual([place.x,place.z],[x,z]);
for(const {room,device,stop} of units){
  const [a,b,c,d]=room.bounds,{x:u,z:v}=room.door;
  assert.ok(!walkable(a-.09,v),'new outside wall');
  assert.ok(!walkable(u,c+.116),'partition');
  assert.ok(!walkable(...device.position),'care equipment');
  assert.ok(walkable(stop[1],stop[2]),'inside stop');
  assert.ok(hospitalInteriorAt(...site.world(stop[1],stop[2])));
  assert.ok(!hospitalInteriorAt(...site.world(a-.26,v)));
  assert.ok(!walkable(a+.15,(c+d)/2));
  assert.ok(site.roofAt(...site.world((a+b)/2,(c+d)/2))>room.cap);
  for(let x=b-.396;x<u+.41;x+=.01){
    assert.ok(walkable(x,v)&&hospitalInteriorAt(...site.world(x,v)),'accessible portal '+x);
  }
  for(const target of route.stops){
    const [x,z]=site.world(stop[1],stop[2]);
    assert.ok(pathTo({x,z,elevation:0},route,target,advance).length,target[0]+' from '+room.id);
  }
}
for(const x of [-1.2,0,1.2]){
  for(let z=plan.outer+1.35;z>=-.486;z-=.003){
    const [u,v]=site.world(x,z);
    const p={x:u,z:v,mode:'walk',elevation:0};
    if(z<=plan.outer)assert.ok(course.interior.contains(p));
    const inner=doorTravel(x,z,'inner',true),outer=doorTravel(x,z,'outer',true);
    assert.ok(!(inner&&outer));
    for(const gate of ['outer','inner']){
      if(Math.abs(z-plan[gate])<.196)assert.equal(doorTravel(x,z,gate,true),1);
    }
    if(z>plan.inner&&z<=plan.mid){
      assert.ok(waitAtDoor(site,p,true,false));
      assert.ok(!waitAtDoor(site,p,true,true));
      assert.ok(!waitAtDoor(site,p,true,false,...site.world(x,z+.04)));
    }
  }
}
const sizes={};
for(const kind of ['street','near','inside']){
  const pieces=[];
  if(kind==='street')block.preview(builder(pieces));
  else for(const _ of (kind==='near'?course:interior).build(pieces)){}
  const model=site.place(batchMeshes(pieces));
  model.updateMatrixWorld(true);
  const bounds=new T.Box3().setFromObject(model);
  assert.ok(!bounds.isEmpty());
  sizes[kind]={extent:bounds.getSize(new T.Vector3()).toArray(),bytes:sceneBytes(model).total};
  if(kind==='inside'&&expected){
    const seen=new Set(),p=new T.Vector3();
    let samples=0;
    for(const m of model.children){
      if(!m.isMesh||m.userData.architecture==='signs')continue;
      const g=m.geometry,pos=g.attributes.position;
      const vertex=i=>new T.Vector3().fromBufferAttribute(pos,g.index?g.index.getX(i):i).applyMatrix4(m.matrixWorld);
      for(let i=0;i<(g.index?.count??pos.count);i+=3){
        const triangle=[vertex(i),vertex(i+1),vertex(i+2)];
        const left=plan.hall.bounds[0];
        if(triangle.every(v=>site.local(v.x,v.z)[0]>left+.09))continue;
        for(let j=0;j<3;j++){
          const a=triangle[j],b=triangle[(j+1)%3],n=Math.max(1,Math.ceil(a.distanceTo(b)/.025));
          for(let k=0;k<=n;k++){
            p.lerpVectors(a,b,k/n);
            if(p.y<.21||p.y>2.08)continue;
            const [u,v]=site.local(p.x,p.z);
            if(u>left+.09)continue;
            const room=plan.rooms.find(r=>v>=r.bounds[2]&&v<=r.bounds[3]);
            if(!room)continue;
            assert.ok(!canWalk(p.x,p.z),'exposed bedside or doorway detail '+p.toArray());
            seen.add(room.id);
            samples++;
          }
        }
      }
    }
    assert.equal(seen.size,expected);
    sizes[kind].surfaceSamples=samples;
  }
  if(kind!=='inside'){
    assert.ok(bounds.max.y<=site.roof&&bounds.max.y>=site.roof-.43,'roof bound');
    const local=([x,y,z])=>{
      const [u,v]=site.world(x,z);
      return new T.Vector3(u,y,v);
    };
    const solids=model.children.filter(m=>m.isMesh&&!m.material.transparent);
    function hits(a,b){
      const origin=local(a),delta=local(b).sub(origin),end=delta.length();
      return new T.Raycaster(origin,delta.normalize(),0,end).intersectObjects(solids,false).length;
    }
    hospitalWindows({site,course,near:kind==='near',model,hits,canWalk});
    for(const {room} of units){
      const {x,z}=room.door;
      assert.equal(hits([x-.4,1.58,z],[x+.4,1.58,z]),0);
      assert.ok(hits([x-.32,4.321,z],[x+.32,4.321,z]),'no open upper floor');
      assert.ok(site.roofAt(...site.world(x,z))>=Math.max(room.cap,plan.hall.cap));
      assert.ok(hits([x-2.874,1.58,z],[x-.4,1.58,z])>0);
    }
  }
  disposeBlock(model);
}
const duplicate={id:'dupe',kind:'ward',bay:'front'};
assert.throws(()=>planHospital([plan.hall,duplicate,duplicate]));
assert.throws(()=>planHospital([plan.hall,duplicate,{...duplicate,id:'next'}]));
assert.throws(()=>planHospital([plan.hall,{...duplicate,kind:'unknown'}]));
console.log(JSON.stringify({units:units.map(({room,stop})=>[room.id,room.kind,room.bounds,room.door,room.bands,room.cap,stop]),
  footprint:site.footprint,stops:route.stops.length,segments,sizes}));
