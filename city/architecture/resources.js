// Scene assets only. The browser owns the module cache, renderer, framebuffer
// and JS heap. Count unique typed arrays, not the number of mesh instances.
export const limits={
  initial:896*1024, district:96*1024, decoded:320*1024,
  resident:24*1024*1024, active:48*1024*1024
};

export function sceneBytes(group,software=false){
  const attributes=new Set(),images=new Set(),materials=new Set();
  let triangles=0,positions=0;
  group.traverse(mesh=>{
    if(!mesh.isMesh)return;
    const {attributes:attrs,index}=mesh.geometry;
    const n=(index||attrs.position).count;
    triangles+=n/3;
    positions+=attrs.position.count;
    for(const attr of Object.values(attrs))attributes.add(attr.array.buffer);
    if(index)attributes.add(index.array.buffer);
    materials.add(mesh.material);
    if(mesh.material.map)images.add(mesh.material.map.image);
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

// The global palette and source templates are shared. Batches, atlas maps,
// variant materials and any local vehicle parts are owned by the block.
export function disposeBlock(group,equipment){
  group.removeFromParent();
  const dispose=new Set();
  group.traverse(mesh=>{
    if(!mesh.isMesh)return;
    equipment?.unregister(mesh);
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
