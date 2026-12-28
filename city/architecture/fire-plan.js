import {turnout,reception,cleanup,refill,alarms,rescue} from './fixtures.js';
// Local scene geometry only. No entries in the shared learning catalogue.
// The three vehicles face +Z. Door jambs, step heights and wheel paths share
// these dimensions in rendering, route previews and pedestrian collision.
import {fire,placedPoint,street} from './sites.js';
import {drillHeight,drillWalk,underHall} from './drill-plan.js';
import {trainingDesk} from './fire-collection.js';
import {contains} from './mall-plan.js';

export const fireSite=fire.footprint;
// A pedestrian below the bridge still belongs to the public footpath.
// Only the upper floor participates in the firehouse tour and sign layer.
export const onDrillDeck=(x,z,y)=>y===drillHeight&&!!fire.upperZones?.some(area=>fire.within(x,z,area));
export const fireStreet=(x,z,y)=>fire.within(x,z,fire.approach)||onDrillDeck(x,z,y);
export const units=[
  {id:'water',name:'水箱車',role:'供水滅火',x:-26.359,z:34.155,scale:.915,door:[-27.59,-25.055]},
  {id:'medical',name:'救護車',role:'緊急救護',x:-29.327,z:34.225,scale:.863,door:[-30.74,-27.92]},
  {id:'ladder',name:'雲梯車',role:'高處救援',x:-32.576,z:34.426,scale:.956,door:[-34,-31.15]}
];
export const bayLabel=unit=>unit.name+' · '+unit.role;
export const insideBay=(x,z)=>x<-24.33&&z>31.54&&z<37.48;
// Local service ports move with the independent water tender.
export const pumpPorts={hose:[1.096,1.525,-.81],inlet:[1.091,1.219,.189],outlet:[1.091,1.219,-.139]};
export const waterPoints=street.water.map(placedPoint);
export const localHydrant=street.water[0].slice(1);
export const turnoutSequence=[
  ...reception.ports,...turnout.ports,['hydrant',localHydrant[0],.474,localHydrant[1]]
];
// Reserved outdoor rendezvous, without starting a game or modifying a lesson.
export const incidentStaging=street.staging.map(placedPoint);
export const fireWalls=[
  [-34.36,-34.16,29.16,37.7],[-20.54,-20.3,29.16,37.7],[-34.36,-20.3,29.16,29.36],
  [-24.53,-20.3,31.3,31.54],[-34.36,-34,37.46,37.7],[-31.15,-30.74,37.46,37.7],
  [-27.92,-27.59,37.46,37.7],[-25.055,-24.89,37.46,37.7],[-23.11,-20.3,37.46,37.7]
];
export const hoseTower=[-31.803,-30.152,30.984,31.495];
const deskX=fire.origin[0]+trainingDesk.x,deskZ=fire.origin[1]+trainingDesk.z;
const halfDesk=trainingDesk.width/2+.005,halfTop=trainingDesk.depth/2+.017;
export const garageObstacles=[cleanup,refill,alarms,hoseTower,rescue,
  [deskX-halfDesk,deskX+halfDesk,deskZ-halfTop-.008,deskZ+halfTop-.008],
  [-24.238,-22.628,31.588,32.037], // bench
  reception,turnout
];
export const upperWalls=[
  [-34.36,-34.16,29.16,37.7],[-27.767,-27.59,29.16,37.7],
  [-34.36,-27.59,29.16,29.366],[-34.36,-27.59,37.49,37.70],
  [-31.091,-30.948,32.345,33.117],[-31.091,-30.948,34.38,37.491]
];
export const upperFixtures=[
  [-34.09,-33.45,32.528,35.215],[-33.098,-32.41,33.148,34.522],
  [-33.98,-31.269,36.751,37.443],
  ...[32.615,34.711,36.68].map(z=>[-29.762,-27.799,z-.449,z+.449]),hoseTower
];

export const trainingStair={top:-33.032,bottom:-28.132,n:29.486,s:30.886,steps:21,level:drillHeight};
const {top,bottom,n,s,steps,level}=trainingStair;
const rise=level/steps,run=(bottom-top)/steps;
const stair=(x,z)=>x>top&&x<=bottom&&z>n+.097&&z<s-.097
  ? Math.min(steps,Math.floor((bottom-x)/run)+1)*rise:null;
const slab=[-34.36,-27.59,29.16,37.7];
export const floorAbove=(x,z)=>drillWalk(fire.gallery,x,z)||contains(x,z,slab)
  &&!contains(x,z,[top+.003,bottom+.12,n-.053,s+.118])
  &&![...upperWalls,...upperFixtures].some(rect=>contains(x,z,rect,.114));

export function fireAdvance(x,z,y,tx,tz){
  if(y===level&&(underHall(fire.gallery,x,z)||underHall(fire.gallery,tx,tz)))
    return floorAbove(tx,tz)?level:null;
  if(!contains(x,z,fireSite,.33)&&!contains(tx,tz,fireSite,.33))return;
  const a=stair(x,z),b=stair(tx,tz);
  if(b!==null){
    if(Math.abs(b-y)>rise+.00001)return null;
    if(a!==null||(!y&&x>bottom)||(y>=level-.001&&x<=top))return b;
    return null;
  }
  if(a!==null){
    if(y<=rise+.0001&&tx>bottom)return 0;
    if(y>=level-.001&&tx<=top&&floorAbove(tx,tz))return level;
    return null;
  }
  if(y>0)return floorAbove(tx,tz)?level:null;
  if(contains(tx,tz,[top,bottom,n-.038,s+.05]))return null;
  return 0;
}
export function fireLevelAt(x,z,y){
  if(y===level&&drillWalk(fire.gallery,x,z))return z>-fire.gallery.front?'訓練塔連橋':fire.gallery.flags;
  if(!contains(x,z,fireSite))return '';
  if(stair(x,z)!==null&&y>0)return '訓練塔樓梯';
  if(y>0)return z<32?'訓練塔':x< -31?'備勤室':'寢室';
  if(x>=-28.132&&x< -27.44&&z<30.91)return '訓練塔樓梯';
  if(x>=-31.429&&x<=-30.576&&z<33.62)return '水帶晾曬區';
  if(z<31.61||x< -24.36&&x> -27.6&&z<31.886)return x<-28.1?'水帶晾曬區':x< -23.01?'清消補給區':'防火教育區';
  return insideBay(x,z)?'車庫':'防災教育室';
}
export const fireFloorValid=(x,z,y)=>y===0?fireAdvance(x,z,0,x,z)===0:Math.abs((stair(x,z)??(floorAbove(x,z)?level:-1))-y)<.00001;

// Drawing frame shared by the rig, parking rectangles, chalk line and exercise.
// Each unscaled section is [half width, rear edge, front edge], in +Z.
export const wheelFrame={rear:1.39,front:1.328,track:.822};
const mirror=[1.165,2.098-.131,2.098+.131];
const body=[[1.105,-2.305,2.385],mirror],longBody=[[1.105,-2.445,2.385],mirror];
export const vehicleSections=u=>u.id==='ladder'?longBody:body;
const parked=new Map(units.map(u=>[u.id,{x:u.x,z:u.z,yaw:0}]));
export const poseOf=u=>parked.get(u.id);
export function vehicleAt(u,x,z,padding=.12,pose=poseOf(u)){
  const dx=x-pose.x,dz=z-pose.z,c=Math.cos(pose.yaw),s=Math.sin(pose.yaw);
  const a=Math.abs(c*dx-s*dz),b=s*dx+c*dz,k=u.scale;
  for(const [half,back,front] of vehicleSections(u)){
    if(a<half*k+padding&&b>back*k-padding&&b<front*k+padding)return true;
  }
  return false;
}
// The shutter is locked out while any oriented body overlaps its threshold.
// Sample along the actual door width, including either end of the sill.
export function doorwayOccupied(bay){
  const [l,r]=bay.door;
  for(let i=0;i<=32;i++){
    if(units.some(u=>vehicleAt(u,l+(r-l)*i/32,37.586,.181)))return true;
  }
  return false;
}
export const rollDoors=new Map(units.map(u=>[u.id,1]));
export function doorAt(x,z,pad=0){
  return units.find(u=>contains(x,z,[...u.door,37.461,37.711],pad));
}
export function fireGround(x,z){
  if(waterPoints.some(([a,b])=>Math.hypot(a-x,b-z)<.344))return false;
  if(fire.shifted)[x,z]=fire.local(x,z);
  if(units.some(u=>vehicleAt(u,x,z)))return false;
  if(!contains(x,z,fireSite,.118))return null;
  const d=doorAt(x,z,.126);
  if(d&&rollDoors.get(d.id)<.783)return false;
  if(fireWalls.some(r=>contains(x,z,r,.116))||garageObstacles.some(r=>contains(x,z,r,.121)))return false;
  return fireAdvance(x,z,0,x,z)===0;
}

// Centreline of a quarter turn out of the apron onto the existing avenue.
// The bend starts beyond the jambs, leaving room for the inside rear corner.
export function pullOut(u,t,direction=1){
  // The reference point follows the rear axle, not the centre of the box.
  const radius=3.33,axle=wheelFrame.rear*u.scale,start=37.79;
  if(t<=0)return {x:u.x,z:u.z+(start+axle-u.z)*(t+1),yaw:0};
  const angle=direction*Math.PI*.5*Math.min(t,1);
  return {x:u.x+direction*(radius*(1-Math.cos(angle))+Math.max(t-1,0)*2.94)+axle*Math.sin(angle),
    z:start+radius*Math.abs(Math.sin(angle))+axle*Math.cos(angle),yaw:angle};
}
