// Validate the actual deployed wheel meshes on the unmodified railway,
// including both transitions between tangent and curve.
import assert from 'node:assert/strict';
import * as T from '../../../vendor/three.module.js';
import {build} from '../../../city/architecture/station-studio.js';
import {stationSite} from '../../../city/architecture/sites.js';
import {railFrame,islandPlatforms} from '../../../city/station-line.js';
const list=[];
for(const _ of build(list)){}
const car=list.find(m=>m.name==='island-coach');
const axles=car.children.filter(m=>m.userData.isleAxle);
assert.equal(axles.length,4);
const journals=car.children.filter(m=>m.userData.isleJournal);
assert.equal(journals.length,axles.length);
const road=list.filter(m=>m.isMesh&&!m.material.transparent&&m.userData.architecture==='shell');
for(const m of road)m.updateMatrixWorld(true);
const cast=new T.Raycaster(),down=new T.Vector3(0,-1,0),up=new T.Vector3(0,1,0);
cast.layers.enableAll();
let gap=0,sideError=0,matrixError=0,side=0,clear=1,height=0;
let poses=0,rolling=0,hits=0,links=0,seatGap=1;
const [hall,west,gym]=islandPlatforms;
const {bend,radius}=stationSite;
const p=new T.Vector3();
function test(z,sample){
  car.rig.sync({z,open:0,destination:gym.id});
  for(const axle of axles){
    const at=z+axle.userData.isleAxle;
    const bearing=journals.find(m=>m.userData.isleJournal===axle.userData.isleAxle);
    assert(bearing.position.distanceTo(axle.position)<.000001&&bearing.rotation.z===0);
    assert.equal(bearing.rotation.y,axle.rotation.y);
    for(const sign of [-1,1]){
      const [x,v]=railFrame(at,sign*.683);
      p.set(0,0,sign*.683).applyMatrix4(axle.matrixWorld);
      sideError=Math.max(sideError,Math.hypot(p.x-x,p.z-v));
      rolling++;
      // The upper end of each bearing remains inside a seat base.
      p.set(0,.228,sign*.922).applyMatrix4(bearing.matrix);
      assert(p.y>.444&&p.y<.492&&Math.abs(p.z)>.321&&Math.abs(p.z)<1.201);
      assert(Math.abs(p.x)>.979&&Math.abs(p.x)<2.393);
      links++;
      p.set(0,0,sign*.683).applyMatrix4(axle.matrixWorld);
      if(sample){
        cast.near=.017;cast.far=.201;
        cast.set(p,down);
        const steel=cast.intersectObjects(road,false)[0];
        assert(steel&&steel.point.y>.054,'No rail under wheel at '+[z,at,sign,x,v]);
        // See the outside tread face from below, without changing culling.
        cast.set(p.setY(.013),up);
        const rim=cast.intersectObject(axle,false)[0];
        assert(rim,'missing tyre '+[z,sign,at]);
        gap=Math.max(gap,Math.abs(steel.point.y-rim.point.y));
        hits++;
      }
    }
    const a=axle.geometry.attributes.position;
    for(let i=0;i<a.count;i++){
      p.fromBufferAttribute(a,i).applyMatrix4(axle.matrix);
      clear=Math.min(clear,Math.abs(p.z));
      side=Math.max(side,Math.abs(p.z));
      height=Math.max(height,p.y);
      // Permanent aisle, seat base, end plates and side-sill bounds.
      seatGap=Math.min(seatGap,.444-p.y,Math.abs(p.x)-1.01,2.365-Math.abs(p.x),
        Math.abs(p.z)-.343,1.144-Math.abs(p.z));
      matrixError=Math.max(matrixError,Math.abs(p.x-axle.userData.isleAxle));
    }
    assert(Math.abs(axle.rotation.z+z/.171)<.00001);
  }
  poses++;
}
for(let i=0;i<=360;i++)test(west.z+(gym.z-west.z)*i/360,i%9===0);
for(const base of [bend,bend+Math.PI*radius/2]){
  for(let i=-70;i<=70;i++)test(base+i*.036,i%10===0);
}
for(const stop of [hall,west,gym])test(stop.z,true);
console.log('poses,wheel_positions,tread_rays,rail_offset_m,max_gap_m,min_centre_m,max_side_m,max_top_m,max_axle_dx_m,attachments,seat_clearance_m');
console.log([poses,rolling,hits,sideError,gap,clear,side,height,matrixError,links,seatGap].map(n=>+n.toFixed(7)).join(','));
assert(links===rolling&&seatGap>0);
assert(sideError<.00001&&gap<.017&&clear>.335&&side<1.251&&height<.443&&matrixError<.448);
