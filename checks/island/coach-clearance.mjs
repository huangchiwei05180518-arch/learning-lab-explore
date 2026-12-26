// Test the visible meshes, including independently blended door panes.
// Route, collision and service timing are exercised in station.mjs.
import assert from 'node:assert/strict';
import {Vector3,Raycaster,Box3} from '../../vendor/three.module.js';
import {build} from '../../city/architecture/station-studio.js';
import {islandPlatforms} from '../../city/station-line.js';
const parts=[];
for(const _ of build(parts)){}
const root=parts.find(obj=>obj.name==='island-coach');
const d=root.children.filter(m=>m.userData.isleDoor);
assert.equal(d.length,2);
const [origin]=islandPlatforms;
let samples=0;
const bearings=new Set();
for(const {id} of islandPlatforms)for(let k=0;k<=10;k++){
  const open=k/10;
  root.rig.sync({z:origin.z,open,destination:id});
  // Use the real hardware updates, then inspect in local track coordinates.
  root.position.set(0,0,0);root.rotation.set(0,0,0);root.updateMatrixWorld(true);
  const box=new Box3().setFromObject(root,true);
  assert.ok(box.min.x>=-5.123&&box.max.x<=5.123&&box.min.z>=-1.251&&box.max.z<=1.251);
  assert.ok(box.min.y>=-.025&&box.max.y<2.88);
  const visible=[];
  root.traverseVisible(m=>{if(m.isMesh)visible.push(m);});
  const current=visible.filter(m=>m.userData.isleDestination);
  assert.ok(current.length&&current.every(m=>m.userData.isleDestination===id));
  bearings.add(id);
  function shoot(start,dir,length){
    samples++;
    return new Raycaster(new Vector3(...start),new Vector3(...dir),0,length).intersectObjects(visible,false);
  }
  for(const leaf of d){
    const dir=leaf.userData.isleDoor;
    const pane=leaf.children.find(m=>m.userData.architecture==='glass');
    assert.ok(pane&&pane.material.transparent);
    const x=dir*(.384+open*.753);
    const centre=new Box3().setFromObject(pane,true).getCenter(new Vector3());
    assert.ok(Math.abs(centre.x-x)<.001);
    assert.ok(shoot([x,1.605,1.52],[0,0,-1],.52).some(h=>h.object===pane));
  }
  for(const end of [-1,1]){
    const hits=shoot([0,1.705,0],[end,0,0],5.21);
    assert.ok(hits.length&&hits.every(h=>h.object.material.transparent),'clear end view');
    for(const x of [1.314,2.994]){
      const eaves=shoot([x*end,1.64,0],[0,Math.SQRT1_2,-Math.SQRT1_2],1.56);
      assert.ok(eaves.some(h=>h.object.userData.architecture==='glass'),'panoramic eaves');
    }
    for(const h of [.31,.948,1.367,1.71,1.91]){
      if(open===1)assert.equal(shoot([.63*end,h,1.45],[0,0,-1],1.15).length,0);
      if(open===0)assert.ok(shoot([.33*end,h,1.45],[0,0,-1],1.15).length);
    }
  }
}
console.log('OK',bearings.size,'destinations, 11 leaf positions,',samples,'rays, 10.246 × 2.502 swept envelope');
