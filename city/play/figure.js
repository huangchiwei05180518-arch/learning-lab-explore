import * as T from '../../vendor/three.module.js';

// Use the same oval/tube builder as the physical equipment. A stable
// sequence of joints becomes two instanced draws on WebGL. The software
// renderer receives actual meshes with the same local joint matrices.
export function figures(gpu,pose){
  const root=new T.Group(),base=new T.Object3D(),axis=new T.Vector3(0,1,0),delta=new T.Vector3();
  const n=gpu?14:8;
  const sphere=new T.SphereGeometry(1,n,gpu?10:6);
  const rod=new T.CylinderGeometry(1,1,1,n);
  const paint=new T.MeshLambertMaterial(),palette=new Map();
  function material(c){
    if(!palette.has(c))palette.set(c,new T.MeshLambertMaterial({color:c}));
    return palette.get(c);
  }
  function batch(geometry){
    const colors=[],objects=[];
    let skin,i=0;
    function push(color){
      base.updateMatrix();
      if(!skin&&gpu)colors.push(color);
      else if(gpu)skin.setMatrixAt(i,base.matrix);
      else{
        if(!objects[i]){
          const m=new T.Mesh(geometry,material(color));
          m.userData.localGeometry=true;m.matrixAutoUpdate=false;
          objects.push(m);root.add(m);
        }
        objects[i].matrix.copy(base.matrix);objects[i].matrixWorldNeedsUpdate=true;
      }
      i++;
    }
    return {push,init(){
      if(!gpu)return 0;
      skin=new T.InstancedMesh(geometry,paint,colors.length);
      colors.forEach((c,i)=>skin.setColorAt(i,new T.Color(c)));
      skin.instanceMatrix.setUsage(T.DynamicDrawUsage);
      skin.frustumCulled=false;
      root.add(skin);
      return 2*(skin.instanceMatrix.array.byteLength+skin.instanceColor.array.byteLength);
    },flush(){
      i=0;
      if(skin)skin.instanceMatrix.needsUpdate=true;
    },release(){skin?.dispose();}};
  }
  const ellipses=batch(sphere),bones=batch(rod);
  const s={
    oval(color,x,y,z,rx,ry,rz,a=0,b=0,c=0){
      base.position.set(x,y,z);base.scale.set(rx,ry,rz);base.rotation.set(a,b,c,'YXZ');
      ellipses.push(color);
    },
    tube(color,a,b,r){
      delta.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
      base.position.fromArray(a).addScaledVector(delta,.5);base.scale.set(r,delta.length(),r);
      base.quaternion.setFromUnitVectors(axis,delta.normalize());
      bones.push(color);
    }
  };
  function frame(){
    pose(s);
    ellipses.flush();bones.flush();
  }
  frame();
  const extra=ellipses.init()+bones.init();
  if(gpu)frame();
  return {root,frame,extra,release(){ellipses.release();bones.release();}};
}
