// Scene assets only. The browser owns the module cache, renderer, framebuffer
// and JS heap. Count unique typed arrays, not the number of mesh instances.
export const limits={
  initial:896*1024, district:96*1024, decoded:320*1024,
  resident:24*1024*1024, active:24*1024*1024
};

// Reusable source shapes are CPU-only. They're shared by every generation,
// so account for them once even after the last detailed room is released.
let templates=0;
export function template(g,keep=true){
  const arrays=new Set(Object.values(g.attributes).map(a=>a.array.buffer));
  if(g.index)arrays.add(g.index.array.buffer);
  for(const a of arrays)templates+=a.byteLength*(keep?1:-1);
  return g;
}
export const templateBytes=()=>templates;

// Attribute writers live only during the current synchronous build step.
// Track peak temporary typed storage separately from the resulting mesh.
// A cancelled generator loses its meter and all its scratch buffers.
let workspace;
export function duringBuild(meter,step){
  const last=workspace;
  workspace=meter;
  try{return step();}finally{workspace=last;}
}
export function allocateScratch(bytes){
  if(!workspace)return;
  workspace.bytes+=bytes;
  workspace.peak=Math.max(workspace.peak,workspace.bytes);
}

export function sceneBytes(group,software=false){
  const attributes=new Set(),images=new Set(),materials=new Set();
  let triangles=0,positions=0;
  for(const root of Array.isArray(group)?group:[group])root.traverse(mesh=>{
    if(!mesh.isMesh&&!mesh.isPoints)return;
    const {attributes:attrs,index}=mesh.geometry;
    const n=(index||attrs.position).count;
    if(mesh.isMesh)triangles+=n/3;
    positions+=attrs.position.count;
    for(const attr of Object.values(attrs))attributes.add(attr.array.buffer);
    if(index)attributes.add(index.array.buffer);
    materials.add(mesh.material);
    for(const texture of [mesh.material.map,mesh.material.emissiveMap,mesh.material.normalMap]){
      // The shared street signs are charged once to the permanent plaza.
      // Their mesh buffers still enter/leave with each streaming block.
      const owner=texture?.userData?.budgetOwner;
      if(texture?.image&&(!owner||owner===mesh.userData.budgetOwner))images.add(texture.image);
    }
  });
  let geometry=0,textures=0,mips=0;
  for(const a of attributes)geometry+=a.byteLength;
  for(const image of images){
    let {width:w,height:h}=image;
    const bytes=image.data?.BYTES_PER_ELEMENT??4;
    textures+=w*h*bytes;
    while(w>1||h>1){
      w=Math.max(1,w>>1);h=Math.max(1,h>>1);mips+=w*h*bytes;
    }
  }
  const cpu=geometry+textures;
  const gpu=software?0:cpu+mips;
  // CPU renderer allocates projected coordinates and one colour per triangle.
  const scratch=software?positions*12+triangles*4:0;
  return {triangles,geometry,textures,materials:materials.size,cpu,gpu,scratch,total:cpu+gpu+scratch};
}

// One rolling, in-page diagnostic. There is no session history or upload.
// Observers can catch several transitions in one animation frame, including
// release before import, cancellation and construction before GPU upload.
export function reportBudget(place,detail,phase,id){
  const shared=templateBytes();
  detail.push({id:'templates',lod:'base',cpu:shared,gpu:0,total:shared});
  const total=detail.reduce((sum,s)=>sum+s.total,0);
  if(globalThis.performance?.mark){
    const memory={phase,id,x:place.x,z:place.z,total,base:0,local:0,near:0,far:0,build:0};
    for(const item of detail)memory[item.lod]+=item.total;
    for(const [key,value] of [['residency',detail],['memory',memory]]){
      const name='island:'+key;
      performance.clearMarks(name);
      performance.mark(name,{detail:value});
    }
  }
  return total;
}

// The global palette and source templates are shared. Batches, atlas maps,
// variant materials and any local vehicle parts are owned by the block.
export function disposeBlock(group,equipment){
  group.removeFromParent();
  const dispose=new Set();
  group.traverse(mesh=>{
    equipment?.unregister(mesh);
    if(!mesh.isMesh)return;
    if(!mesh.geometry.userData.shared)dispose.add(mesh.geometry);
    const m=mesh.material;
    if(!m.userData.shared){
      dispose.add(m);
      if(m.map)dispose.add(m.map);
    }
  });
  for(const asset of dispose)asset.dispose();
  group.clear();
}
