// Landside waiting shelter and route demonstrator on the original harbour walk.
import {harbour,parkedAt} from './architecture/sites.js';
import {fixture} from './architecture/fixtures.js';
import {walkingHeight,eyeHeight} from './terrain.js?v=city-seabed-2';
export const servicePlan=Object.freeze({west:93.10,east:95.43,z:60.3,half:1.84,top:2.91,clearHalf:1.05});
const p=servicePlan,cx=(p.west+p.east)/2;
export const posts=[93.33,95.22].flatMap(x=>[-1.53,1.53].map(dz=>[x,p.z+dz]));
export const benches=[-1.43,1.43].map(dz=>[cx,p.z+dz]);
export const hallPosts=[...posts,[88.97,58.74],[88.97,61.83],[91.83,61.83],[89.027,54.74],[95.433,54.74]];
export const portHall=[88.861,95.731,54.558,61.996];
export const ferryCounter=fixture('ferryCounter',[89.948,.192,56.751,Math.PI/2],[-1.404,1.424,-.835,.412],{
  views:[[-.028,1.681,-.063,-.143]],actions:{ferryTicket:[-1.628,1.527,.42,2.238]},
  ports:{ticket:[0,1.154,.339],call:[-.912,1.12,.123]}
});
export const passageChart=fixture('passageChart',[92.27,.247,54.817,0],[-1.597,1.597,-.148,.159],{
  views:[[.072,2.157,-.031,-.006]],actions:{ferryMap:[-1.276,1.283,.279,2.817]},
  ports:{dispatch:[0,1.586,.168]}
});
export const helm=fixture('helm',[95.103,.194,56.74,-Math.PI/2],[-1.474,1.49,-.271,.661],{
  views:[[.015,1.69,.01,-.154]],actions:{rudder:[-1.598,1.56,.49,1.781]},
  ports:{wheel:[.061,1.155,.503],console:[-.733,1.312,.267]}
});
export const ferryPose={x:117.205,z:55.764,yaw:Math.PI/2,width:4.494,length:10.65};
export const isPortHall=(x,z)=>harbour.within(x,z,portHall,.172);
export function serviceAt(x,z){
  if(harbour.shifted)[x,z]=harbour.local(x,z);
  return x>=p.west&&x<=p.east&&Math.abs(z-p.z)<=1.17;
}
const furniture=[ferryCounter,passageChart,helm];
export function serviceObstacle(x,z){
  if(!harbour.within(x,z,harbour.footprint,.2))return false;
  const [u,v]=harbour.local(x,z);
  if(parkedAt(ferryPose,u,v)&&walkingHeight(x,z)+eyeHeight>-.626)return true;
  return hallPosts.some(([X,Z])=>Math.abs(u-X)<.206&&Math.abs(v-Z)<.204)
    ||benches.some(([X,Z])=>Math.abs(u-X)<.719&&Math.abs(v-Z)<.322)
    ||furniture.some(item=>item.within(u,v,item.footprint,.077))
    ||u>88.814&&u<95.701&&Math.abs(v-54.58)<.166;
}
