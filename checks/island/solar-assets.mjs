// Bake the original NASA GLB surfaces onto ONE shared display sphere.
// Run offline with ImageMagick and the site's own Three.js. No new service,
// npm dependency, external asset request or change to the source GLBs.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {Quaternion,Ray,Triangle,Vector3} from '../../vendor/three.module.js';

process.chdir(fileURLToPath(new URL('../../',import.meta.url)));
const out='assets/space/orbit';
const verify=process.argv.includes('--check');
if(!verify)mkdirSync(out,{recursive:true});
const convert=(input,...args)=>execFileSync(process.env.MAGICK||'convert',args,{input,maxBuffer:48*1024*1024});
let total=0;
function emit(name,bytes){
  const path=out+'/'+name+'.webp';
  assert.equal(bytes.toString('ascii',8,12),'WEBP');
  if(verify)assert.ok(readFileSync(path).equals(bytes),path);
  else writeFileSync(path,bytes);
  total+=bytes.length;
  console.log(name,bytes.length);
}

// Only the local, indexed triangle files in the repository are supported.
// Each face of the old cube maps has its own UVs. Project each texel ray
// back onto the actual model, including the rigid transform on the node.
// This keeps the material orientation and avoids smearing a cube seam.
function sample(id,size){
  const file=readFileSync(id==='moon'?'assets/moon.glb':'assets/space/'+id+'.glb');
  const n=file.readUInt32LE(12),g=JSON.parse(file.subarray(20,n+20)),data=file.subarray(28+n);
  const view=i=>{
    const a=g.bufferViews[i],start=a.byteOffset||0;
    return data.subarray(start,start+a.byteLength);
  };
  const read=i=>{
    const a=g.accessors[i],buf=view(a.bufferView);
    const dim={SCALAR:1,VEC2:2,VEC3:3}[a.type],stride=g.bufferViews[a.bufferView].byteStride;
    if(dim===1){
      assert.equal(a.componentType,5123);
      return Array.from({length:a.count},(_,i)=>buf.readUInt16LE((a.byteOffset||0)+2*i));
    }
    assert.equal(a.componentType,5126);
    return Array.from({length:a.count},(_,i)=>Array.from({length:dim},(_,k)=>
      buf.readFloatLE((a.byteOffset||0)+i*(stride||dim*4)+4*k)));
  };
  const node=g.nodes.find(n=>n.mesh===0),mesh=g.meshes[0].primitives[0];
  const material=g.materials[mesh.material];
  const texture=t=>view(g.images[g.textures[t.index].source].bufferView);
  const image=texture(material.emissiveTexture||material.pbrMetallicRoughness.baseColorTexture);
  if(id==='saturn'){
    const m=g.materials[g.meshes[1].primitives[0].material];
    emit('rings',convert(texture(m.pbrMetallicRoughness.baseColorTexture),'-','-resize','512x6!',
        '-strip','-quality','90','-define','webp:method=6','webp:-'));
  }
  const [w,h]=convert(image,'-','-format','%w %h','info:').toString().trim().split(' ').map(Number);
  const rgb=convert(image,'-','-depth','8','rgb:-');
  assert.equal(rgb.length,w*h*3);
  assert.ok(!node.matrix&&!node.translation);
  const q=new Quaternion(...(node.rotation||[0,0,0,1]));
  const scale=new Vector3(...(node.scale||[1,1,1]));
  const positions=read(mesh.attributes.POSITION).map(v=>new Vector3(...v).multiply(scale).applyQuaternion(q));
  const uv=read(mesh.attributes.TEXCOORD_0),indices=read(mesh.indices);
  const radii=new Vector3();
  for(const p of positions)radii.max(p);
  for(const p of positions)p.divide(radii);

  // Coarse direction bins only accelerate ray/triangle intersection.
  const unit=12,step=x=>Math.floor(x*unit);
  const key=(x,y,z)=>x+64*y+4096*z;
  const bins=new Map();
  for(let i=0;i<indices.length;i+=3){
    const face=indices.slice(i,i+3),[a,b,c]=face.map(j=>positions[j]);
    const tri={a,b,c,uv:face.map(j=>uv[j])};
    const min=a.clone().min(b).min(c),max=a.clone().max(b).max(c);
    for(let x=step(min.x-.02);x<=step(max.x+.02);x++)
      for(let y=step(min.y-.02);y<=step(max.y+.02);y++)
        for(let z=step(min.z-.02);z<=step(max.z+.02);z++){
          const k=key(x,y,z);
          if(!bins.has(k))bins.set(k,[]);
          bins.get(k).push(tri);
        }
  }
  // Four samples per output pixel. Three.SphereGeometry has -X at u=0.
  const W=2*size,H=size,target=Buffer.alloc(W*H*3);
  const ray=new Ray(),hit=new Vector3(),weights=new Vector3();
  for(let j=0;j<H;j++){
    const phi=Math.PI*(j+.5)/H;
    for(let i=0;i<W;i++){
      const theta=2*Math.PI*(i+.5)/W;
      const d=ray.direction.set(-Math.cos(theta)*Math.sin(phi),Math.cos(phi),Math.sin(theta)*Math.sin(phi));
      const tri=bins.get(key(step(d.x),step(d.y),step(d.z)))?.find(({a,b,c})=>ray.intersectTriangle(a,b,c,false,hit));
      assert.ok(tri,id+' missed ray '+[i,j]);
      Triangle.getBarycoord(hit,tri.a,tri.b,tri.c,weights);
      const [a,b,c]=tri.uv;
      const at=(axis,count)=>Math.max(0,Math.min(count-1,Math.floor(count*
        (a[axis]*weights.x+b[axis]*weights.y+c[axis]*weights.z))));
      const offset=3*(at(1,h)*w+at(0,w));
      target.writeUIntBE(rgb.readUIntBE(offset,3),3*(j*W+i),3);
    }
  }
  emit(id,convert(target,'-size',W+'x'+H,'-depth','8','rgb:-','-resize','50%','-strip',
    '-quality',['sun','mercury','earth','mars','jupiter'].includes(id)?'63':'84','-define','webp:method=6','webp:-'));
}
for(const id of 'earth moon sun mercury venus mars jupiter saturn uranus neptune'.split(' '))sample(id,id==='sun'||id==='mercury'?240:320);
console.log('WebP orbit total',total);
assert.ok(total<70000);
