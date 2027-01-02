import {fireWorks,trainingDesk,crewFurniture} from './fire-collection.js';
import {workRoom,galleryStops,standingAt} from './teaching-wing.js';

// +Z in a case is north in this building. The 1.66 m bridge clears the
// police station's eave and leaves the farm approach underneath at grade.
export const drillHeight=3.78;
const pivot=33.508,rear=29.16,front=27.5,gap=.486;
export function drillPlan(){
  const row=workRoom(fireWorks,pivot,-front,1,crewFurniture);
  if(!row)return {};
  const {half,back}=row;
  const floor=[-pivot-half,-pivot+half,-back,front],link=[-pivot-.664,-pivot+.664,front,rear+.408];
  // Fit the classroom table into the existing glazed flank. Both the original
  // view of the riser and the centre aisle stay open, even if only one case remains.
  const {width:w,depth:d}=trainingDesk;
  const x=pivot-row.inside+.055+d/2,z=row.items[0].z;
  const lesson={...trainingDesk,x,z,base:[x-d/2,x+d/2,z-w/2,z+w/2],
    view:[-pivot-.528,-z,-Math.PI/2,-.188]};
  const gallery={...row,orchard:null,lesson,props:[...row.items.map(t=>t.base),...row.fittings.map(t=>t.base),lesson.base],flags:'訓練器材室',exit:'往訓練塔',finalLabel:'走到器材室後窗',
    // The tag fits between the guard rails, below the top beam.
    doorTag:[pivot,2.66,row.front-.022],
    windowView:[-pivot,-row.end+1.537,0,.059],
    raised:true,floor,link,gap,landing:rear,height:drillHeight};
  return {gallery,upperZones:[floor,link],zones:[[-34.36,-20.3,rear,37.7],floor,link],
    wingRoof:[[floor[0]-.311,floor[1]+.311,floor[2]-.27,front+.71,drillHeight+4.03],
      [-pivot-.903,-pivot+.903,front,rear+.072,drillHeight+3.463]]};
}

const inside=([l,r,n,f],x,z,p=0)=>x>l-p&&x<r+p&&z>n-p&&z<f+p;
export const underHall=(e,x,z)=>!!e&&(inside(e.floor,x,z,.16)||inside(e.link,x,z,.16));
export function drillWalk(e,x,z){
  if(!e)return false;
  const {x:axis,front,end,landing,gate,props,inside:w,gap,lip}=e;
  if(z>landing+.403||z<=-end+.115)return false;
  const dx=Math.abs(x+axis);
  if(z>=-front-.005)return dx<gap-.11;
  if(dx>=w-.115)return false;
  if(z>-front-lip-.115&&dx>=gate-.115)return false;
  return !props.some(t=>inside(t,-x,-z,.115));
}

export function drillRoute(site,guide){
  const e=site.gallery;
  if(!e)return site.route(guide);
  const {x,items,front,finalLabel,height:h}=e;
  const {stops,observations,stop:append}=galleryStops(guide);
  observations.set('走上訓練塔','沿橋去訓練器材室，和樓下出車的路線分開。');
  function stop(label,text,...point){append(label,text,...point,h);}
  const via=[[-x,30.172,h],[-x,29.526,h],[-x,28.78,h],[-x,-front+.459,h],
    [-x,-front-.444,h],...items.map(t=>[-x,-t.z,h])];
  stop('過橋到訓練器材室','小橋跨過地面步道，隊員從這裡去練習和整理器材。',-x,e.landing-.186,0,.13);
  for(const item of items){
    const {work,view:[u,v,yaw,p]}=item;
    stop('看'+work.name,work.note,-u,-v,yaw+Math.PI,p);
    if(item===items[0])stop('找街屋出口',e.lesson.note,...e.lesson.view);
  }
  stop(finalLabel,'從後窗轉身，直走過橋就回到訓練塔。',...e.windowView);
  stop('走過小橋回訓練塔','轉過樓梯口，沿牆往備勤室走。',-x,29.734,Math.PI,.019);
  const index=guide.stops.findIndex(s=>s[0]==='走上訓練塔')+1;
  // Keep an active visit intact. A free walk or page restore on the upper
  // deck should continue to the next case instead of restarting at dispatch.
  function freeStep(place,current,guided=current!==0){
    if(guided)return current;
    if(place.elevation!==h)return 0;
    const p=site.locate(place);
    if(!drillWalk(e,p.x,p.z))return 0;
    const exit=stops.length-1;
    if(Math.cos(p.yaw)<-.6)return index+exit;
    // The rear window and last case share a depth. An exact position
    // takes priority over the order of the cases down the aisle.
    const at=stops.findIndex(([,u,v])=>Math.hypot(p.x-u,p.z-v)<.24);
    if(at!==-1)return index+at+1;
    const ahead=stops.findIndex(([,u,v])=>p.z>=v-.09);
    return index+(ahead<0?exit:ahead);
  }
  const all=[...guide.stops.slice(0,index),...stops,...guide.stops.slice(index)];
  return site.route({...guide,observations,freeStep,closeUp:p=>standingAt(all,site.locate(p)),near:p=>guide.near(p)||p.elevation===h&&underHall(e,p.x,p.z),
    via:[...guide.via,...via],stops:all});
}
