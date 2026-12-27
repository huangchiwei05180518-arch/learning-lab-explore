// These terminal batches have baked lighting. Positions alone cannot be
// merged across hard edges. Share only identical XYZ bits and all three
// colour bytes, in the same mesh, before the first upload.
import {BufferAttribute} from '../../vendor/three.module.js';
import {allocateScratch} from './resources.js';

function compact(mesh){
  const g=mesh.geometry;
  if(!mesh.isMesh||!mesh.userData.architecture||mesh.userData.architecture==='light'||
    !g.index||g.userData.shared||g.isInstancedBufferGeometry||
    Object.keys(g.morphAttributes).length||Object.keys(g.attributes).length!==2)return;
  const {position:p,color:c}=g.attributes;
  if(p?.itemSize!==3||c?.itemSize!==3||p.count!==c.count||p.count<512||
    !(p.array instanceof Float32Array)||!(c.array instanceof Uint8Array))return;
  const n=p.count,indices=g.index.array;
  const bits=new Uint32Array(p.array.buffer,p.array.byteOffset,n*3),rgb=c.array;
  const size=2**Math.ceil(Math.log2(n*1.5)),mask=size-1; // at most two thirds full
  const table=new Uint32Array(size),map=new Uint32Array(n);
  const scratch=table.byteLength+map.byteLength;
  allocateScratch(scratch);
  let count=0;
  for(let i=0;i<n;i++){
    const a=3*i;
    let h=Math.imul(bits[a]^(bits[a+1]>>>7),0x85ebca6b);
    h=Math.imul(h^bits[a+1]^bits[a+2],0x9e3779b1);
    let b=(h^(h>>>16)^(rgb[a]<<12)^(rgb[a+1]<<4)^rgb[a+2])&mask;
    while(table[b]){
      const j=(table[b]-1)*3;
      if(bits[a]===bits[j]&&bits[a+1]===bits[j+1]&&bits[a+2]===bits[j+2]&&
          rgb[a]===rgb[j]&&rgb[a+1]===rgb[j+1]&&rgb[a+2]===rgb[j+2])break;
      b=(b+1)&mask;
    }
    if(!table[b]){
      // The output cursor never overtakes the next input. Table entries
      // refer to the packed prefix, so even a hash collision is lossless.
      for(let k=0;k<3;k++){
        bits[count*3+k]=bits[a+k];
        rgb[count*3+k]=rgb[a+k];
      }
      table[b]=++count;
    }
    map[i]=table[b]-1;
  }
  if(count<n){
    const old=p.array.byteLength+rgb.byteLength;
    allocateScratch(old);
    g.setAttribute('position',new BufferAttribute(p.array.slice(0,count*3),3,p.normalized));
    g.setAttribute('color',new BufferAttribute(rgb.slice(0,count*3),3,c.normalized));
    for(let i=0;i<indices.length;i++)indices[i]=map[indices[i]];
    allocateScratch(-old);
  }
  allocateScratch(-scratch);
}

// Finish each newly emitted part before the streaming budget checkpoint.
// Leave previously installed parts, yield order and cancellation intact.
export function* terminalBatches(list,steps){
  let start=list.length;
  function collect(){
    for(;start<list.length;start++)list[start].traverse(compact);
  }
  for(const step of steps){
    collect();
    yield step;
  }
  collect();
}
