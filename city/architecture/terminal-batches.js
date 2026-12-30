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

// Rearrange the same padded tiles, never rotate, resize or flip the artwork.
// Equal-height signs fill the shortest row. For mixed panels (the floor maps
// and signs in the lobby), try the lowest free position above each edge.
// Only the terminal opts in. Bound the work even if more exhibits arrive.
export function terminalSheet(tiles,size,width,height,gutter){
  if(tiles.length<3||tiles.length>24)return;
  const rows=tiles.every(t=>t.h===tiles[0].h);
  const items=tiles.map((t,i)=>({i,w:(rows?t.h:t.w)+gutter,h:(rows?t.w:t.h)+gutter}))
    .sort((a,b)=>b.h-a.h||b.w-a.w);
  let best;
  for(let span=size;span>0;span-=size/16){
    const placed=[];
    let right=0,bottom=0;
    for(const {i,w,h} of items){
      let x=0,y=Infinity;
      for(let j=-1;j<placed.length;j++){
        const edge=j<0?0:placed[j].right;
        if(edge+w>span)continue;
        let top=0;
        for(const r of placed){
          if(r.x<edge+w&&edge<r.right)top=Math.max(top,r.bottom);
        }
        if(top<y||(top===y&&edge<x)){x=edge;y=top;}
      }
      if(y+h>size)break;
      placed.push({i,x,y,right:x+w,bottom:y+h});
      right=Math.max(right,x+w);bottom=Math.max(bottom,y+h);
    }
    if(placed.length===items.length&&right*bottom<width*height){
      best=placed;
      width=rows?bottom:right;height=rows?right:bottom;
    }
  }
  if(!best)return;
  // Preserve paint order, including alternative states sharing the same
  // sign. Offsets are exact multiples of 1/1024 until the final crop.
  for(const {i,x,y} of best){
    const tile=tiles[i],left=rows?y:x,top=rows?x:y;
    tile.du=(left-tile.x)/size;tile.dv=(tile.y-top)/size;
    tile.x=left;tile.y=top;
  }
  function remap(buffer){
    for(let i=0;i<buffer.length;i+=2){
      const u=buffer[i],v=buffer[i+1];
      const tile=tiles.find(({uv:[x,y,w,h]})=>x<=u&&u<=x+w&&y<=v&&v<=y+h);
      buffer[i]+=tile.du;buffer[i+1]+=tile.dv;
    }
  }
  return {width,height,remap};
}
