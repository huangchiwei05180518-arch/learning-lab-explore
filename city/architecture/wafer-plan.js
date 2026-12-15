import {waferSteps} from '../wafer-line-model.mjs?v=city-wafer-line-1-probe-compact-1';
import {waferLab as site} from './sites.js';
import {fixture} from './fixtures.js';

// Keep the eight landing marks and the machine centres used by the
// standalone experiment. The drawing axes also locate the travelling part.
const mounts=[
  [-10.74,46.20,1,1.19,0x527f9e],
  [-10.74,47.48,1,1.19,0x8777ae],
  [-8,48.66,0,1.21,0x477f9a],
  [-10.74,48.77,1,1.19,0xb1764d],
  [-10.74,50.02,1,1.19,0x418e80],
  [-5.27,50.02,-1,1.21,0x9f844b],
  [-5.27,48.72,-1,1.21,0x557e77],
  [-5.27,47.39,-1,1.21,0x5a7094]
];
export const waferStations=Object.freeze(mounts.map(([x,z,side,d,color],i)=>{
  const step=waferSteps[i],yaw=side?side*Math.PI/2:Math.PI;
  const bench=fixture(step.id,[x,0,z,yaw],side?[-.506,.506,-.56,.572]:[-.57,.57,-.49,.492],{
    views:[[0,1.535,0,-.137]],ports:{[step.id]:[0,1.183,.29]}
  });
  const [ax,az]=bench.world(0,d);
  return Object.freeze({...step,i:i+1,bench,x,z,ax,az,side,color,bounds:Object.freeze(bench.bounds(bench.footprint))});
}));
export const waferStationById=new Map(waferStations.map(row=>[row.id,row]));
export function waferStationAt(x,z){
  const [u,v]=site.local(x,z);
  return waferStations.find(row=>Math.hypot(u-row.ax,v-row.az)<=.55)?.id||'';
}
export const staffDesk=fixture('line-desk',[-5.223,0,46.175,-Math.PI/2],[-.514,.508,-.654,.421],{
  views:[[0,1.43,0,-.103]],ports:{handover:[.117,1.032,.264],dispatch:[-.26,1.322,.031]}
});
export function waferEquipmentBlocked(u,v){
  return staffDesk.within(u,v,staffDesk.footprint,.1)||
    waferStations.some(({bench})=>bench.within(u,v,bench.footprint,.083));
}
