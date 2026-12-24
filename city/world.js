import {school,library,gym} from './architecture/sites.js';
import {paving,lawn,cityMaterial} from './ground-finish.js';
import * as T from '../vendor/three.module.js';

import {sportsBounds,sportsFrontPaving,sportsPavingTop,sportsPavingColor,outsideSportsPaving,sportsYardGround} from './sports-integration.mjs?v=city-bia-visible-4';
import {doors} from './places.js?v=island-streets-1';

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
  // Continuous paving between the plaza and the school crossing. The
  // other side of the street meets the threshold in the detailed model.
  function apron(site,x,z,w,d,top=.015){
    const [u,v]=site.world(x,z);
    box(u,top-.04,v,w*site.scale,.08,d*site.scale,paving,0,site.heading);
  }
  apron(school,0,-6.443,2.463,6.873);
  apron(school,0,-.438,12.012,.877);
  apron(library,-1.491,-2.339,6.857,4.678);
  apron(library,3.939,-.378,4.006,.756);
  apron(gym,0,30.264,73.928,1.56);
  apron(gym,-17.928,32.044,34.119,2.001);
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
  cyl(0,.45,5.2,.62,.34,p.dark);box(0,1.52,5.2,.14,2.42,.24,p.copper,0,0,-.18);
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

  // Three compact entrance pavilions. Keep every plinth in the original
  // side walls and all roof ornaments below the flight clearance (5.84).
  function scienceRoof(){
    const x=-.49,z=-.997;
    cyl(x,3.785,z,1.627,.27,0x184854,28);
    cyl(x,3.949,z,1.584,.127,0xc38a52,28);
    // Copper ribs separate the curved panels of the lantern.
    const panel=new T.SphereGeometry(1,3,7,0,Math.PI/6,0,Math.PI/2);
    const rib=new T.SphereGeometry(1,1,7,0,.022,0,Math.PI/2);
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      add(panel,i%2?0x347c84:0x418e94,x,3.99,z,1.528,1.368,1.528,0,a);
      add(rib,0xe2b076,x,3.99,z,1.54,1.389,1.54,0,a);
    }
    cyl(x,5.361,z,.286,.122,0xf2d0a2,16);
    cyl(x,5.474,z,.136,.121,p.dark,16);
    for(const [u,top] of [[2.1,5.628],[2.77,5.11]]){
      const bottom=3.659;
      cyl(u,(top+bottom)/2,-1.423,.239,top-bottom,0xacc5bf,12,.82);
      cyl(u,bottom+.182,-1.423,.324,.37,p.frame,12);
      for(const y of [top-.34,top-.053])cyl(u,y,-1.423,.238,.11,p.copper,12);
      cyl(u,top+.01,-1.423,.177,.018,p.dark,12);
    }
  }
  function portico(){
    const outline=new T.Shape();
    outline.moveTo(-3.74,0);outline.lineTo(3.74,0);outline.lineTo(0,1.249);outline.closePath();
    add(new T.ExtrudeGeometry(outline,{depth:3.44,steps:1,bevelEnabled:false}),
      0xc27a48,0,3.687,-2.74);
    for(const sign of [-1,1]){
      box(sign*1.868,4.363,-1.01,4.056,.168,3.628,p.light,0,0,-sign*.321);
      box(sign*1.868,4.47,-1.01,4.061,.068,3.645,0x8a493c,0,0,-sign*.321);
      for(const u of [2.069,3.226]){
        const x=sign*u;
        box(x,.213,.006,.55,.216,.54,p.stone);
        cyl(x,.378,.006,.258,.121,p.light,12);
        cyl(x,1.702,.006,.207,2.552,0xffebc8,12,.834);
        cyl(x,3.027,.006,.241,.125,p.light,12,1.13);
        box(x,3.142,.006,.566,.133,.562,p.stone);
      }
    }
    box(0,3.98,.732,6.05,.045,.088,0xf2c88c);
    ring(0,4.42,.722,.247,.048,0xffdc99);
    const eye=cyl(0,4.42,.727,.212,.047,0x653b36,18);
    eye.rotation.x=Math.PI/2;eye.updateMatrix();
  }
  // Only the visitor entrance is outdoors. The exhibits stay in their
  // existing independent rooms just beyond the threshold.
  for(const {id,site,tint,half} of doors){
    const lab=id==='physics',gallery=id==='art-gallery',width=site.footprint[1];
    const start=meshes.length;
    box(0,.023,-1.15,width*2,.17,3.16,paving);
    box(0,.121,.24,2*half,.029,.49,0xc3ac86);
    // A shallow, illuminated foyer gives a sight line through the door
    // without mounting any of the exhibit models on the plaza.
    box(0,1.7,-2.57,width*2,3.29,.24,lab?0xb1cbcc:gallery?0x512338:0xe7d2ad);
    // Recessed soffit, deep jambs and a line of light frame the threshold.
    for(const side of [-1,1]){
      box(side*(width-.12),1.704,-1.209,.213,3.246,2.581,lab?p.frame:p.stone);
      box(side*(half+.936),1.694,lab||gallery?-.18:-.46,1.886,3.217,.298,lab?0x317078:gallery?0x79445d:0x995336);
      box(side*(half+.146),1.61,-1.163,.238,3.16,2.48,tint);
      box(side*(half+.041),1.703,-.563,.052,3.097,.068,p.light);
      if(lab||gallery)for(let j=0;j<6;j++){
        const u=side*(half+.31+j*.301);
        box(u,1.713,.085,.089,3.22,.327,
          lab?(j%2?p.glass:p.window):(j%2?0xc97569:0xe6a87e),0,side*.355);
      }
      for(let j=0;j<3;j++)box(side*(half-.112*j),1.561,-.746-j*.731,.042,2.97,.129,p.window);
    }
    box(0,3.391,-1.047,width*2+.255,.295,3.413,tint);
    box(0,3.191,-.207,2*half+.4,.125,1.483,0xf5dfb7);
    box(0,3.602,-1.047,width*2+.405,.139,3.578,p.light);
    for(let i=0;i<4;i++)box(0,.052+i*.031,-.5-i*.529,2*half,.155,.53,0xc2b096);
    for(const side of [-1,1]){
      box(.89*side,.198,-1.33,.057,.046,2.24,p.light,-.045);
      box(side*1.329,1.72,-2.338,.059,2.94,.084,p.light);
      box(side*.9,3.094,-1.34,.089,.068,2.217,p.light);
    }
    if(lab){
      scienceRoof();
      box(0,1.56,-2.248,2.42,1.34,.08,0x2b575b);
      for(const i of [-1,1])ring(0,1.64,-2.153,.463,.026,p.light,.77,i*.49,i*.94);
      orb(0,1.64,-2.101,.121,p.copper);
      box(0,.759,-1.79,2.04,.112,.49,p.stone);
      for(const i of [-1,1])box(i*.733,.487,-1.79,.11,.488,.37,p.frame);
    }else if(gallery){
      // Sawtooth skylights over the gallery's fan of coloured glass.
      for(let j=-3;j<=3;j++){
        box(j*1.02,3.915,-1.102,1.13,.099,2.955,j%2?0xb46d65:0xe2b38b,0,0,.446);
        box(j*1.02-.49,3.91,-1.102,.071,.479,2.935,0x83a6a6);
      }
      for(let j=-2;j<=2;j++){
        const a=j*.437;
        box(1.139*Math.sin(a),3.941+.587*Math.cos(a),-.848-j*.119,.534,1.615,.182,
          [0x6c4b6a,0xb5505e,0xd38552,0xffbd59,0x3b8886][j+2],0,0,-a);
      }
      box(0,1.74,-2.383,2.218,1.68,.087,0xffd385);
      for(let i=0;i<3;i++){
        box(-.428+i*.414,1.73,-2.274+i*.023,.416,1.085,.035,[0x723653,0xba4345,0xca7542][i],0,0,-.48+i*.48);
      }
    }else{
      portico();
      cyl(0,.49,-1.926,.557,.534,p.stone);
      for(const side of [-1,1])ring(side*.227,1.419,-1.969,.493,.072,p.copper,.312,side*.632,.312);
    }
    const frame=site.place(new T.Group());
    for(let i=start;i<meshes.length;i++)meshes[i].matrix.premultiply(frame.matrixWorld);
  }
  // The west gym keeps the workshop's proportions and complete interior.
  const [gymL,gymR,gymN,gymS]=sportsBounds;
  box((gymL+gymR)/2,-.735,(gymN+gymS)/2,gymR-gymL,1.23,gymS-gymN,p.seam);
  // The sports interior streams with its own facade when the entrance is near.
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
