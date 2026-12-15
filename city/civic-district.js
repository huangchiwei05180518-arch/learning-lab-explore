import {fire,mall,frontage,siteFor,street} from './architecture/sites.js';
import {contains} from './architecture/mall-plan.js';
import {waterPoints} from './architecture/fire-plan.js';
import {paving,lawn} from './ground-finish.js';
import {buildCivicRoom,civicRoomById} from './civic-rooms.js?v=island-streets-1';
import {mallRoomById} from './mall-layout.js';
// Original geometric models. No external assets. Fronts face the shared street (+z).
const facade = 0xf2e6cf, glass=0x386d78, light=0xf9eacb, deep=0x23354b;
const dimensions=id=>{
 const room=mallRoomById.get(id);
 return [room.x,room.w,room.d,room.color];
};
const places = [
 ['police-station','警察局','市政街',-38.17,6.4,5.7,0x32649b,'藍白門廊的原正門通往虛構的市民資訊廳。看完從同一扇門回街。'],
 ['fire-station','消防局','市政街',...fire.hall,'中央行人門通往防災教育室，左側車庫也能進入。沿消防車側邊走到裝備櫃，兩個入口都能回街。'],
 ['shopping-centre','購物中心','商業街',...dimensions('shopping-centre'),'從青綠色大門走進中庭，書店旁有電梯。後方共用走廊通往電影院、咖啡吧和服飾店。'],
 ['cinema','電影院','商業街',...dimensions('cinema'),'從商場共用走廊的紫色入口進售票大廳。沿左側樓梯上二樓，到放映室和影廳。循原路下樓回商場。'],
 ['clothing-shop','服飾店','商業街',...dimensions('clothing-shop'),'從橘白條紋雨棚進店，可看兩側衣架；後門接商場共用走廊，前門回街道。']
];
export const civicPlaces=places.map(([id,name,districtGroup,cx,width,depth,color,summary])=>{
 const site=siteFor.get(id),cz=site?.origin[1]??34.5,door=cz+depth/2;
 const [x,z]=site?site.world(cx,cz):[cx,cz];
 const w=width*(site?.scale??1),d=depth*(site?.scale??1);
 const entry=site?site.pose(site.entrances[id]):[cx,door+3.45,0,.055];
 const threshold=site?site.world(cx,door-.2):[cx,door-.2];
 const plot=site===fire?site.footprint:[cx-width/2,cx+width/2,cz-depth/2,cz+depth/2];
 return {id,name,kind:'urban',districtGroup,x,z,w,d,color,summary,radius:7.75*(site?.scale??1),
  fallbackPoster:'city/'+id+(mallRoomById.has(id)?'-interior':'')+'.webp',entry,threshold,
  footprint:site?site.bounds(plot):plot,accessGap:.75,neighbors:[],observations:[]};
});
// The common mall and fire station have their own world-space builders.
export function buildCivic(place,b){
 if(place.id!=='police-station')return;
 const {w,d,color}=place,front=d/2,back=-d/2,roof=3.8;
 b.box(0xd3c9a9,0,-.035,0,w+.45,.09,d+.45);
 buildCivicRoom(civicRoomById.get(place.id),b);
 b.box(color,0,roof-.19,0,w+.25,.4,d+.25);
 for(const side of [-1,1]){
  b.box(color,side*(w/2-.19),1.46,front-.75,.38,2.93,1.49);
  b.box(deep,side*(w/4+.22),1.22,front,(w-2.7)/2,1.75,.13);
  b.box(glass,side*(w/4+.22),1.44,front+.074,(w-2.95)/2,.9,.13);
 }
 b.box(color,0,2.67,front-.02,w,1.08,.33);
 b.box(light,0,.03,front+.25,2.8,.06,1.53);
 const sz=front+.33, sy=3.01;
 b.box(color,0,sy,sz-.07,1.65,.90,.16);
 b.box(deep,0,roof+.18,back+.9,w*.46,.6,d*.33);
 b.box(light,0,sy+.09,sz,.73,.43,.09);
 b.cone(light,0,sy-.18,sz,.425,.47,.08,0,0,Math.PI);
 b.box(0x457eb5,0,sy-.02,sz+.07,.37,.045,.045);
 b.box(0x5889bf,-w/2+.52,roof+.09,front-1,.18,.35,.18);
}
export function civicGround(b) {
 // Slabs and road markings share one coordinate frame with foot tests.
 function slab([l,r,n,f],top,color,site=frontage,h=.1){
  const [x,z]=site.world((l+r)/2,(n+f)/2);
  b.box(color,x,top-h/2,z,(r-l)*site.scale,h,(f-n)*site.scale,0,site.heading);
 }
 slab(frontage.verge,-.005,lawn,frontage,.25);
 slab(frontage.crossing,.127,paving,frontage,.11);
 for(const bounds of street.road)slab(bounds,.0545,0x6a716d);
 for(const bounds of street.sidewalks)slab(bounds,.0875,paving);
 slab(fire.apron,.098,0x6b6c69,fire);
 const line=frontage.centreline;
 for(let x=street.road[0][0]+1.05;x<street.road.at(-1)[1]+.25;x+=3){
  slab([x-.665,x+.665,line-.0475,line+.0475],.0715,0xe4d6a1,frontage,.013);
 }
 for(const x of fire.stripes)slab([x-.0225,x+.0225,37.678,39.372],.1185,0xd6b172,fire,.011);
 // The four fixed supply points stay on the street after the firehouse unloads.
 for(const [x,z] of waterPoints){
   b.rod(0x394957,x,.146,z,.203,.104,.203);
   b.rod(0xc3332c,x,.48,z,.144,.57,.144);
   b.ball(0x8d2931,x,.758,z,.16,.117,.16);
   b.rod(0xffedc2,x,.674,z,.149,.059,.149);
   b.rod(0x394957,x,.474,z,.078,.478,.078,0,0,Math.PI/2);
   for(const a of [-1,1])b.rod(0xfec051,x+a*.237,.474,z,.107,.057,.107,0,0,Math.PI/2);
 }
}
export function canWalkCivic(x,z){
 const [u,v]=frontage.local(x,z);
 return street.walkable.some(r=>contains(u,v,r))||fire.within(x,z,fire.approach)||mall.within(x,z,mall.approach);
}
