// Display-level models for the island. Reuse one globe per renderer and
// the NASA materials reprojected by checks/island/solar-assets.mjs.
import {DoubleSide, Group, Mesh, MeshStandardMaterial, RingGeometry,
  SphereGeometry, SRGBColorSpace, Texture} from '../vendor/three.module.js';

export async function materialMap(name,signal){
  const src=new URL('../assets/space/orbit/'+name+'.webp',import.meta.url);
  const response=await fetch(src,{signal,cache:'force-cache'});
  if(!response.ok)throw new Error(name+' '+response.status);
  const bytes=await response.blob();
  let bitmap;
  if(globalThis.createImageBitmap)bitmap=await createImageBitmap(bytes);
  else{
    bitmap=new Image();
    bitmap.src=URL.createObjectURL(bytes);
    try{await bitmap.decode();}finally{URL.revokeObjectURL(bitmap.src);}
  }
  if(signal.aborted){bitmap.close?.();throw signal.reason;}
  const map=new Texture(bitmap);
  map.flipY=false;
  map.colorSpace=SRGBColorSpace;
  map.needsUpdate=true;
  return map;
}

// Inner and outer radius derived from the two rings of saturn.glb.
// Index both sides for the existing CPU renderer, which culls back faces.
function rings(texture,cpu){
  const geometry=new RingGeometry(616.15,1165.45,128);
  const {position,uv}=geometry.attributes;
  for(let i=0;i<position.count;i++){
    const u=Math.hypot(position.getX(i),position.getY(i))>900?1:0;
    uv.setXY(i,u,.5);
  }
  if(cpu){
    const face=[...geometry.index.array];
    geometry.setIndex([...face,...face.reverse()]);
  }
  const ring=new Mesh(geometry,new MeshStandardMaterial({map:texture,metalness:0,
    roughness:.94,transparent:true,side:DoubleSide,depthWrite:false}));
  ring.rotation.x=-Math.PI/2;
  return ring;
}

const polarScale={earth:.997,moon:.998,mars:.994,jupiter:.936,saturn:.902,uranus:.978,neptune:.982};
function globe(w,h){
  const sphere=new SphereGeometry(500,w,h);
  const uv=sphere.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setY(i,1-uv.getY(i));
  return sphere;
}
export function orbitModels(cpu){
  const sphere=globe(48,30);
  let distant;
  return async (id,signal,small=false)=>{
    const texture=await materialMap((small?'small/':'')+id,signal);
    const group=new Group();
    const surface=new MeshStandardMaterial(id==='sun'?
      {emissiveMap:texture,emissive:0xffffff,color:0}:{map:texture,roughness:.92,metalness:0});
    const body=new Mesh(sphere,surface);
    body.scale.y=polarScale[id]||1;
    group.add(body);
    if(id==='saturn'){
      try{
        group.add(rings(await materialMap('rings',signal),cpu));
      }catch(error){
        surface.dispose();texture.dispose();texture.image.close?.();
        throw error;
      }
    }
    return {scene:group,smallSphere:()=>distant??=globe(18,12)};
  };
}
