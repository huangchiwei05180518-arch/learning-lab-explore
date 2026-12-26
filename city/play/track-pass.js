import * as T from '../../vendor/three.module.js';

// The camera is much closer to the gym than it is on the street. A bounding
// sphere still intersects the view when almost all of a merged mesh is behind
// the camera. Keep a wider volume until an actual corner leaves it.
const margin=3.5,slack=1.3,cap=512*1024;
function outside(m,x,y,z){
  const w=m[3]*x+m[7]*y+m[11]*z+m[15];
  const X=m[0]*x+m[4]*y+m[8]*z+m[12];
  const Y=m[1]*x+m[5]*y+m[9]*z+m[13];
  const edge=slack*w+margin;
  return (X< -edge?1:0)|(X>edge?2:0)|(Y< -edge?4:0)|(Y>edge?8:0);
}

function covers(clip,camera,corner){
  // The tested volume is convex. If it contains the eight view corners it
  // also contains all their edges, even with head roll or a resized canvas.
  for(let i=0;i<8;i++){
    corner.set(i&1?1:-1,i&2?1:-1,i&4?1:-1)
      .applyMatrix4(camera.projectionMatrixInverse).applyMatrix4(camera.matrixWorld);
    if(outside(clip.elements,corner.x,corner.y,corner.z))return false;
  }
  return true;
}

function narrow({mesh,original},matrix,codes){
  const g=mesh.geometry,positions=g.attributes.position;
  const values=positions.array,index=g.index,m=matrix.elements,target=index.array;
  for(let i=0,j=0;i<positions.count;i++,j+=3){
    codes[i]=outside(m,values[j],values[j+1],values[j+2]);
  }
  let used=0;
  for(let i=0;i<original.length;i+=3){
    const a=original[i],b=original[i+1],c=original[i+2];
    // Omit a face only if all three corners are beyond the SAME plane.
    if(codes[a]&codes[b]&codes[c])continue;
    target[used++]=a;target[used++]=b;target[used++]=c;
  }
  g.setDrawRange(0,used);
  index.clearUpdateRanges();
  if(used){index.addUpdateRange(0,used);index.needsUpdate=true;}
}

function lightAtStreet(scene){
  // The playing view cannot change the island clock. Derive diffuse light
  // for the flat lawns and paving from the existing daytime or night rig.
  const hemi=scene.children.find(o=>o.isHemisphereLight);
  const sun=scene.children.find(o=>o.isDirectionalLight);
  if(!hemi||!sun)return null;
  const direction=sun.position.clone().sub(sun.target.position).normalize();
  return hemi.color.clone().multiplyScalar(hemi.intensity)
    .add(sun.color.clone().multiplyScalar(sun.intensity*Math.max(0,direction.y)))
    .multiplyScalar(.96/Math.PI);
}

export function trackPass(scene,gymBlock,zone){
  const clip=new T.Matrix4(),local=new T.Matrix4(),corner=new T.Vector3();
  const sizes=new Map(),copies=[],surfaces=[],paint=new Map();
  const shade=lightAtStreet(scene),bounds=new T.Sphere();
  let bytes=0,max=0,active=false;
  scene.traverse(o=>{if(o.isMesh)sizes.set(o.geometry,1+(sizes.get(o.geometry)||0));});
  scene.traverseVisible(mesh=>{
    if(!mesh.isMesh||mesh.isInstancedMesh||mesh.isSkinnedMesh||mesh.morphTargetInfluences)return;
    const g=mesh.geometry,m=mesh.material;
    if(!m||m.transparent||Array.isArray(m)||mesh.userData.skate)return;
    if(!g.boundingSphere)g.computeBoundingSphere();
    if(!zone.intersectsSphere(bounds.copy(g.boundingSphere).applyMatrix4(mesh.matrixWorld)))return;
    const ground=m.isMeshStandardMaterial&&!m.map&&!m.metalness&&!m.emissive.getHex()&&
      (m.userData.ground||(mesh.parent===scene&&g.type==='ShapeGeometry'));
    if(shade&&ground){
      if(!paint.has(m))paint.set(m,new T.MeshBasicMaterial({
        vertexColors:m.vertexColors,color:m.color.clone().multiply(shade),side:m.side,fog:m.fog
      }));
      surfaces.push({mesh,original:m,plain:paint.get(m)});
    }
    // Only indexed, unshared static batches. Leave the skater, gate
    // animations, glass, signs, equipment and shared templates untouched.
    const fixed=(mesh.parent===gymBlock&&mesh.userData.architecture==='shell')||
      (m.isMeshStandardMaterial&&m.vertexColors&&m.userData.shared);
    if(!fixed||sizes.get(g)!==1||!g.index||g.index.count<3600||g.groups.length||
       g.attributes.position.itemSize!==3||g.attributes.position.isInterleavedBufferAttribute||
       g.drawRange.start!==0||g.drawRange.count!==Infinity||g.index.updateRanges.length)return;
    const count=Math.max(max,g.attributes.position.count);
    if(bytes+g.index.array.byteLength+count>cap)return;
    const original=g.index.array.slice();
    copies.push({mesh,original});
    bytes+=original.byteLength;
    max=count;
  });
  const codes=new Uint8Array(max);
  function frame(camera){
    if(active&&covers(clip,camera,corner))return;
    if(!active)for(const {mesh,plain} of surfaces)mesh.material=plain;
    active=true;
    clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    for(const copy of copies)narrow(copy,local.multiplyMatrices(clip,copy.mesh.matrixWorld),codes);
  }
  function reset(){
    if(!active)return;
    for(const {mesh,original} of surfaces)mesh.material=original;
    for(const {mesh,original} of copies){
      const g=mesh.geometry;
      g.index.array.set(original);
      g.index.clearUpdateRanges();
      g.index.needsUpdate=true;
      g.setDrawRange(0,Infinity);
    }
    active=false;
  }
  function dispose(){
    reset();
    for(const m of paint.values())m.dispose();
    paint.clear();
  }
  return {frame,reset,dispose,bytes:bytes+codes.byteLength};
}
