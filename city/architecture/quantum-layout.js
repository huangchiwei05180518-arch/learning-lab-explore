// Local coordinates are shared by the door, fixture reach, room geometry
// and the walking graph. Do not load display meshes while crossing the plaza.
import {defineSite} from './sites.js';
import {fitInterior,roomAsset} from './interior-plan.js';

const halfTurn=Math.PI/2;
export const labWall=5.24,labEdge=11.924,labBack=-10.45;
export const labGates=[-2.953,-7.582],jamb=1.119;
export const labFloor=defineSite({id:'physics',origin:[0,0],position:[-8,0],
  footprint:[-labEdge,labEdge,labBack,.15]});
const bays=[
  {id:'prepare',name:'狹縫準備室',bays:[['slits',-11.141,0,-5.266,halfTurn],['tray',-8.06,0,-9.956,0]]},
  {id:'bench',name:'量子實驗室',bays:[['apparatus',0,0,-5.2,0]],
    via:[[-2.63,-2.825],[2.754,-2.825],[0,-2.74],[-3.691,-5.193],[3.691,-5.193],
      [-3.114,-7.674],[0,-7.676],[3.114,-7.674]]},
  {id:'detector',name:'落點觀測室',bays:[['compare',10.987,0,-4.724,-halfTurn],
    ['distribution',8.314,0,-9.984,0],['receiver',8.239,0,-.5,Math.PI]]},
  {id:'log',name:'實驗紀錄牆',bays:[['logbook',0,0,-10.082,0],['sensor',4.127,0,-10.175,0]]},
  // Put the existing meter bay on the way out, after all five slit stops.
  {id:'electric',name:'輸電實驗台',bays:[['meter',3.503,0,-.776,Math.PI]]}
];
for(const [i,d] of [[0,-1],[2,1]])bays[i].via=labGates.flatMap(z=>
  [labWall-1.287,labWall,labWall+.80,8.22].map(u=>[d*u,z]));
export const labDevices=roomAsset('./quantum-objects.js');
const load=key=>()=>labDevices().then(m=>m[key]);
const modules={
  slits:{action:['labPlate','換狹縫板'],body:[-2.368,2.368,-.504,.704],
    view:[.06,3.757,.009,.067],reach:[-3.278,3.278,.533,5.377],
    caption:'到狹縫準備室',note:'換一塊狹縫板，記住亮起的那一組。',load:load('plates')},
  apparatus:{action:['labBench','操作雙縫實驗'],body:[-1.992,1.992,-1.001,1.001],
    view:[-.148,3.156,-.033,-.156],reach:[-4.786,4.786,-3.347,5.257],
    caption:'到發射桌',note:'看看裝上哪一塊，再按「開始發射」記下落點。',load:load('apparatus')},
  compare:{action:['labCompare','同量比較'],body:[-1.976,1.976,-.481,.719],
    view:[-.01,3.57,.03,.015],reach:[-2.944,2.944,.593,5.156],
    caption:'到同量比較台',note:'三列用相同點數。可以在偵測屏一次補到每組 400 點。',load:load('consoleDesk')},
  distribution:{action:['labGraph','比較相同點數','看全部落點'],body:[-2.613,2.613,-.261,.318],
    view:[-.065,3.126,.006,.066],reach:[-2.952,2.952,.22,4.544],
    caption:'看落點分布',note:'切換全部落點和相同點數，比較三列的疏密。',load:load('charts')},
  logbook:{action:['labCopy','抄下讀值'],body:[-2.884,2.884,-.201,.199],
    view:[.055,3.306,-.012,.139],reach:[-3.44,3.44,.116,3.575],
    caption:'到實驗紀錄牆',note:'抄下三組點數。再發射，對照前後兩欄。',load:load('record')},
  meter:{action:['studyLine','試試輸電'],body:[-1.32,1.32,-.417,.45],
    view:[.035,2.475,0,-.047],reach:[-1.97,1.97,.459,3.28],
    caption:'到輸電實驗台',note:'送出相同功率，改變電壓看看電線會不會更熱。',load:load('powerTable')}
};
export const labPlan=fitInterior(bays,modules,{lookAt:true});
const meterFrame=labPlan.mounted.find(b=>b.id==='meter')?.frame;
export const labKeys=['single','double','marked'];
export const tallies=session=>labKeys.map(k=>session?.experiments[k].hits.length??0);
export function labZone(p){
  const [x,z]=labFloor.local(p.x,p.z);
  if(meterFrame?.reach('studyLine',x,z))return bays[4];
  return x< -labWall?bays[0]:x>labWall?bays[2]:z< -6.412?bays[3]:bays[1];
}
export function labWalkable(x,z,door){
  const d=Math.abs(x-labFloor.position[0]);
  if(d>labEdge-.419||z<labBack+.383||z>.12||d>door&&z>-.452)return false;
  if(d>labWall&&z>-.717)return false;
  if(Math.abs(d-labWall)<.367&&!labGates.some(u=>Math.abs(z-u)<jamb-.201))return false;
  return !labPlan.blocked(x-labFloor.position[0],z,.158);
}
export const labDevice=p=>labPlan.at(labFloor.locate(p));
const out=[-.342,-3.49,-3.012,.048];
export function labWalk(plan=labPlan){
  const observations=new Map(plan.observations);
  observations.set('回實驗樓出口','穿過正門，或按「出館」回到廣場邊。');
  return labFloor.route({id:'physics',near:p=>p.room==='physics',via:plan.via,
    stops:[...plan.stops,['回實驗樓出口',...out]],observations,clearance:.092});
}
const views=[[[0,-1.05,0],.637],[out,.684],
  ...[-1,1].flatMap(d=>labGates.map(z=>[[3.061*d,z,-d*halfTurn],1.216])),...labPlan.stops.map(([,x,z,yaw],i)=>[[x,z,yaw],[.72,.918,.729,.924,.973,.654][i]])];
export function labLens(p,aspect){
  const at=labFloor.locate(p);
  let fov=72;
  for(const [[x,z,yaw],span] of views){
    const d=Math.hypot(x-at.x,z-at.z);
    if(d>1.454)continue;
    const w=Math.min(1,(1.454-d)/.876)*Math.max(0,(Math.cos(yaw-at.yaw)-.309)/.691);
    fov=Math.max(fov,72+(Math.min(118,360*Math.atan(span/aspect)/Math.PI)-72)*w);
  }
  return fov;
}
