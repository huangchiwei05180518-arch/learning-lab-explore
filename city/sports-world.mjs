import {biaStation} from './body-composition-data.mjs';
import * as T from '../vendor/three.module.js';
import {sportsMeshes as workshopMeshes} from '../packages/sports-hall/v2/geometry.mjs?v=flat-city-apron';
import {nativeCitySports,nativeToCity,sportsTurn,worldSports,CITY_SPORTS_SCALE} from './sports-integration.mjs?v=city-bia-visible-4';

export function sportsMeshes(){
 const transform=new T.Matrix4().makeTranslation(...nativeToCity(0,0,0))
   .multiply(new T.Matrix4().makeRotationY(sportsTurn));
 const meshes=workshopMeshes(nativeCitySports).filter(mesh=>mesh.name!=='workshop-entrance-apron');
 for(const mesh of meshes){
   mesh.matrix.premultiply(transform);
   mesh.matrixWorldNeedsUpdate=true;
 }
 const add=(dx,y,dz,w,h,d,color)=>{
   const factor=CITY_SPORTS_SCALE, center=worldSports(biaStation.x+dz,y,biaStation.z-dx);
   const mesh=new T.Mesh(new T.BoxGeometry(w*factor,h*factor,d*factor),new T.MeshStandardMaterial({color}));
   mesh.position.set(...center);mesh.name='body-composition-station';mesh.castShadow=true;mesh.receiveShadow=true;
   mesh.updateMatrix();
   meshes.push(mesh);
 };
 add(0,.020,.1,2.23,.035,2.39,0x2f796b);
 add(0,.118,0,1.21,.19,1.46,0xf6ecd6);
 add(0,.212,.04,1.04,.06,1.22,0x526f69);
 for(const dx of [-.23,.23])for(const dz of [.2,.53])add(dx,.253,dz,.34,.034,.25,0xf8f4e7);
 add(0,.883,-.55,.18,1.67,.24,0xf6ecd6);
 add(0,1.61,-.48,.93,.52,.28,0xf6ecd6);
 add(0,1.62,-.327,.71,.36,.03,0x268e78);
 add(0,1.65,-.304,.36,.043,.015,0xf8edab);
 add(0,1.55,-.304,.48,.035,.015,0xb9f2e0);
 for(const dx of [-.55,.55]){
   add(dx*.5,.86,-.39,.62,.09,.13,0xf6ecd6);
   add(dx,.88,-.17,.10,.13,.54,0x364f51);
   add(dx,.918,.047,.105,.064,.21,0xc6d5cf);
 }
 return meshes;
}
