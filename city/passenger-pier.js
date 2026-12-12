import {serviceAt} from './passenger-service.js?v=city-passenger-service-1';
import {walkingHeight} from './terrain.js?v=city-seabed-2';

export const pierPlane={foot:97,deck:103,end:118.26,z:60.3,half:.90,walkEnd:118.02,walkHalf:.70,deckY:.48};
const p=pierPlane, footY=walkingHeight(p.foot,p.z);
export const passengerPier={id:'passenger-pier',name:'客運棧橋',kind:'urban',districtGroup:'海岸交通',x:106.5,z:p.z,
 entry:[95.7,p.z,-Math.PI/2,-.03],radius:15,observations:[],fallbackPoster:'city/passenger-service.svg',
 summary:'沿港灣步道穿過公共等候棚，再循原坡道走上棧橋觀海；由原路回岸，這裡不能登船。'};
export const pierIn=(x,z)=>x>=p.foot&&x<=p.walkEnd&&Math.abs(z-p.z)<=p.walkHalf;
export const pierNearby=(x,z)=>serviceAt(x,z)||x>=95&&x<=p.walkEnd&&Math.abs(z-p.z)<=p.walkHalf+(.48*(x<p.foot));
export const pierFloor=x=>x<p.deck?footY+(p.deckY-footY)*Math.max(0,x-p.foot)/(p.deck-p.foot):p.deckY;
export const pierHeight=(x,z)=>pierFloor(x)-walkingHeight(x,z);
export function pierElevation(px,pz,x,z){
 const on=pierIn(px,pz), next=pierIn(x,z);
 if(on){
   if(next)return pierHeight(x,z);
   if(x<p.foot&&px<p.foot+.19&&Math.abs(z-p.z)<=p.walkHalf)return undefined;
   return null;
 }
 if(next){
   if(px<p.foot&&Math.abs(pz-p.z)<=p.walkHalf&&x<p.foot+.19)return pierHeight(x,z);
   return null;
 }
 // Block approach through the wood edge, but do not extend the collision to the coast.
 if(x>=p.foot+.19&&x<=p.end&&Math.abs(z-p.z)<p.half+.07)return null;
 return undefined;
}
export const pierStage=(x,z)=>!pierNearby(x,z)?'':serviceAt(x,z)?'service':x>=116.75?'lookout':x>=103?'deck':x>=p.foot?'ramp':'shore';

export function buildPassengerPier(b,addSurface){
 const wood=0xd8bd94, cap=0x1f6361, pale=0xf1e1bc, stone=0x6c786f, rail=0x355b58;
 const x=p.foot,X=p.deck,z=p.z-p.half,Z=p.z+p.half;
 addSurface([x,footY,z,x,footY,Z,X,p.deckY,z,X,p.deckY,z,x,footY,Z,X,p.deckY,Z],wood);
 b.box(wood,(p.deck+p.end)/2,.42,p.z,p.end-p.deck,.12,p.half*2);
 // Narrow stripes on the slope and opposite lanes on the fixed platform.
 for(const side of [-1,1]){
  const s=p.z+side*.24;
  addSurface([x,footY+.008,s-.04,x,footY+.008,s+.04,X,p.deckY+.008,s-.04,X,p.deckY+.008,s-.04,x,footY+.008,s+.04,X,p.deckY+.008,s+.04],cap);
  b.box(side===-1?cap:0xc07e37,(p.deck+p.end)/2,.493,s,p.end-p.deck,.017,.083);
 }
 for(let q=98;q<p.end;q+=1.6)for(const side of [-1,1]){
   const edge=p.z+side*.84,y=pierFloor(q);
   b.box(rail,q,y+.47,edge,.09,.94,.09);
 }
 for(const edge of [p.z-.84,p.z+.84]){
   for(const h of [.42,.91]){
     b.box(rail,(x+X)/2,(p.deckY+footY)/2+h,edge,Math.hypot(X-x,p.deckY-footY),.08,.085,0,0,Math.atan2(p.deckY-footY,X-x));
     b.box(rail,(X+p.end)/2,p.deckY+h,edge,p.end-X,.08,.085);
   }
 }
 for(const s of [-.8,0,.8])b.box(rail,p.end,p.deckY+.5,p.z+s,.1,1,.10);
 for(const h of [.42,.91])b.box(rail,p.end,p.deckY+h,p.z,.1,.08,1.75);
 for(const x of [104.5,107.3,110,112.7,115.4,117.6])for(const z of [p.z-.63,p.z+.63]){
   const bottom=walkingHeight(x,z)-.04;
   b.box(stone,x,(bottom+.36)/2,z,.22,.36-bottom,.22);
 }
 for(const a of [115.8,116.4,117])b.box(pale,a,.497,p.z,.045,.022,1.49);
 // A pale landing rectangle identifies the sole dry exit.
 b.box(pale,96.75,(footY+walkingHeight(96.5,p.z))/2-.025,p.z,.52,.05,1.36);
}
