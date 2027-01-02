import * as T from '../../vendor/three.module.js';
// Canvas fallback: project the same mesh faces; gameplay and position are unchanged.
export function softwareRenderer(canvas,scene){
 const ctx=canvas.getContext('2d',{alpha:false});if(!ctx)throw Error('A raster canvas is unavailable');
 const faces=[],signs=[],norm=new T.Vector3(),light=new T.Vector3(-.47,.82,.32).normalize();
 scene.updateMatrixWorld(true);
 for(const mesh of scene.children){
  if(!mesh.isMesh)continue;
  const g=mesh.geometry, mat=mesh.material, p=g.getAttribute('position'),n=g.getAttribute('normal');
  const read=i=>new T.Vector3().fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld);
  if(mat.map?.image){signs.push({v:[0,1,3,2].map(read),img:mat.map.image});continue}
  const idx=g.index?.array;
  if(!idx)continue;
  if(g.type==='BoxGeometry'){
   for(let i=0;i<24;i+=4){norm.fromBufferAttribute(n,i).transformDirection(mesh.matrixWorld);
    faces.push({v:[i,i+1,i+3,i+2].map(read),color:mat.color.clone().multiplyScalar(.57+.40*Math.max(0,norm.dot(light))).getStyle()});}
  }else{const cached=Array.from({length:p.count},(_,i)=>read(i));
   for(let i=0;i<idx.length;i+=3)faces.push({v:[cached[idx[i]],cached[idx[i+1]],cached[idx[i+2]]],color:mat.color.getStyle()});}
 }
 let w=1,h=1,ratio=1,last=0;
 const tmp=new T.Vector3(),near=.20;
 function screen(q,zoom){return [w/2+zoom*q.x/-q.z,h/2-zoom*q.y/-q.z]}
 function clip(arr){
  const o=[];
  for(let i=0;i<arr.length;i++){
   const a=arr[i],b=arr[(i+1)%arr.length],aa=a.z< -near,bb=b.z< -near;
   if(aa)o.push(a);
   if(aa!==bb)o.push(a.clone().lerp(b,(-near-a.z)/(b.z-a.z)));
  }
  return o;
 }
 return {
 setPixelRatio(n){ratio=Math.min(1.35,n)},setSize(x,y){w=x;h=y;canvas.width=Math.ceil(x*ratio);canvas.height=Math.ceil(y*ratio);},
 render(scene,camera){
  const now=performance.now();if(now-last<31)return;last=now;
  ctx.setTransform(ratio,0,0,ratio,0,0);ctx.fillStyle='#cfddd5';ctx.fillRect(0,0,w,h);camera.updateMatrixWorld(true);
  const zoom=h/2/Math.tan(camera.fov*Math.PI/360),queue=[];
  const cameraPoint=p=>tmp.copy(p).applyMatrix4(camera.matrixWorldInverse).clone();
  for(const data of [...faces,...signs]){
   const a=data.v.map(cameraPoint);if(a.every(v=>v.z>=-near)||a.every(v=>v.z< -85))continue;
   if(!data.img){const n=a[1].clone().sub(a[0]).cross(a[2].clone().sub(a[0]));if(n.dot(a[0])>=0)continue;}
   const clipped=clip(a);if(clipped.length<3)continue;
   const xy=clipped.map(v=>screen(v,zoom));
   if(xy.every(p=>p[0]<0)||xy.every(p=>p[0]>w)||xy.every(p=>p[1]<0)||xy.every(p=>p[1]>h))continue;
   queue.push({xy,z:clipped.reduce((s,p)=>s+p.z,0)/clipped.length,data});
  }
  queue.sort((a,b)=>a.z-b.z);
  for(const {xy,data} of queue){
   ctx.beginPath();ctx.moveTo(...xy[0]);for(let i=1;i<xy.length;i++)ctx.lineTo(...xy[i]);ctx.closePath();
   ctx.fillStyle=data.color??'#234f41';ctx.fill();
   if(data.img&&xy.length===4){const [a,b,,d]=xy,flip=b[0]<a[0];const start=flip?b:a,vec=flip?a:b;
    ctx.save();ctx.clip();const vert=flip?xy[2]:d;
    ctx.transform((vec[0]-start[0])/data.img.width,(vec[1]-start[1])/data.img.width,(vert[0]-start[0])/data.img.height,(vert[1]-start[1])/data.img.height,start[0],start[1]);
    ctx.drawImage(data.img,0,0);ctx.restore();}
  }
 }};
}
