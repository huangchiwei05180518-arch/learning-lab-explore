import {beauty,homeDeck,homeShelves} from './department-plan.js';
import {fashionWing,boutiques,diningWing,kitchens,foodGate} from './annex-plan.js';
import {turnout,reception,radioDesk,cleanup,refill,alarms,rescue,till,cafe,sewingBench,shelfAt,stock} from './fixtures.js';
import {fire,mall as arcade,marketSite,busLine,stationSite,shopTransfer,metroLine,school,library,gym,skyDeck,spaceCentre} from './sites.js';
import {contains,cinemaTurns,pictureFloor} from './mall-plan.js';
import {campTour,campRooms} from '../camp-exhibition.js?v=city-camp-indoors-1';
import {arrivalNote,controlLabel} from './guide-notes.js';
import {drillRoute} from './drill-plan.js';
import {fireAdvance} from './fire-plan.js';
import {metroAdvance} from './metro-plan.js';
import {pierElevation} from '../passenger-pier.js?v=city-passenger-service-1';
import {mallWalkElevation} from '../mall-stairs.js';

// Both user movement and generated paths cross the same oriented floors.
export function indoorFloor(x,z,y,tx,tz){
  const metro=metroAdvance(x,z,y,tx,tz);
  if(metro!==undefined)return metro;
  const deck=pierElevation(x,z,tx,tz);
  if(deck!==undefined)return deck;
  const station=fireAdvance(...fire.local(x,z),y,...fire.local(tx,tz));
  if(station!==undefined)return station;
  return mallWalkElevation(...arcade.local(x,z),y,...arcade.local(tx,tz));
}

// Camera blocking only. The learning catalogue, place IDs and saved position
// continue to belong to the island. A stop is [button, x, z, yaw, pitch, floor].
const half=Math.PI/2;
const steps=[[-2,38.07],[-2,36.62],[-2,33.6],[-2,31.528],[-4,31.528],[-4,32.87],
  [-4,37.13,2.55],[-2.245,37.13,2.55],[-2.245,35.52,2.55],[-2.245,33.41,2.55],[1.17,33.41,2.55],
  [-.514,37.13,2.55],[-1.371,36.021,2.55],[-6.497,37.13,2.55],[-6.497,35.339,2.55],[-8.206,35.339,2.55]];
const gallery=[...cinemaTurns,[-10.924,33.667,2.55],[-10.924,31.398,2.55],[-6.612,31.398,2.55],...steps];
const mall=[[-12,38.363],[-12,37.348],[-12,35.458],[-14.434,35.36],[-12,33.52],[-11.01,33.612],
  [-12,31.35],[-6.65,31.35],[-6.65,37.834],[-8.35,36.21],[-11,36.29],[-10.767,35.01]];
const east=[[8,37.715],[8,35.238],[8,33],[8,31.35],[2.483,31.35],[2.481,33.287],[2.454,37.513],[-2,31.35]];

const mallTurns=new Map();
export const walks=[
  {
    // A direct approach to the driver's seat can otherwise graze the
    // right jamb between two path samples. Keep the aisle open at both ends.
    id:'fire-station',clearance:.012,
    near:({x,z})=>contains(x,z,fire.approach),
    via:[
      [-24,38.22],[-24,37.15],[-24,35.4],[-24,34.45],[-24.858,33.03],[-24.805,31.958],
      [-24.89,36.963],[-26.29,36.959],[-26.29,38.088],[-21,32.148],[-21,33.57],
      [-26.33,39.931],[-32.562,39.931],[-32.55,36.931],[-29.368,36.938],[-29.368,39.995],
      [-30.943,36.921],[-30.958,31.678],[-27.944,36.914],[-27.952,31.797],
      [-33.11,31.703],[-32.461,30.978],[-29.124,31.588],[-27.71,30.224],[-24.844,30.73],[-22.479,30.678],
      [-33.487,30.214,3.78],[-33.481,31.921,3.78],[-32.04,32.037,3.78],[-31.66,33.753,3.78],
      [-31.658,35.632,3.78],[-33.252,35.612,3.78],[-30.314,33.768,3.78],[-30.234,31.86,3.78]
    ],
    stops:[
      ['進門看接報',...reception.views[0]],
      ['看消防裝備',...turnout.views[0]],
      ['到水箱車駕駛座',...fire.views.cab],
      ['看水帶和幫浦',...fire.views.pump],
      ['走到車庫門',...fire.views.roll],
      ['到街上看消防栓',-23.753,39.843,-.572,-.518],
      ['看救護車',...fire.views.medical],
      ['看雲梯車',...fire.views.ladder],
      ['走進雲梯車庫',-33.946,36.841,-.61,.032],
      ['看救援工具',...rescue.views[0]],
      ['回局看清消',...cleanup.views[0]],
      ['看裝備補充',...refill.views[0]],
      ['看宣導用品',...alarms.views[0]],
      ['看水帶晾曬',-30.93,33.411,.023,.298],
      ['到訓練塔樓梯',-27.559,30.161,half,.315],
      ['走上訓練塔',-33.503,30.277,0,.11,3.78],
      ['走進備勤室',-32.139,32.168,2.805,-.286,3.78],
      ['走進寢室',-30.507,33.762,-1.881,-.315,3.78],
      ['下樓回值勤室',...radioDesk.views[0]],
      ['從行人門回街',...fire.views.street]
    ]
  },
  {
    id:'homeware',start:[...arcade.world(-11.211,31.329),2.55],
    near:({x,z,elevation})=>elevation===2.55&&contains(x,z,homeDeck),
    via:[[-6.441,31.358,2.55],...homeShelves.map(h=>[h.x,31.357,2.55])],
    observations:new Map([
      ['瓷器茶具','壺嘴、壺把和上蓋各有什麼用途？'],
      ['琺瑯廚具','深鍋能煮湯，淺鍋方便翻動食物。'],
      ['家用織品','捲放的毛巾和疊起的桌布摸起來會一樣嗎？'],
      ['回電梯迴廊','轉身就能搭電梯，沿原路可以走到二樓影城。']
    ]),
    stops:[...homeShelves.map(h=>[h.name,h.x,31.548,0,-.113,2.55]),
      ['回電梯迴廊',-10.953,32.902,half,-.063,2.55]]
  },
  {
    id:'beauty',clearance:.087,start:[...arcade.world(-.594,34.455),0],
    near:({x,z,elevation})=>!elevation&&contains(x,z,beauty),
    via:[[-.211,34.147],[-.986,34.003],[-2.015,34.223],[-2.015,31.165]],
    observations:new Map([
      ['看香氛瓶','試著找出圓肩和方肩的香氛瓶。'],
      ['看珠寶櫃','光線穿過前面的玻璃，照亮深色襯布上的墜飾。'],
      ['回商場中庭','沿拼花走廊可以往書店、服飾店和美食街。']
    ]),
    stops:[['看香氛瓶',-.21,34.763,-.152,-.062],
      ['看珠寶櫃',-.599,34.012,-half,-.074],
      ['回商場中庭',-2.021,31.081,-half,.164]]
  },
  {
    id:'cinema',
    near:({x,z,elevation})=>pictureFloor(x,z,elevation)||(x>=-5.64&&x<1.7&&z>29.968&&z<arcade.approach[3])||
      (elevation===2.55&&x> -11.068&&x< -5.64&&z>=34.74&&z<37.897),
    via:gallery,
    stops:[
      ['去售票櫃台',...till.views[0],2.55],
      ['看爆米花機',...till.views[1],2.55],
      ['穿過影城大廳',-6.461,35.393,Math.PI,.077,2.55],
      ['走到影廳門口',-2.257,37.136,-.265,-.094,2.55],
      ['走進放映室',-.702,36.713,-Math.PI/2,-.368,2.55],
      ['進影廳觀影',-2.218,35.949,-.509,-.124,2.55],
      ['下樓回商場',-1.369,30.166,2.697,.088]
    ]
  },
  {
    id:'mall-balcony',
    near:({x,z,elevation})=>elevation===2.55&&x< -5.64&&x> -16.4&&z<38&&z>29.968,
    via:gallery,
    stops:[['俯瞰中庭',-12.483,31.517,-2.926,-.323,2.55],['走到影城',-2.257,37.136,-.265,-.094,2.55]]
  },
  {
    id:'shopping-centre',
    near:({x,z})=>x>=-16.4&&x< -5.64&&z>29.968&&z<arcade.approach[3],
    via:mall,
    stops:[['走進中庭',...arcade.views.atrium],['到書架選書',...stock[0].view],
      ['找電梯',-12.479,33.91,-1.443,.073],['走進電梯',-8.958,33.635,half,-.082],
      ['回到中庭',...arcade.views.atriumReturn]]
  },
  {
    id:'food-street',start:[...arcade.world(8.4,29.24),0],
    near:({x,z,elevation})=>!elevation&&contains(x,z,diningWing),
    via:[[(foodGate[0]+foodGate[1])/2,29.48],[8.416,27.072],[8.416,24.623],[8.416,31.132]],
    observations:new Map([
      ['日本壽司','找海苔卷和握壽司，看看外層有何不同。'],
      ['義大利披薩','找出烤窯前兩張薄餅的切線和配料。'],
      ['墨西哥玉米餅','玉米餅折起來包住了哪些餡料？'],
      ['印度咖哩','三口銅鍋裡的咖哩各是什麼顏色？'],
      ['回鐘下用餐','座位靠牆，讓出中間的走道。']
    ]),
    stops:[...kitchens.map(k=>[k.name,k.x+k.side*1.418,k.z,k.side*half,-.058]),
      ['回鐘下用餐',7.659,31.142,-half,.175]]
  },
  {
    id:'fashion-street',start:[...arcade.world(3.2,29.12),0],
    near:({x,z,elevation})=>!elevation&&contains(x,z,fashionWing),
    via:[[3.2,31.08],[3.2,29.27],...boutiques.map(b=>[3.2,b.z]),[3.2,24.64]],
    observations:new Map([
      ['看運動外套','看衣袖和鬆緊腰帶的配色。'],
      ['看禮服裙襬','下襬的褶線和菱形櫥窗有什麼不同？'],
      ['看棉麻衫','比較短袖襯衫的翻領和直筒長褲。'],
      ['回到拼花中庭','八角星的正上方是玻璃穹頂。']
    ]),
    stops:[['看運動外套',3.623,boutiques[1].z,half,-.036],
      ['看禮服裙襬',2.806,boutiques[2].z,-half,-.036],
      ['看棉麻衫',3.623,boutiques[0].z,half,-.036],
      ['回到拼花中庭',3.174,31.087,Math.PI,.273]]
  },
  {
    id:'clothing-shop',
    near:({x,z,elevation=0})=>elevation===0&&((x>=4.7&&x<11.32&&z>29.968&&z<arcade.approach[3])||
      contains(x,z,arcade.shopLanding)),
    via:east,
    freeStep(p,step){
      const q=arcade.locate(p);
      if(contains(q.x,q.z,arcade.shopLanding))return 0;
      if(shelfAt(q))return 1;
      if(sewingBench.reach('stitch',q.x,q.z))return 2;
      return step;
    },
    stops:[['進店看衣架',8.658,34.827,1.511,-.129],['看縫紉機',...sewingBench.views[0]],
      ['沿走廊喝咖啡',...cafe.views[0]]]
  },
  {
    id:'cafe',
    near:({x,z})=>x>=1.7&&x<4.7&&z>29.968&&z<38.367,
    via:east,
    stops:[['靠近咖啡機',...cafe.views[1]],['沿走廊看電影',-1.369,30.166,2.697,.088]]
  }
].map(w=>{
  if(w.id==='fire-station')return drillRoute(fire,w);
  const route=arcade.route(w);
  for(const point of route.via)mallTurns.set(point.join(','),point);
  return route;
});
if(campRooms.length)walks.push(campTour);
// Reverse walking reuses the same door, turn points and collision rules.
export function mallExit(id){
  const door=arcade.entrances[id];
  if(!door)return;
  const via=Array.from(mallTurns.values());
  const label=id==='clothing-shop'?'走回服飾店門口':id==='cinema'?'走回影城入口':'回商場正門';
  return {id:'mall-return',via,stops:[[label,...arcade.pose(door)]]};
}
export const toMarket={id:'marketWalk',via:[arcade.world(8,38.355),marketSite.world(11.881,38.382)],
  stops:[['沿街去市場',...marketSite.pose(marketSite.entrances.market)]]};

// The station entrance offers a direct transfer, independent of the hall tour.
const stationCurb=busLine.pose(busLine.entrances['shuttle-old']);
export const toShuttle={
  id:'station-transfer',via:[...stationSite.link.map(p=>stationSite.world(...p)),busLine.world(-51.31,43.836)],
  clearance:.058,stops:[['往接駁站',...stationCurb]]
};
const transfers=shopTransfer.map(([x,z],i)=>({
  id:'shopping-transfer',transfer:true,x,z,clearance:.06,via:[],
  stops:[[i?'步行轉公車':'步行轉捷運',...shopTransfer[1-i]]]
}));
// Visitors at the station curb may follow the service tour with F, or
// select the rail-side walkway with E and follow it with F. Both end on the public forecourt.
const [curbX,curbZ]=stationCurb;
transfers.push({
  id:'rail-transfer',transfer:true,x:curbX,z:curbZ,clearance:toShuttle.clearance,
  via:toShuttle.via.slice().reverse(),
  stops:[['步行轉火車',...stationSite.pose(stationSite.entrances['island-station'])]]
});
// E selects another public door. F walks the selected path or the default local tour.
// Follow the paving through the plaza, keeping clear of the outdoor A/B
// shelves. The map can retrace each leg without taking another map arrival.
const schoolTurn=school.world(0,-10.95),libraryTurn=library.world(-5.809,-5.75);
const westTurn=[-15.032,10.93],gymTurn=[-16.225,gym.position[1]];
const campusLoop=[
  [metroLine,'metro-campus','步行回校園站',[schoolTurn]],
  [school,'school','步行到學校',[schoolTurn,libraryTurn,library.world(-5.745,-3.666)]],
  [library,'library','步行到圖書館',[library.world(-5.745,-3.666),libraryTurn,westTurn,[westTurn[0],3.24],[-16.225,.39],gymTurn]],
  [gym,'sports','步行到體育館',[[stationSite.world(...stationSite.entrances['island-sports'])[0],gym.position[1]]]],
  [stationSite,'island-sports','步行回體育館站']
];
for(let i=0;i<campusLoop.length-1;i++){
  const turns=campusLoop[i][3];
  for(const back of [false,true]){
    const [site,id]=campusLoop[back?i+1:i],[dest,target,label]=campusLoop[back?i:i+1];
    const [x,z]=site.world(...site.entrances[id]);
    transfers.push({id:id+'-footpath',x,z,back,via:back?[...turns].reverse():turns,ordered:true,
      transfer:true,links:[site,dest],clearance:.066,stops:[[label,...dest.pose(dest.entrances[target])]]});
  }
}
// A side trip, without taking over the existing E route to the gym.
const libraryDoor=library.pose(library.entrances.library),deckDoor=skyDeck.pose(skyDeck.entrances.observatory);
const {axis:spine,bend}=skyDeck.walkway;
const via=[library.world(-5.745,-3.666),libraryTurn,[spine,libraryTurn[1]],[spine,bend],[deckDoor[0],bend]];
const deckPaths=[libraryDoor,deckDoor].map(([x,z],i)=>({
  id:'meridian-walk',transfer:true,ordered:true,links:[library,skyDeck],clearance:.066,x,z,
  via:i?[...via].reverse():via,stops:[i?['步行回圖書館',...libraryDoor]:['步行到觀月台',...deckDoor]]
}));
// Bypass the telescope pier on the south; run the identical bends in
// reverse. The library route and the original E at the eyepiece stay put.
const portDoor=spaceCentre.pose(spaceCentre.entrances.spaceport);
const bends=[[-4.55,0],[-1.484,0],[.595,1.464],[2.824,1.437],[4.49,0]].map(p=>skyDeck.world(...p));
const eastGate=skyDeck.world(4.47,0);
const portPaths=[deckDoor,portDoor,eastGate].map(([x,z],i)=>({
  id:'port-walk',transfer:true,ordered:true,links:[skyDeck,spaceCentre],clearance:.066,x,z,
  via:i===2?[]:i?[...bends].reverse():bends,
  stops:[i===1?['步行回觀月台',...deckDoor]:['步行到太空中心',...portDoor]]
}));
transfers.push(portPaths[2]);
export function interchange(place,back=false,local){
  if(place.mode!=='walk'||place.room||place.flying||place.elevation!==0)return null;
  const atEntrance=p=>Math.hypot(place.x-p.x,place.z-p.z)<.63;
  if(back==='port'){
    const gate=portPaths.find(atEntrance);
    if(gate)return gate;
    // Resume from the telescope, hall or lift, using only the current
    // district's loaded waypoints. Never import a whole building for a path.
    const i=local?.id==='observatory'?0:local?.id==='spaceport'?1:-1;
    if(i<0)return null;
    const start=portPaths[i];
    return {...start,ordered:false,via:[...local.via,[start.x,start.z],...start.via]};
  }
  return back==='sky'?deckPaths.find(atEntrance):transfers.find(p=>!!p.back===back&&atEntrance(p));
}
const angle=a=>Math.atan2(Math.sin(a),Math.cos(a));
const length=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);

// Reuse actual walking rules for both path selection and every movement.
// This also lets a visitor leave the path, turn around, and join it again.
export function pathTo(place,walk,stop,advance){
  const from=[place.x,place.z,place.elevation];
  const end=[stop[1],stop[2],stop[5]||0];
  const points=[from,end,...walk.via];
  // A guide can reserve a clear lane around a working area without
  // making that floor impassable to visitors exploring on foot.
  const onLane=walk.guideLane?.(from,end);
  function clear(a,b){
    let [x,z,y=0]=a;
    const distance=length(a,b),n=Math.max(1,Math.ceil(distance/.083));
    const margin=walk.clearance||0;
    const dx=(b[1]-a[1])*margin/(distance||1),dz=(a[0]-b[0])*margin/(distance||1);
    for(let i=1;i<=n;i++){
      const tx=a[0]+(b[0]-a[0])*i/n,tz=a[1]+(b[1]-a[1])*i/n;
      y=advance(x,z,y,tx,tz);
      if(y===null||onLane&&!onLane(tx,tz,y))return false;
      // A diagonal can graze the corner of a machine between samples.
      // Leave room on both sides, tapering at a user-chosen start point.
      if(margin){
        const f=Math.min(1,distance*i/n/(2*margin));
        if(advance(tx,tz,y,tx+dx*f,tz+dz*f)===null||advance(tx,tz,y,tx-dx*f,tz-dz*f)===null)return false;
      }
      x=tx;z=tz;
    }
    return Math.abs(y-(b[2]||0))<.001;
  }
  if(walk.ordered){
    const road=[...walk.via,end];
    if(road.every((at,i)=>clear(i?road[i-1]:from,at)))return road;
  }
  if(clear(from,end))return [end];
  // Optimise distance, not the number of corners. A broad room can otherwise
  // make a route double back through several adjacent bays.
  const previous=new Map(),distance=new Map([[from,0]]),open=new Set([from]);
  const score=p=>distance.get(p)+length(p,end);
  while(open.size){
    let p;
    for(const candidate of open)if(!p||score(candidate)<score(p))p=candidate;
    open.delete(p);
    if(p===end){
      const result=[];
      for(let v=p;v!==from;v=previous.get(v))result.unshift(v);
      return result;
    }
    for(const q of points){
      const cost=distance.get(p)+length(p,q)+.121;
      if(cost>=(distance.get(q)??Infinity)||!clear(p,q))continue;
      distance.set(q,cost);previous.set(q,p);open.add(q);
    }
  }
  return [];
}

// Follow the walking path with the eyes, keeping the body on the tested
// straight segments. At a bend look around it before reaching the corner.
// In a narrow doorway let the view catch up before stepping into the room.
const interiorTurns=new Set(['fire-station','police-station','shopping-centre','mall-balcony','cinema','mall-return','clothing-shop','cafe',
  'food-street','fashion-street','beauty','homeware','sports','museum','aviation-terminal','air-collection','island-station',
  'hospital','clinical','door-return','box-office','market','marketWalk','camp-tour','camp-shift','wafer-hall',
  'school','library','school-footpath','library-footpath','metro-campus-footpath','sports-footpath','island-sports-footpath']);
function corridorView(place,route,goal,d,dx,dz){
  const [x,z,y=0]=route[0],next=route[1];
  const ahead=Math.atan2(-dx,-dz);
  const after=next?Math.atan2(x-next[0],z-next[1]):goal[3];
  const reach=next?1.85:1.24;
  const t=Math.max(0,1-d/reach),ease=t*t*(3-2*t);
  const facing=d<.001?after:ahead+angle(after-ahead)*ease*(next ? .72 : 1);
  const lag=Math.abs(angle(facing-place.yaw));
  const pace=Math.min(1,Math.max(0,(1.12-lag)/.73));
  // Use the run to the next landing rather than a single stair riser.
  const climb=y-place.elevation;
  const slope=Math.atan2(climb,Math.max(1,d))*(climb<0 ? .82 : .62);
  return {facing,pace,pitch:next?slope:slope+(goal[4]-slope)*ease};
}

export const guideSpeed=2.72;
export function createVisit(place,button,advance,local){
  let walk,step=0,route=null,blocked=false,lesson=null,arrival=null,guided=false;
  let progress,total,travelled,previous,remaining;
  // Enter from the landing. On the way back, offer the street view before
  // the next circuit. Retain stop 0 for direct links and saved lessons.
  const firstStep=w=>w?.id==='hospital'||w?.id==='passenger-pier'?1:0;
  function followingStep(){
    const last=walk.stops.length-1;
    if(step===last)return firstStep(walk);
    if(firstStep(walk)){
      if(step===last-1)return 0;
      if(step===0)return last;
    }
    return step+1;
  }
  // A new gallery bay should inherit the turn and frame limits of its
  // building without registering every collection route a second time.
  const corridor=()=>!!place.room||interiorTurns.has(walk.id);
  // Keep the two observations and their original lookup keys. Name the
  // destination on both buttons, including the first one at street level.
  function gateStep(){
    return walk?.id==='metro-campus'&&step<2?step+1:0;
  }
  function nextLabel(){
    // A visitor can turn toward a different building without leaving
    // the approach. Name the actual target, keeping stop / feedback keys.
    if(!step){
      if(walk.id==='fire-station')return '進消防局看接報';
      if(walk.id==='police-station')return '進警察局取號';
      if(walk.id==='cinema'&&place.elevation<2.55)return '上二樓去售票台';
      if(walk.id==='shopping-centre')return '進購物中心中庭';
    }
    const door=walk.entranceLabel?.(place,step);
    if(door)return door;
    const gate=gateStep();
    return gate?'下樓進月台 '+gate+'/2':walk.stops[step][0];
  }
  // A completed stop can hand off directly to another guide (e.g. the
  // corridor). Keep only the caption and position, never a district object.
  function feedback(){
    // In a working room the panel explains what a visitor has walked up to,
    // with or without the guide. Nothing is written on large boards.
    if(!arrival)return walk?.closeUp&&!route&&!place.room&&!place.flying?arrivalNote(walk.closeUp(place),walk):'';
    const {x,z,y,note}=arrival;
    if(place.mode!=='walk'||place.flying||Math.hypot(place.x-x,place.z-z,place.elevation-y)>.79){
      arrival=null;return '';
    }
    return note;
  }
  function sync(enabled=true){
    const next=enabled&&place.mode==='walk'&&!place.flying?(route||remaining)?walk:(local?.(place)||(!place.room&&walks.find(w=>w.near(place)))):null;
    if(walk!==next){
      // Cancel a short counter exercise where it started, then continue
      // the original tour. Do not restore a step after leaving that desk.
      const back=previous;
      previous=walk&&next?.rememberSource?
        {walk,step,guided,x:place.x,z:place.z,h:place.elevation}:null;
      walk=next;remaining=route=null;lesson=null;step=firstStep(walk);blocked=false;guided=false;
      if(walk?.id==='cinema'&&place.elevation===2.55){
        const [x]=arcade.local(place.x,place.z);
        if(x> -2.94)step=4;
      }
      if(back&&back.walk===next&&back.h===place.elevation&&Math.hypot(back.x-place.x,back.z-place.z)<.21){
        step=back.step;guided=back.guided;
      }
    }
    if(walk?.freeStep&&!route&&!remaining&&!blocked)step=walk.freeStep(place,step,guided);
    if(!button)return;
    button.hidden=!walk;
    if(!walk)return;
    const copy=route?'停下來':blocked?'靠近走道再試':nextLabel();
    controlLabel(button,copy,route||blocked?'':'下一步','F');
  }
  function cancel(){
    if(route||remaining||blocked){remaining=route=null;lesson=null;blocked=false;sync();}
  }
  function start(approach){
    if(approach){walk=approach;step=firstStep(walk);remaining=route=null;lesson=null;blocked=false;}
    if(!walk)return;
    // F pauses an ordinary walk in place. A district boundary may have
    // no tour of its own. Keep just the unused waypoints and progress,
    // never re-enter the original route at the first corner.
    if(route){
      if(lesson){cancel();return;}
      remaining=route;route=null;sync();return;
    }
    if(remaining){route=remaining;remaining=null;sync();return;}
    arrival=null;
    const nodes=pathTo(place,walk,walk.stops[step],advance);
    blocked=!nodes.length;
    route=blocked?null:nodes;
    if(route){
      guided=true;
      const first=[place.x,place.z];
      total=route.reduce((sum,node,i)=>sum+length(i?route[i-1]:first,node),0);
      travelled=0;
      progress={label:walk.stops[step][0],percent:0};
    }
    sync();
  }
  // An in-place exhibit can request an existing stop. Keep collision,
  // arrival angles and cancellation identical to the walking guide.
  function toStation(id,index,arrive,waypoint=false){
    // An explicitly chosen passport stop follows the very same legs and
    // cancellation rules. Do not redefine the lesson's stop ordering.
    const target=waypoint?index:walk?.lessonStops?.[index];
    if(route||walk?.id!==id||!Number.isInteger(target)||!walk.stops[target])return false;
    remaining=null;step=target;start();
    if(route)lesson={id,arrive};
    return !!route;
  }
  function update(dt){
    if(!route)return;
    const [x,z]=route[0],dx=x-place.x,dz=z-place.z;
    const goal=walk.stops[step],d=Math.hypot(dx,dz);
    const last=route.length===1;
    // Slow down on steps. Never skip an individual stair tread on a slow device.
    const speed=walk.id!=='passenger-pier'&&place.elevation>0&&place.elevation!==(walk.id==='fire-station'?3.78:2.55)?1.82:guideSpeed;
    const view=corridor()?corridorView(place,route,goal,d,dx,dz):null;
    const f=d<.0001?1:Math.min(1,speed*(view?.pace??1)*dt/d);
    const tx=place.x+dx*f,tz=place.z+dz*f;
    const h=advance(place.x,place.z,place.elevation,tx,tz);
    if(h===null){route=null;lesson=null;blocked=true;sync();return;}
    const facing=view?view.facing:last&&d<1.33?goal[3]:Math.atan2(-dx,-dz);
    const pitch=view?view.pitch:last&&d<1.33?goal[4]:Math.atan2(h-place.elevation,Math.max(h<0?.018:.24,d*f))*(h<0?.75:.53);
    const turn=angle(facing-place.yaw),limit=dt*(view?1.93:2.96);
    place.yaw+=Math.max(-limit,Math.min(limit,turn*Math.min(1,dt*9)));
    place.pitch+=(pitch-place.pitch)*Math.min(1,dt*(view?4.8:7));
    Object.assign(place,{x:tx,z:tz,elevation:h});
    // Measure accepted movement around corners, including slower stairs.
    // While turning at the last waypoint keep the stop button available.
    travelled+=d*f;
    progress.percent=total>.001?Math.min(99,Math.floor(travelled/total*100)):99;
    if(f===1&&(!last||Math.abs(turn)<.014&&Math.abs(pitch-place.pitch)<.008)){
      route.shift();
      if(!route.length){
        route=null;place.yaw=goal[3];place.pitch=goal[4];
        arrival={x,z,y:h,note:arrivalNote(goal[0],walk)};
        step=followingStep();
        const done=lesson;lesson=null;sync();done?.arrive?.();
      }
    }
  }
  return {sync,cancel,start,toStation,update,feedback,get waypoint(){return route?.[0];},get held(){return remaining?walk:null;},get progress(){return route?progress:null;},
    // Read the next stop's floor, even if the visitor turns to use a machine.
    get toStreet(){return !!walk&&!blocked&&place.elevation<0&&(walk.stops[step][5]??0)===0;},
    get gate(){return gateStep();},get links(){return route&&walk?.links;},clearFeedback(){arrival=null;},get connection(){return route&&walk?.transfer?walk.stops[0][0]:'';},
    get travelling(){return lesson?.id;},get moving(){return !!route;},get corridor(){return !!route&&corridor();}};
}
