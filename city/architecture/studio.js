// Static architectural details. Bake local transforms, lighting and colours once per
// building. All fittings in a layer share one draw call, including rounded surfaces.
import * as T from '../../vendor/three.module.js';

import {allocateScratch,template} from './resources.js';
const boxGeometry=template(new T.BoxGeometry());
const sheet=template(new T.PlaneGeometry());
// One solid finish for the whole island. Colour lives in each vertex.
const solid=new T.MeshBasicMaterial({vertexColors:true});
solid.userData.shared=true;
const glazing=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,opacity:.16});
glazing.forceSinglePass=true;
glazing.userData.shared=true;
const axis=new T.Vector3(0,1,0);
const shapes=new Map(), ink=new Map();
function shape(key,make) {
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
  return {positions:writer(Float32Array),colors:writer(Uint8Array),uv:writer(Float32Array),indices:writer(Uint32Array)};
}

// A sign atlas is local to the building, so visiting one place never loads
// graphics for the rest of the island. All artwork is drawn here at runtime.
function signSheet(){
  const size=1024;
  const page=globalThis.document?.createElement('canvas');
  if(!page)return null;
  const ctx=page.getContext('2d',{willReadFrequently:true});
  if(!ctx)return null;
  let x=0,y=0,row=0,right=0;
  const areas=new Map();
  function draw(key,w,h,paint){
    if(areas.has(key))return areas.get(key).uv;
    if(x+w+6>size){x=0;y+=row;row=0;}
    if(y+h+6>size||w+6>size)throw new RangeError('Sign atlas overflow: '+key);
    const uv=[(x+3)/size,1-(y+h+3)/size,w/size,h/size];
    areas.set(key,{x,y,w,h,uv,paint});
    row=Math.max(row,h+6);x+=w+6;right=Math.max(right,x);
    return uv;
  }
  // A single tile-sized canvas, never a full 1024-square staging texture.
  // Pack directly into the final cropped texture, bottom row first for GL.
  function trim(){
    const width=Math.max(1,right),height=Math.max(1,y+row);
    const data=new Uint16Array(width*height);
    let mw=1,mh=1;
    for(const {w,h} of areas.values()){mw=Math.max(mw,w+6);mh=Math.max(mh,h+6);}
    page.width=mw;page.height=mh;
    allocateScratch(mw*mh*4);
    for(const {x,y,w,h,paint} of areas.values()){
      ctx.clearRect(0,0,w+6,h+6);ctx.save();ctx.translate(3,3);
      ctx.beginPath();ctx.rect(-3,-3,w+6,h+6);ctx.clip();
      paint(ctx,w,h);ctx.restore();
      const pixels=ctx.getImageData(0,0,w+6,h+6).data;
      allocateScratch(pixels.byteLength);
      for(let j=0,i=0;j<h+6;j++){
        let k=(height-1-y-j)*width+x;
        for(let u=0;u<w+6;u++,i+=4){
          data[k++]=(pixels[i]>>3)<<11|(pixels[i+1]>>3)<<6|(pixels[i+2]>>3)<<1|1;
        }
      }
      allocateScratch(-pixels.byteLength);
    }
    areas.clear();page.width=page.height=0;
    allocateScratch(-mw*mh*4);
    const map=new T.DataTexture(data,width,height,T.RGBAFormat,T.UnsignedShort5551Type);
    map.magFilter=T.LinearFilter;
    map.minFilter=T.LinearMipMapLinearFilter;
    map.generateMipmaps=true;
    map.needsUpdate=true;
    const material=new T.MeshBasicMaterial({map});
    // RGB5_A1 has no sRGB internal format. Decode after sampling to keep
    // gradients and dark interiors legible. Three already provides the EOTF.
    material.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
        'diffuseColor *= sRGBTransferEOTF(texture2D(map, vMapUv));');
    };
    return {width,height,material};
  }
  return {draw,trim,size};
}

export function studio(list,x=0,y=0,z=0,signHeight=66){
  const exterior=buffer(),fittings=buffer(),graphics=buffer(),glass=buffer();
  const variants=[];
  let layer=exterior,atlas=null,paintLayer=graphics;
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
  // Round a profile in the XY plane and extrude it in depth.
  function soft(color,x,y,z,w,h,d,r,rx=0,ry=0,rz=0){
    const u=w/2,t=h/2;
    r=Math.min(u,t,r);
    const geo=shape(`profile/${w}/${h}/${r}`,()=>{
      const path=new T.Shape();
      path.moveTo(-u+r,-t);
      path.lineTo(u-r,-t);path.quadraticCurveTo(u,-t,u,-t+r);
      path.lineTo(u,t-r);path.quadraticCurveTo(u,t,u-r,t);
      path.lineTo(-u+r,t);path.quadraticCurveTo(-u,t,-u,t-r);
      path.lineTo(-u,-t+r);path.quadraticCurveTo(-u,-t,-u+r,-t);
      return new T.ExtrudeGeometry(path,{depth:1,bevelEnabled:false,curveSegments:2}).translate(0,0,-.5);
    });
    emit(geo,color,x,y,z,1,1,d,rotation(rx,ry,rz));
  }
  function oval(c,x,y,z,rx,ry,rz,tilt=0,yaw=0,roll=0){
    const geo=shape('oval',()=>new T.SphereGeometry(1,9,6));
    emit(geo,c,x,y,z,rx,ry,rz,rotation(tilt,yaw,roll));
  }
  function tube(c,a,b,r,end=r,sides=10){
    v.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
    const length=v.length();
    if(!length)return;
    const geo=shape(`cylinder/${sides}/${end/r}`,()=>new T.CylinderGeometry(end/r,1,1,sides));
    quat.setFromUnitVectors(axis,v.normalize());
    emit(geo,c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,length,r,quat);
  }
  function ring(c,x,y,z,r,g,rx=0,ry=0,rz=0){
    const geo=shape(`ring/${g/r}`,()=>new T.TorusGeometry(1,g/r,5,16));
    emit(geo,c,x,y,z,r,r,r,rotation(rx,ry,rz));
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
  function art(key,x,y,z,w,h,yaw,iw,ih,paint,fallback=0x273448,pitch=0){
    atlas??=signSheet();
    const uv=atlas?.draw(key,iw,ih,paint);
    emit(sheet,fallback,x,y,z,w,h,1,rotation(pitch,yaw,0),uv);
  }
  function sign(text,x,y,z,w,h,yaw=0,back='#253449',fg='#fff1cf'){
    // Choose one texel density per sheet. The footprint in metres and
    // the proportions of a glyph are independent of the source resolution.
    const width=Math.round(Math.min(448/66,Math.max(96/66,w/h))*signHeight);
    art(text+back+fg,x,y,z,w,h,yaw,width,signHeight,(c,W,H)=>{
      c.fillStyle=back;c.fillRect(-3,-3,W+6,H+6);
      c.textAlign='center';c.textBaseline='middle';
      c.font='bold '+Math.round(H*2/3)+'px "Noto Sans CJK TC","PingFang TC","Microsoft JhengHei",sans-serif';
      c.fillStyle=fg;c.fillText(text,W/2,H*.51,W*.91);
    },new T.Color(back).getHex());
  }
  function finish(){
    const image=atlas?.trim();
    for(const [data,name,behavior] of [[exterior,'shell'],[fittings,'detail'],[graphics,'signs'],[glass,'glass'],...variants]){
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
        for(let i=0;i<uv.length;i+=2){
          uv[i]*=atlas.size/image.width;
          uv[i+1]=1-(1-uv[i+1])*atlas.size/image.height;
        }
        geometry.setAttribute('uv',new T.BufferAttribute(uv,2));
      }else{
        geometry.setAttribute('color',new T.BufferAttribute(data.colors.take(),3,true));
      }
      geometry.computeBoundingSphere();
      const mesh=new T.Mesh(geometry,name==='signs'?image.material:name==='glass'?glazing:solid);
      mesh.userData.architecture=name;
      if(behavior)Object.assign(mesh.userData,behavior);
      if(behavior?.motion==='shutter')mesh.name='shutter-'+behavior.bay;
      list.push(mesh);
    }
  }
  return {box,soft,oval,tube,ring,face,group,pane,detail,part,art,sign,finish};
}
