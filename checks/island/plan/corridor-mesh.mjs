// Check low obstacles and projecting members in the actual loaded meshes.
// A top-down roof projection cannot distinguish a column from an overhang.
import {Group,Triangle,Vector3,Box3} from '../../../vendor/three.module.js';
import {createEquipment} from '../../../city/architecture/equipment.js';
import {blocks} from '../../../city/architecture/blocks.js';
import {streetMeshes} from '../../../city/district-world.js';

export async function roadway(ids,skip,l,r,n,s,low,high){
  const spatial=new Map();
  let triangles=0;
  const range=(x,y,a,b,callback)=>{
    for(let i=Math.floor(x/3);i<=Math.floor(y/3);i++)
      for(let j=Math.floor(a/3);j<=Math.floor(b/3);j++)callback(i+1000*j);
  };
  function add(owner,mesh){
    const {index,attributes:{position:pos}}=mesh.geometry;
    const v=Array.from({length:pos.count},(_,i)=>new Vector3().fromBufferAttribute(pos,i).applyMatrix4(mesh.matrixWorld));
    const k=i=>v[index?index.getX(i):i];
    for(let j=0;j<(index||pos).count;j+=3){
      const a=k(j),b=k(j+1),c=k(j+2);
      if(Math.max(a.y,b.y,c.y)<low||Math.min(a.y,b.y,c.y)>high)continue;
      const x=Math.min(a.x,b.x,c.x),X=Math.max(a.x,b.x,c.x),z=Math.min(a.z,b.z,c.z),Z=Math.max(a.z,b.z,c.z);
      if(x>r||X<l||z>s||Z<n)continue;
      const tr={owner,index:triangles++,p:[a,b,c],x,X,z,Z};
      range(x,X,z,Z,key=>{
        if(!spatial.has(key))spatial.set(key,[]);
        spatial.get(key).push(tr);
      });
    }
  }
  for(const id of ids){
    const site=blocks.find(b=>b.id===id),list=[];
    if(id==='street')list.push(...streetMeshes());
    else{
      const mod=await site.load();
      for(const _ of (mod.build||mod)(list)){}
    }
    const g=new Group().add(...list.filter(o=>!skip.includes(o.name)));
    if(site)site.site.place(g);
    const equipment=createEquipment({elevation:0});
    g.traverse(equipment.register);
    equipment.apply();
    g.updateMatrixWorld(true);
    g.traverseVisible(m=>{if(m.isMesh)add(id,m)});
  }
  const tri=new Triangle(),local=new Box3(),vs=[tri.a,tri.b,tri.c];
  return {triangles,probe(q,pad=0){
    const c=Math.cos(q.yaw),sn=Math.sin(q.yaw),w=q.w+pad,h=q.h+pad;
    const dx=Math.abs(c)*w+Math.abs(sn)*h,dz=Math.abs(c)*h+Math.abs(sn)*w;
    const left=q.x-dx,right=q.x+dx,near=q.z-dz,far=q.z+dz;
    local.min.set(-w,low,-h);local.max.set(w,high,h);
    let hit;
    range(left,right,near,far,key=>{
      if(hit)return;
      for(const tr of spatial.get(key)||[]){
        if(tr.x>right||tr.X<left||tr.z>far||tr.Z<near)continue;
        for(let i=0;i<3;i++){
          const p=tr.p[i],x=p.x-q.x,z=p.z-q.z;
          vs[i].set(c*x-sn*z,p.y,sn*x+c*z);
        }
        if(local.intersectsTriangle(tri)){hit=tr;return}
      }
    });
    return hit;
  }};
}
