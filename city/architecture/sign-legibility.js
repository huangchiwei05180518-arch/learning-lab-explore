// Half a word is worse than a blank plate. Lettering on a fixed board
// fades into its own enamel when a vehicle, a person, a control or the edge
// of the canvas hides part of it. The board, the scene and the lens stay put.
import * as T from '../../vendor/three.module.js';

const gap=.02,columns=16,rows=[-.27,0,.27],samples=columns*rows.length;
const run=24,reach=22,smallest=5;
// How much of one character may be hidden before a board starts to fade,
// and how much leaves nothing of it. The same for short and long names.
export const allowance=[.12,.42];

// Top left, top right and bottom left of a plate within its four corners.
const sheetCorners=[0,1,2];
const copies=new Map();
// Each vertex carries one blank texel of its own plate and the amount of
// fading. Three floats per corner, charged with the rest of the building.
export function letterPlates(model){
  model.traverse(mesh=>{
    const {architecture,lintel,lettering,corners=sheetCorners}=mesh.userData;
    let {material}=mesh;
    // The bronze lintels already own an opacity and fade as a whole.
    if(architecture!=='signs'||lintel||!material?.map)return;
    const {uv}=mesh.geometry.attributes,plate=new Float32Array(uv.count*3);
    for(let i=0;i<(lettering?.length||0);i+=2){
      const a=lettering[i]+corners[2],b=lettering[i]+corners[1];
      const u=T.MathUtils.lerp(uv.getX(a),uv.getX(b),.015),v=T.MathUtils.lerp(uv.getY(a),uv.getY(b),.07);
      for(let k=0;k<4;k++)plate.set([u,v],3*(lettering[i]+k));
    }
    mesh.geometry.setAttribute('plate',new T.BufferAttribute(plate,3));
    // The street nameplates of the whole island share one material. Only
    // the boards read here use the fading copy, with the same texture.
    if(material.userData.shared)material=mesh.material=copies.get(material)||
      copies.set(material,Object.assign(material.clone(),{onBeforeCompile:material.onBeforeCompile})).get(material);
    if(material.userData.plates)return;
    material.userData.plates=true;
    const compile=material.onBeforeCompile;
    material.onBeforeCompile=(shader,renderer)=>{
      compile(shader,renderer);
      shader.vertexShader='attribute vec3 plate;\nvarying vec3 vPlate;\n'+
        shader.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvPlate=plate;');
      shader.fragmentShader='varying vec3 vPlate;\n'+shader.fragmentShader.replace(/texture2D\(map, ?vMapUv\)/,
        'mix(texture2D(map, vMapUv),textureLod(map,vPlate.xy,0.),vPlate.z)');
    };
    material.customProgramCacheKey=()=>'plates/'+compile;
  });
}

// Fittings are batched in drawing order, so a short run of triangles is a
// compact object. Skip whole runs before looking at a single triangle.
const runs=new WeakMap();
function bounds(geometry){
  if(runs.has(geometry))return runs.get(geometry);
  const {index,attributes:{position:p}}=geometry,n=index?index.count:p.count;
  const list=new Float32Array(4*Math.ceil(n/3/run));
  const box=new T.Box3(),v=new T.Vector3(),s=new T.Sphere();
  for(let i=0,k=0;i<n;i+=3*run,k+=4){
    box.makeEmpty();
    for(let j=i;j<Math.min(n,i+3*run);j++)box.expandByPoint(v.fromBufferAttribute(p,index?index.getX(j):j));
    box.getBoundingSphere(s);
    list.set([s.center.x,s.center.y,s.center.z,s.radius],k);
  }
  runs.set(geometry,list);
  return list;
}

const eye=new T.Vector3(),point=new T.Vector3(),corner=[0,1,2].map(()=>new T.Vector3());
const across=new T.Vector3(),down=new T.Vector3(),centre=new T.Vector3(),origin=new T.Vector3();
const inverse=new T.Matrix4(),view=new T.Matrix4(),ball=new T.Sphere();
const world=new Float32Array(3*samples),ray=new Float32Array(3*samples),open=new Uint8Array(samples);

// Distance from the axis of the pyramid between the eye and the lettering.
function near(x,y,z,r,ex,ey,ez,cx,cy,cz,size){
  const dx=cx-ex,dy=cy-ey,dz=cz-ez,l=dx*dx+dy*dy+dz*dz;
  const t=Math.min(1,Math.max(0,((x-ex)*dx+(y-ey)*dy+(z-ez)*dz)/l));
  const a=x-ex-t*dx,b=y-ey-t*dy,c=z-ez-t*dz,reach=r+size*t;
  return a*a+b*b+c*c<=reach*reach;
}
// Close every open line of sight that meets a solid triangle on the way.
// Stop just short of the plate, which has a back of its own. A column can
// stand proud of a board by a few centimetres, so the gap stays small.
function cover(mesh,size,end=.985){
  const {geometry}=mesh;
  if(!geometry.boundingSphere)geometry.computeBoundingSphere();
  ball.copy(geometry.boundingSphere).applyMatrix4(mesh.matrixWorld);
  if(!near(ball.center.x,ball.center.y,ball.center.z,ball.radius,eye.x,eye.y,eye.z,centre.x,centre.y,centre.z,size))return 0;
  inverse.copy(mesh.matrixWorld).invert();
  const scale=inverse.getMaxScaleOnAxis(),{x,y,z}=origin.copy(eye).applyMatrix4(inverse);
  for(let i=0;i<samples;i++){
    point.fromArray(world,3*i).applyMatrix4(inverse);
    ray[3*i]=point.x-x;ray[3*i+1]=point.y-y;ray[3*i+2]=point.z-z;
  }
  point.copy(centre).applyMatrix4(inverse);
  const list=bounds(geometry),{index,attributes:{position}}=geometry,p=position.array;
  const n=index?index.count:position.count;
  let closed=0;
  for(let k=0;k<list.length;k+=4){
    if(!near(list[k],list[k+1],list[k+2],list[k+3],x,y,z,point.x,point.y,point.z,size*scale))continue;
    const first=k/4*3*run;
    for(let j=first;j<Math.min(n,first+3*run);j+=3){
      const a=3*(index?index.array[j]:j),b=3*(index?index.array[j+1]:j+1),c=3*(index?index.array[j+2]:j+2);
      const ax=p[a],ay=p[a+1],az=p[a+2];
      const ux=p[b]-ax,uy=p[b+1]-ay,uz=p[b+2]-az,vx=p[c]-ax,vy=p[c+1]-ay,vz=p[c+2]-az;
      const tx=x-ax,ty=y-ay,tz=z-az;
      // Shared by all rays from one eye (Möller–Trumbore, reordered).
      const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
      const qx=ty*uz-tz*uy,qy=tz*ux-tx*uz,qz=tx*uy-ty*ux;
      const rx=vy*tz-vz*ty,ry=vz*tx-vx*tz,rz=vx*ty-vy*tx;
      const height=nx*tx+ny*ty+nz*tz;
      for(let i=0;i<samples;i++){
        if(!open[i])continue;
        const dx=ray[3*i],dy=ray[3*i+1],dz=ray[3*i+2],det=-(nx*dx+ny*dy+nz*dz);
        if(Math.abs(det)<1e-9)continue;
        const t=height/det;
        if(t<=.002||t>=end)continue;
        const s=(rx*dx+ry*dy+rz*dz)/det,w=(qx*dx+qy*dy+qz*dz)/det;
        if(s<0||w<0||s+w>1)continue;
        open[i]=0;closed++;
      }
    }
  }
  return closed;
}
const solid=m=>m.isMesh&&!m.isInstancedMesh&&!m.material.transparent&&
  !['signs','glass','light','learning-rail'].includes(m.userData.architecture);
export function solids(models){
  const list=[];
  for(const model of models)model.traverseVisible(m=>{if(solid(m))list.push(m);});
  return list;
}

// A floating tag is painted over the whole picture. Hold its rectangle at
// the depth of the roof it points to, and return how far it has to fade
// behind whatever is nearer. The mark's own building never hides it: pass
// the share of the way to the roof at which that building begins.
const right=new T.Vector3(),up=new T.Vector3(),ahead=new T.Vector3();
export function tagFade(camera,width,height,[l,t,r,b],roof,blockers,end=.985){
  const p=camera.projectionMatrix.elements;
  eye.setFromMatrixPosition(camera.matrixWorld);
  camera.matrixWorld.extractBasis(right,up,ahead);
  const depth=-point.fromArray(roof).sub(eye).dot(ahead);
  if(depth<=camera.near)return 0;
  const at=(x,y)=>point.copy(eye).addScaledVector(ahead,-depth)
    .addScaledVector(right,depth*(2*x/width-1+p[8])/p[0]).addScaledVector(up,depth*(1-2*y/height+p[9])/p[5]);
  for(let i=0;i<samples;i++){
    at(l+(r-l)*(i%columns+.5)/columns,t+(b-t)*((i/columns|0)+.5)/rows.length).toArray(world,3*i);
    open[i]=1;
  }
  centre.copy(at((l+r)/2,(t+b)/2));
  const size=at(l,t).distanceTo(centre);
  let lost=0;
  for(const m of blockers){
    if(lost>=allowance[1]*samples)break;
    lost+=cover(m,size,end);
  }
  return T.MathUtils.smoothstep(lost/samples,...allowance);
}

// Returns the boards that were examined, for the checks. Nothing here
// depends on the previous frame, so the same view always reads the same.
export function readSigns(models,camera,width,height,zones,report,blockers=solids(models)){
  const boards=[];
  for(const model of models)model.traverseVisible(m=>{if(m.geometry?.attributes.plate)boards.push(m);});
  eye.setFromMatrixPosition(camera.matrixWorld);
  view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  const e=view.elements,focal=camera.projectionMatrix.elements[5]*height*.5;
  for(const mesh of boards){
    const {position,plate}=mesh.geometry.attributes,{lettering,corners=sheetCorners}=mesh.userData;
    let changed=false;
    for(let q=0;q<(lettering?.length||0);q+=2){
      const first=lettering[q],span=lettering[q+1];
      for(let k=0;k<3;k++)corner[k].fromBufferAttribute(position,first+corners[k]).applyMatrix4(mesh.matrixWorld);
      across.subVectors(corner[1],corner[0]);down.subVectors(corner[2],corner[0]);
      centre.copy(corner[1]).add(corner[2]).multiplyScalar(.5);
      const distance=centre.distanceTo(eye);
      if(distance>reach||down.length()*.66*focal/distance<smallest)continue;
      if(point.crossVectors(across,down).dot(origin.subVectors(eye,centre))>=0)continue;
      let lost=0,seen=0;
      for(let i=0;i<samples;i++){
        const u=((i%columns+.5)/columns-.5)*span,v=rows[i/columns|0];
        point.copy(centre).addScaledVector(across,u).addScaledVector(down,v).toArray(world,3*i);
        const {x,y,z}=point,w=e[3]*x+e[7]*y+e[11]*z+e[15];
        open[i]=0;
        if(w<=camera.near){lost++;continue;}
        const px=(1+(e[0]*x+e[4]*y+e[8]*z+e[12])/w)*width/2,py=(1-(e[1]*x+e[5]*y+e[9]*z+e[13])/w)*height/2;
        // Entirely outside the canvas there is nothing to hide.
        const edge=Math.min(px,width-px,py,height-py);
        if(edge>0)seen++;
        if(edge<3||zones.some(([l,t,r,b])=>px>l&&px<r&&py>t&&py<b)){lost++;continue;}
        open[i]=1;
      }
      if(!seen)continue;
      const size=.5*Math.hypot(across.length()*span,down.length()*.66),letters=Math.max(1,across.length()*span/(down.length()*.667));
      const full=allowance[1]*samples/letters;
      const cut=lost;
      for(const m of blockers){
        if(lost>=full)break;
        lost+=cover(m,size,Math.max(.985,1-gap/distance));
      }
      const fade=T.MathUtils.smoothstep(lost/samples*letters,...allowance);
      report?.({mesh,first,fade,cut:cut/samples,lost:lost/samples,distance});
      if(Math.abs(plate.getZ(first)-fade)<.004)continue;
      for(let k=0;k<4;k++)plate.setZ(first+k,fade);
      changed=true;
    }
    if(changed)plate.needsUpdate=true;
  }
}
