import {exhibitionRun} from './exhibition-plan.js';
// Local room coordinates survive changes to the island street or entrance.
// Only the floor plan travels with walking. Fetch artists' modules on entry.
import {fitInterior,roomAsset} from './interior-plan.js';
import {inSight} from './fixtures.js';
import {defineSite} from './sites.js';

const quarter=Math.PI/2;
// The triptych fixes the rear of the permanent projection court.
const triptychZ=-14.556;
export const stageWall=5.24,stageRear=-10.45,wingEdge=12.72,back=triptychZ-.364;
export const wingAisle=8.02;
export const opening={z:-3.542,half:1.212};
export const artRun=exhibitionRun({host:'art-gallery',x:wingAisle,front:back,gate:1.25,height:4.64});
export const artFloor=defineSite({id:'art-gallery',origin:[0,0],position:[0,0],
  footprint:[-wingEdge,wingEdge,artRun.back,.18]});
const zones=[
  {id:'theatre',name:'光影展廳',bays:[['stage',0,0,-6,0]],
    via:[[-1.7,-1.6],[1.7,-1.6],[0,-2.68],[-3.653,-3.46],[3.653,-3.46],
      [-3.654,-6.61],[3.654,-6.61],[-3.656,-9.54],[3.656,-9.54],[0,-9.54]]},
  {id:'craft',name:'剪影工坊',bays:[['bench',-11.814,0,-6.625,quarter]]},
  {id:'panorama',name:'倍率長廊',bays:[['triptych',0,0,triptychZ,0]],
    via:[[-4.48,-12.122],[0,-12.122],[4.48,-12.122]]},
  {id:'light',name:'試映室',bays:[['rail',11.88,0,-6.625,-quarter]]}
];
for(const [i,side] of [[1,-1],[3,1]])zones[i].via=[
  [stageWall,opening.z],[6.189,opening.z],[8.018,opening.z],[7.61,-6.418],
  [8.017,-9.79],[7.496,-11.975],[6.142,-12.019],[10.16,-2.19],[10.16,-11.649]
].map(([x,z])=>[x*side,z]);

// All four installations use the original puppet and six-unit model.
const objects=roomAsset('./art-objects.js');
const install=key=>()=>objects().then(m=>m[key]);
const modules={
  stage:{action:['city-museum-shadow','試皮影'],body:[-2.731,2.731,-2.846,1.864],
    reach:[-5.01,5.01,-2.61,5.98],view:[-.291,3.372,-.056,.064],
    caption:'到舞台前',note:'先看幕上的鳥，再找燈和影偶在哪裡。',load:install('theatre')},
  bench:{action:['artCutout','打開背光','關掉背光'],body:[-2.386,2.386,-.539,.773],
    reach:[-3.262,3.262,.629,5.118],view:[.14,3.834,.006,.079],
    caption:'到剪影工坊',note:'打開背光，看看哪些顏色和細節留在剪影裡。',load:install('bench')},
  triptych:{action:['artRulers','亮出量尺','收起量尺'],body:[-3.883,3.883,-.215,.19],
    reach:[-4.971,4.971,.12,4.025],view:[0,3.454,0,.086],
    caption:'到倍率長廊',note:'三隻鳥偶一樣高。先猜哪一個影子最高，再亮出量尺。',load:install('triptych')},
  rail:{action:['artRail','移動影偶'],body:[-2.831,2.831,-.624,.673],
    reach:[-3.542,3.542,.571,5.395],view:[.011,4.056,0,.045],
    caption:'到試映室',note:'移動影偶，對照燈與影偶的距離和幕上的讀值。',load:install('rail')}
};
export const artPlan=fitInterior(zones,modules,{lookAt:true});
export function artZone({x,z}){
  const extra=artRun.zone(x,z);
  if(extra)return extra;
  if(z<stageRear)return zones[2];
  if(x< -stageWall)return zones[1];
  return x>stageWall?zones[3]:zones[0];
}
export function artWalkable(x,z,jamb){
  const d=Math.abs(x);
  if(z<back+.382)return artRun.walkable(x,z);
  if(d>wingEdge-.43||z>.12||z>-.44&&d>jamb)return false;
  if(d>stageWall&&z>-.724)return false;
  if(d<=3.348&&Math.abs(z+8.59)<.45)return false;
  if(d<stageWall+.34&&Math.abs(z-stageRear)<.344)return false;
  if(z>stageRear&&Math.abs(d-stageWall)<.381&&Math.abs(z-opening.z)>opening.half-.21)return false;
  return !artPlan.blocked(x,z,.132);
}
export function artWork(p){
  if(p.z<back)return null;
  const row=artPlan.at(p);
  return row?.[0]==='city-museum-shadow'&&!inSight(p,[0,-6.3],.338)?null:row;
}
const stageSide=[3.828,-4.471,1.114,.192],last=[-.543,-3.778,-3.009,.056];
export function artWalk(plan=artPlan){
  const observations=new Map(plan.observations);
  observations.set('側看影偶','沿著銅色軌道看，試映室移過的影偶也在這裡。');
  observations.set('回美術館出口','沿著亮帶直走到門外，就能回到中央廣場。');
  return artFloor.route({id:'art-gallery',near:p=>p.room==='art-gallery',via:plan.via,
    stops:[...plan.stops,['側看影偶',...stageSide],['回美術館出口',...last]],observations,clearance:.084});
}
const frames=[[[0,-1.4,0],.606],...artPlan.stops.map(([,x,z,yaw],i)=>[[x,z,yaw],[.69,.644,1.137,.761][i]]),
  [stageSide,.825],[last,.594],
  // Fit the two-sided portal from the brass loop, including the near
  // approach from the rear aisle in tall, narrow displays.
  ...[-1,1].flatMap(d=>[[[d*wingAisle,-12.14,Math.PI],.998],[[d*wingAisle,-6.64,0],.56]]),
  ...[-1,1].map(d=>[[d*3.287,opening.z+.51,-d*quarter],1.069])];
export function artLens(p,aspect){
  let lens=Math.max(72,artRun.lens(p,aspect));
  for(const [[x,z,yaw],span] of frames){
    const d=Math.hypot(p.x-x,p.z-z);
    if(d>1.65)continue;
    const w=Math.min(1,(1.65-d)/1.1)*Math.max(0,(Math.cos(p.yaw-yaw)-.32)/.68);
    lens=Math.max(lens,72+(Math.min(119,360*Math.atan(span/aspect)/Math.PI)-72)*w);
  }
  return lens;
}
