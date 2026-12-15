import {paving,lawn,cityMaterial} from './ground-finish.js';
import * as T from '../vendor/three.module.js';

import {sportsBounds,sportsFrontPaving,sportsPavingTop,sportsPavingColor,outsideSportsPaving,sportsYardGround} from './sports-integration.mjs?v=city-bia-visible-4';
import {sportsMeshes} from './sports-world.mjs?v=city-bia-visible-4';
import {sportsDoor,halls} from './places.js?v=island-streets-1';

export {overview} from './places.js?v=island-streets-1';

export function mobiusGeometry() {
  const positions=[], indices=[], strips=96, bands=10;
  for(let i=0;i<=strips;i++) {
    const a=i/strips*Math.PI*2;
    for(let j=0;j<=bands;j++) {
      const v=(j/bands-.5)*1.1, radius=1.29+v*Math.cos(a/2);
      positions.push(radius*Math.cos(a),radius*Math.sin(a),v*Math.sin(a/2));
      if(i<strips && j<bands) {
        const n=i*(bands+1)+j; indices.push(n,n+bands+1,n+1,n+1,n+bands+1,n+bands+2);
      }
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setIndex(indices); geometry.computeVertexNormals(); return geometry;
}

export const ribbonPose=Object.freeze({y:2.37,z:-6,rotation:Object.freeze([-.18,.45,-.26])});
export const ribbonFinish=Object.freeze({band:0xc7663d,edge:0xfad29b});

export function ribbonBoundary() {
  const points=[];
  for(let i=0;i<=144;i++) {
    const a=i/144*Math.PI*4,v=.55,r=1.29+v*Math.cos(a/2);
    points.push(new T.Vector3(r*Math.cos(a),r*Math.sin(a),v*Math.sin(a/2)));
  }
  return new T.CatmullRomCurve3(points);
}
export function ribbonEdge(curve=ribbonBoundary()) {
  return new T.TubeGeometry(curve,144,.027,6,false);
}

export function buildCampus() {
  const meshes=[], materials=new Map(), cube=new T.BoxGeometry(1,1,1);
  const cylinders=new Map(), spheres=new Map();
  const p={stone:0xf4e6ce, light:0xfff6e6, seam:0xd3c3a4, green:0x9aad73, lawn,
    dark:0x213f44, frame:0x46676a, glass:0x74aaa8, window:0xb1d5c9, copper:0xc7663d,
    clay:0xe39b6e, wood:0xb58958, accent:0x197f7a, water:0x61a7a3};
  function add(geo,color,x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0) {
    if(!materials.has(color)) materials.set(color,cityMaterial(T,color,.76));
    const mesh=new T.Mesh(geo,materials.get(color));
    mesh.position.set(x,y,z); mesh.scale.set(sx,sy,sz); mesh.rotation.set(rx,ry,rz);
    mesh.updateMatrix(); meshes.push(mesh);return mesh;
  }
  function box(x,y,z,w,h,d,c,rx=0,ry=0,rz=0){return add(cube,c,x,y,z,w,h,d,rx,ry,rz);}
  function cyl(x,y,z,r,h,c,n=24,top=1) {
    const key=n+'/'+top;
    if(!cylinders.has(key)) cylinders.set(key,new T.CylinderGeometry(top,1,1,n));
    return add(cylinders.get(key),c,x,y,z,r,h,r);
  }
  function orb(x,y,z,r,c,stretch=1) {
    if(!spheres.has(c)) spheres.set(c,new T.IcosahedronGeometry(1,1));
    return add(spheres.get(c),c,x,y,z,r,r*stretch,r);
  }
  function ring(x,y,z,r,t,c,rx=0,ry=0,rz=0) {
    return add(new T.TorusGeometry(r,t,8,64),c,x,y,z,1,1,1,rx,ry,rz);
  }
  // Terraced park and its paved loop.
  // Meet the west yard at x=-17 and the landscape at 16.
  for(const [x,z,w,d] of outsideSportsPaving(-.5,0,33,32))box(x,-.68,z,w,1.33,d,p.lawn);
  for(const [x,z,w,d] of outsideSportsPaving(0,3,34,6))box(x,.03,z,w,.08,d,paving);
  box(0,.03,10,29,.08,4,paving);
  for(const x of [-8,8])box(x,.04,5.3,4.2,.09,13.4,paving);
  // Keep the campus stem inside the transverse plaza; the gym now has a west path.
  box(0,.04,5.3,4.6,.09,13.4,paving);
  for(const [x,z,w,d] of sportsYardGround())box(x,-.68,z,w,1.33,d,p.lawn).name='sports-west-ground';
  for(const [l,r,n,s] of sportsFrontPaving) {
    box((l+r)/2,sportsPavingTop-.04,(n+s)/2,r-l,.08,s-n,sportsPavingColor).name='sports-flat-paving';
  }
  for(const side of [-14.4,14.4])for(const [x,z,w,d] of outsideSportsPaving(side,5.5,2.2,12))box(x,.04,z,w,.09,d,paving);
  for(const x of [-12,-8,-4,0,4,8,12])box(x,.095,9.8,.035,.012,3.8,p.seam);
  for(const x of [-8,8])for(let z=.4;z<8;z+=1.7)box(x,.10,z,4.15,.018,.028,p.seam);
  for(const side of [-1,1]) {
    for(const z of [1.9,4.25,9.75]) {
      box(side*13.7,.13,z,2.0,.25,1.35,p.seam);
      box(side*13.7,.30,z,1.85,.19,1.20,0x85996b);
      for(let j=0;j<4;j++)orb(side*13.7-.62+j*.42,.48,z,.27,j%2?0xabb27c:0x788f64,.74);
    }
    for(let j=0;j<8;j++)box(side*(2.9+j*.88),.102,2.5,.025,.014,4.88,p.seam);
  }
  // Shallow reflecting pool and a brass sundial at the plaza crossing.
  cyl(0,.16,5.2,1.95,.25,p.stone,48);cyl(0,.30,5.2,1.74,.07,p.water,48);
  cyl(0,.45,5.2,.62,.34,p.dark);box(0,1.63,5.2,.14,2.7,.24,p.copper,0,0,-.18);
  ring(0,1.67,5.2,.94,.058,p.copper,.25,.45,-.20);

  function tree(x,z,h,kind) {
    cyl(x,h*.30,z,.10,h*.58,p.wood,8,.7);
    if(kind===0) {
      orb(x,h*.70,z,h*.24,0x719275,1.29);orb(x+.24,h*.82,z-.05,h*.15,0x94a57a,1.25);
    } else {
      cyl(x,h*.62,z,h*.23,h*.62,0x547b6d,8,.09);
      cyl(x,h*.84,z,h*.17,h*.48,0x769377,8,.03);
    }
  }
  [-18,-15,-11,-7,-4,0,4,7,11,15,18].forEach((x,i)=>tree(x,-13.1-(i%2)*.6,3.4+(i%3)*.65,i%2));
  [-7,-2,3,8,13].forEach((z,i)=>{tree(-18,z,4+i%2,i%2);tree(18,z-.7,4.2+(i%2)*.4,1-i%2);});
  for(const x of [-4.8,4.8]) {
    for(const z of [6.8,11.8]) {
      box(x,.25,z,2.1,.25,.55,p.stone);box(x,.44,z,2.2,.14,.58,p.wood);
    }
  }
  for(const x of [-12,12])for(const z of [3.1,8.2]){cyl(x,.48,z,.075,.8,p.dark,10);cyl(x,.89,z,.11,.12,p.light,12);}

  function shell(id) {
    const x=halls[id].x, lab=id==='physics', tint=lab?p.accent:p.copper;
    box(x,.04,-5.28,11.55,.13,10.76,p.stone);
    box(x,2.03,-10.58,10.95,4.08,.28,lab?p.frame:p.stone);
    for(const side of [-1,1]) {
      const sx=x+side*5.47;
      box(sx,2.02,-5.28,.24,4.05,10.56,lab?p.glass:p.stone);
      box(x+side*3.72,1.95,-.14,3.4,3.88,.26,lab?p.glass:p.clay);
      for(let i=0;i<5;i++) box(x+side*(2.24+i*.72),2.0,.024,.065,3.92,.11,lab?p.dark:p.copper);
      box(x+side*3.72,1.1,.025,3.45,.062,.09,lab?p.dark:p.copper);
      box(x+side*2.02,1.91,.10,.22,3.83,.46,tint);
    }
    box(x,3.89,0,11.6,.22,.82,p.light);
    box(x,3.58,.24,4.5,.30,.55,tint);
    box(x,.11,.44,4.25,.12,.84,p.seam);
    if(lab) {
      // A glass clerestory and paired floating horizontal roof slabs.
      box(x,4.14,-5.15,12.05,.34,11.35,p.light);
      box(x,4.59,-5.55,9.95,.65,8.7,p.dark);
      for(let i=0;i<12;i++) box(x-4.63+i*.84,4.59,-1.17,.70,.43,.095,i%3===0?p.window:p.glass);
      box(x,4.97,-5.45,10.65,.19,9.35,p.light);
      cyl(x-1,5.18,-4.9,1.65,.32,p.accent);
      ring(x-1,6.38,-4.9,1.48,.078,p.accent,.48,.22,.36);
      ring(x-1,6.38,-4.9,1.40,.056,p.copper,-.82,.32,-.22);
      orb(x-1,6.38,-4.9,.30,p.copper);
      for(let i=0;i<7;i++)box(x-5.62,2.1,-.8-i*1.48,.12,3.9,.14,p.dark);
      // Side view of the source, slits, and detection screen on one table.
      box(x,.75,-5.2,3.98,.20,1.85,p.stone);
      for(const dx of [-1.5,1.5])box(x+dx,.39,-5.2,.24,.73,1.2,p.dark);
      box(x-1.25,1.15,-5.2,.75,.42,.52,p.accent);
      box(x+1.3,1.52,-5.2,.11,1.38,1.7,0x274c52);
      box(x+1.235,1.52,-5.2,.022,1.24,1.56,0x0e2330);
      box(x+1.3,.86,-5.2,.25,.17,.44,p.frame);
      box(x,2.05,-10.39,5.65,2.45,.12,p.dark);
      box(x,2.05,-10.315,5.43,2.22,.02,0x436361);
      for(let j=-3;j<=3;j++)box(x+j*.71,2.05,-10.295,.028,2.11,.026,j%2?p.accent:p.glass);
      box(x,1.14,-10.27,5.3,.075,.05,p.copper);
      box(x,2.97,-10.27,5.3,.075,.05,p.window);

    } else {
      // A folded sawtooth roof with a deep timber portico.
      box(x,4.09,-5.15,12,.31,11.5,p.light);
      for(let i=0;i<4;i++) {
        const gx=x-4.25+i*2.85;
        box(gx,4.57,-5.1,2.98,.19,11.55,p.clay,0,0,.23);
        box(gx+1.36,4.62,-5.1,.16,.77,11.4,p.copper);
      }
      for(const side of [-1,1])for(let j=0;j<5;j++)box(x+side*(2.58+j*.65),2.05,.65,.17,4.03,.52,p.copper);
      box(x,4.02,.72,12.1,.26,1.8,p.clay);
      box(x,.27,-6,3.6,.44,2,p.stone);box(x,.73,-6,2.4,.52,1.25,p.dark);
      add(mobiusGeometry(),ribbonFinish.band,x,ribbonPose.y,ribbonPose.z,1,1,1,...ribbonPose.rotation);
      add(ribbonEdge(),ribbonFinish.edge,x,ribbonPose.y,ribbonPose.z,1,1,1,...ribbonPose.rotation);
      box(x,2.1,-10.31,6.35,3.54,.12,p.light);
      for(let j=0;j<7;j++)box(x-3+j,2.2,-10.2,.038,3.24,.04,p.seam);
    }
    for(const side of [-1,1])box(x+side*4.15,2.02,-7.2,.16,1.05,.35,lab?p.window:p.copper);
  }
  shell('physics');shell('museum');
  // The west gym keeps the workshop's proportions and complete interior.
  const [gymL,gymR,gymN,gymS]=sportsBounds;
  box((gymL+gymR)/2,-.735,(gymN+gymS)/2,gymR-gymL,1.23,gymS-gymN,p.seam);
  meshes.push(...sportsMeshes());
  return meshes;
}

// Batch shapes sharing a finish. The campus is static and needs only one draw per material.
export function batchedCampus() {
  return batchMeshes(buildCampus(),24);
}

// Opaque civic surfaces share the same shader. Bake their linear RGB into
// vertices and batch by street cell, so a distant district can be culled
// without testing one draw per paint colour. Retain glass, mapped surfaces,
// emissive and individually animated exhibit materials as supplied.
const palette=new Map();
function sharedPaint(m){
  if(!m.isMeshStandardMaterial||m.transparent||m.map||m.emissive.getHex()||m.metalness!==0)return null;
  const key=[m.side,m.roughness,m.userData.ground||false].join('/');
  if(!palette.has(key)){
    const paint=m.clone();
    paint.color.set(0xffffff);paint.vertexColors=true;
    paint.userData.shared=true;
    palette.set(key,paint);
  }
  return palette.get(key);
}

export function batchMeshes(meshes,cell=0) {
  const group=new T.Group(),batches=new Map();
  for(const mesh of meshes) {
    // The architectural builder already batches in world coordinates, with UVs and vertex colours.
    if(mesh.userData.architecture){group.add(mesh);continue;}
    const attribute=mesh.geometry.attributes, index=mesh.geometry.index, n=index?index.count:attribute.position.count;
    const paint=cell&&sharedPaint(mesh.material);
    // Imported halls and shifted street furniture can have a baked parent
    // transform. Use the same frame for spatial bins and for the vertices.
    const m=mesh.matrix.elements;
    const id=paint?(mesh.userData.tile===undefined
      ?[paint.id,Math.round(m[12]/cell),Math.round(m[14]/cell)].join('/')
      :paint.id+'/terrain/'+mesh.userData.tile):mesh.material;
    if(!batches.has(id))batches.set(id,{material:paint||mesh.material,positions:[],normals:[],colors:[],indices:[]});
    const {positions,normals,colors,indices}=batches.get(id),normalMatrix=new T.Matrix3().getNormalMatrix(mesh.matrix);
    const color=mesh.material.color;
    const v=new T.Vector3();
    // Keep shared corners shared. Preserving source indices also preserves
    // hard edges, smooth normals, and seams without an expensive weld pass.
    const offset=positions.length/3;
    for(let i=0;i<n;i++)indices.push(offset+(index?index.getX(i):i));
    for(let j=0;j<attribute.position.count;j++){
      v.fromBufferAttribute(attribute.position,j).applyMatrix4(mesh.matrix); positions.push(v.x,v.y,v.z);
      v.fromBufferAttribute(attribute.normal,j).applyNormalMatrix(normalMatrix);
      normals.push(Math.round(127*v.x),Math.round(127*v.y),Math.round(127*v.z));
      if(paint)colors.push(Math.round(color.r*65535),Math.round(color.g*65535),Math.round(color.b*65535));
    }
  }
  for(const {material,positions,normals,colors,indices} of batches.values()) {
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    g.setAttribute('normal',new T.Int8BufferAttribute(normals,3,true));
    g.setIndex(indices);
    if(colors.length)g.setAttribute('color',new T.Uint16BufferAttribute(colors,3,true));
    const mesh=new T.Mesh(g,material);mesh.castShadow=!material.userData.ground;mesh.receiveShadow=true; group.add(mesh);
  }
  return group;
}
