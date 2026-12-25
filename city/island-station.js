import {paving,lawn} from './ground-finish.js';
import {stationSite as site,busLine} from './architecture/sites.js';
import {fitInterior,roomAsset} from './architecture/interior-plan.js';
import {fixture} from './architecture/fixtures.js';

const [x,z]=site.position;
export const islandStation=Object.freeze({
  id:'island-station',name:'知識島嶼站',kind:'urban',districtGroup:'地面火車・跨區',x,z,radius:13*site.scale,
  entry:site.pose(site.entrances['island-station']),threshold:site.world(0,4.09),pickHeight:6,
  footprint:site.bounds(site.hall),fallbackPoster:'city/island-station.svg?v=island-transit-1',
  summary:'從波浪屋頂下走進候車大廳。左邊是售票機，沿黃線經驗票口到月台，可搭島內線到體育館站。若想看西側月台，上車後可改方向。轉乘接駁車請往站前的橘色站牌。本站與路線為知識島嶼的教學設計。',
  observations:[]
});

const [gx,gz]=site.world(site.railX+3.015,site.stopZ);
export const sportsStation=Object.freeze({
  id:'island-sports',name:site.stops[2][1],kind:'urban',districtGroup:islandStation.districtGroup,
  x:gx,z:gz,radius:6*site.scale,entry:site.pose(site.entrances['island-sports']),
  threshold:site.world(site.railX+3.015,site.sportsPlatform[2]),pickHeight:3.5,
  footprint:site.bounds(site.sportsPlatform),fallbackPoster:islandStation.fallbackPoster,
  summary:'進站後到黃線旁候車，搭地面火車回知識島嶼站。要去體育館，從月台沿步道走到入口前。',observations:[]
});
export const sportsPillars=[-4.52,-1.921,1.921,4.52].map(d=>[site.railX+4.783,site.stopZ+d]);
export function atSportsStation(x,z){
  return site.within(x,z,site.sportsPlatform)||site.within(x,z,site.northWalk);
}

// A shared plan positions the room's equipment, guide, reach, collision and
// tethers. Reserve bays are empty until they receive a module.
export const stationRooms=[
  {id:'counter',name:'售票服務區',bounds:[-9.28,-2.59,-2.6,3.62],
    via:[[-2.26,2.13],[-5.7,1.824]],
    bays:[['desk',-6.47,.11,-.26,0],['printer',-3.49,.11,.065,0],['west-panel',-8.27,.11,3.19,Math.PI]]},
  {id:'wait',name:'候車區',bounds:[2.93,9.28,-2.6,3.62],
    via:[[2.15,1.68],[4.5,1.61]],
    bays:[['departures',5.966,0,-2.232,0],['east-panel',8.18,.11,3.192,Math.PI]]},
  {id:'check',name:'驗票通道',bounds:[-2.59,2.93,-2.6,3.62],
    via:[[0,-.83],[0,-2.22],[0,-3.77]],
    bays:[['gate',-1.08,.11,-2.19,0],['guide-post',-2.172,.11,-2.09,0]]}
];
export const stationFurniture=roomAsset('./rail-hall.js');
const load=key=>()=>stationFurniture().then(m=>m[key]);
const reach=[-1.32,1.36,.52,2.653],gateBody=[-.193,.193,-.624,.624];
export const stationModules={
  desk:{action:['isleOffice','查月台','看路線圖'],caption:'進站找服務臺',reach,
    body:[-1.91,1.91,-1.73,.48],view:[.39,2.14,.148,-.14],
    ports:{office:[0,1.17,.39],printer:[.86,1.08,.17]},load:load('counter')},
  printer:{action:['isleTicket','列印車票','收好車票'],caption:'在售票機取票',reach,
    body:[-.62,.62,-.44,.445],view:[.018,1.981,.013,-.142],
    ports:{ticket:[0,1.31,.424]},load:load('printer')},
  departures:{action:['isleBoard','查乘車資訊'],caption:'找候車座位',reach:[-3.16,3.16,.676,5.806],
    body:[-2.706,2.706,-.193,.181],view:[0,4.974,0,.147],
    ports:{notice:[0,2.434,.165]},load:load('routeBoard')},
  gate:{action:['isleGate0','刷票看箭頭','重設驗票口'],caption:'到驗票口',reach,
    body:gateBody,view:[.627,1.956,.348,-.29],ports:{'reader-0':[0,1.09,.418]},load:load('reader')}
};
export const stationPlan=fitInterior(stationRooms,stationModules,{lookAt:true});
const frame=id=>stationPlan.mounted.find(m=>m.id===id).frame;
export const ticketDesk=frame('desk'),ticketMachine=frame('printer'),departures=frame('departures');
export const gates=[frame('gate'),...[1.08,2.69].map((u,i)=>fixture('isleGate'+(i+1),[u,.11,-2.19,0],gateBody,{
  ports:{['reader-'+(i+1)]:[0,1.09,.418]}
}))];
export const waitingSeats=[4.57,7.19].map(u=>[u,-.462]);
export const waitingPlants=[3.082,8.758].map(u=>[u,-.589]);
// Match the silhouette from the far side of the square to the wavy timber
// canopy over the entrance. The close view samples this same curve more often.
// The longer eastern fold points back across the square to the bus link.
const east=x=>Math.max(0,1-Math.abs(x-4.7)/6.58);
const end=x=>1-(x/10.34)**2;
export const canopyEdge=x=>4.58+.85*end(x)+2.01*east(x);
export function canopyHeight(x,z=canopyEdge(x)){
  const t=(z+3.632)/(canopyEdge(x)+3.632);
  return 5.23+.72*Math.cos((x+2.3)*.34)+.009*x+(.91+1.08*end(x)+2.43*east(x))*t*t;
}
export const canopyFeet=[[-8.97,3.845],[-4.74,4.03],[4.74,4.03],[8.97,3.845]];
export const platformPosts=[-35.68,-29,-23.56,-17.83,-12.36,-6.92,-3.337,3.33,8.07];
export const outsidePlants=[[-8.46,6.87],[-6.79,11.46],[6.79,11.46],[-7.86,17.93],[7.86,17.93]];
export const squareLights=[[-4.79,9.91],[4.79,9.91],[-5.17,16.06],[5.17,16.06]];
export const stationPanels=[
  [-9.25,-9.05,-2.54,3.52],[9.05,9.25,-2.54,3.52],
  [-9.12,-2.549,3.41,3.62],[2.549,9.12,3.41,3.62],
  [-9.22,-1.16,-2.62,-2.48],[2.73,9.22,-2.62,-2.48]
];
const inside=(u,v,[l,r,n,s],p=0)=>u>=l-p&&u<=r+p&&v>=n-p&&v<=s+p;
const [postX,postZ]=site.link[1];
const solid=[
  [postX-.214,postX+.214,postZ+1.764,postZ+2.188],
  ...stationPanels,...waitingSeats.map(([u,v])=>[u-1.147,u+1.147,v-.394,v+.394]),
  ...waitingPlants.map(([u,v])=>[u-.271,u+.271,v-.271,v+.271]),
  ...canopyFeet.map(([u,v])=>[u-.186,u+.186,v-.182,v+.182]),
  ...platformPosts.map(u=>[u-.122,u+.122,-3.36,-3.09]),
  ...squareLights.map(([u,v])=>[u-.126,u+.126,v-.126,v+.126]),
  ...outsidePlants.map(([u,v])=>[u-1,u+1,v-.816,v+.816]),
  [-34.8,-30.1,-3.69,-3.05],[-36.44,-36.15,-6.27,-3.01],[8.262,8.506,-6.27,-3.01]
];
export const stationIndoorAt=(x,z)=>site.within(x,z,site.hall);
export function stationZoneAt(x,z){
  const [u,v]=site.local(x,z);
  if(atSportsStation(x,z))return '體育館站';
  if(inside(u,v,site.hall))return '候車大廳';
  if(inside(u,v,site.platform,.06))return u< -24?'西側月台':u< -9?'月台通廊':'大廳月台';
  if(inside(u,v,site.square)||inside(u,v,site.zones[4])||busLine.within(x,z,busLine.zones[0]))return '站前廣場';
  return '';
}
// One movable handoff between the hall approach and the shared shopping street.
export const stationPath=[...site.link.map(p=>site.world(...p)),busLine.world(-44.8,43.8),[-40.3,41]];
function paved(x,z,[a,b],[c,d]){
  const dx=c-a,dz=d-b,t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
  return Math.hypot(x-a-t*dx,z-b-t*dz)<=1.62;
}
const onLink=(x,z)=>stationPath.some((end,i)=>i>0&&paved(x,z,stationPath[i-1],end));
// Follow the actual station and shuttle path past the old edge of town.
// The walk camera still checks roof clearance and rejects rail landings.
export function stationFlightArea(x,z){
  return site.distance({x,z})<=2.5||onLink(x,z)||busLine.within(x,z,busLine.zones[0],1.05);
}
export function stationWalkDecision(x,z){
  const [u,v]=site.local(x,z);
  if(atSportsStation(x,z)){
    if(v>site.sportsPlatform[3]-.217||u>site.sportsPlatform[1]-.177)return false;
    return !sportsPillars.some(([a,b])=>Math.hypot(u-a,v-b)<.287);
  }
  // The new track curves north outside the paid area. A person above
  // the concourse cannot cut through the carriage, even when it is away.
  if(inside(u,v,site.zones[0])||inside(u,v,site.spur,.043)||site.arc.some(r=>inside(u,v,r,.034)))return false;
  if(inside(u,v,site.square)||inside(u,v,site.hall)||inside(u,v,site.platform)){
    return !solid.some(rect=>inside(u,v,rect,.147))&&
      !stationPlan.blocked(u,v,.148)&&!gates.some((f,i)=>i&&f.within(u,v,f.footprint,.148));
  }
  // Neither the track bed nor the rear of the waiting shelter is a shortcut.
  if(inside(u,v,site.terminal)&&u<9.46&&v<3.59)return false;
  if(onLink(x,z))return true;
  if(busLine.within(x,z,busLine.zones[0]))return true;
  return null;
}

export function buildStationGround(b,addSurface){
  function slab(c,u,y,v,w,h,d){
    const [x,z]=site.world(u,v);
    b.box(c,x,y,z,w*site.scale,h,d*site.scale,0,site.heading);
  }
  const [l,r,n,f]=site.northWalk;
  slab(paving,(l+r)/2,.039,(n+f)/2,r-l,.113,f-n);
  slab(lawn,(site.railX+9.5)/2,-.177,-12,site.railX-3.8,.231,17);
  slab(lawn,-13,-.115,5.28,51,.19,35);
  slab(paving,0,.041,12.14,22.38,.055,19.09);
  slab(paving,0,.083,4.035,5.03,.047,1.272);
  const [bx0,bz0]=busLine.world(-47.147,46.766);
  b.box(paving,bx0,.041,bz0,8.51*busLine.scale,.055,9.318*busLine.scale,0,busLine.heading);
  b.box(lawn,bx0,-.136,bz0,9.27*busLine.scale,.186,10.269*busLine.scale,0,busLine.heading);
  for(let i=1;i<stationPath.length;i++){
    const [ax,az]=stationPath[i-1],[bx,bz]=stationPath[i];
    const dx=bx-ax,dz=bz-az,L=Math.hypot(dx,dz),X=-dz*1.48/L,Z=dx*1.48/L,Y=.097+i*.002;
    const a=[ax-X,Y,az-Z], c=[ax+X,Y,az+Z],d=[bx-X,Y,bz-Z],e=[bx+X,Y,bz+Z];
    addSurface([...a,...d,...c,...c,...d,...e],paving);
    if(i<stationPath.length-1)b.box(paving,bx,Y-.019,bz,2.964,.039,2.964);
  }
}
