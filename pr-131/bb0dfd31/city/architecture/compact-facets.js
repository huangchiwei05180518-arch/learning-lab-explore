import {BufferAttribute} from '../../vendor/three.module.js';
import {allocateScratch} from './resources.js';

// Repeated arches and round fittings have coincident corners. Only share
// exact position/colour pairs within one static layer. Keep triangle order,
// seams, sign UVs, equipment states and the painting of each face intact.
export function shareCorners(mesh){
  const g=mesh.geometry;
  if(!mesh.userData.architecture||!g?.index)return;
  const {position,color}=g.attributes,n=position.count;
  if(n<256||!color||Object.keys(g.attributes).length!==2||
      !(position.array instanceof Float32Array)||!(color.array instanceof Uint8Array)||
      position.itemSize!==3||color.itemSize!==3||!color.normalized)return;
  const xyz=position.array,rgb=color.array;
  const words=new Uint32Array(xyz.buffer,xyz.byteOffset,xyz.length);
  const table=new Uint32Array(2**Math.ceil(Math.log2(1.6*n)));
  const map=new Uint32Array(n),mask=table.length-1;
  const work=table.byteLength+map.byteLength;
  allocateScratch(work);
  let next=0;
  for(let i=0;i<n;i++){
    const j=i*3;
    let hash=rgb[j]<<16|rgb[j+1]<<8|rgb[j+2];
    for(let k=j;k<j+3;k++)hash=Math.imul(hash^words[k],0x01000193);
    let slot=(hash^(hash>>>16))&mask;
    while(table[slot]){
      const u=(table[slot]-1)*3;
      if(words[j]===words[u]&&words[j+1]===words[u+1]&&words[j+2]===words[u+2]&&
         rgb[j]===rgb[u]&&rgb[j+1]===rgb[u+1]&&rgb[j+2]===rgb[u+2])break;
      slot=(slot+1)&mask;
    }
    if(!table[slot]){
      const u=3*next++;
      table[slot]=next;
      for(let k=0;k<3;k++){words[u+k]=words[j+k];rgb[u+k]=rgb[j+k];}
    }
    map[i]=table[slot]-1;
  }
  allocateScratch(-table.byteLength);
  if(next<n){
    // The source and destination arrays coexist until the new mesh is ready.
    const old=g.index.array,space=xyz.byteLength+rgb.byteLength+old.byteLength;
    allocateScratch(space);
    const index=next<65535?new Uint16Array(old.length):new Uint32Array(old.length);
    for(let j=0;j<old.length;j++)index[j]=map[old[j]];
    g.setAttribute('position',new BufferAttribute(xyz.slice(0,next*3),3));
    g.setAttribute('color',new BufferAttribute(rgb.slice(0,next*3),3,true));
    g.setIndex(new BufferAttribute(index,1));
    allocateScratch(-space);
  }
  allocateScratch(-map.byteLength);
}
