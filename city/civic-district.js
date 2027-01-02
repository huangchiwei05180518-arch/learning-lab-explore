import {fire,mall,civic,marketSite,frontage,siteFor,street} from './architecture/sites.js';
import {contains} from './architecture/mall-plan.js';
import {waterPoints} from './architecture/fire-plan.js';
import {paving,lawn} from './ground-finish.js';
import {mallRoomById} from './mall-layout.js';
// Original geometric models. No external assets. Fronts face the shared street (+z).
const dimensions=id=>{
 const room=mallRoomById.get(id);
 return [room.x,room.w,room.d,room.color];
};
const places = [
 ['police-station','警察局','市政街',...civic.hall,'藍白門廊的原正門通往虛構的市民資訊廳。看完從同一扇門回街。'],
 ['fire-station','消防局','市政街',...fire.hall,'人行門進值勤室，跟著接報、著裝、出車走進左側車庫。訓練塔二樓過橋到訓練器材室，原路可回街。'],
 ['shopping-centre','購物中心','商業街',...dimensions('shopping-centre'),'從青綠色大門走進中庭，書店旁有電梯。一樓逛服飾街、美食街，二樓有童書和影城。'],
 ['cinema','電影院','商業街',...dimensions('cinema'),'從商場樓梯或中庭電梯上二樓。售票大廳有爆米花，過連橋可到放映室和影廳。'],
 ['clothing-shop','服飾店','商業街',...dimensions('clothing-shop'),'從橘白條紋雨棚進店，可看兩側衣架；後門接商場共用走廊，前門回街道。']
];
export const civicPlaces=places.map(([id,name,districtGroup,cx,width,depth,color,summary])=>{
 const site=siteFor.get(id),cz=site?.origin[1]??34.5,door=cz+depth/2;
 const [x,z]=site?site.world(cx,cz):[cx,cz];
 const w=width*(site?.scale??1),d=depth*(site?.scale??1);
 const entry=site?site.pose(site.entrances[id]):[cx,door+3.45,0,.055];
 const threshold=site?site.world(cx,door-.2):[cx,door-.2];
 const plot=site===fire||site===civic?site.footprint:[cx-width/2,cx+width/2,cz-depth/2,cz+depth/2];
 return {id,name,kind:'urban',districtGroup,x,z,w,d,color,summary,radius:7.75*(site?.scale??1),
  fallbackPoster:'city/'+id+(mallRoomById.has(id)?'-interior':'')+'.webp',entry,threshold,
  footprint:site?site.bounds(plot):plot,accessGap:.75,neighbors:[],observations:[]};
});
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
 // Continue the two colours from the observatory along the lane.
 // Follow the other pair around the blind corner to the greenhouse.
 const {sky:[l,r,n,f],watch:[west,east,,end],turn:[,edge,top,bottom]}=street.passages;
 for(const side of [-1,1]){
   const ink=side<0?0x287a79:0xad713c;
   const rail=([x1,x2,z1,z2])=>slab([x1,x2,z1,z2],.098,ink,frontage,.01);
   const x=side<0?l+.18:r-.12;
   rail([x-.035,x+.035,n,f]);
   const u=side<0?west+.18:east-.12,z=side<0?top+.15:bottom-.15;
   rail([u-.035,u+.035,z-.035,end]);
   rail([u+.035,edge,z-.035,z+.035]);
 }
 slab(fire.apron,.098,0x6b6c69,fire);
 const line=frontage.centreline;
 for(let x=frontage.road[0][0]+1.05;x<frontage.road.at(-1)[1]+.25;x+=3){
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
 return street.walkable.some(r=>contains(u,v,r))||fire.within(x,z,fire.approach)||mall.within(x,z,mall.approach)
   ||civic.within(x,z,civic.approach)||marketSite.within(x,z,marketSite.approach);
}
