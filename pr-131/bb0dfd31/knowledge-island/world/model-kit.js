import * as T from '../../vendor/three.module.js';

export const colors = {
  rail:0x414c53, stone:0x9f9a87, lightStone:0xc9c9b3, darkStone:0x6d756c, brick:0xa75f4c, redRoof:0x8e4c40,
  plaster:0xe8d7b1, white:0xe2e7d5, wood:0x766454, roof:0x45646b, glass:0x749b9f, darkGlass:0x35575e,
  grass:0x688b69, moss:0x456c56, water:0x568c9b, deepWater:0x3f7187, sand:0xcbbb85, gold:0xdcbc78, iron:0x718283
};

const unitBox = new T.BoxGeometry(1,1,1);
const unitSphere = new T.IcosahedronGeometry(1,1);
const cylinders = new Map();
const materials = new Map();

export function material(color) {
  if (!materials.has(color)) materials.set(color,new T.MeshStandardMaterial({color,roughness:.87}));
  return materials.get(color);
}
export function block(group,x,y,z,width,height,depth,color,yaw=0) {
  const mesh = new T.Mesh(unitBox,material(color));
  mesh.position.set(x,y,z);
  mesh.scale.set(width,height,depth);
  mesh.rotation.y = yaw;
  group.add(mesh);
  return mesh;
}
export function cylinder(group,x,y,z,radius,height,color,{top=1,sides=12}={}) {
  const key = top+':'+sides;
  if(!cylinders.has(key)) cylinders.set(key,new T.CylinderGeometry(top,1,1,sides));
  const mesh = new T.Mesh(cylinders.get(key),material(color));
  mesh.position.set(x,y,z);
  mesh.scale.set(radius,height,radius);
  group.add(mesh);
  return mesh;
}
export function blob(group,x,y,z,width,height,depth,color,spin=0) {
  const mesh = new T.Mesh(unitSphere,material(color));
  mesh.position.set(x,y,z);
  mesh.scale.set(width,height,depth);
  mesh.rotation.y=spin;
  group.add(mesh);
  return mesh;
}
export function beam(group,a,b,width,color) {
  const start=new T.Vector3(...a), end=new T.Vector3(...b);
  const direction=end.sub(start);
  const mid=start.clone().addScaledVector(direction,.5);
  const mesh=block(group,mid.x,mid.y,mid.z,width,direction.length(),width,color);
  mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),direction.normalize());
  return mesh;
}
export function plate(group,points,y,color) {
  const shape = new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)));
  const mesh = new T.Mesh(new T.ShapeGeometry(shape),material(color));
  mesh.position.y=y;
  mesh.rotation.x=-Math.PI/2;
  group.add(mesh);
  return mesh;
}
export function tree(group,x,z,size=1.0,{height=0,conifer=false,tint=colors.moss}={}) {
  cylinder(group,x,height+1.0*size,z,.15*size,2.0*size,colors.wood,{sides:6});
  if(conifer){
    cylinder(group,x,height+2.5*size,z,.91*size,2.2*size,tint,{top:0,sides:7});
    cylinder(group,x,height+3.25*size,z,.68*size,1.7*size,colors.grass,{top:0,sides:7});
  }else{
    blob(group,x,height+2.65*size,z,1.25*size,1.22*size,1.12*size,tint,.32);
  }
}
function gable(group,x,y,z,w,h,d,color) {
  const shape=new T.Shape();
  shape.moveTo(-w/2,0);shape.lineTo(0,h);shape.lineTo(w/2,0);shape.closePath();
  const mesh = new T.Mesh(new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false}),material(color));
  mesh.position.set(x,y,z-d/2);
  group.add(mesh);
  return mesh;
}
export function roof(group,x,y,z,w,d,height,color=colors.roof,kind='gable') {
  if(kind==='flat') return block(group,x,y+.16,z,w+.6,.32,d+.55,color);
  if(kind==='hip'){
    const shape = new T.CylinderGeometry(.58,1,1,4,1,false,Math.PI/4);
    const mesh = new T.Mesh(shape,material(color));
    mesh.position.set(x,y+height/2,z);
    mesh.scale.set((w+.62)/Math.SQRT2,height,(d+.65)/Math.SQRT2);
    group.add(mesh);
    return mesh;
  }
  return gable(group,x,y,z,w+.55,height,d+.55,color);
}
export function facade(group,x,y,z,w,count,{levels=1,spacing=.95,pane=colors.darkGlass,frame=colors.plaster,high=.61,skip=-1}={}) {
  for(let floor=0;floor<levels;floor++){
    for(let i=0;i<count;i++){
      if(i===skip&&floor===0)continue;
      const xx=x+w*((i+.5)/count-.5), yy=y+floor*spacing;
      const wide=Math.min(w/count*.63,.76);
      block(group,xx,yy,z,wide+.13,high+.13,.10,frame);
      block(group,xx,yy,z+.08,wide,high,.08,pane);
    }
  }
}
export function building(group,x,z,w,d,h,{body=colors.plaster,cap=colors.roof,kind='gable',height=.85,base=0,windows=5,levels=1,door=true}={}) {
  block(group,x,base+.11,z,w+.22,.22,d+.19,colors.darkStone);
  block(group,x,base+h*.5+.13,z,w,h,d,body);
  roof(group,x,base+h+.13,z,w,d,height,cap,kind);
  if(windows){
    const low=base+h/(levels+1);
    facade(group,x,low,z+d/2+.04,w*.94,windows,{levels,spacing:low-base,high:Math.min(.71,(low-base)*.6),skip:door&&windows%2?Math.floor(windows/2):-1});
  }
  if(door)block(group,x,base+Math.min(.64,h*.28),z+d/2+.1,Math.min(1.15,w*.27),Math.min(1.2,h*.54),.14,colors.wood);
}
export function steps(group,x,z,count,width,run,rise,{base=0,color=colors.lightStone}={}) {
  for(let i=0;i<count;i++){
    const height=rise*(i+1);
    block(group,x,base+height/2,z-i*run,width,height,run+.03,color);
  }
}
export function shore(group,{x=0,z=0,w=16,d=11,color=colors.water}={}) {
  return plate(group,[[x-w*.46,z-d*.4],[x-w*.1,z-d*.53],[x+w*.29,z-d*.48],[x+w*.5,z-d*.1],
    [x+w*.37,z+d*.36],[x+w*.05,z+d*.5],[x-w*.34,z+d*.35],[x-w*.52,z+d*.05]],.10,color);
}
export function jetty(group,x,z,w,d,color=colors.wood) {
  block(group,x,.43,z,w,.29,d,color);
  const count=Math.ceil(d/1.15);
  for(let i=0;i<count;i++){
    const zz=z+(i+.5-count/2)*(d/count);
    block(group,x,.59,zz,w,.035,.035,colors.darkStone);
    for(const side of [-1,1])block(group,x+side*(w/2-.12),.62,zz,.16,.65,.16,colors.wood);
  }
}
export function boat(group,x,z,size=1,color=colors.white,yaw=0) {
  const hull=new T.Group();
  blob(hull,0,.22,0,.66*size,.25*size,1.65*size,color);
  block(hull,0,.48,-.10*size,.82*size,.45*size,1.04*size,colors.white);
  block(hull,0,.66,-.10*size,.94*size,.10,1.14*size,colors.roof);
  cylinder(hull,0,.82,-.15*size,.047,1.0*size,colors.iron,{sides:6});
  hull.position.set(x,.12,z);hull.rotation.y=yaw;group.add(hull);
}
export function tracks(group,x,z,length,{yaw=0,gauge=.81}={}) {
  const rail=new T.Group();
  for(const side of [-1,1])block(rail,side*gauge/2,.19,0,.085,.13,length,colors.rail);
  for(let step=-length/2+.2;step<length/2;step+=.55)block(rail,0,.09,step,gauge+.36,.13,.16,colors.wood);
  rail.position.set(x,0,z);rail.rotation.y=yaw;group.add(rail);
}
export function tram(group,x,z,paint=colors.brick,{steam=false,yaw=0,length=3.4}={}) {
  const car=new T.Group();
  block(car,0,.64,0,1.36,.76,length,paint);
  block(car,0,1.11,0,1.45,.20,length,colors.roof);
  if(steam){
    cylinder(car,0,.88,length*.35,.41,1.25,colors.rail).rotation.x=Math.PI/2;
    cylinder(car,0,1.31,length*.42,.16,.48,colors.rail,{top:1.24});
  }else{
    for(const side of [-1,1])for(const zz of [-.92,0,.92])block(car,side*.69,.81,zz,.04,.31,.57,colors.glass);
  }
  for(const side of [-1,1])for(const zz of [-length*.31,length*.31]){
    cylinder(car,side*.65,.29,zz,.22,.15,colors.rail,{sides:10}).rotation.z=Math.PI/2;
  }
  car.position.set(x,0,z);car.rotation.y=yaw;group.add(car);
}
export function arch(group,x,y,z,radius,depth,color,{width=.44}={}) {
  for(let i=0;i<12;i++){
    const a=i*Math.PI/12,b=(i+1)*Math.PI/12;
    const put=v=>[x+Math.cos(v)*radius,y+Math.sin(v)*radius,z];
    beam(group,put(a),put(b),width,color).scale.z=depth;
  }
}
export function railings(group,x,z,length,{y=.2,yaw=0,color=colors.iron}={}) {
  const frame = new T.Group();
  block(frame,0,y+.65,0,length,.13,.11,color);
  for(let dx=-length/2;dx<=length/2+.1;dx+=1.15)block(frame,dx,y+.32,0,.11,.72,.10,color);
  frame.position.set(x,0,z);frame.rotation.y=yaw;group.add(frame);
}

export function disposeMeshes(root) {
  const shared=new Set([unitBox,unitSphere,...cylinders.values()]);
  const sharedMaterials=new Set(materials.values());
  root.traverse(node=>{
    if(!node.isMesh)return;
    if(!shared.has(node.geometry))node.geometry.dispose();
    for(const mat of Array.isArray(node.material)?node.material:[node.material]){
      if(!sharedMaterials.has(mat))mat.dispose();
    }
  });
}
