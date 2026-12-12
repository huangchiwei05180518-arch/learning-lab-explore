// One fictional teaching trip; no out-of-service movements or real schedule.
export const shuttleStops=[
 {id:'old',name:'舊站前',x:-45.90,z:44.05,yaw:0,car:[-45.8,45.05]},
 {id:'plaza',name:'中央廣場',x:-18.15,z:11.22,yaw:-Math.PI/2,car:[-19.82,11.96]},
 {id:'shops',name:'商圈',x:-10.45,z:43.55,yaw:0,car:[-10.45,42.25]}
].map(Object.freeze);
const P=shuttleStops;
export const shuttleLegs=[
 [P[0].car,[-45.12,44.42],[-44.60,44.06],[-43.95,43.96],[-42.25,43.25],[-41.05,42.55],[-39.7,42.25],[-20.8,42.25],[-20.08,42.03],[-19.73,41.54],[-19.62,40.90],P[1].car],
 [P[1].car,[-19.62,40.90],[-19.51,41.54],[-19.16,42.03],[-18.44,42.25],P[2].car]
].map(p=>Object.freeze(p.map(Object.freeze)));
const length=Math.hypot;
const lanes=shuttleLegs.map(points=>points.slice(1).map(([x,z],i)=>{
  const [a,b]=points[i],len=length(x-a,z-b);
  return {a,b,x,z,len,u:(x-a)/len,v:(z-b)/len};
}));
const totals=lanes.map(a=>a.reduce((total,s)=>total+s.len,0));
export const shuttleLength=i=>totals[i];
// Heights measured on the original rendering meshes. Ease over short old
// paving joints rather than allowing the little display vehicle to sink.
const profile=[
 [[0,.105],[1.2,-.01],[1.55,.105],[6.95,.0545],[29.25,.0875],[31.10,-.005],[47.30,.145],[49.80,-.005],[52.55,.03]],
 [[0,.03],[4.05,-.005],[6.80,.145],[9.30,-.005],[25.55,.0875],[27.40,.0545]]
];
function height(i,t){
 const list=profile[i];let y=list[0][1];
 for(const [d,n] of list.slice(1)){
  if(t<d-.17)break;
  if(t<d+.17)return y+(n-y)*(t-d+.17)/.34;
  y=n;
 }
 return y;
}
export const shuttleEnvelope=Object.freeze({halfLength:.73,halfWidth:.40,floor:.18,height:1.48});
export function shuttlePose(i,d){
  const lane=lanes[i];let s=lane[0],segment=0; d=Math.max(0,Math.min(totals[i],d));const y=height(i,d);
  for(;segment<lane.length-1&&d>lane[segment].len;segment++)d-=lane[segment].len;
  s=lane[segment];
  // Blend tangents near the polyline turns without changing the frozen path.
  const yaw=q=>Math.atan2(-q.u,-q.v);
  const difference=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
  let turn=yaw(s),near=Math.min(.31,s.len*.45);
  if(segment>0&&d<near)turn+=difference(yaw(lane[segment-1]),turn)*(.5-.5*d/near);
  if(segment+1<lane.length&&s.len-d<near)turn+=difference(yaw(lane[segment+1]),turn)*(.5-.5*(s.len-d)/near);
  return {x:s.a+s.u*d,z:s.b+s.v*d,yaw:turn,y};
}
export function shuttleStopAt(x,z){
  return P.findIndex(s=>length(s.x-x,s.z-z)<=.64);
}
export function createShuttle(){
 let stop=0, phase='',elapsed=0,pose=shuttlePose(0,0);
 const riding=()=>phase==='riding', aboard=()=>!!phase;
 function state(x,z){
  if(aboard())return {phase,aboard:true,stop:P[stop].id,to:P[stop+1].id,position:pose,action:riding()?'':'下車'};
  const i=shuttleStopAt(x,z);
  if(i<0)return null;
  return {phase:i===2?'terminal':i===stop?'ready':'no-car',stop:P[i].id,to:P[i+1]?.id,
    action:i===stop&&i<2?'搭接駁車':''};
 }
 function action(x,z){
  if(phase==='arrived'){const {x,z,yaw}=P[++stop];phase='';return {x,z,yaw,pitch:0,elevation:0};}
  const current=state(x,z);
  if(current?.phase!=='ready')return false;
  phase='riding';elapsed=0;return null;
 }
 function step(dt){
  if(!riding())return false;
  const duration=totals[stop]/7.0+.55;
  elapsed=Math.min(duration,elapsed+dt);
  // Half-second acceleration and braking, position remains continuous.
  const r=.55/duration,t=elapsed/duration,accel=t<r?t*t/(2*r):t>1-r?1-r-(1-t)**2/(2*r):t-r/2;
  const distance=t===1?totals[stop]:totals[stop]*accel/(1-r);
  pose=shuttlePose(stop,distance);
  if(elapsed===duration)phase='arrived';
  return true;
 }
 function blocks(x,z){
  if(aboard())return false;
  const {x:a,z:b,yaw}=pose,c=Math.cos(yaw),s=Math.sin(yaw);
  return Math.abs((x-a)*c-(z-b)*s)<.48&&Math.abs((x-a)*s+(z-b)*c)<.82;
 }
 return {state,action,step,riding,aboard,blocks,get pose(){return pose;},get sidewalk(){return P[phase==='arrived'?stop+1:stop];}};
}
const colors={gold:0xd6963d,ink:0x2d4247,cream:0xf6edcd,glass:0x6d99a0,black:0x32383a};
export const shuttleColors=Object.freeze(colors);
export function buildShuttle(b){
 const {gold,ink,cream,glass,black}=colors;
 b.box(gold,0,.40,0,.77,.49,1.45);
 b.box(cream,0,1.35,0,.78,.13,1.46);
 for(const side of [-1,1]){
  for(const z of [-.51,.51]){
   b.rod(black,side*.329,.21,z,.20,.136,.20,0,0,Math.PI/2);
   b.box(ink,side*.354,.93,z,.055,.66,.06);
  }
  b.box(gold,side*.345,1.22,0,.06,.11,1.42);
  b.box(glass,side*.345,.92,0,.038,.38,.85);
  b.box(cream,0,.75,side*.70,.62,.10,.05);
  for(const x of [-.24,.24])b.box(cream,x,.47,side*.729,.105,.09,.035);
 }
}

export function shuttleNote(state){
 const {phase,stop,to}=state, name=id=>P.find(p=>p.id===id)?.name||'';
 if(phase==='ready')return '教學接駁｜下一站：'+name(to)+'。不是實際營運路線。';
 if(phase==='riding')return '隨車視角｜前往'+name(to);
 if(phase==='arrived')return '已到'+name(to)+'。可下車回步道。';
 if(phase==='terminal')return '教學接駁終點。沿商業街往西可步行回舊站前。';
 return stop==='plaza'?'教學接駁要從舊站前開始；這裡仍可步行探索。':'教學接駁已離開；可從原步道探索。';
}
export function buildShuttleStops(b){
 for(const [i,{x,z}] of P.entries()){
  const y=[.122,.164,.105][i];
  for(const side of [-1,1]){
   b.box(colors.gold,x+side*.24,y,z,.065,.02,.49);
   b.box(colors.gold,x,y,z+side*.24,.49,.02,.065);
  }
  b.box(colors.cream,x,y,z,.41,.018,.08);
  b.box(colors.cream,x,y,z,.08,.018,.41);
 }
}
