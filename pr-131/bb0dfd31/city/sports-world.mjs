import {biaStation} from './body-composition-data.mjs';
import {sportsMeshes as workshopMeshes} from '../packages/sports-hall/v2/geometry.mjs?v=island-campus-1';
import {nativeCitySports} from './sports-integration.mjs?v=city-bia-visible-4';

// The streamed architecture group applies the rigid placement to everything,
// including the original workshop floor, goals and ramp, exactly once.
export function sportsFloor(list){
  list.push(...workshopMeshes(nativeCitySports,{island:true}));
}
export function bodyAnalyzer(s){
  s.group(biaStation.x,0,biaStation.z,Math.PI/2,()=>{
    const add=(x,y,z,w,h,d,color)=>s.box(color,x,y,z,w,h,d);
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
  });
}
