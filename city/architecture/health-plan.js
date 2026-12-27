// Clinic-local Z points towards the street. Turn the rear hall around
// the north doorway. The old stadium pavement crosses the garden at grade.
import {cot,scan,healthWorks} from './health-collection.js';
import {exhibitHall,galleryStops} from './teaching-wing.js';
// These two paved returns overlap the edge of the hospital's walking
// bounds. A small move or rotation must not open a seam in the crossing.
const crossing=16.35;
export const gardenPaths=healthWorks.length?
  [[-7.6,-1.42,-crossing-1.281,-crossing+1.281],[1.42,7.6,-crossing-1.281,-crossing+1.281]]:[];
export function clinicPlan(mainBack){
  const n=mainBack??Math.round((Math.min(scan[2]-.128,cot[2]-.714)-.103)*1e6)/1e6;
  const rear=.2-n,base=[-5.383,5.383,n-.386,2.462];
  const gap=.814,aisle=crossing;
  const room=exhibitHall(healthWorks,0,aisle+2.276,1);
  const enclosure=[-5.014,5.014,n,.826];
  const openings=[[-5.18,.36,.66,5.18,3.782,1.958],[-5.33,.86,-5.9,-4.944,3.383,-.364],
    [4.944,.86,-5.9,5.33,3.383,-.364],[-3.188,.848,n-.25,3.188,3.787,n+.077]];
  // The stepped wards overhang the diagnostic wall. The flight envelope
  // includes the upper balconies even when no garden works are installed.
  const eaves=[base[0],base[1],n-.898,base[3]];
  const frame={enclosure,openings,base,eaves,footprint:base,approach:[-5.719,5.721,n-.523,6.141]};
  if(!room)return frame;
  const terrace=[-4.923,4.923,rear,room.front];
  const beds=[[-4.919,-1.561,rear+.423,aisle-1.637],
    [1.564,4.919,rear+.421,aisle-1.637]];
  const posts=[rear+.313,rear+3.694,aisle-1.617,aisle+1.681].flatMap(z=>[-1.344,1.344].map(x=>[x,z]));
  const supports=posts.map(([x,z])=>[x-.09,x+.09,z-.09,z+.09]);
  const gallery={...room,terrace,beds,posts,rear,aisle,door:0,gap,flags:'身體展廊',planted:true,exit:'回花園',finalLabel:'走到身體展廊後窗',
    furniture:[...beds,...supports],grid:false,roof:4.122};
  const {back,front,half}=room;
  openings.push([-gap,0,n-.38,gap,2.395,n+.121],
    [-room.gate,0,-front-.23,room.gate,2.435,-front+.143]);
  const court=[-4.931,4.931,-front,-rear];
  const hall=[-half,half,-back,-front];
  // The gallery faces north, so its orchard extends towards negative Z.
  // Check the taller eave first where it overlaps the lower garden walk.
  const [l,r,a,b]=room.orchard;
  const wingRoof=[
    [-half-.292,half+.292,-back-.292,-front+.292,gallery.roof],
    [...court,3.883],
    [-r-.167,-l+.167,-b-.167,-a+.167,3.764]
  ];
  return {...frame,footprint:[base[0],base[1],-back,base[3]],gallery,
    approach:[-5.719,5.721,-back,6.141],zones:[base,court,hall],
    wingRoof};
}

export function clinicRoute(site,guide){
  const e=site.gallery;
  if(!e)return site.route(guide);
  const {rear,aisle,front,items,end,finalLabel}=e;
  const {stops,observations,stop}=galleryStops(guide);
  const via=[[0,-4.194],[0,-rear+.655],[0,-rear-.379],[0,-rear-3.354],
    [0,-aisle],[0,-front+.373],[0,-front-.617],...items.map(o=>[0,-o.z])];
  stop('穿過診間旁的後門','兩間診室之間有一扇門，門外是通風的花園。',0,-rear-.578,-.048,.016);
  stop('沿水池看花園','綠蔭讓候診的人可以在戶外坐一會兒。',.256,-rear-4.82,1.63,-.244);
  stop('走到橫向步道','左邊通往體育館，前方是身體展廊。',0,-aisle,0,.142);
  for(const {work,view:[x,z,yaw,p]} of items)stop('看'+work.name,work.note,-x,-z,yaw+Math.PI,p);
  stop(finalLabel,'從這裡可以沿著窗邊的色帶走回衛教大廳。',0,-end+2.139,0,.11);
  stop('穿回花園','穿過橫向步道，前方就是回衛教大廳的門。',0,-aisle,Math.PI,.025);
  stop('回到診間走廊','走進診間走廊，從人體模型旁邊繞回原門。',0,-rear-.925,Math.PI,.088);
  return site.route({...guide,observations,via:[...guide.via,...via],
    stops:[...guide.stops.slice(0,-2),...stops,...guide.stops.slice(-2)]});
}
