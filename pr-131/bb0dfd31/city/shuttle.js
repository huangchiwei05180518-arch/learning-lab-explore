// One fictional short route on the island, independent of real schedules.
import {paving} from './ground-finish.js';
import {busLine as line,parkedAt} from './architecture/sites.js';

export const shuttleStops=line.stops.map(([id,name,u,v,heading,pad])=>{
  const [x,z,yaw]=line.pose([u,v,heading]);
  return Object.freeze({id,name,x,z,yaw,car:Object.freeze(line.world(...pad))});
});
export const curbs=shuttleStops.map(({id,name,x,z})=>({
  id:'shuttle-'+id,name:name+'・公車',x,z,radius:.64*line.scale,entry:line.pose(line.entrances['shuttle-'+id]),
  kind:'urban',districtGroup:'路邊公車・短程接駁',observations:[],fallbackPoster:'city/bus-route.svg',
  summary:'在路邊橘色站牌候車。車站前可轉地面火車，商圈可沿人行道走到捷運市中心站。公車雙向都經過中央廣場。'
}));
const P=shuttleStops;
const [old,plaza,shops]=line.stops.map(p=>p[5]);
const {laneX:x,crossZ:z}=line;
const east=shops[1],bend=east-z,handle=.55228475*bend;
const clamp=q=>Math.min(1,Math.max(0,q));
const blend=t=>{t=clamp(t);return t*t*(3-2*t);};
const north=[x,17.43],dock=[plaza[0],13.522];
// The northbound and southbound legs share exactly the same paved lane.
// A reversible car changes ends on the plaza stop, without a mid-street U-turn.
function curve([a,b],[c,d],[e,f],[g,h],count=18){
  const points=[];
  for(let j=1;j<=count;j++){
    const t=j/count,r=1-t;
    points.push([a*r**3+3*c*t*r*r+3*e*t*t*r+g*t**3,b*r**3+3*d*t*r*r+3*f*t*t*r+h*t**3]);
  }
  return points;
}
const greenway=[[x,z],north,...curve(north,[x,15.7],[dock[0],15.313],dock),plaza];
const west=[x-bend,east],south=[x+bend,east];
const forecourt=[old,...curve(old,[-42.91,old[1]],[-42.328,east],[-38.58,east],24)];
const legs=[
  [...forecourt,west,...curve(west,[west[0]+handle,east],[x,z+handle],[x,z]),...greenway.slice(1)],
  [...greenway].reverse().concat(curve([x,z],[x,z+handle],[south[0]-handle,east],south),[shops])
];
export const shuttleLegs=legs.map(points=>Object.freeze(points.map(p=>Object.freeze(line.world(...p)))));
function lane(points){
  let length=0;
  const spans=points.slice(1).map(([x,z],i)=>{
    const [a,b]=points[i],len=Math.hypot(x-a,z-b);
    const start=length; length+=len;
    return {a,b,start,len,u:(x-a)/len,v:(z-b)/len};
  });
  return {length,spans};
}
const lanes=legs.map(lane);
export const shuttleLength=i=>lanes[i].length*line.scale;
function position(i,d){
  const {spans,length}=lanes[i];
  const t=Math.min(length,Math.max(0,d));
  const s=spans.find(p=>t<=p.start+p.len)||spans.at(-1);
  return [s.a+s.u*(t-s.start),s.b+s.v*(t-s.start)];
}
// Smooth the grade over the three actual curb joints. Wheels are measured
// from the road surface. Body and cabin camera use that exact same elevation.
function height(u,v){
  if(u< -37)return .0545+.0695*blend((-39-u)/2.04);
  if(v>38.2)return .0545+.077*blend((40.25-v)/1.82);
  return .1315+.021*blend((32.73-v)/1.74);
}
function heading(i,d){
  const [a,b]=position(i,d-.273),[c,e]=position(i,d+.273);
  return Math.atan2(a-c,b-e);
}
export const shuttleEnvelope=Object.freeze({halfLength:1.357,halfWidth:.715,floor:.313,height:2.331});
export function shuttlePose(i,d){
  d=Math.max(0,Math.min(shuttleLength(i),d))/line.scale;
  const [u,v]=position(i,d),angle=heading(i,d);
  const prev=heading(i,Math.max(0,d-.17)),next=heading(i,Math.min(lanes[i].length,d+.17));
  const curvature=Math.atan2(Math.sin(next-prev),Math.cos(next-prev))/.34;
  const [x,z,yaw]=line.pose([u,v,angle]);
  return {x,z,yaw,leg:i,y:height(u,v),steer:Math.atan(.801*curvature),u,v,
    body:angle+(i===0?Math.PI:0),travel:i?lanes[0].length-d:d};
}
export function shuttleStopAt(x,z){
  return P.findIndex(s=>Math.hypot(s.x-x,s.z-z)<=.64*line.scale);
}

const stroke=.371,acceleration=.662;
// A single two-ended shuttle, one curb at a time. An empty approach
// follows the same road and door strokes as a passenger trip, without
// moving the caller. Walking away never attaches a passenger to a vehicle.
export function createShuttle(){
  let stop=0,to=1,dir=1,call=-1,phase='',elapsed=0,pose=shuttlePose(0,0),open=1,platform=0;
  const riding=()=>phase==='riding'||phase==='approach',aboard=()=>phase==='riding'||phase==='arrived';
  const next=()=>stop===0?1:stop===2?1:stop+dir;
  function state(x,z){
    if(aboard())return {phase,aboard:true,stop:P[stop].id,to:P[to].id,position:pose,action:riding()?'':'下車'};
    const i=shuttleStopAt(x,z);
    if(i<0)return null;
    if(call>=0)return {phase:'approach',stop:P[i].id,to:P[call].id,action:''};
    if(i!==stop)return {phase:'no-car',stop:P[i].id,action:'候車'};
    return {phase:'ready',stop:P[i].id,to:P[next()].id,alternate:i===1?P[i-dir].id:null,action:'搭接駁車'};
  }
  function start(target){
    dir=Math.sign(target-stop);
    to=stop+dir;
    phase=call>=0?'approach':'riding';
    elapsed=0;
    pose=travelPose(0);
  }
  function travelPose(t){
    const leg=Math.min(stop,to),p=shuttlePose(leg,(dir>0?t:1-t)*shuttleLength(leg));
    // The body stays put at a reversal. Swap the driver's view and lights.
    if(dir<0)p.yaw+=Math.PI;
    return p;
  }
  function action(x,z,alternate=false){
    if(phase==='arrived'){
      stop=to;phase='';
      const {x,z,yaw}=P[stop];
      return {x,z,yaw,pitch:-.119,elevation:0};
    }
    const i=shuttleStopAt(x,z);
    if(phase||i<0||(alternate&&(i!==1||i!==stop)))return false;
    if(i!==stop)call=i;
    start(call>=0?call:alternate?i-dir:next());
    return null;
  }
  function step(dt){
    if(!riding())return false;
    const total=shuttleLength(Math.min(stop,to)),duration=total/7+acceleration;
    const end=duration+stroke*2;
    // Never move with the doors open, even on a slow frame.
    const arrival=duration+stroke;
    const boundary=elapsed<stroke?stroke:elapsed<arrival?arrival:end;
    elapsed=Math.min(boundary,elapsed+dt);
    const t=elapsed>=arrival?1:clamp((elapsed-stroke)/duration),r=acceleration/duration;
    const v=t<r?t*t/(2*r):t>1-r?1-r-(1-t)**2/(2*r):t-r/2;
    pose=travelPose(t===1?1:v/(1-r));
    platform=t===0?stop:t===1?to:-1;
    open=platform<0?0:blend(1-Math.min(elapsed,end-elapsed)/stroke);
    if(elapsed===end){
      if(call<0)phase='arrived';
      else if((stop=to)===call){call=-1;phase='';}
      else start(call);
    }
    return true;
  }
  function blocks(x,z){
    if(aboard())return false;
    const {halfLength,halfWidth}=shuttleEnvelope;
    return parkedAt({x:pose.u,z:pose.v,yaw:pose.body,width:2*halfWidth,length:2*halfLength},
      ...line.local(x,z),.128);
  }
  return {state,action,step,riding,aboard,blocks,get pose(){return pose;},
    get sidewalk(){return P[phase==='arrived'?to:stop];},get platform(){return platform;},
    get open(){return open;},get destination(){return phase?to:next();}};
}
const colors={gold:0xd6963d,ink:0x2d4247,cream:0xf6edcd,glass:0x6d99a0,black:0x32383a};
export const shuttleColors=Object.freeze(colors);
// Simple rounded-cap proxy. Keep the same two-ended profile and the
// open centre aisle when the curb furniture and car have not loaded yet.
export function buildShuttle(b){
  const {ink,cream,black}=colors;
  b.box(ink,0,.258,0,1.279,.108,2.565);
  b.box(0x132c40,0,2.024,0,1.332,.164,2.512);
  b.box(0xfdb43a,0,2.13,0,1.361,.062,2.548);
  b.box(cream,0,2.211,0,1.311,.111,2.488);
  b.box(cream,0,2.275,0,1.144,.062,2.243);
  for(const side of [-1,1]){
    for(const z of [-.847,.847]){
      b.rod(black,side*.536,.236,z,.236,.179,.236,0,0,Math.PI/2);
      b.rod(0x99b2b8,side*.536,.236,z,.139,.19,.139,0,0,Math.PI/2);
      b.box(cream,side*.624,.691,z*.943,.098,.364,.686);
      b.box(0x008889,side*.624,.572,z*.943,.111,.096,.688);
      b.box(ink,side*.635,1.397,z*1.319,.073,1.139,.059);
      b.box(ink,side*.634,1.15,z*.548,.072,1.654,.046);
    }
    b.box(0x008889,side*.607,.305,0,.159,.051,.958);
    b.box(cream,0,.592,side*1.215,1.203,.64,.207);
    b.box(ink,0,.727,side*1.317,1.132,.347,.045);
    b.box(0x008889,0,.363,side*1.269,1.146,.137,.107);
    b.box(ink,0,1.973,side*1.217,1.17,.307,.137);
    for(const x of [-.441,.441]){
      b.box(cream,x,.779,side*1.344,.224,.067,.018);
      b.box(cream,x*1.319,1.42,side*1.184,.083,1.312,.11);
    }
  }
}
export function shuttleNote(state){
 const {phase,stop,to}=state, name=id=>P.find(p=>p.id===id)?.name||'';
 if(phase==='ready')return '教學接駁｜下一站：'+name(to)+'。不是實際營運路線。';
 if(phase==='riding')return (state.interior?'乘車視角':'隨車視角')+'｜前往'+name(to);
 if(phase==='arrived')return '已到'+name(to)+'。可下車回步道。';
 if(phase==='approach')return '接駁公車正開往'+name(to)+'。請在路邊等候。';
 return '點「候車」等接駁公車開到本站。';
}
export function buildShuttleStops(b,draw){
 // The turning apron uses the same outline as the free walk surface.
 const pad=[],apron=line.apron;
 for(let i=0;i<apron.length;i++){
   const [a,b]=apron[i],[c,d]=apron[(i+1)%apron.length];
   for(const [x,z] of [[-43.706,44.21],[a,b],[c,d]])pad.push(x,height(x,z)-.001,z);
 }
 draw(pad,paving);
 // The only missing pieces of pavement are the curved north end and the
 // last metres by the plaza. Leave the shared pedestrian crossing intact.
 const ramp=[],p=greenway.slice(1).concat([[plaza[0],10.259]]);
 for(let i=1;i<p.length;i++){
   const [x,z]=p[i-1],[a,c]=p[i];
   const y=.153,w=1.098;
   ramp.push(x-w,y,z,a-w,y,c,a+w,y,c,x-w,y,z,a+w,y,c,x+w,y,z);
 }
 draw(ramp,paving);
 b.box(paving,-17.168,.099,10.594,3.416,.107,3.045);
 for(const [i,[,,x,z]] of line.stops.entries()){
  const y=[.122,.178,.105][i];
  for(const side of [-1,1]){
   b.box(colors.gold,x+side*.24,y,z,.065,.02,.49);
   b.box(colors.gold,x,y,z+side*.24,.49,.02,.065);
  }
  b.box(colors.cream,x,y,z,.41,.018,.08);
  b.box(colors.cream,x,y,z,.08,.018,.41);
 }
}
