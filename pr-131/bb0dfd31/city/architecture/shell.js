// Static architectural details. Bake local transforms, lighting and colours once per
// building. All fittings in a layer share one draw call, including rounded surfaces.
import * as T from '../../vendor/three.module.js';

import {allocateScratch,template} from './resources.js';
const boxGeometry=template(new T.BoxGeometry());
export const sheet=template(new T.PlaneGeometry());
// One solid finish for the whole island. Colour lives in each vertex.
const solid=new T.MeshBasicMaterial({vertexColors:true});
solid.userData.shared=true;
const glazing=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,opacity:.16});
glazing.forceSinglePass=true;
glazing.userData.shared=true;
// An optional evening study. Only the street camera sees these small
// luminous details. There are no per-window lights or shadow textures.
export const lightLayer=2;
const spill=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,
  blending:T.AdditiveBlending,side:T.DoubleSide,opacity:.92});
spill.forceSinglePass=true;
spill.userData.shared=true;
export function dusk(enabled){
  if(enabled){
    solid.color.setRGB(.34,.405,.56);
    glazing.color.setRGB(.87,.89,1);
  }else{
    solid.color.setRGB(1,1,1);
    glazing.color.setRGB(1,1,1);
  }
}
const axis=new T.Vector3(0,1,0);
const shapes=new Map(), ink=new Map();
export function shape(key,make) {
  if(!shapes.has(key)){
    // The reusable templates never go to the GPU. Cap the catalogue even
    // when later districts introduce new profiles.
    if(shapes.size>=128){
      const first=shapes.keys().next().value;
      template(shapes.get(first),false);
      shapes.delete(first);
    }
    shapes.set(key,template(make()));
  }
  return shapes.get(key);
}
function pigment(hex) {
  if(!ink.has(hex)){
    if(ink.size>=384)ink.delete(ink.keys().next().value);
    ink.set(hex,new T.Color(hex));
  }
  return ink.get(hex);
}
// A growable typed writer avoids holding every triangle as boxed numbers.
function writer(Type){
  let data;
  let length=0;
  function push(a,b,c){
    const n=arguments.length;
    if(!data||length+n>data.length){
      const next=new Type(data?data.length*2:96);
      allocateScratch(next.byteLength);
      if(data){next.set(data);allocateScratch(-data.byteLength);}
      data=next;
    }
    data[length++]=a;
    if(n>1)data[length++]=b;
    if(n>2)data[length++]=c;
  }
  function take(){
    const result=data.slice(0,length);
    allocateScratch(-data.byteLength);data=null;length=0;
    return result;
  }
  return {push,take,get length(){return length;}};
}
function buffer(){
  return {positions:writer(Float32Array),colors:writer(Uint8Array),uv:writer(Float32Array),indices:writer(Uint32Array),lettering:writer(Float32Array)};
}

export function shell(list,x=0,y=0,z=0){
  const exterior=buffer(),fittings=buffer(),graphics=buffer(),glass=buffer(),lights=buffer();
  const variants=[];
  let layer=exterior,paintLayer=graphics;
  const mat=new T.Matrix4(),basis=new T.Matrix3(),v=new T.Vector3(),normal=new T.Vector3();
  const quat=new T.Quaternion(),scaling=new T.Vector3();
  const frame=new T.Matrix4().makeTranslation(x,y,z);

  function emit(geometry,color,cx,cy,cz,w,h,d,rotation,uv){
    const data=uv?paintLayer:layer;
    const {attributes:a,index}=geometry;
    mat.compose(v.set(cx,cy,cz),rotation||quat.identity(),scaling.set(w,h,d)).premultiply(frame);
    basis.getNormalMatrix(mat);
    const c=pigment(color);
    const count=index?index.count:a.position.count;
    const offset=data.positions.length/3;
    // First corner of a lettered plate and the width of its text.
    if(uv?.[4])data.lettering.push(offset,uv[4]);
    for(let i=0;i<count;i++)data.indices.push(offset+(index?index.getX(i):i));
    for(let j=0;j<a.position.count;j++){
      v.fromBufferAttribute(a.position,j).applyMatrix4(mat);
      data.positions.push(v.x,v.y,v.z);
      if(uv){
        data.uv.push(uv[0]+a.uv.getX(j)*uv[2],uv[1]+a.uv.getY(j)*uv[3]);
      }else{
        normal.fromBufferAttribute(a.normal,j).applyNormalMatrix(basis);
        // Broad sky fill, sun from the left, a little warm reflected light.
        const light=Math.max(0,-.42*normal.x+.74*normal.y+.52*normal.z);
        const ambient=.66+.12*normal.y;
        data.colors.push(
          Math.min(255,Math.round(255*c.r*(ambient+.55*light))),
          Math.min(255,Math.round(255*c.g*(ambient+.49*light))),
          Math.min(255,Math.round(255*c.b*(ambient+.4*light))));
      }
    }
  }
  // Folded roofs, tapered wings and hull frames share the same batch as
  // the walls. Each planar face owns its normal, never a new material.
  const edge=new T.Vector3(),faceNormal=new T.Vector3();
  function face(color,a,b,c,d){
    const tint=pigment(color),first=layer.positions.length/3;
    v.fromArray(a);
    edge.fromArray(b).sub(v);faceNormal.fromArray(c).sub(v);
    normal.crossVectors(edge,faceNormal).transformDirection(frame);
    const light=Math.max(0,-.42*normal.x+.74*normal.y+.52*normal.z);
    const ambient=.66+.12*normal.y;
    const red=Math.min(255,Math.round(255*tint.r*(ambient+.55*light)));
    const green=Math.min(255,Math.round(255*tint.g*(ambient+.49*light)));
    const blue=Math.min(255,Math.round(255*tint.b*(ambient+.4*light)));
    for(const p of d?[a,b,c,d]:[a,b,c]){
      v.fromArray(p).applyMatrix4(frame);
      layer.positions.push(v.x,v.y,v.z);layer.colors.push(red,green,blue);
    }
    layer.indices.push(first,first+1,first+2);
    if(d)layer.indices.push(first,first+2,first+3);
  }
  const rotation=(rx,ry,rz)=>quat.setFromEuler(new T.Euler(rx,ry,rz,'YXZ'));
  function box(color,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    emit(boxGeometry,color,x,y,z,w,h,d,rotation(rx,ry,rz));
  }
  // Omit caps only when both ends are embedded in other solids.
  function tube(c,a,b,r,end=r,sides=10,open=false){
    v.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
    const length=v.length();
    if(!length)return;
    const geo=shape(`cylinder/${sides}/${end/r}${open?'/open':''}`,()=>new T.CylinderGeometry(end/r,1,1,sides,1,open));
    quat.setFromUnitVectors(axis,v.normalize());
    emit(geo,c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,length,r,quat);
  }
  function group(x,y,z,yaw,draw,scale=1){
    const saved=frame.clone();
    frame.multiply(mat.makeRotationY(yaw).setPosition(x,y,z));
    frame.scale(v.setScalar(scale));
    draw();
    frame.copy(saved);
  }
  // A low-opacity pane. All panes in a section use one shared material,
  // with real street geometry visible on either side.
  function pane(x,y,z,w,h,yaw=0,color=0x86bcce,tilt=0){
    const saved=layer;
    layer=glass;
    emit(sheet,color,x,y,z,w,h,1,rotation(tilt,yaw,0));
    layer=saved;
  }
  // Triangular or trapezoidal glazing reuses the same transparent pass
  // as windows. There is no second dome, texture or reflective skybox.
  function glassFace(color,...points){
    const saved=layer;
    layer=glass;
    face(color,...points);
    layer=saved;
  }
  function lit(draw){
    const saved=layer;
    layer=lights;draw();layer=saved;
  }
  // A soft pool on one surface. The centre carries the lamp colour and
  // the rim falls to zero, so it never draws a solid disk over the path.
  function pool(color,x,y,z,w,h,vertical=false){
    const c=pigment(color),start=lights.positions.length/3;
    v.set(x,y,z).applyMatrix4(frame);
    lights.positions.push(v.x,v.y,v.z);
    lights.colors.push(Math.round(255*c.r),Math.round(255*c.g),Math.round(255*c.b));
    for(let i=0;i<12;i++){
      const t=i*Math.PI/6,d=h*Math.sin(t);
      v.set(x+w*Math.cos(t),y+(vertical?d:0),z+(vertical?0:d)).applyMatrix4(frame);
      lights.positions.push(v.x,v.y,v.z);
      lights.colors.push(0,0,0);
      lights.indices.push(start,start+i+1,start+(i+1)%12+1);
    }
  }
  function detail(draw){
    const saved=layer;
    layer=fittings;draw();layer=saved;
  }
  // Alternative equipment states share the atlas and are switched in place.
  function part(options,draw){
    const save=[layer,paintLayer];
    layer=buffer();paintLayer=buffer();
    variants.push([layer,'part',options],[paintLayer,'signs',options]);
    draw();
    [layer,paintLayer]=save;
  }
  function piece(geo,c,x,y,z,w,h,d,rx=0,ry=0,rz=0,uv){
    emit(geo,c,x,y,z,w,h,d,rotation(rx,ry,rz),uv);
  }
  function finish(atlas,layout){
    const image=atlas?.trim(layout);
    for(const [data,name,behavior] of [[exterior,'shell'],[fittings,'detail'],[graphics,'signs'],[glass,'glass'],[lights,'light'],...variants]){
      if(!data.positions.length)continue;
      const geometry=new T.BufferGeometry();
      const positions=data.positions.take();
      geometry.setAttribute('position',new T.BufferAttribute(positions,3));
      const indices=data.indices.take();
      const small=positions.length/3<65535;
      if(small)allocateScratch(indices.byteLength);
      geometry.setIndex(new T.BufferAttribute(small?new Uint16Array(indices):indices,1));
      if(small)allocateScratch(-indices.byteLength);
      if(name==='signs'){
        const uv=data.uv.take();
        image.remap?.(uv);
        for(let i=0;i<uv.length;i+=2){
          uv[i]*=atlas.size/image.width;
          uv[i+1]=1-(1-uv[i+1])*atlas.size/image.height;
        }
        geometry.setAttribute('uv',new T.BufferAttribute(uv,2));
      }else{
        geometry.setAttribute('color',new T.BufferAttribute(data.colors.take(),3,true));
      }
      geometry.computeBoundingSphere();
      const mesh=new T.Mesh(geometry,name==='signs'?image.material:name==='glass'?glazing:name==='light'?spill:solid);
      if(behavior?.lintel&&name==='signs'){
        // Own just the opacity uniform. The texture, sampler and sRGB
        // decoding still belong to the same small atlas as the other signs.
        const ink=mesh.material.clone();
        ink.onBeforeCompile=mesh.material.onBeforeCompile;
        ink.transparent=true;
        ink.depthWrite=false;
        mesh.material=ink;
      }
      mesh.userData.architecture=name;
      if(data.lettering.length)mesh.userData.lettering=data.lettering.take();
      if(name==='light')mesh.layers.set(lightLayer);
      if(behavior)Object.assign(mesh.userData,behavior);
      if(behavior?.motion==='shutter')mesh.name='shutter-'+behavior.bay;
      list.push(mesh);
    }
  }
  return {box,tube,face,group,pane,glassFace,lit,pool,detail,part,piece,finish};
}
