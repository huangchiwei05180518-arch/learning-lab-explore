// All indoor devices use the hospital frame (+Z to the street). Only the
// open-air planting uses positive distances north of the hospital.
import {healthWorks} from './health-collection.js';
import {galleryStops} from './teaching-wing.js';

const crossing=16.35;
export const gardenPaths=healthWorks.length?
  [[-7.6,-1.42,-crossing-1.281,-crossing+1.281],[1.42,7.6,-crossing-1.281,-crossing+1.281]]:[];

// Two facing tables share each pocket off one clear east-west aisle.
// New pairs lengthen that aisle eastwards, never north across the street.
// The fourth pocket belongs to the human model. Extending the catalogue
// must leave that stand and the two original pairs of sight lines intact.
const sideBay=2.965;
function benches(works,n,south){
  const items=[],ids=new Set(),mid=(n+south)/2;
  let right=4.72;
  for(const [i,work] of works.entries()){
    const {id,size:[w,d,h]}=work;
    if(!id||ids.has(id)||!work.note||!work.name||![w,d,h].every(v=>Number.isFinite(v)&&v>0)
        ||d>1.39||h>1.68)throw Error('Invalid hospital exhibit '+id);
    ids.add(id);
    const slot=i>=3?i+1:i;
    const dir=slot===0||slot>1&&slot%2?-1:1;
    const width=Math.max(3.47,w+.43);
    const pair=slot%2?items[i-1]:null;
    const x=pair?pair.x:slot===0?-sideBay:slot===2?sideBay:right+width/2;
    const z=(dir===1?n:south)+dir*(d*.5+.97);
    const yaw=dir===1?0:Math.PI;
    const bounds=[x-w*.5-.08,x+w*.5+.08,z-d*.5-.079,z+d*.5+.079];
    const plate=[x,2.637,z+dir*(d/2+.018)];
    const view=[x,z+dir*2.626,yaw,-.078];
    items.push({work,x,z,dir,yaw,bounds,plate,view,input:'health-'+id,
      control:work.control??['轉看模型','回到正面'],change:work.change||work.note});
    right=Math.max(right,x+width/2);
  }
  return {items,right,mid};
}

export function clinicPlan(mainBack,wall){
  if(!healthWorks.length)return {};
  // Preserve the actual hospital garden airlock and public crossing.
  // The former standalone showcase becomes an open water garden.
  const gap=.883,rear=14.45,back=26.799,aisle=crossing;
  const n=-rear+wall,south=mainBack-wall;
  const {items,right,mid}=benches(healthWorks,n,south);
  const room={id:'education',kind:'education',bounds:[-4.72,right,n,south],
    cap:4.62,bands:2,accent:0x127f7b};
  const terrace=[-4.931,4.931,-back,-rear];
  const beds=[[-4.83,-1.561,aisle+1.825,back-.584],[1.564,4.83,aisle+1.825,back-.584]];
  const posts=[aisle+1.692,aisle+5.571,back-.36].flatMap(z=>[-1.344,1.344].map(x=>[x,z]));
  const supports=posts.map(([x,z])=>[-x-.09,-x+.09,-z-.09,-z+.09]);
  const orchard=[-2.25,2.25,back+.923,back+2.33];
  const planting=[...beds,orchard].map(([l,r,n,f])=>[-r,-l,-f,-n]);
  const furniture=[...items.map(t=>t.bounds),...supports,...planting];
  // The torso faces the eye exhibit across the same transverse aisle.
  const anatomy=[sideBay,.108,south-1.571,Math.PI];
  const gallery={room,items,anatomy,mid,terrace,beds,posts,orchard,rear,back,aisle,gap,furniture,
    flags:'衛教操作區',finalLabel:'沿水池看花園'};
  const [a,b,c,d]=room.bounds;
  const indoor=[a-.37,b+.37,c-.37,d+.37];
  const wingRoof=[[...indoor,room.cap+.178],[-1.71,1.71,-back-.1,-aisle-1.48,3.65],
    ...planting.map(([l,r,n,f])=>[l-.167,r+.167,n-.167,f+.167,3.764])];
  return {gallery,wingRoof,zones:[indoor,terrace]};
}

export function clinicRoute(site,guide,focus){
  // Crossing the inner leaf by hand should advance the same prompt
  // as the guided entry. Do not restart the loop at the street view.
  function lobbyStep(place,step){
    if(step!==1&&step!==2)return step;
    const {z}=site.locate(place);
    if(z>site.front)return 1;
    if(z<site.openings[0][2]&&site.within(place.x,place.z,site.enclosure))return 2;
    return step;
  }
  const e=site.gallery;
  if(!e)return site.route({...guide,freeStep:lobbyStep});
  const {rear,aisle,items,mid,finalLabel,room}=e;
  const {stops,observations,stop}=galleryStops(guide);
  const via=[[0,-4.194],[0,room.bounds[3]+.4],[0,mid],[0,-rear+1.812],[0,-rear+.655],
    [0,-rear-.379],[0,-aisle],...items.map(o=>[o.x,mid])];
  stop('走到衛教區中央','先從人體找出骨盆，再走近看髖關節。',0,mid,2.18,-.067);
  for(const {work,view} of items)stop('看'+work.name,work.note,...view);
  stop('走到醫院北門','沿青綠線穿過自動門可以去花園，沿金黃線回正門。',0,-rear+3.875,0,.022);
  stop('走到橫向步道','往左通體育館，往前是水池花園。',0,-aisle,0,.094);
  stop(finalLabel,'水池旁的座位和樹蔭讓候診的人可以在戶外休息。',.234,-aisle-4.105,1.537,-.316);
  stop('沿金黃線回醫院','前方是醫院北門，經過操作桌與人體模型就到大廳。',0,-aisle,Math.PI,.081);
  stop('回到診間走廊','順著金黃線穿過大廳，前方是正門。',0,room.bounds[3]-.381,Math.PI,.015);
  const educationStep=guide.stops.length-1;
  function freeStep(place,step){
    // Free exploration can approach any station first. From behind an
    // instrument lead back to its operating face, not the previous one.
    const bench=focus?.(place);
    if(bench)return educationStep+items.indexOf(bench)+1;
    const {x,z}=site.locate(place);
    if(x>=room.bounds[0]&&x<=room.bounds[1]&&z>=room.bounds[2]&&z<=room.bounds[3]){
      const behind=items.findIndex(t=>Math.abs(x-t.x)<t.work.size[0]/2+.348&&(z-t.z)*t.dir<.49);
      if(behind>=0)return educationStep+behind;
      if(step===1||step===2)return educationStep;
    }
    if(z>site.front&&step>=educationStep&&step<=educationStep+items.length)return 1;
    return lobbyStep(place,step);
  }
  return site.route({...guide,observations,educationStep,freeStep,via:[...guide.via,...via],
    stops:[...guide.stops.slice(0,-2),...stops,...guide.stops.slice(-2)]});
}
