import * as T from '../../vendor/three.module.js';
import {colors as c,block,blob,cylinder,tree} from './model-kit.js';
import {makeLandmark} from './landmark-models.js?v=landmark-catalog-2';
import {countyAtlases} from './county-atlas-data.js?v=landmark-catalog-2';
import {obstacle,regionBounds} from './world-navigation.js?v=changhua-walk-1';

import {makeHospital,hospitalRoom} from './hospital-model.js';

const positions = [{x:-25,z:-13},{x:0,z:-26},{x:25,z:-13}];
export const mainStreet = 3;
export const plaza = {x:0,z:10};
const countyTints = {北部:0x719477,中部:0x8e9b68,南部:0xaca370,東部:0x719487,離島:0xab947b};
const edgeTints = [0x698575,0x75907a,0x819771,0x668871];
const streetColors = {grass:0x9caf80,paving:0xf4e6ce,curb:0xd3c3a4,road:0x536362,marking:0xfff6e6,metal:0x46676a};

function daytime(background, fog) {
  const scene = new T.Scene();
  scene.background=new T.Color(background);
  if(fog)scene.fog=new T.Fog(background,...fog);
  scene.add(new T.HemisphereLight(0xe3f2f3,0x7b785e,2.0));
  const sun=new T.DirectionalLight(0xffefd6,2.04);
  sun.position.set(-46,65,34);
  scene.add(sun);
  return scene;
}
function hillscape(scene) {
  for(let i=0;i<9;i++){
    const x=-62+i*15.6,z=-52-Math.sin(i)*7.8;
    blob(scene,x,-1.42,z,17+(i%3)*5,8+(i*7)%9,16,edgeTints[i%4],i*.2);
  }
  for(const side of [-1,1]){
    for(let i=0;i<9;i++){
      tree(scene,side*(38+Math.sin(i*3.6)*2.5),-34+i*6.2,.69+(i%4)*.12,{conifer:i%3===0,tint:edgeTints[i%4]});
    }
  }
}
function marker(scene, x,z, number) {
  cylinder(scene,x,.085,z,1.10,.06,streetColors.curb,{sides:16});
  cylinder(scene,x,.118,z,.78,.04,[0x197f7a,0xc7663d,0x46676a][number],{sides:16});
}
function lamp(scene,x,z){
  block(scene,x,1.43,z,.11,2.86,.11,streetColors.metal);
  block(scene,x,2.87,z,.48,.12,.33,streetColors.metal);
  block(scene,x,2.75,z,.37,.14,.25,streetColors.marking);
}
function street(scene,stops) {
  const {paving,curb,road,marking}=streetColors;
  block(scene,0,.026,mainStreet,85,.048,4.2,road);
  for(const offset of [-1,1]){
    const curbZ=mainStreet+offset*2.15, sidewalk=mainStreet+offset*3.2;
    block(scene,0,.055,curbZ,85,.11,.17,curb);
    block(scene,0,.031,sidewalk,85,.075,2.05,paving);
    for(const x of [-37,-26,-14,14,26,37])lamp(scene,x,sidewalk+offset*.83);
    for(let x=-39;x<40;x+=2)block(scene,x,.073,sidewalk,.028,.012,2.05,curb);
  }
  for(let x=-39;x<=39;x+=3){
    if(stops.every(({stand})=>Math.abs(x-stand.x)>2))block(scene,x,.054,mainStreet,1.48,.008,.06,marking);
  }
  for(const {stand} of stops){
    const entryZ=mainStreet-2.2;
    block(scene,stand.x,.05,(stand.z+entryZ)/2,2.7,.11,entryZ-stand.z+.29,paving);
    for(let dx=-1;dx<=1;dx+=.4)block(scene,stand.x+dx,.058,mainStreet,.18,.008,3.72,marking);
  }
  block(scene,0,.045,10.3,9.4,.09,8.2,paving);
  for(const sign of [-1,1]){
    const x=sign*3.75;
    tree(scene,x,11.8,.79,{tint:c.moss});
    cylinder(scene,x,.16,11.8,.89,.29,curb,{sides:12});
    cylinder(scene,x,.325,11.8,.77,.05,streetColors.grass,{sides:12});
  }
}
function campusBuilding(id){
  const lab=id==='campus-lab',object=new T.Group(),wall=lab?0xe4eee3:0xe9dece,trim=lab?0x286a70:0xab5840;
  const width=lab?9.5:10.5,depth=7,high=5.6;
  block(object,0,high/2,0,width,high,depth,wall);
  block(object,0,high,.0,width+.65,.4,depth+.55,trim);
  block(object,0,1.55,depth/2+.06,1.68,3.1,.12,0x293b3a);
  block(object,0,3.42,depth/2+.36,2.7,.22,.7,trim);
  for(const sign of [-1,1])for(let row=0;row<2;row++){
    block(object,sign*(lab?2.75:3.05),1.48+row*2,depth/2+.052,1.57,1.11,.10,0x7caba8);
  }
  if(lab)block(object,-2.7,6.05,-.4,2.4,.58,2.2,0x40676a);
  else block(object,0,5.31,0,width*.68,1.37,depth*.74,0x9c654c);
  return {object,halfWidth:width/2,halfDepth:depth/2,height:high};
}
export function makeRegion(places,{campus=false}={}) {
  const scene=new T.Scene();
  scene.background=new T.Color(0xcadbd2);
  scene.fog=new T.FogExp2(0xd3ded4,.006);
  scene.add(new T.HemisphereLight(0xfff4df,0xc7d4c3,2.05));
  const sun=new T.DirectionalLight(0xffebd0,2.65);
  sun.position.set(-14,24,15);scene.add(sun);
  block(scene,0,-.30,-5,175,.6,133,streetColors.grass);
  hillscape(scene);
  const stops=[], rocks=[];
  for(const [index,place] of places.entries()){
    const center=campus?{x:index===0?-8.1:8.1,z:-8.9}:positions[index];
    const hospital=place.id==='taipei-hospital';
    const model=campus?campusBuilding(place.id):hospital?makeHospital(center):makeLandmark(place.id);
    const stand={x:center.x,z:center.z+model.halfDepth+2.46};
    model.object.position.set(center.x,.18,center.z);
    const platformWide=model.halfWidth*2+2.1, platformDeep=model.halfDepth*2+1.4;
    block(scene,center.x,.06,center.z,platformWide,.26,platformDeep,streetColors.curb);
    block(scene,center.x,.174,center.z,platformWide-.2,.052,platformDeep-.19,streetColors.paving);
    scene.add(model.object);
    marker(scene,stand.x,stand.z,index);
    const bounds=obstacle(center,model.halfWidth+.95,model.halfDepth+.7);
    rocks.push(...(hospital?model.rocks:[bounds]));
    stops.push({place,center,stand,action:model.action,bounds,room:hospital?({x,z})=>hospitalRoom(x-center.x,z-center.z):undefined,labelHeight:Math.max(4,model.height*.77)});
  }
  street(scene,stops);
  return {scene,stops,rocks,bounds:regionBounds};
}

function signedArea(points) {
  return points.reduce((sum, point, i)=>{
    const other=points[(i+1)%points.length];
    return sum+point.x*other.y-other.x*point.y;
  },0)*.5;
}
function contains(points,{x,y}) {
  let result=false;
  for(let i=0,j=points.length-1;i<points.length;j=i++){
    const a=points[i],b=points[j];
    if((a.y>y)!==(b.y>y)&&x<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x)result=!result;
  }
  return result;
}
function readRings(path,scale,origin) {
  return path.match(/M[^Z]+Z/g).map(part=>part.slice(1,-1).split('L').map(pair=>{
    const [x,z]=pair.split(',').map(Number);
    return new T.Vector2((x-origin.x)*scale,-(z-origin.z)*scale);
  })).map(points=>({points,area:signedArea(points)})).filter(({area})=>Math.abs(area)>.009)
    .sort((a,b)=>Math.abs(b.area)-Math.abs(a.area));
}
export function countyShapes(county,scale,origin) {
  const [largest,...others]=readRings(county.path,scale,origin);
  const outers=[{shape:new T.Shape(largest.points),points:largest.points}];
  for(const ring of others){
    const parent=Math.sign(ring.area)!==Math.sign(largest.area)&&outers.find(outer=>contains(outer.points,ring.points[0]));
    if(parent)parent.shape.holes.push(new T.Path(ring.points));
    else outers.push({shape:new T.Shape(ring.points),points:ring.points});
  }
  return outers.map(x=>x.shape);
}
export function makeAtlas(counties, places, {showLandmarks=true}={}) {
  const scene=daytime(0xadc9cb,[112,270]);
  const all=Object.entries(counties);
  const byRegion=new Map(places.map(p=>[p.county,p.region]));
  const extent=all.reduce((a,[,q])=>({
    minX:Math.min(a.minX,q.box[0]), minZ:Math.min(a.minZ,q.box[1]),
    maxX:Math.max(a.maxX,q.box[0]+q.box[2]),maxZ:Math.max(a.maxZ,q.box[1]+q.box[3])
  }),{minX:Infinity,minZ:Infinity,maxX:-Infinity,maxZ:-Infinity});
  const scale=.00019, origin={x:(extent.minX+extent.maxX)/2,z:(extent.minZ+extent.maxZ)/2};
  const width=(extent.maxX-extent.minX)*scale, depth=(extent.maxZ-extent.minZ)*scale;
  block(scene,0,-.31,0,360,.6,360,0x6b9da6);
  const meshes=[], byCode=new Map();
  for(const [code,county] of all){
    const shapes=countyShapes(county,scale,origin);
    const height=code==='W'||code==='Z'||code==='X'?1.16:['B','M','U','V','E'].includes(code)?2.15:1.45;
    // A county may use its own district catalogue without any entries in
    // the older landmarks list. Match the county menu in world-app.
    const region=globalThis.ISLAND_REGIONS?.[code]??byRegion.get(code);
    const color=countyTints[region]??0x95a47c;
    const geometry=new T.ExtrudeGeometry(shapes,{depth:height,bevelEnabled:false,curveSegments:1});
    const skin=new T.MeshStandardMaterial({color,roughness:.85});
    const mesh=new T.Mesh(geometry,skin);
    mesh.rotation.x=-Math.PI/2;mesh.userData.code=code;mesh.name=county.name;
    scene.add(mesh);meshes.push(mesh);
    const boundaryPoints = [];
    for (const shape of shapes){
      const ring=shape.getPoints();
      for(let index=0;index<ring.length;index++){
        const a=ring[index],b=ring[(index+1)%ring.length];
        boundaryPoints.push(a.x,height+.035,-a.y,b.x,height+.035,-b.y);
      }
    }
    const edge=new T.BufferGeometry();
    edge.setAttribute('position',new T.Float32BufferAttribute(boundaryPoints,3));
    scene.add(new T.LineSegments(edge,new T.LineBasicMaterial({color:0xd4d4aa})));
    byCode.set(code,{mesh,color,height});
  }
  const placed=Object.values(countyAtlases).flatMap(({code,places})=>places.map(place=>({...place,county:code})));
  for(const {county,point:[e,n]} of showLandmarks?placed:[]){
    const surface=byCode.get(county);
    if(surface)cylinder(scene,(e-origin.x)*scale,surface.height+.085,(n-origin.z)*scale,.185,.17,0xe3c678,{sides:10});
  }
  function highlight(code) {
    for(const [id,{mesh,color}] of byCode)mesh.material.color.setHex(id===code?0xdfbc72:color);
  }
  function center(code) {
    const [x,z,w,h]=counties[code]?.box??[origin.x,origin.z,0,0];
    return {x:(x+w/2-origin.x)*scale,z:(z+h/2-origin.z)*scale};
  }
  return {scene,meshes,highlight,width,depth,center};
}
