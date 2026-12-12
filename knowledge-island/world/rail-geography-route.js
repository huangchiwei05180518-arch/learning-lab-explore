import {railSegments} from './central-rail-geodata.js';

export const origin={x:55100,z:124800};
export const mapScale=.004;
export const mapPoint=([x,z])=>[(x-origin.x)*mapScale,(z-origin.z)*mapScale];

const clamp=(n,low,high)=>Math.max(low,Math.min(high,n));

export function pathAlong(points){
  const legs=points.slice(1).map((b,i)=>({a:points[i],b,length:Math.hypot(b[0]-points[i][0],b[1]-points[i][1])})).filter(step=>step.length>0);
  const length=legs.reduce((sum,leg)=>sum+leg.length,0);
  function at(distance){
    let remaining=clamp(distance,0,length);
    for(const [i,leg] of legs.entries()){
      if(remaining<=leg.length||i===legs.length-1){
        const progress=Math.min(1,remaining/leg.length),[x,z]=leg.a;
        const dx=leg.b[0]-x,dz=leg.b[1]-z;
        return {x:x+dx*progress,z:z+dz*progress,yaw:Math.atan2(-dx,-dz)};
      }
      remaining-=leg.length;
    }
  }
  return {length,at};
}

const trainPaths=railSegments.map(segment=>pathAlong(segment.map(mapPoint)));
const timetable=trainPaths.map((path,i)=>({path,seconds:.95+path.length*.225,dwell:i===trainPaths.length-1?0:.70}));
export const tripDuration=timetable.reduce((total,leg)=>total+leg.seconds+leg.dwell,0);

export function rideAt(seconds){
  let time=clamp(seconds,0,tripDuration);
  for(const [i,{path,seconds:run,dwell}] of timetable.entries()){
    if(time<run){
      const t=time/run;
      const eased=t*t*(3-2*t);
      return {...path.at(path.length*eased),station:i,next:i+1,stopped:false};
    }
    if(time<run+dwell||i===timetable.length-1)return {...path.at(path.length),station:i+1,next:i+1,stopped:true};
    time-=run+dwell;
  }
}
