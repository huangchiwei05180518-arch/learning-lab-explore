import {paving,lawn} from './ground-finish.js';
import {buildCivicRoom,civicRoomById} from './civic-rooms.js?v=city-civic-interiors-1';
import {mallRoomById} from './mall-layout.js';
import {buildMallRoom} from './mall-world.js';
// Original geometric models. No external assets. Fronts face the shared street (+z).
const facade = 0xf2e6cf, glass=0x386d78, light=0xf9eacb, deep=0x23354b;
const places = [
 ['police-station','警察局','市政街',-34,6.4,5.7,0x32649b,'藍白門廊的原正門通往虛構的市民資訊廳。看完從同一扇門回街。'],
 ['fire-station','消防局','市政街',-24,7.4,6.4,0xad3a3b,'紅車庫門是外觀。從中央行人正門步行進虛構的防災教育室，再由原門回街。'],
 ['shopping-centre','購物中心','商業街',-12,8.8,6.8,0x277d7a,'青綠玻璃下可從街上走進一樓大廳。穿過後門後右轉，沿共用廊道到服飾店；沿原廊折返可到電影院。'],
 ['cinema','電影院','商業街',-2,7.4,5.8,0x6c4279,'黃色雨棚是街門。電影院在二樓：從一樓後門沿左側樓梯走上去；原樓梯可回一樓與共用走廊。'],
 ['clothing-shop','服飾店','商業街',8,6.6,5.3,0xb05337,'從橘白條紋雨棚進店，可看兩側衣架；後門接商場共用走廊，前門回街道。']
];
export const civicPlaces=places.map(([id,name,districtGroup,x,w,d,color,summary])=>{
 const z=34.5, door=z+d/2;
 return {id,name,kind:'urban',districtGroup,x,z,w,d,color,summary,radius:7.75,
  fallbackPoster:'city/'+id+(mallRoomById.has(id)?'-interior':'')+'.webp', entry:[x,door+3.45,0,.055],threshold:[x,door-.2],
  footprint:[x-w/2,x+w/2,z-d/2,z+d/2],
  accessGap:.75, neighbors:[], observations:[]};
});
const beam=(b,c,x1,y1,x2,y2,z,thick=.1)=>{
 b.box(c,(x1+x2)/2,(y1+y2)/2,z,Math.hypot(x2-x1,y2-y1),thick,thick,0,0,Math.atan2(y2-y1,x2-x1));
};
export function buildCivic(place,b){
 const {id,w,d,color}=place, front=d/2, back=-d/2, mall=mallRoomById.get(id), roof=mall?.roof??3.8;
 const panel=(c,x,y,z,width,h)=>(b.box(c,x,y,z,width,h,.13));
 b.box(0xd3c9a9,0,-.035,0,w+.45,.09,d+.45);
 // Body, entrance recess, portal beams. The walking collider keeps users out of solid mass.
 if(mall)buildMallRoom(mall,b,3.08);
 else if(civicRoomById.has(id))buildCivicRoom(civicRoomById.get(id),b);
 else b.box(facade,0,roof*.48,-.63,w,roof*.96,d-1.26);
 b.box(color,0,roof-.19,0,w+.25,.4,d+.25);
 for(const side of [-1,1]){
  b.box(color,side*(w/2-.19),1.46,front-.75,.38,2.93,1.49);
  panel(deep,side*(w/4+.22),1.22,front,(w-2.7)/2,1.75);
  panel(glass,side*(w/4+.22),1.44,front+.074,(w-2.95)/2,.9);
 }
 b.box(color,0,2.67,front-.02,w,1.08,.33);
 b.box(light,0,.03,front+.25,2.8,.06,1.53);
 if(!mall&&!civicRoomById.has(id)){
  b.box(0x1f3440,0,1.03,front-1.2,2.64,2.05,.045);
  b.box(glass,0,1.2,front-1.17,2.44,1.67,.03);
  b.box(light,0,1.1,front-1.145,.065,2.01,.02);
 }
 const sz=front+.33, sy=3.01, sw=1.65;
 b.box(color,0,sy,sz-.07,sw,.90,.16);
 if(id==='police-station'){
   b.box(deep,0,roof+.18,back+.9,w*.46,.6,d*.33);
   b.box(light,0,sy+.09,sz,.73,.43,.09);
   b.cone(light,0,sy-.18,sz,.425,.47,.08,0,0,Math.PI);
   b.box(0x457eb5,0,sy-.02,sz+.07,.37,.045,.045);
   b.box(0x5889bf,-w/2+.52,roof+.09,front-1,.18,.35,.18);
 }else if(id==='fire-station'){
   const red=0xc04742;
   b.box(color,-w/2+.62,roof+.86,back+.89,1.36,1.73,1.65);
   b.box(deep,-w/2+.62,roof+1.79,back+.89,1.49,.2,1.79);
   for(const side of [-1,1]) {
    const x=side*(w/4+.4);
    panel(red,x,1.18,front+.19,2.18,2.24);
    for(let i=0;i<4;i++) panel(0xf7d7bf,x,.40+i*.4,front+.27,1.92,.075);
   }
   b.cone(0xffd476,-.17,sy+.04,sz,.23,.61,.11,0,0,-.28);
   b.cone(light,.13,sy-.08,sz,.23,.4,.1,0,0,.25);
 }else if(id==='shopping-centre'){
   b.box(glass,0,roof+.14,-.08,w*.47,.6,d*.51);
   for(let i=-3;i<=3;i++) panel(0x66b0a4,i*1.15,3.76,front+.02,1.01,1.22);
   b.box(light,0,sy-.06,sz,.68,.47,.09);
   beam(b,light,-.19,sy+.16,-.14,sy+.34,sz,.068);
   beam(b,light,-.14,sy+.34,.14,sy+.34,sz,.068);
   beam(b,light,.14,sy+.34,.19,sy+.16,sz,.068);
 }else if(id==='cinema'){
   b.box(deep,0,roof+.24,back+.98,w*.75,.75,d*.52);
   b.box(0xefbd72,0,2.38,front+.55,w-.52,.17,1.55);
   b.box(deep,0,sy+.58,sz,.99,.56,.10);
   for(const x of [-.36,-.12,.12,.36])
    for(const y of [sy+.40,sy+.76])panel(light,x,y,sz+.10,.085,.083);
 }else if(id==='clothing-shop'){
   for(let i=0;i<10;i++)b.box(i%2===0?color:light,(i-4.5)*.61,2.28,front+.66,.60,.12,1.44,.14);
   for(const side of [-1,1]){
    const x=side*2.0, c=side<0?0xe9b274:0xb8bc99;
    panel(c,x,1.39,front+.21,.48,.63);
    panel(c,x-.27,1.53,front+.21,.19,.23);
    panel(c,x+.27,1.53,front+.21,.19,.23);
   }
   beam(b,light,-.38,sy-.11,0,sy+.17,sz);
   beam(b,light,0,sy+.17,.38,sy-.11,sz);
   beam(b,light,.38,sy-.11,-.38,sy-.11,sz);
   beam(b,light,0,sy+.17,0,sy+.34,sz,.075);
 }
}
export function civicGround(b) {
 b.box(lawn,-12.5,-.13,36.8,57,.25,10.0);
 b.box(paving,-18,.072,35.88,2.6,.11,10.15);
 b.box(0x6a716d,-13,.027,41,55.5,.055,4.58);
 b.box(paving,-13,.045,38.4,55.5,.085,1.87);
 b.box(paving,-13,.045,43.55,55.5,.085,1.29);
 for(let i=-39;i<15;i+=3) b.box(0xe4d6a1,i,.06,41,1.33,.013,.095);
}
export function canWalkCivic(x,z){
 return (x>=-41 && x<=14.5 && z>=31 && z<=44.2);
}
