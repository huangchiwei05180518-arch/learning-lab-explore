// The yellow and teal sides of the existing pier walk. The temporary
// practice bend opens before the road turns toward the station.
import {rack,wheel} from '../architecture/cycle-plan.js';
import {harbour} from '../architecture/sites.js';
import {shoreMarkHeight,shoreRoute} from '../shore-route.js?v=city-shore-route-1';

export {wheel};
export const turnLimit=2.9;
const straight=rack.x-(shoreRoute.points.at(-3)[0]+3.2);
export const curve=2.52;
const arc=Math.PI*curve;
const clamp=(t,a=0,b=1)=>Math.max(a,Math.min(b,t));
export function smooth(t){const v=clamp(t);return v*v*(3-2*v);}
function point(t){
  const x=rack.x,z=rack.lane;
  if(t>straight&&t<straight+arc){
    const a=(t-straight)/curve;
    return [x-straight-curve*Math.sin(a),z+curve*Math.cos(a)];
  }
  const returning=t>straight;
  const d=returning?2*straight+arc-t:t;
  const offset=.45+(curve-.45)*smooth(1-(straight-d)/7.2);
  return [x-d,z+(returning?-offset:offset+(rack.z-z-.45)*(1-clamp(d/5.38))**2)];
}
export const height=(x,z)=>shoreMarkHeight(...harbour.world(x,z));
// Arc length table includes slopes. Store only metre coordinates and
// heights. The measuring wheel and the rider both use the same centreline.
export function course(){
  const end=2*straight+arc-.81,count=Math.ceil(end/.115);
  const samples=new Float64Array((count+1)*4);
  let length=0,bend,out;
  for(let k=0;k<=count;k++){
    const i=k*4,t=k*end/count,[x,z]=point(t),y=height(x,z);
    if(k)length+=Math.hypot((x-samples[i-3])*harbour.scale,y-samples[i-2],(z-samples[i-1])*harbour.scale);
    samples[i]=length;samples[i+1]=x;samples[i+2]=y;samples[i+3]=z;
    if(bend==null&&t>=straight)bend=length;
    if(out==null&&t>=straight+arc)out=length;
  }
  function at(s){
    let l=0,r=count;
    while(l+1<r){
      const m=(l+r)>>1;
      if(samples[m*4]<s)l=m;else r=m;
    }
    const a=l*4,b=r*4,f=(s-samples[a])/(samples[b]-samples[a]);
    const x=samples[a+1],y=samples[a+2],z=samples[a+3];
    return {x:x+(samples[b+1]-x)*f,y:y+(samples[b+2]-y)*f,z:z+(samples[b+3]-z)*f};
  }
  // Direction of a positive lateral offset is always the rider's right.
  function sample(s,lateral=0){
    const a=at(s-.44),b=at(s+.44),c=at(s);
    const heading=-Math.atan2(b.z-a.z,b.x-a.x);
    const x=c.x+lateral*Math.sin(heading),z=c.z+lateral*Math.cos(heading);
    return {x,z,y:lateral?height(x,z):c.y,heading,grade:(b.y-a.y)/.88};
  }
  return {at,sample,length,bend,out,warn:bend-10.6,scratch:samples.byteLength};
}

export function cycling(award){
  const s={},loop=course();
  const start=()=>Object.assign(s,{phase:'ready',m:0,v:0,gear:1,angle:0,pedalling:false,spin:false,
    partial:0,slow:false,braking:false,lean:0,lateral:0,steer:0,aim:0,records:[0,0],reason:'',grade:0});
  start();
  const active=()=>s.phase==='riding'||s.phase==='ready';
  function pedal(){
    if(!active())return;
    s.phase='riding';
    s.pedalling=s.braking||!s.pedalling;s.braking=false;
  }
  function shift(){
    if(!active())return;
    s.gear=3-s.gear;s.partial=0;
  }
  function brake(){
    if(!active()||s.phase==='ready')return;
    // A single tap in the marked zone is an assisted brake. Elsewhere
    // the lever slows to a standstill until the next pedal input.
    if(s.m>=loop.warn-.7&&s.m<loop.out){
      s.slow=true;s.braking=false;
    }else{
      s.braking=true;s.pedalling=false;
    }
  }
  function steer(t){if(active())s.aim=clamp(t,-1,1);}
  function end(reason){
    s.phase=reason?'miss':'done';s.reason=reason;s.arrivalSpeed=s.v;
    s.spin=s.pedalling=s.braking=s.slow=false;s.v=0;s.lean=s.steer=0;
    if(!reason)award?.();
  }
  let retry,from,elapsed,duration;
  function restart(){
    if(!['done','miss'].includes(s.phase))return;
    retry=s.reason==='fast'?loop.warn-4:0;
    from=s.m;elapsed=0;duration=.62+.04*(from-retry);
    s.phase='rewind';s.aim=0;
  }
  function step(dt){
    const {grade}=loop.sample(s.m);
    s.grade=grade;
    const gear=s.gear;
    // Teaching model: same crank torque in each gear. At the rear wheel
    // twice the gearing halves the drive force at the same pedal effort.
    const rate=s.v/(wheel*gear);
    const push=s.pedalling?2.55/gear*Math.max(0,1-(rate/1.37)**2):0;
    const bendBrake=s.slow?Math.min(5,Math.max(0,s.v-1.96)*6):0;
    const dock=loop.length-s.m;
    const parking=dock<3.6&&s.v*s.v>5.1*dock;
    const gravity=9.81*grade,drag=.109+.012*s.v*s.v;
    // Separate the freewheel from the chain. A coasting wheel must not
    // generate crank turns or credit a trial.
    const driving=push>0&&!s.braking&&!parking&&(!s.slow||s.v<1.97);
    const a=(driving?push:0)-drag-gravity-(s.braking?5.3:parking?4:bendBrake);
    const v=clamp(s.v+a*dt,0,6);
    const d=Math.min(dock,(v+s.v)*.5*dt);
    s.v=v;s.m+=d;
    s.spin=driving&&d>0;
    if(s.spin){
      s.angle+=2*Math.PI*d/(wheel*gear);
      s.partial+=d;
      if(s.partial>=wheel*gear){
        s.records[gear-1]=wheel*gear;
        s.partial-=wheel*gear;
      }
    }
    // Steering stays within the painted lane. Hands and wheel lead the
    // lean, with a small follow-through when the bars straighten.
    const k=clamp(d*2.6);
    const before=s.lateral;
    s.lateral+=k*(s.aim*.314-before);
    const turn=loop.sample(s.m+1).heading-loop.sample(s.m).heading;
    const angle=Math.atan2(Math.sin(turn),Math.cos(turn));
    s.steer+=clamp(dt*10)*(clamp(-angle+(s.lateral-before)/Math.max(.01,d)*.32,-.52,.52)-s.steer);
    s.lean+=clamp(dt*6)*(clamp(s.steer*v*v/9.81,-.32,.32)-s.lean);
    if(s.m>=loop.bend&&s.m-d<loop.bend&&Number(s.v.toFixed(1))>turnLimit){end('fast');return;}
    if(s.m>=loop.out)s.slow=false;
    if(s.m>=loop.length-1e-6)end(s.records.every(Boolean)?'':'missing');
  }
  function advance(dt){
    if(s.phase==='rewind'){
      elapsed+=dt;
      const k=smooth(elapsed/duration);
      s.m=from+(retry-from)*k;
      s.lean*=1-k;s.lateral*=1-k;s.steer*=1-k;
      if(k>=1){
        const {gear,angle,records}=s;
        start();
        if(retry)Object.assign(s,{m:retry,gear,angle,records});
      }
    }else if(s.phase==='riding'){
      // Bound the physical integration step even on a slow touch device.
      for(let remain=dt;remain>0&&s.phase==='riding';remain-=1/120)step(Math.min(remain,1/120));
    }
  }
  return {s,loop,pedal,shift,brake,steer,restart,advance};
}
