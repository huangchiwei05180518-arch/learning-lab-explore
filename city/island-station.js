import {paving,lawn} from './ground-finish.js';
import {stationSite as site,busLine} from './architecture/sites.js';
import {fixture} from './architecture/fixtures.js';

const [x,z]=site.position;
export const islandStation=Object.freeze({
  id:'island-station',name:'知識島嶼站',kind:'urban',districtGroup:'交通展示',x,z,radius:13*site.scale,
  entry:site.pose(site.entrances['island-station']),threshold:site.world(0,4.09),pickHeight:6,
  footprint:site.bounds(site.hall),fallbackPoster:'city/island-station.svg',
  summary:'從波浪屋頂下走進候車大廳。左邊是售票機，沿黃線經驗票口到月台，可搭島內線到西側月台再回來。轉乘接駁車請往站前的橘色站牌。本站與路線為知識島嶼的教學設計。',
  observations:[]
});

// Every fixture supplies both the body and the space to stand at it.
export const ticketDesk=fixture('isleOffice',[-6.47,.11,-.26,0],[-1.91,1.91,-1.73,.48],{
  ports:{office:[0,1.17,.39],printer:[.86,1.08,.17]},views:[[.39,2.14,.148,-.14]]
});
export const ticketMachine=fixture('isleTicket',[-3.49,.11,.065,0],[-.62,.62,-.44,.445],{
  ports:{ticket:[0,1.31,.424]},views:[[.018,1.981,.013,-.142]]
});
export const gates=[-1.08,1.08,2.69].map((u,i)=>fixture('isleGate'+i,[u,.11,-2.19,0],[-.193,.193,-.624,.624],{
  ports:{['reader-'+i]:[0,1.09,.418]},views:[[.627,1.956,.348,-.29]]
}));
export const waitingSeats=[4.57,7.19].map(u=>[u,-.462]);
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
const fixtures=[ticketDesk,ticketMachine,...gates];
const [postX,postZ]=site.link[1];
const solid=[
  [postX-.214,postX+.214,postZ+1.764,postZ+2.188],
  ...stationPanels,...waitingSeats.map(([u,v])=>[u-1.147,u+1.147,v-.394,v+.394]),
  ...canopyFeet.map(([u,v])=>[u-.186,u+.186,v-.182,v+.182]),
  ...platformPosts.map(u=>[u-.122,u+.122,-3.36,-3.09]),
  ...squareLights.map(([u,v])=>[u-.126,u+.126,v-.126,v+.126]),
  ...outsidePlants.map(([u,v])=>[u-1,u+1,v-.816,v+.816]),
  [-34.8,-30.1,-3.69,-3.05],[-36.44,-36.15,-6.27,-3.01],[8.262,8.506,-6.27,-3.01]
];
export const stationIndoorAt=(x,z)=>site.within(x,z,site.hall);
export function stationZoneAt(x,z){
  const [u,v]=site.local(x,z);
  if(inside(u,v,site.hall))return '候車大廳';
  if(inside(u,v,site.platform,.06))return u< -24?'西側月台':u< -9?'月台通廊':'大廳月台';
  if(inside(u,v,site.square)||inside(u,v,site.zones[3])||busLine.within(x,z,busLine.zones[0]))return '站前廣場';
  return '';
}
// One movable handoff between the hall approach and the shared shopping street.
export const stationPath=[...site.link.map(p=>site.world(...p)),busLine.world(-44.8,43.8),[-40.3,41]];
function paved(x,z,[a,b],[c,d]){
  const dx=c-a,dz=d-b,t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
  return Math.hypot(x-a-t*dx,z-b-t*dz)<=1.62;
}
export function stationWalkDecision(x,z){
  const [u,v]=site.local(x,z);
  if(inside(u,v,site.square)||inside(u,v,site.hall)||inside(u,v,site.platform)){
    return !solid.some(rect=>inside(u,v,rect,.147))&&!fixtures.some(f=>f.within(u,v,f.footprint,.148));
  }
  // Neither the track bed nor the rear of the waiting shelter is a shortcut.
  if(inside(u,v,site.footprint)&&u<9.46&&v<3.59)return false;
  if(stationPath.some((end,i)=>i>0&&paved(x,z,stationPath[i-1],end)))return true;
  if(busLine.within(x,z,busLine.zones[0]))return true;
  return null;
}

export function buildStationGround(b,addSurface){
  function slab(c,u,y,v,w,h,d){
    const [x,z]=site.world(u,v);
    b.box(c,x,y,z,w*site.scale,h,d*site.scale,0,site.heading);
  }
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
