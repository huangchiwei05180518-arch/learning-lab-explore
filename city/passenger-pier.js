import {serviceAt,isPortHall} from './passenger-service.js?v=city-passenger-service-1';
import {walkingHeight} from './terrain.js?v=city-seabed-2';
import {harbour} from './architecture/sites.js';

export const pierPlane={foot:97,deck:103,end:118.26,z:60.3,half:.90,walkEnd:118.02,walkHalf:.70,deckY:.48};
export const pierFootY=walkingHeight(...harbour.world(pierPlane.foot,pierPlane.z));
const p=pierPlane;
const [cx,cz]=harbour.world(106.5,p.z);
export const passengerPier={id:'passenger-pier',name:'客運棧橋',kind:'urban',districtGroup:'海岸交通',x:cx,z:cz,
 entry:harbour.pose(harbour.entrances['passenger-pier']),radius:15,observations:[],fallbackPoster:'city/passenger-service.svg',
 summary:'沿港灣步道穿過公共等候棚，再循原坡道走上棧橋觀海；由原路回岸，這裡不能登船。'};
const onDeck=(x,z)=>x>=p.foot&&x<=p.walkEnd&&Math.abs(z-p.z)<=p.walkHalf;
export const pierIn=(x,z)=>onDeck(...harbour.local(x,z));
export function pierNearby(x,z){
 if(isPortHall(x,z))return true;
 if(harbour.shifted)[x,z]=harbour.local(x,z);
 return x>=95&&x<=p.walkEnd&&Math.abs(z-p.z)<=p.walkHalf+.48*(x<p.foot);
}
export const pierFloor=x=>x<p.deck?pierFootY+(p.deckY-pierFootY)*Math.max(0,x-p.foot)/(p.deck-p.foot):p.deckY;
export const pierHeight=(x,z)=>pierFloor(harbour.local(x,z)[0])-walkingHeight(x,z);
export function pierElevation(px,pz,x,z){
 if(!harbour.within(x,z,harbour.footprint,.42)&&!harbour.within(px,pz,harbour.footprint,.42))return undefined;
 const [a,b]=harbour.local(px,pz),[u,v]=harbour.local(x,z);
 if(onDeck(a,b)){
   if(onDeck(u,v))return pierHeight(x,z);
   if(u<p.foot&&a<p.foot+.19&&Math.abs(v-p.z)<=p.walkHalf)return 0;
   return null;
 }
 if(onDeck(u,v)){
   if(a<p.foot&&Math.abs(b-p.z)<=p.walkHalf&&u<p.foot+.19)return pierHeight(x,z);
   return null;
 }
 if(u>=p.foot+.19&&u<=p.end&&Math.abs(v-p.z)<p.half+.07)return null;
 return undefined;
}
export function pierStage(x,z){
 if(!pierNearby(x,z))return '';
 if(serviceAt(x,z)||isPortHall(x,z))return 'service';
 const [u]=harbour.local(x,z);
 return u>=116.75?'lookout':u>=p.deck?'deck':u>=p.foot?'ramp':'shore';
}
