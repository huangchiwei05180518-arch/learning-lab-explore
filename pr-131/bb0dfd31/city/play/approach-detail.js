// During the fixed final approach we see the actual city at a few pixels
// per metre. Select detail from opaque, one-owner street meshes by angular
// size. Keep thin rails and large facades. Never touch the jet, public
// signs, water, transparent windows or the visitor's close-up geometry.
const cutoff=256;
const faces=[.48,.23,.09];

function groupFaces(g,original,classes,scale){
  const p=g.attributes.position.array;
  for(let i=0;i<original.length;i+=3){
    const a=3*original[i],b=3*original[i+1],c=3*original[i+2];
    const u=p[b]-p[a],v=p[b+1]-p[a+1],w=p[b+2]-p[a+2];
    const r=p[c]-p[a],s=p[c+1]-p[a+1],t=p[c+2]-p[a+2];
    // Cross product gives twice the triangle area. Preserve long,
    // very thin features even when they subtend less than a pixel.
    const x=v*t-w*s,y=w*r-u*t,z=u*s-v*r;
    const area=(x*x+y*y+z*z)*scale**4;
    const span=Math.max(u*u+v*v+w*w,r*r+s*s+t*t)*scale**2;
    let j=0;
    while(j<faces.length&&area<faces[j]**4&&span<(5*faces[j])**2)j++;
    classes[i/3]=j;
  }
  const counts=[];
  const target=g.index.array;
  let end=0;
  for(let j=0;j<=faces.length;j++){
    for(let i=0;i<original.length;i+=3)if(classes[i/3]===j){
      target[end++]=original[i];target[end++]=original[i+1];target[end++]=original[i+2];
    }
    counts.push(end);
  }
  g.index.needsUpdate=true;
  return counts;
}

export function approachDetail(scene,plane){
  const owners=new Map(),rows=[];
  scene.traverse(m=>{if(m.isMesh)owners.set(m.geometry,1+(owners.get(m.geometry)||0));});
  let bytes=0,largest=0;
  scene.traverseVisible(m=>{
    if(!m.isMesh||m.parent===plane||m.isInstancedMesh||m.material.transparent||
        m.userData.architecture!=='shell'||m.material.map)return;
    const g=m.geometry,a=g.attributes.position;
    if(!g.index||g.index.count<cutoff*3||g.groups.length||g.userData.shared||owners.get(g)!==1||
      g.drawRange.start||g.drawRange.count!==Infinity||g.index.updateRanges.length||
      a.isInterleavedBufferAttribute||a.itemSize!==3)return;
    const scale=m.matrixWorld.getMaxScaleOnAxis();
    const original=g.index.array.slice();
    bytes+=original.byteLength;
    largest=Math.max(largest,g.index.count/3);
    rows.push({g,original,scale});
  });
  let previous=3,sorted=false;
  function active(d){
    const band=d>218?0:d>123?1:d>54?2:3;
    if(previous===band)return;
    if(!sorted){
      const classes=new Uint8Array(largest);
      for(const r of rows)r.counts=groupFaces(r.g,r.original,classes,r.scale);
      sorted=true;
    }
    for(const r of rows)r.g.setDrawRange(0,r.counts[band]);
    previous=band;
  }
  function release(){
    if(sorted)for(const r of rows){
      r.g.index.array.set(r.original);r.g.index.needsUpdate=true;
      r.g.setDrawRange(0,Infinity);
    }
    rows.length=0;owners.clear();
  }
  return {active,release,bytes:bytes+largest};
}
