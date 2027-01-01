import {exhibitionRun} from './exhibition-plan.js';
// Local coordinates are shared by the door, fixture reach, room geometry
// and the walking graph. Do not load display meshes while crossing the plaza.
import {defineSite} from './sites.js';
import {fitInterior,roomAsset} from './interior-plan.js';

const halfTurn=Math.PI/2;
export const labWall=5.24,labEdge=11.924,labBack=-10.45;
export const labPort=4.075;
export const labGates=[-2.953,-7.582],jamb=1.119;
export const labRise=4.56,labRoof=11.92;
// Two flights occupy the glass stair hall on the right. The rear
// landing belongs to the second floor, the front to the first and third.
export const stairHall=Object.freeze({
  front:-2.35,back:-8.11,flights:[6.99,10.06],width:2.56,steps:24,
  frontGate:-1.43,backGate:-9.17,opening:.963
});
const R=labRise,top=2*R,H=stairHall;
const bays=[
  {id:'prepare',name:'狹縫準備室',bays:[['slits',-11.141,0,-5.266,halfTurn]]},
  {id:'bench',name:'量子實驗室',bays:[['apparatus',0,0,-5.2,0]],
    via:[[-2.63,-2.825],[2.754,-2.825],[0,-2.74],[-3.691,-5.193],[3.691,-5.193],
      [-3.114,-7.674],[0,-7.676],[3.114,-7.674]]},
  {id:'detector',name:'落點觀測室',bays:[['compare',-10.987,R,-4.724,halfTurn],
    ['distribution',-8.314,R,-9.984,0]]},
  {id:'log',name:'實驗紀錄牆',bays:[['logbook',0,R,-10.082,0]]},
  {id:'electric',name:'輸電實驗台',bays:[['meter',0,top,-8.71,0]]}
];
for(const [i,y] of [[0,0],[2,R]])bays[i].via=labGates.flatMap(z=>
  [labWall-1.287,labWall+.8,8.22].map(u=>[-u,z,y]));
const [first,second]=H.flights;
// A second pair of doors opens onto the long gallery on every floor.
// Each plinth is shared by its mesh, walking clearance and viewing stop.
export const labs=[
  {theme:'波與光',side:'狹縫準備室',room:'量子實驗室',
    cases:[['波動台',-7.64,-14.68,2.8,1.24,'沿著一排球找出相鄰的兩個波峰。','wave'],
           ['稜鏡光學台',.17,-15.66,2.86,1.23,'從白光入射處看過去，哪種顏色偏折得較多？','prism']]},
  {theme:'粒子與探測',side:'落點觀測室',room:'實驗紀錄牆',
    cases:[['加速器環',-7.65,-14.79,2.718,2.714,'沿著一圈磁鐵，找出束管接回起點的位置。','ringLab'],
           ['粒子探測器',.22,-16.17,2.584,1.24,'從中心往外看，探測器分成了幾層？','detector']]},
  {theme:'電磁與能源',side:'變壓器室',room:'輸電實驗台',
    cases:[['發電機組',-7.61,-14.76,2.786,1.515,'沿著共用的轉軸，找出葉輪帶動的發電機。','generator'],
           ['太陽能陣列',.284,-15.86,2.678,1.542,'找出相鄰兩片面板之間的接線。','solar']]}
];
// The shared slab ends one service aisle beyond the deepest permanent
// apparatus. Only occupied extensions continue beyond the rear doorway.
export const labNorth=Math.min(...labs.flatMap(d=>d.cases.map(([,,z,,depth])=>z-depth)))-1.356;
export const labRuns=labs.map((_,n)=>exhibitionRun({
  host:'physics',x:-3.74,front:labNorth,gate:1.025,height:4.365,floor:n+1,y:n*labRise
}));
export const labFloor=defineSite({id:'physics',origin:[0,0],position:[-8,0],
  footprint:[-labEdge,labEdge,Math.min(...labRuns.map(r=>r.back)),.15]});
for(const i of labs.keys()){
  for(const d of [-1,1])for(const v of [-9.145,-11.866,-16.23])
    bays[1].via.push([d*labPort,v,i*R]);
  bays[1].via.push([.15,-12.16,i*R],[-7.6,-11.294,i*R],[-3.823,-17.881,i*R]);
}

const stairVia=[[3.72,H.frontGate,0],[first,H.frontGate,0],
  [first,H.backGate,R],[second,H.backGate,R],[3.74,H.backGate,R],
  [3.76,-6.61,R],[-3.73,-6.61,R],[0,-3.12,R],
  [second,H.frontGate,top],[3.72,H.frontGate,top],[2.22,-5.48,top]];
export const labDevices=roomAsset('./quantum-objects.js');
const load=key=>()=>labDevices().then(m=>m[key]);
const modules={
  slits:{action:['labPlate','換狹縫板'],body:[-2.368,2.368,-.504,.704],
    view:[.06,3.757,.009,.067],reach:[-3.278,3.278,.533,5.377],
    caption:'到狹縫準備室',note:'從單縫到雙縫，多開一道縫。再加標記，就能分辨經過哪道縫。',load:load('plates')},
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
export const labPlan=fitInterior(bays,modules,{lookAt:true,levels:true});
export const labKeys=['single','double','marked'];
export const benchStop=labPlan.mounted.findIndex(b=>b.frame.id==='labBench');
const rack=labPlan.mounted.find(b=>b.frame.id==='labPlate');
// Positions in the rotating fixture frame. Use the same centres for the
// actual openings, nameplates, indicator strips and push buttons.
export const plateDepth={face:.08,sign:.134,strip:.283,cap:.448};
export const plateSlots=labKeys.map((mode,i)=>({mode,x:(i-1)*1.439}));
export function plateHit(origin,toward){
  const local=p=>rack.frame.local(...labFloor.local(p.x,p.z));
  const [x,z]=local(origin),[u,v]=local(toward);
  if(z<=0||v>=z-1e-6)return null;
  // Nearest plane first. Do not let a glancing ray hit the next sign.
  for(const [plane,lo,hi] of [['cap',.79,1.05],['strip',.91,1.21],['sign',1.21,1.67],['face',1.67,3.19]]){
    const t=(z-plateDepth[plane])/(z-v);
    const y=(origin.y+(toward.y-origin.y)*t)/labFloor.scale-rack.level;
    if(t<0||y<lo||y>hi)continue;
    const a=x+(u-x)*t;
    const hit=plateSlots.find(s=>plane==='cap'?Math.abs(a-s.x-.49)<.195:Math.abs(a-s.x)<.703);
    if(hit)return hit.mode;
  }
  return null;
}
export const tallies=session=>labKeys.map(k=>session?.experiments[k].hits.length??0);
const areas=bays.map((b,i)=>({...b,name:(i<2?'1F':i<4?'2F':'3F')+' · '+b.name}));
const decks=labs.map((zone,i)=>[zone.theme,zone.side,zone.room,...zone.cases.map(c=>c[0])]
  .map(name=>({name:(i+1)+'F · '+name})));
const stairs=[
  {name:'1F · 上樓往觀測室'},{name:'1F ↔ 2F · 樓梯'},{name:'2F · 觀測層'},
  {name:'2F ↔ 3F · 樓梯'},{name:'3F · 輸電層'}
];
export function labZone(p){
  const [x,z]=labFloor.local(p.x,p.z),h=p.elevation??0;
  if(x>labWall)return stairs[h===0?0:h<R?1:h===R?2:h<top?3:4];
  const n=Math.round(h/R);
  const extra=labRuns[n]?.zone(x,z,h);
  if(extra)return extra;
  if(z<labBack){
    const cases=labs[n].cases;
    const closest=cases.reduce((a,b)=>Math.hypot(a[1]-x,a[2]-z)<Math.hypot(b[1]-x,b[2]-z)?a:b);
    return decks[n][3+cases.indexOf(closest)];
  }
  if(h===top)return x< -labWall?decks[2][1]:areas[4];
  if(h===R)return x< -labWall?areas[2]:z< -6.412?areas[3]:decks[1][0];
  return areas[x< -labWall?0:1];
}
// The saved position and collision stay on the actual treads. Only the
// eye follows the line through the stair nosings, in both directions.
export const labTread=(H.front-H.back)/H.steps;
export function nearLabSteps(p){
  if(p.room!=='physics')return false;
  const [u,v]=labFloor.local(p.x,p.z);
  return u>labWall+.29&&v>=H.back-.55&&v<=H.front+.55;
}
export function labEyeHeight(p){
  const [u,v]=labFloor.local(p.x,p.z);
  if(u<=labWall+.29||v<=H.back||v>=H.front)return p.elevation;
  const t=(H.front-v)/(H.front-H.back);
  return R*(Math.abs(u-first)<H.width/2?t:2-t);
}
// Every horizontal tread uses the same rise and run as the rendered stair.
// No floor is inferred from x/z alone where two landings overlap.
function stairY(x,z,y){
  if(x>labEdge-.44||z>-.454||z<labBack+.43)return null;
  const {front,back,width,steps}=H;
  if(z>=front)return y<R?0:top;
  if(z<=back)return R;
  const up=Math.abs(x-first)<width/2-.23;
  if(!up&&Math.abs(x-second)>=width/2-.23)return null;
  const t=(up?front-z:z-back)/(front-back);
  return (up?0:R)+R*Math.ceil(t*steps)/steps;
}
export function labAdvance(x,z,y,tx,tz,door){
  const [u,v]=labFloor.local(tx,tz);
  if(!Number.isFinite(u+v+y)||v>.12||u< -labEdge+.42)return null;
  if(v<labNorth+.43){
    const run=labRuns[Math.round(y/R)];
    return run?.walkable(u,v,y)?run.y:null;
  }
  if(v<labBack+.385){
    const n=Math.round(y/R);
    if(n<0||n>=labs.length||Math.abs(y-n*R)>.0001||u>labWall-.428)return null;
    if(v>labBack-.402&&Math.abs(Math.abs(u)-labPort)>.675)return null;
    if(labs[n].cases.some(([,a,b,w,d])=>Math.abs(u-a)<w+.24&&Math.abs(v-b)<d+.24))return null;
    return n*R;
  }
  let h;
  if(u>labWall+.29){
    h=stairY(u,v,y);
    if(h===null)return null;
  }else{
    h=Math.round(y/R)*R;
    if(h<0||h>top||v>-.452&&(h>0||Math.abs(u)>door))return null;
    if(u>labWall-.36){
      if(Math.abs(v-(h===R?H.backGate:H.frontGate))>H.opening-.213)return null;
    }
    if(h===top&&u< -8.91&&v< -2.634&&v> -7.772)return null;
    if(u< -labWall&&v>-.717)return null;
    if(Math.abs(u+labWall)<.367&&!labGates.some(a=>Math.abs(v-a)<jamb-.201))return null;
    if(labPlan.blocked(u,v,.17,h))return null;
  }
  // An actual substep is shorter than one tread. A stationary check
  // must agree exactly with the saved height, even next to a landing.
  if(Math.abs(h-y)>(tx===x&&tz===z?.0001:R/H.steps+.0001))return null;
  return h;
}
export const labWalkable=(x,z,door,y=0)=>labAdvance(x,z,y,x,z,door)!==null;
export const labDevice=p=>labPlan.at(labFloor.locate(p));
// The second-floor monitor lives on the front of the existing console.
const compareBay=labPlan.mounted.find(b=>b.frame.id==='labCompare');
export function comparisonMonitor(visitor){
  const {frame,level}=compareBay;
  if(visitor.room!=='physics'||labDevice(visitor)?.[0]!==frame.id)return null;
  const [x,z]=labFloor.world(...frame.world(0,.196));
  return {x,z,y:level+1.944,yaw:frame.heading+labFloor.heading,scale:1.56*labFloor.scale};
}
const out=[-.342,-3.49,-3.012,.048];
export function labWalk(plan=labPlan){
  const observations=new Map(plan.observations);
  observations.set('回實驗樓出口','穿過正門，或按「出館」回到廣場邊。');
  return labFloor.route({id:'physics',near:p=>p.room==='physics',via:[...plan.via,...stairVia],
    stops:[...plan.stops,['回實驗樓出口',...out]],observations,clearance:.092});
}
const studyStops=labs.map((deck,i)=>deck.cases.map(([name,u,v,,d,,kind])=>
  ['看'+name,u,kind==='wave'?-11.004:kind==='ringLab'?-11.27:v+d+2.168,0,
   kind==='detector'?.1:kind==='ringLab'?.012:-.118,i*R]));
const views=[[[0,-1.05,0],.637,0],[out,.684,0],
  ...[-1,1].flatMap(d=>labGates.map(z=>[[3.061*d,z,-d*halfTurn],1.216,null])),
  ...studyStops.flat().map(([,x,z,yaw,,h],i)=>[[x,z,yaw],[.925,.932,.995,.828,.87,.936][i],h,127]),
  ...labPlan.stops.map(([,x,z,yaw,,h=0],i)=>[[x,z,yaw],[.72,.918,.729,.924,.973,.654][i],h])];
export function labLens(p,aspect){
  const at=labFloor.locate(p);
  let fov=Math.max(72,...labRuns.map(run=>run.lens(at,aspect)));
  for(const [[x,z,yaw],span,h,limit=118] of views){
    if(h!=null&&h!==(p.elevation??0))continue;
    const d=Math.hypot(x-at.x,z-at.z);
    if(d>1.454)continue;
    const w=Math.min(1,(1.454-d)/.876)*Math.max(0,(Math.cos(yaw-at.yaw)-.309)/.691);
    fov=Math.max(fov,72+(Math.min(limit,360*Math.atan(span/aspect)/Math.PI)-72)*w);
  }
  return fov;
}

// Separate room tours leave the seven instrument controls in their
// original order. Walk through either signed opening to tour that floor.
export function galleryTours(){
  return labs.map((deck,i)=>{
    const h=i*R,points=studyStops[i];
    const back=['回'+deck.theme+'主廳',labPort,-9.225,Math.PI,-.07,h];
    return labFloor.route({id:'physics-study-'+i,
      near:p=>p.room==='physics'&&p.z<labBack-.16&&Math.abs((p.elevation||0)-h)<.001,
      via:labPlan.via.filter(p=>p[2]===h),stops:[...points,back],clearance:.065,
      observations:new Map([...points.map(([name],k)=>[name,deck.cases[k][5]]),[back[0],'沿地面色帶回到中央，右側的樓梯連接三層。']])});
  });
}
