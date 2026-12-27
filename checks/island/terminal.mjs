// Local coordinates so moving the station does not require new test poses.
import assert from 'node:assert/strict';
import * as T from '../../vendor/three.module.js';
import {blocks} from '../../city/architecture/blocks.js';
import {stationSite as site} from '../../city/architecture/sites.js';
import {sceneBytes,disposeBlock} from '../../city/architecture/resources.js';
import {canWalk} from '../../city/places.js';
import {builder} from '../../city/district-world.js';
import {batchMeshes} from '../../city/world.js';
import {createIslandLine} from '../../city/station-line.js';
import {ridgeX,canopyEdge,canopyFeet,sportsPillars,platformPosts,stationFlightArea,stationPath} from '../../city/island-station.js';

const block=blocks.find(b=>b.site===site);
const {build,present}=await block.load();
const local=(x,y,z)=>{
  const [u,v]=site.world(x,z);
  return new T.Vector3(u,(site.datum||0)+y*(site.heightScale||1),v);
};
const walk=(x,z)=>canWalk(...site.world(x,z));
for(const foot of [...canopyFeet,...sportsPillars])assert.equal(walk(...foot),false,'pier '+foot);
for(const x of [platformPosts[0],platformPosts.at(-1)])assert.equal(walk(x,-3.22),false);
// The ridge moved east toward the bus. Pin both ends and its measured
// peak instead of using a slope from the former timber roof.
assert.ok(Math.abs(canopyEdge(4.7)-6.725)<.001&&Math.abs(canopyEdge(-4.7)-5.78)<.001);
assert.ok(ridgeX>0&&Math.abs(canopyEdge(ridgeX)-7.46)<.001);
for(let k=1;k<40;k++){
  const x=k*.25;
  assert.ok(canopyEdge(x)>canopyEdge(-x),'transfer edge '+x);
  assert.ok(canopyEdge(x)<canopyEdge(ridgeX),'center ridge '+x);
}
assert.ok(site.link[1][0]>4.7);
assert.ok(canopyEdge(4.7)<site.roofs[0][3]);
assert.ok(stationFlightArea(...site.pose(site.entrances['island-station'])));
assert.ok(!site.roofAt(...site.pose(site.entrances['island-station'])));
assert.ok(!stationFlightArea(...site.world(-10,-38)),'exclude unbuilt rectangle');
for(const [i,end] of stationPath.entries()){
  const [x,z]=stationPath[i-1]||end;
  assert.ok(stationFlightArea(...end)&&stationFlightArea((x+end[0])/2,(z+end[1])/2),'transfer path');
}
assert.ok(site.roofAt(...site.world(4.7,7.18))>9,'roof over the square');
assert.ok(site.roofAt(...site.world(0,-5.23))>4,'platform canopy');
const heights=[];
for(const near of [false,true]){
  const list=[];
  if(near){for(const _ of build(list)){}}
  else block.preview(builder(list));
  const model=site.place(batchMeshes(list,block.tile));
  const height=new T.Box3().setFromObject(model).max.y;
  heights.push(height);
  assert.ok(height<site.roofs[0][4]&&height>8.95,'roof clearance '+height);
  const solids=model.children.filter(m=>m.isMesh&&!m.material.transparent);
  const ray=(from,to,meshes=solids)=>{
    const start=local(...from),delta=local(...to).sub(start);
    const dist=delta.length();
    return new T.Raycaster(start,delta.normalize(),0,dist).intersectObjects(meshes,false);
  };
  for(const x of [-2.12,0,2.12]){
    assert.ok(walk(x,3.55),'clear entrance');
    assert.equal(ray([x,1.6,8.7],[x,1.6,2.51]).length,0,'entrance at '+x);
  }
  for(const x of [-27.47,1.77]){
    assert.ok(ray([x,7,-5.8],[x,3,-5.8]).length,'platform roof');
    assert.equal(ray([x,2.4,-5.8],[x,2.4,-6.44]).length,0,'open apron');
  }
  // Test the far span too. It shares one run of faces across all
  // nine uprights, including the approach to the west platform.
  for(const x of [-36.83,-11.245,8.846]){
    for(const z of [-6.62,-3.08]){
      const panel=ray([x,5,z],[x,3.5,z])[0];
      assert.ok(panel && panel.point.y>=local(x,3.92,z).y,'folded platform roof '+[x,z]);
    }
  }
  const {railX,stopZ}=site;
  for(const d of [-5.37,0,5.37]){
    const z=stopZ+d;
    // The two wings are solid on either side of a glazed skylight.
    for(const u of [1.94,4.17,5.081]){
      const x=railX+u;
      assert.ok(ray([x,4.11,z],[x,3.32,z]).length,'arena canopy '+[u,d]);
    }
    assert.ok(walk(railX+3.015,z),'walk under the arena canopy '+d);
    assert.equal(ray([railX+3.015,1.64,z],[railX+1.73,1.64,z]).length,0,'boarding edge '+d);
  }
  // A flight starts at the eye, not at the centre of the nominal
  // platform. Check the rendered skin, including a near-only end rib.
  const west=[[-18.55,-2.825],[-29,-3.69],[8.957,-5.22]];
  const end=[railX+2.131,site.sportsPlatform[2]-.021];
  for(const [x,z] of [west[0],west[1],end])assert.ok(walk(x,z),'walk under eaves '+[x,z]);
  for(const [x,z] of [...west,...(near?[end]:[])]){
    const top=ray([x,5.43,z],[x,2.7,z])[0];
    assert.ok(top && site.roofAt(...site.world(x,z))>=top.point.y,'takeoff through eave '+[x,z]);
  }
  for(const [x,z] of [[-18.55,-2.474],[railX+2.131,site.sportsPlatform[2]-.13]]){
    assert.ok(walk(x,z),'clear sky walk '+[x,z]);
    assert.equal(site.roofAt(...site.world(x,z)),0,'clear sky flight '+[x,z]);
    assert.equal(ray([x,6,z],[x,2.6,z]).length,0,'clear sky mesh '+[x,z]);
  }
  if(near){
    const glass=model.children.filter(m=>m.userData.architecture==='glass');
    const light=ray([.21,9.7,.54],[.21,4.3,.54],glass);
    assert.equal(light.length,1,'skylight');
    assert.equal(ray([.21,9.7,.54],[.21,4.3,.54]).length,0,'unblocked light');
    assert.ok(ray([7.87,1.69,1.1],[12.56,1.69,1.1],glass).length,'side window');
    assert.ok(!walk(9.18,1.1),'not a walk-through opening');
    const line=createIslandLine(),hands=model.children.filter(e=>e.userData.localDial);
    assert.equal(hands.length,4);
    const now=Date.now;
    try{
      for(const [hour,min] of [[11,59],[12,0],[19,15]]){
        Date.now=()=>new Date(2026,0,4,hour,min,0).valueOf();
        present(model,line);
        for(const hand of hands){
          const [x,y,z,period]=hand.userData.localDial;
          assert.deepEqual(hand.position.toArray(),[x,y,z]);
          const a=2*Math.PI*((hour*60+min)%period)/period;
          assert.ok(Math.abs(hand.rotation.z+a)<1e-6,'clock '+period);
        }
      }
    }finally{Date.now=now;}
  }
  const bytes=sceneBytes(model).total;
  console.log(near?'hall':'street',height.toFixed(3),bytes,'B');
  assert.ok(bytes<(near?8*1024*1024:130*1024));
  disposeBlock(model);
}
assert.ok(Math.abs(heights[0]-heights[1])<.082,'same ridge');
console.log('PASS terminal, roof light, boarding, two clocks');
