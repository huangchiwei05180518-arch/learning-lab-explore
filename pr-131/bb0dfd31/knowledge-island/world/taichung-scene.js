import * as T from '../../vendor/three.module.js';
import {block,cylinder} from './model-kit.js';
import {districts,extent} from './taichung-districts.js';
import {taichungPlaces} from './taichung-landmarks.js?v=landmark-catalog-2';
import {makeTaichungLandmark} from './taichung-models.js?v=landmark-catalog-2';

const scale=.001;
function countyPosition(extent){
  const middle=[(extent[0]+extent[2])/2,(extent[1]+extent[3])/2];
  return ([x,z])=>[(x-middle[0])*scale,(z-middle[1])*scale];
}

export const facadeYaw=bearing=>(180-bearing)*Math.PI/180;
export const taichungPosition=countyPosition(extent);

export function makeTaichung(){
  return makeCountyAtlas({extent,districts,places:taichungPlaces,makeLandmark:makeTaichungLandmark});
}

export function makeCountyAtlas({extent,districts,places,makeLandmark}){
  const local=countyPosition(extent);
  const scene=new T.Scene();
  scene.background=new T.Color(0xa5c5c4);
  scene.add(new T.HemisphereLight(0xfff1d8,0xb6cac2,2.25));
  const sun=new T.DirectionalLight(0xffe8c9,2.3);
  sun.position.set(-25,58,30);scene.add(sun);
  block(scene,0,-.22,0,480,.28,420,0x78a6aa);
  const districtsById=new Map();
  const meshes=[];
  const transformRing=ring=>ring.map(point=>{const [x,z]=local(point);return new T.Vector2(x,-z);});
  const tones=[0xaaba96,0xb6c49c,0x94b2a0,0xc0c198,0x9bad85,0xa9b298];
  for(const [index,record] of districts.entries()){
    const shape=record.polygons.map(([outer,...holes])=>{
      const region=new T.Shape(transformRing(outer));
      region.holes=holes.map(ring=>new T.Path(transformRing(ring)));
      return region;
    });
    const tone=tones[index%tones.length];
    const material=new T.MeshStandardMaterial({color:tone,roughness:.91});
    const mesh=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.12,bevelEnabled:false}),material);
    mesh.rotation.x=-Math.PI/2;mesh.userData.district=record.code;scene.add(mesh);meshes.push(mesh);
    const edges=[];
    for(const rings of record.polygons)for(const ring of rings)for(let i=0;i<ring.length;i++){
      const [a,b]=[local(ring[i]),local(ring[(i+1)%ring.length])];
      edges.push(a[0],.13,a[1],b[0],.13,b[1]);
    }
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(edges,3));
    scene.add(new T.LineSegments(geometry,new T.LineBasicMaterial({color:0x546e63})));
    const [x,z]=local(record.point);
    districtsById.set(record.code,{record,mesh,tone,x,z,
      span:Math.max(1.5,Math.max(record.box[2]-record.box[0],record.box[3]-record.box[1])*scale)});
  }

  const stops=places.map(place=>{
    const [x,z]=local(place.point);
    const color=place.kind==='trail'?0x386b5a:0x214f49;
    const pin=cylinder(scene,x,.25,z,.153,.23,color,{sides:12});
    const proxy=block(scene,x,.158,z,place.width*scale,.074,Math.max(.026,place.width*scale*.55),0xd6c6a1,facadeYaw(place.bearing));
    return {place,x,z,pin,proxy};
  });
  let selected='';
  function choosePlace(id){
    if(selected===id)return false;
    selected=id;
    for(const stop of stops){
      const active=stop.place.id===id;
      stop.pin.visible=!id;
      stop.proxy.visible=!active;
      if(active&&!stop.model){
        const model=makeLandmark(id);
        const bounds=new T.Box3().setFromObject(model);
        const span=Math.max(bounds.max.x-bounds.min.x,bounds.max.z-bounds.min.z);
        const size=stop.place.width*scale/span;
        model.scale.setScalar(size);
        model.position.set(stop.x,.134,stop.z);
        model.rotation.y=facadeYaw(stop.place.bearing);
        scene.add(model);
        stop.model=model;
        stop.height=Math.max(.015,(bounds.max.y-bounds.min.y)*size);
      }
      if(stop.model)stop.model.visible=active;
    }
    return true;
  }
  function highlight(code){
    for(const [id,{mesh,tone}] of districtsById)mesh.material.color.setHex(id===code?0xd5bc72:tone);
  }
  return {scene,meshes,stops,districtsById,choosePlace,highlight,
    width:(extent[2]-extent[0])*scale,depth:(extent[3]-extent[1])*scale};
}

export function municipalPose(city,code=''){
  const district=city.districtsById.get(code);
  return {x:district?.x??0,z:district?.z??0,y:.10,range:district?district.span*1.38:city.width,
    depth:district?district.span*1.10:city.depth,yaw:0,pitch:1.16,zoom:1};
}
export function landmarkPose(stop){
  const size=stop.place.width*scale;
  return {x:stop.x,z:stop.z,y:.134+stop.height*.39,range:size*2.18,depth:size*1.91,
    yaw:facadeYaw(stop.place.bearing)+.13,pitch:.42,zoom:1};
}
