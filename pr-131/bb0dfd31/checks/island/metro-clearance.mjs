// Check both sets of moving doors with the original station coordinates.
// Use the finished train model, including its transparent child panes.
import assert from 'node:assert/strict';
import {Vector3,Box3,Raycaster} from '../../vendor/three.module.js';
import {build,present} from '../../city/architecture/metro-studio.js';
import {batchMeshes} from '../../city/world.js';
import {metroStations,trackX,platformX,metroFloor} from '../../city/metro.js';
import {lineStrip} from '../../city/architecture/metro-train.js';
import {platformHeader} from '../../city/architecture/metro-stop.js';
const parts=[];
for(const _ of build(parts)){}
const group=batchMeshes(parts);
const train=group.getObjectByName('metro-coach');
const doors=train.children.filter(m=>m.userData.door);
assert.equal(doors.length,2);
let checks=0;
for(const stop of metroStations)for(let k=0;k<=10;k++){
  const open=k/10,z=stop.z;
  const destination=metroStations.find(p=>p!==stop).id;
  present(group,{open,z,destination,moving:()=>false});
  group.updateMatrixWorld(true);
  const box=new Box3().setFromObject(train,true);
  const {x,y,face,depth}=platformHeader;
  assert.ok(box.min.x-(x+depth/2)>.15,'train clear of platform indicator');
  const distance=face-(platformX+.51);
  assert.ok((y+.114-1.76)/distance<Math.tan(Math.PI*32/180),
    'the top of the lettering must fit the desktop camera at a close stop');
  assert.ok(box.min.x>trackX-1.566&&box.max.x<trackX+1.566);
  assert.ok(box.min.z>z-3.72&&box.max.z<z+3.72);
  assert.ok(box.min.y>=0&&box.max.y<3.15);
  const meshes=[],stock=[];
  group.traverseVisible(m=>{if(m.isMesh)meshes.push(m);});
  train.traverseVisible(m=>{if(m.isMesh)stock.push(m);});
  const boards=stock.filter(m=>m.userData.destination);
  assert.equal(boards.length,2);
  assert.ok(boards.every(m=>m.userData.destination===destination));
  function hits(objects,from,heading,range){
    checks++;
    return new Raycaster(new Vector3(...from),new Vector3(...heading),0,range)
      .intersectObjects(objects,false);
  }
  for(const d of [-1,1]){
    const leaf=doors.find(s=>s.userData.door===d);
    const pane=leaf.children.find(e=>e.userData.architecture==='glass');
    const centre=new Box3().setFromObject(pane,true).getCenter(new Vector3());
    const v=z+d*(.535+open*1.024);
    assert.ok(Math.abs(centre.z-v)<.0001);
    const glass=hits(stock,[trackX-2,1.604,v],[1,0,0],.549);
    assert.ok(glass.length&&glass[0].object===pane,'unobstructed moving porthole');
    for(const h of [metroFloor+.213,1.335,1.604,1.875,2.036,metroFloor+1.76,metroFloor+1.84]){
      const pass=hits(meshes,[platformX,h,z+d*.611],[1,0,0],trackX-platformX-.151);
      if(k===0)assert.ok(pass.length);
      if(k===10)assert.equal(pass.length,0,'clear path from waiting square through both pairs of doors');
    }
    if(k===0||k===10){
      const eye=new Vector3(trackX,metroFloor+1.76,z);
      for(const u of [-.49,0,.49])for(const v of [-.49,.49]){
        const edge=new Vector3(trackX+u*lineStrip.width,lineStrip.y+v*lineStrip.height,
          z+d*(3.299-lineStrip.inset));
        const ray=edge.sub(eye),distance=ray.length();
        const strip=hits(stock,eye.toArray(),ray.normalize().toArray(),distance+.002);
        assert.ok(strip.length&&Math.abs(strip[0].distance-distance)<.002,
          'seat, handrail or bezel in front of the M1/M2 line strip');
      }
    }
    const head=hits(stock,[trackX,2.12,z],[0,0,d],3.77);
    assert.ok(head.length&&head.every(hit=>hit.object.material.transparent),'windshield');
    const floor=hits(stock,[trackX+.843,.532,z+d*1.784],[0,-1,0],.22);
    assert.ok(Math.abs(floor[0].point.y-metroFloor)<.002,'no running gear above floor');
  }
}
console.log('OK',checks,'rays across the moving glass, platform gates, windscreen and floor at two stops');
