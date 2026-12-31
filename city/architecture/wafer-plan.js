import {entryDepth,waferEquipment} from './wafer-collection.js';
import {waferSteps} from '../wafer-line-model.mjs?v=city-wafer-line-1-probe-compact-1';
import {waferLab as site} from './sites.js';
import {teachingInterior} from './teaching-wing.js';
import {fixture} from './fixtures.js';

const [left,right,n]=site.footprint,c=(left+right)/2,half=Math.PI/2;
// All coordinates are in the same local frame as the doors and benches.
// Visitors may use the west bypass in either direction at all times.
const shoulder=.938,clean=n+entryDepth,outer=n+1.842;
const bypass=[c-2.442,c-1.165],office=[c+1.688,c+3.051];
const lockerBench=[left+.338,left+1.315,outer+.817,clean-.193];
export const vestibule=Object.freeze({
  c,clean,outer,shoulder,bypass,office,lockerBench,
  walls:[
    [left,bypass[0],outer-.069,outer+.069],[bypass[1],c-shoulder,outer-.069,outer+.069],
    [c-shoulder-.092,c-shoulder+.14,outer,clean],
    [c+shoulder-.14,c+shoulder+.092,n,clean],
    [c+shoulder,office[0],clean-.078,clean+.078],[office[1],right,clean-.078,clean+.078],
    [left,bypass[0],clean-.069,clean+.069],[bypass[1],c-shoulder,clean-.069,clean+.069],
    lockerBench
  ]
});
export const inShower=(u,v)=>Math.abs(u-c)<shoulder-.13&&v>outer+.108&&v<clean-.096;
export function waferAreaAt(x,z){
  const [u,v]=site.local(x,z);
  if(teachingInterior(site.extension,u,v))return site.extension.flags;
  if(v>clean||!site.within(x,z,site.enclosure))return '';
  if(inShower(u,v))return '風淋室';
  if(u>c+shoulder)return '良率監控室';
  return v>outer?'參觀通道':'更衣室';
}
export const waferStop=Object.freeze({change:0,air:1,load:2,test:1+waferSteps.length,
  monitor:2+waferSteps.length,desk:3+waferSteps.length});
export const gownRack=fixture('waferGown',[left+.307,0,n+1.095,half],
  [-.605,.605,-.045,.241],{
    // Leave both the header and lower return plate inside the wide camera.
    views:[[0,2.158,0,-.153]],actions:{take:[-.86,.86,.257,2.23]}
  });
// The visitor aisle on the left remains clear, including when a shower
// has been interrupted. Test spans as well as endpoints for running steps.
export function betweenAirDoors(place){
  if(place.room||place.flying||!site.within(place.x,place.z))return false;
  return inShower(...site.local(place.x,place.z));
}
export function closedAirDoor(x,z,tx,tz,controls){
  if(!site.within(tx,tz))return false;
  const [u,v]=site.local(tx,tz),[,w]=site.local(x,z);
  if(Math.abs(u-c)>shoulder+.06)return false;
  const through=h=>Math.min(v,w)<h+.104&&Math.max(v,w)>h-.104;
  const cycling=controls.pending('waferAir');
  return cycling&&through(outer)||(!controls.active('waferAir')||cycling)&&through(clean);
}
// The drawing axes also locate the travelling part.
export const waferStations=Object.freeze(waferSteps.map((step,i)=>{
  const [x,z,side,d,color]=waferEquipment[step.id];
  const yaw=side?side*Math.PI/2:Math.PI;
  const bench=fixture(step.id,[x,0,z,yaw],side?[-.506,.506,-.56,.572]:[-.57,.57,-.49,.492],{
    views:[[0,1.535,0,i?-.137:.063]],ports:{[step.id]:[0,1.183,.29]}
  });
  const [ax,az]=bench.world(0,d);
  return Object.freeze({...step,i:i+1,bench,x,z,ax,az,side,color,bounds:Object.freeze(bench.bounds(bench.footprint))});
}));
export const waferStationById=new Map(waferStations.map(row=>[row.id,row]));
export function waferStationAt(x,z){
  const [u,v]=site.local(x,z);
  return waferStations.find(row=>Math.hypot(u-row.ax,v-row.az)<=.55)?.id||'';
}
export const monitor=fixture('monitor',[right-.337,0,n+2.313,-half],[-.701,.701,-.113,.409],{
  views:[[0,1.799,0,-.056]],actions:{read:[-.751,.751,.462,2.226]}
});
export const staffDesk=fixture('line-desk',[c+2.002,0,n+.85,0],[-.514,.508,-.654,.421],{
  views:[[0,1.43,0,-.103]],ports:{handover:[.117,1.032,.264],dispatch:[-.26,1.322,.031]}
});
export function waferEquipmentBlocked(u,v){
  return v<clean+.19&&(vestibule.walls.some(([a,b,w,h])=>u>a-.103&&u<b+.103&&v>w-.103&&v<h+.103)||
    monitor.within(u,v,monitor.footprint,.108))||
    staffDesk.within(u,v,staffDesk.footprint,.1)||
    waferStations.some(({bench})=>bench.within(u,v,bench.footprint,.083));
}
