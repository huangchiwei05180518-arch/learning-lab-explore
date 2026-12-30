import {airWorks} from './air-collection.js';
import {exhibitHall} from './teaching-wing.js';

// The original apron never grows to a large bounding rectangle. Only the
// passage and the gallery behind arrivals belong to the new route.
export const apronBounds=[-43.18,-18.62,55.5,76.28];
export const reclaimWall=75.589;
export const apron={x:-26.227,z:69.263,width:14.332,length:13.879,sock:[-30.977,75.818]};
// Park along the west verge. The kerb, flight clearance, collision and
// wheel stops all follow these bays, clear of the diagonal to the doors.
export const kerb={
  car:{y:.053,x:-41.934,z:58.733,yaw:Math.PI,width:1.92,length:3.634},
  scooter:{y:.053,x:-40.16,z:59.642,yaw:Math.PI,width:1.01,length:2.25}
};
// Keep the first lamp on the west verge, outside the sightline from the
// pedestrian crossing to the terminal name. Ground and flight use this row.
export const airPoles=[[-36.24,56.186],[-32.744,60.75],[-32.106,69.904]];
// Drop a separate flight shadow under each light arm and sign. Walking
// still uses the posts alone. The lower windsock trails over the apron.
const [sx,sz]=apron.sock;
export const apronClearance=[
  ...Object.values(kerb).map(({x,z,width:w,length:d})=>
    [x-w/2-.14,x+w/2+.14,z-d/2-.14,z+d/2+.14,2.12]),
  ...airPoles.map(([x,z],i)=>[x-[.18,1,.54][i],x+[.84,1,1.49][i],z-.25,z+.25,3.78]),
  [sx-.24,sx+1.58,sz-.97,sz+.19,3.04]
];
export function aviationPlan(){
  const e=exhibitHall(airWorks,-39.602,76.314,1);
  if(!e)return {};
  const {x,gate,half,front,back,hall}=e;
  const a=x-gate,b=x+gate;
  const link=[a,b,reclaimWall,front+e.lip];
  const cheeks=[[a-.141,a,reclaimWall,front],[b,b+.141,reclaimWall,front]];
  const gallery={...e,a,b,link,cheeks,flags:'飛行展廊',exit:'回抵達區',turnBack:'回抵達區  ↶',finalLabel:'走到飛行展廊後窗'};
  const width=half+.303;
  return {gallery,zones:[apronBounds,link,hall],eaves:apronBounds,
    wingRoof:[[x-width,x+width,front-.31,back+.14,4.219]]};
}
export function aviationWing(e,x,z){
  return !!e&&z>=reclaimWall&&z<=e.back&&Math.abs(x-e.x)<e.half+.141;
}
export function aviationAccess(e,x,z){
  const {front,lip,end,inside,items}=e;
  if(z>=end-.115||Math.abs(x-e.x)>=inside-.115)return false;
  if(z<=front+lip+.115)return Math.abs(x-e.x)<e.gate-.115;
  return !items.some(({base:[a,b,c,d]})=>x>=a-.116&&x<=b+.116&&z>=c-.116&&z<=d+.116);
}
export function aviationTour(site){
  const e=site.gallery;
  if(!e)return [];
  const {x,items,end,front}=e;
  const start=site.world(x,reclaimWall+.072),stops=[],observations=new Map();
  function stop(label,note,...pos){stops.push([label,...pos]);observations.set(label,note);}
  for(const {work,view} of items)stop('看'+work.name,work.note,...view);
  stop(e.finalLabel,'看看窗外的樹，轉身沿白色走道往回走。',x,end-1.549,Math.PI,.093);
  stop('回抵達區','沿橘色箭頭回公共等候室。',x,74.164,0,.044);
  return [site.route({id:'air-collection',start,observations,stops,clearance:.068,
    near:({x,z})=>aviationWing(e,x,z),
    via:[[x,74.191],[x,reclaimWall-.21],[x,front-.014],[x,front+.427],
      ...items.map(t=>[x,t.z]),[x,end-.397]]})];
}
