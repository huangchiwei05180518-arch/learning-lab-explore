import {fireSite,waterPoints} from './architecture/fire-plan.js';
import {paving,lawn} from './ground-finish.js';
import {buildCivicRoom,civicRoomById} from './civic-rooms.js?v=island-streets-1';
import {mallRoomById} from './mall-layout.js';
// Original geometric models. No external assets. Fronts face the shared street (+z).
const facade = 0xf2e6cf, glass=0x386d78, light=0xf9eacb, deep=0x23354b;
const places = [
 ['police-station','警察局','市政街',-38.17,6.4,5.7,0x32649b,'藍白門廊的原正門通往虛構的市民資訊廳。看完從同一扇門回街。'],
 ['fire-station','消防局','市政街',-24,7.4,6.4,0xad3a3b,'中央行人門通往防災教育室，左側車庫也能進入。沿消防車側邊走到裝備櫃，兩個入口都能回街。'],
 ['shopping-centre','購物中心','商業街',-12,8.8,6.8,0x277d7a,'從青綠色大門走進中庭，書店旁有電梯。後方共用走廊通往電影院、咖啡吧和服飾店。'],
 ['cinema','電影院','商業街',-2,7.4,5.8,0x6c4279,'從商場共用走廊的紫色入口進售票大廳。沿左側樓梯上二樓，到放映室和影廳。循原路下樓回商場。'],
 ['clothing-shop','服飾店','商業街',8,6.6,5.3,0xb05337,'從橘白條紋雨棚進店，可看兩側衣架；後門接商場共用走廊，前門回街道。']
];
export const civicPlaces=places.map(([id,name,districtGroup,x,w,d,color,summary])=>{
 const z=34.5, door=z+d/2;
 const entry=id==='fire-station'?[-27.448,43.984,0,.227]
   :id==='cinema'?[-1.369,30.166,2.697,.088]
   :mallRoomById.has(id)?[x,42.034,0,.145]:[x,door+3.45,0,.055];
 return {id,name,kind:'urban',districtGroup,x,z,w,d,color,summary,radius:7.75,
  fallbackPoster:'city/'+id+(mallRoomById.has(id)?'-interior':'')+'.webp', entry,threshold:[x,door-.2],
  footprint:id==='fire-station'?fireSite:[x-w/2,x+w/2,z-d/2,z+d/2],
  accessGap:.75, neighbors:[], observations:[]};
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
 b.box(lawn,-12.5,-.13,36.8,57,.25,10.0);
 b.box(paving,-18,.072,35.025,2.6,.11,8.44);
 // A continuous apron for the full swept envelope of the three vehicles.
 // The south sidewalk moves back here. The east end keeps the shop shuttle stop.
 const slab=(l,r,n,f,top,color)=>b.box(color,(l+r)/2,top-.05,(n+f)/2,r-l,.10,f-n);
 slab(-43.05,-19.3,38.71,43.79,.0545,0x6a716d);
 slab(-19.3,14.75,38.71,42.905,.0545,0x6a716d);
 slab(-40.75,14.75,37.465,39.335,.0875,paving);
 slab(-43.05,-19.3,43.79,45.07,.0875,paving);
 slab(-19.3,14.75,42.905,44.195,.0875,paving);
 slab(-34.33,-24.961,37.784,39.345,.098,0x6b6c69);
 for(let i=-42;i<15;i+=3)b.box(0xe4d6a1,i,.065,41,1.33,.013,.095);
 for(const x of [-34.232,-31.004,-27.745,-24.993])b.box(0xd6b172,x,.113,38.525,.045,.011,1.694);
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
 return (x>=-41.52&&x<=14.5&&z>=31&&z<=44.2)||(x>=-43.05&&x<=-19.3&&z>=38.71&&z<=45.07);
}
