// Verify the coach in its own coordinates, then inspect the same wheel
// meshes at every bend. Route timing and controller checks are in shuttle.mjs.
import assert from 'node:assert/strict';
import * as T from '../../vendor/three.module.js';
import {shuttleEnvelope,shuttlePose,shuttleLength} from '../../city/shuttle.js';
import {makeShuttle} from '../../city/architecture/shuttle-coach.js';
import {buildCampus} from '../../city/world.js';
import {shuttleMeshes} from '../../city/district-world.js';
import {canWalk} from '../../city/places.js';
const coach=makeShuttle(),{halfWidth:w,halfLength:l,height:h}=shuttleEnvelope;
const openings=coach.children.filter(m=>m.userData.busLeaf);
assert.equal(openings.length,4);
let rays=0,frames=0,turns=0,ceiling=0,side=0,end=0;
const vec=new T.Vector3();
const test=(msg,condition)=>assert.ok(condition,msg);
function bounds(m){
  if(m.name==='contact'||!m.isMesh)return; // A translucent ground decal.
  const attr=m.geometry.attributes.position;
  for(let n=0;n<attr.count;n++){
    vec.fromBufferAttribute(attr,n).applyMatrix4(m.matrixWorld);
    if(vec.y<-.008||vec.y>h+.0001||Math.abs(vec.x)>w+.0001||Math.abs(vec.z)>l+.0001)
      assert.fail('outside collision '+vec.toArray());
    ceiling=Math.max(ceiling,vec.y);
    side=Math.max(side,Math.abs(vec.x));end=Math.max(end,Math.abs(vec.z));
  }
}
function shoot(a,b,meshes){
  const origin=new T.Vector3(...a),d=new T.Vector3(...b).sub(origin);
  const cast=new T.Raycaster(origin,d.clone().normalize(),.000001,d.length());
  cast.layers.enableAll();rays++;
  return cast.intersectObjects(meshes,false);
}
// Intersect the full swept rectangular volume of a door and its inside
// handle with every stationary triangle, not just 11 discrete poses.
function sweep(){
  let count=0,inside=Infinity,outside=0,base=Infinity,top=0,depth=0;
  const v=new T.Vector3();
  for(const leaf of openings){
    const a=leaf.geometry.attributes.position;
    for(let j=0;j<a.count;j++){
      v.fromBufferAttribute(a,j);
      inside=Math.min(inside,Math.abs(v.x));
      base=Math.min(base,v.y);top=Math.max(top,v.y);
      depth=Math.max(depth,Math.abs(v.z)+.454);
    }
  }
  const box=new T.Box3();
  for(const mesh of coach.children){
    if(!mesh.isMesh||mesh.userData.busLeaf||mesh.name==='contact')continue;
    const g=mesh.geometry,attr=g.attributes.position;
    for(let i=0;i<(g.index||attr).count;i+=3){
      box.makeEmpty();
      for(let j=0;j<3;j++)box.expandByPoint(v.fromBufferAttribute(attr,g.index?g.index.getX(i+j):i+j));
      if(box.max.y<base||box.min.y>top||box.max.z< -depth||box.min.z>depth)continue;
      count++;
      const edge=Math.max(Math.abs(box.min.x),Math.abs(box.max.x));
      outside=Math.max(outside,edge);
      if(edge>inside-.005)assert.fail('door path intruded '+[box.min.toArray(),box.max.toArray()]);
    }
  }
  assert(count>0&&inside-outside>.005);
  console.log(count,'triangles beside door, lateral clearance mm',((inside-outside)*1000).toFixed(3));
}
sweep();
const set=(pose,platform,destination,open)=>{
  coach.rig.sync({pose,platform,destination,open});
  coach.position.set(0,0,0);coach.rotation.set(0,0,0);coach.updateMatrixWorld(true);
};
for(const [leg,reverse,platform,destination] of [[0,false,0,1],[0,false,1,1],[1,false,1,2],[1,false,2,2],
  [1,true,2,1],[1,true,1,1],[0,true,1,0],[0,true,0,0]]){
  const pose=shuttlePose(leg,platform===leg?0:shuttleLength(leg));
  if(reverse)pose.yaw+=Math.PI;
  const face=(leg===0?1:-1)*(reverse?-1:1);
  const curb=platform===1?-1:1;
  for(let k=0;k<=10;k++){
    const open=k/10;
    set(pose,platform,destination,open);frames++;
    const list=[];
    coach.traverseVisible(m=>{if(m.isMesh&&m.name!=='contact')list.push(m);});
    list.forEach(bounds);
    const lamps=list.filter(m=>m.userData.busHead!==undefined);
    test('opposite running lights',lamps.length===4&&lamps.every(m=>m.userData.busHead===face));
    const panels=list.filter(m=>m.userData.busDestination!==undefined);
    test('destination',panels.length===4&&panels.every(m=>m.userData.busDestination===destination));
    for(const leaf of openings){
      const {busSide:s,busLeaf:n}=leaf.userData;
      const glass=leaf.children.find(m=>m.userData.architecture==='glass');
      test('transparent child',glass&&glass.material.transparent&&!glass.material.depthWrite);
      const z=n*(.226+(s===curb?.454*open:0));
      const center=new T.Box3().setFromObject(glass,true).getCenter(new T.Vector3());
      test('moving frame',Math.abs(center.z-z)<.00001&&Math.abs(center.x-s*.685)<.00001);
      for(const y of [.851,1.368,1.714]){
        const hits=shoot([s*.972,y,z],[s*.658,y,z],list);
        if(!hits.length||hits.some(t=>t.object!==glass))assert.fail('leaf crossing '+[k,s,n,y,z,...hits.map(t=>t.object.userData.architecture+'@'+t.point.x)]);
      }
    }
    // The moving side must clear the full threshold. The other side
    // remains glazed even when the doors are fully open.
    for(const s of [-1,1]){
      for(const z of [-.414,-.223,.223,.414])for(const y of [.365,.531,1.311,1.578,1.767]){
        const hits=shoot([s*.846,y,z],[s*.205,y,z],list);
        if(s===curb&&k===10)test('sill obstructed '+[s,y,z],!hits.length);
        if(s!==curb||k===0)test('closed door gap '+[s,y,z],hits.length);
      }
      for(const x of [-.393,0,.393])for(const y of [1.441,1.677]){
        const hits=shoot([0,1.529,0],[x,y,s*1.387],list);
        test('end sightline '+[x,y,s],hits.length&&hits.every(t=>t.object.material.transparent));
      }
    }
  }
}
for(let leg=0;leg<=1;leg++){
  const L=shuttleLength(leg),n=Math.ceil(L/.071);
  for(let i=0;i<=n;i++){
    set(shuttlePose(leg,i*L/n),-1,leg+1,0);
    for(const {hub} of coach.rig.hubs)hub.traverseVisible(bounds);
    turns++;
  }
}
for(const mesh of shuttleMeshes()){mesh.updateMatrixWorld();bounds(mesh);}
console.log(frames,'platform and door combinations',turns,'wheel samples',rays,'rays');
console.log('Envelope half-width, half-length, height',side,end,ceiling);
const campus=buildCampus();
const tree=campus.filter(m=>Math.abs(m.position.x+18)<.36&&Math.abs(m.position.z-13)<.13);
assert.equal(tree.length,3);
for(const m of tree){
  m.updateMatrixWorld();
  const b=new T.Box3().setFromObject(m,true);
  test('below minimum flight eye',b.max.y<4.76);
  if(m.position.y>3)test('raised canopy',b.min.y>3.41);
}
assert(!canWalk(-18,13));
console.log('PASS trunk remains solid, crown above 3.41 and below 4.76 m');
