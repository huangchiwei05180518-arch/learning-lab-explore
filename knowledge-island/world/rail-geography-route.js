import {railSegments,railStations} from './central-rail-geodata.js';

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

// The public walking areas are compressed separately from the regional map.
export const walks={taichung:[[-7,11],[-7,3],[2,3],[10,-2],[15,-8]],changhua:[[-2,13],[5,13],[5,6],[3,-2],[7,-11],[4,-19]]};
export const walkingPaths={taichung:pathAlong(walks.taichung),changhua:pathAlong(walks.changhua)};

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

export const steps={
  'taichung-walk':{area:'taichung',name:'舊臺中車站・站前',action:'沿廣場走到臺中車站',note:'沿青綠步道走向現役車站。紅磚舊站和現役臺中車站是兩個不同的入口。'},
  'taichung-platform':{area:'taichung',name:'台鐵臺中車站・月台',action:'搭區間車往彰化',note:'在月台搭乘台鐵山線區間車。列車會依實際站序停靠。'},
  'riding':{area:null,name:'台鐵山線・區間車'},
  'changhua-platform':{area:'changhua',name:'台鐵彰化車站・月台',action:'在彰化車站下車',note:'列車已停妥。下車後沿扇步道前往扇形車庫。'},
  'changhua-walk':{area:'changhua',name:'彰化市・扇步道',action:'沿扇步道走到扇形車庫',note:'沿青綠步道前行。先走出彰化車站，再到扇形車庫的觀察點。'},
  'roundhouse':{area:'changhua',name:'彰化扇形車庫',note:'轉動中央車臺，看同一條進車線如何接到不同庫道。'}
};

export function createJourney(saved){
  const state={stage:'taichung-walk',distance:0,seconds:0};
  if(saved&&Object.hasOwn(steps,saved.stage)&&Number.isFinite(saved.distance)&&Number.isFinite(saved.seconds)){
    state.stage=saved.stage;
    const area=steps[state.stage].area;
    state.distance=area?clamp(saved.distance,0,walkingPaths[area].length):0;
    state.seconds=clamp(saved.seconds,0,tripDuration);
  }
  function walkBy(amount){
    if(!state.stage.endsWith('-walk'))return false;
    const path=walkingPaths[steps[state.stage].area];
    state.distance=clamp(state.distance+amount,0,path.length);
    if(state.distance!==path.length)return false;
    state.stage=state.stage==='taichung-walk'?'taichung-platform':'roundhouse';
    return true;
  }
  function press(){
    if(state.stage==='taichung-platform'){state.stage='riding';state.seconds=0;}
    else if(state.stage==='changhua-platform'){state.stage='changhua-walk';state.distance=0;}
  }
  function rideBy(seconds){
    if(state.stage!=='riding')return;
    state.seconds=Math.min(state.seconds+seconds,tripDuration);
    if(state.seconds===tripDuration){state.stage='changhua-platform';state.distance=0;}
  }
  function currentRide(){
    const position=rideAt(state.seconds);
    return {...position,stationName:railStations[position.station].name,nextName:railStations[position.next].name};
  }
  return {state,walkBy,press,rideBy,currentRide};
}
