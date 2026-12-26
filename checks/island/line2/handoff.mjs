// Export one daylight state, using the same near meshes as the comparison.
import * as T from './vendor/three.module.js';
import {GLTFExporter} from './GLTFExporter.js';
import {GLTFLoader} from './vendor/loaders/GLTFLoader.js';
import {parts} from './structures.mjs';

function summary(o){
  let meshes=0,triangles=0;
  const bounds=new T.Box3();
  o.updateMatrixWorld(true);
  o.traverseVisible(m=>{
    if(!m.isMesh)return;
    ++meshes;
    const g=m.geometry;
    triangles+=(g.index||g.attributes.position).count/3;
    g.computeBoundingBox();
    bounds.union(g.boundingBox.clone().applyMatrix4(m.matrixWorld));
  });
  return {triangles,meshes,bounds:[bounds.min.toArray(),bounds.max.toArray()]};
}

// The live models store street lettering as a single-channel mask.
// Bake its two-colour shader per sign into an ordinary sRGB atlas.
function plate(g,src){
  const {width:w,height:h,data}=src.image;
  const uv=g.attributes.uv,colors=g.attributes.color;
  const pixels=new Uint8Array(w*h*4).fill(255);
  const white=[1,.97,.88],tone=new T.Color();
  for(let i=0;i<uv.count;i+=4){
    const l=Math.round(uv.getX(i)*w),r=Math.round(uv.getX(i+2)*w);
    if(r===l)continue;
    const n=Math.round(uv.getY(i)*h),f=Math.round(uv.getY(i+2)*h);
    const base=[colors.getX(i),colors.getY(i),colors.getZ(i)];
    for(let y=n-1;y<=f;y++)for(let x=l;x<r;x++){
      const at=y*w+x,a=data[at]/255;
      tone.setRGB(...base.map((v,j)=>v+(white[j]-v)*a)).convertLinearToSRGB();
      pixels.set([Math.round(tone.r*255),Math.round(tone.g*255),Math.round(tone.b*255)],4*at);
    }
    for(let k=i;k<i+4;k++)colors.setXYZ(k,1,1,1);
  }
  const map=new T.DataTexture(pixels,w,h,T.RGBAFormat);
  map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true;
  return map;
}
function readable(src){
  if(src.type!==T.UnsignedShort5551Type)return src;
  const {width,height,data}=src.image;
  const rgba=new Uint8Array(data.length*4);
  for(let i=0;i<data.length;i++){
    const v=data[i];
    for(let j=0;j<3;j++)rgba[4*i+j]=Math.round(((v>>(11-5*j))&31)*255/31);
    rgba[4*i+3]=(v&1)*255;
  }
  const map=new T.DataTexture(rgba,width,height,T.RGBAFormat);
  map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true;
  return map;
}
export async function handoff(mode){
  const {model,record}=await parts(mode);
  const images=new Map();
  model.name=mode;
  for(const m of [...model.children])if(!m.isMesh&&!m.children.length)model.remove(m);
  model.traverseVisible(m=>{
    if(!m.isMesh)return;
    const g=m.geometry;
    const mat=m.material.clone();
    mat.userData={};m.material=mat;
    if(mat.map?.format===T.RedFormat)mat.map=plate(g,mat.map);
    else if(mat.map){
      const value=mat.map;
      if(!images.has(value))images.set(value,readable(value));
      mat.map=images.get(value);
    }
    if(m.userData.streetSign)m.layers.set(0);
    m.name=m.userData.channel||m.userData.architecture||mode;
    m.userData={};
    for(const [key,attr] of Object.entries(g.attributes)){
      if(key==='normal'&&mat.isMeshBasicMaterial){g.deleteAttribute(key);continue;}
      if((attr.normalized||attr.isInterleavedBufferAttribute)&&['color','normal','uv'].includes(key)){
        const a=new Float32Array(attr.count*attr.itemSize);
        for(let i=0;i<attr.count;i++)for(let j=0;j<attr.itemSize;j++)a[i*attr.itemSize+j]=attr.getComponent(i,j);
        g.setAttribute(key,new T.BufferAttribute(a,attr.itemSize));
      }
    }
  });
  const source=summary(model);
  const buffer=await new GLTFExporter().parseAsync(model,{binary:true,onlyVisible:true});
  const loaded=await new GLTFLoader().parseAsync(buffer,'');
  const copy=summary(loaded.scene);
  const u8=new Uint8Array(buffer);
  let binary='';
  for(let k=0;k<u8.length;k+=8192)binary+=String.fromCharCode(...u8.subarray(k,k+8192));
  return {record,source,copy,data:btoa(binary)};
}
