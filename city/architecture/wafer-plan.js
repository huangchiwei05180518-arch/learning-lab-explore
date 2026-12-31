import {waferEquipment} from './wafer-collection.js';
import {waferSteps} from '../wafer-line-model.mjs?v=city-wafer-line-1-probe-compact-1';
import {waferLab as site} from './sites.js';
import {fixture} from './fixtures.js';

// The same fixture positions the cabinet, limits the sidewalk collision
// and frames the visitor. The clear span of the door stays unchanged.
export const gownRack=fixture('waferGown',[site.door[1]+.791,0,site.front-.124,Math.PI],
  [-.605,.605,-.045,.241],{
    // Leave both the header and lower return plate inside the wide camera.
    views:[[0,2.158,0,-.153]],actions:{take:[-.86,.86,.257,2.23]}
  });
// The drawing axes also locate the travelling part.
export const waferStations=Object.freeze(waferSteps.map((step,i)=>{
  const [x,z,side,d,color]=waferEquipment[step.id];
  const yaw=side?side*Math.PI/2:Math.PI;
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
