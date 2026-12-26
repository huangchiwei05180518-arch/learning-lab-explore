// Three drills share the skate course. Distances and speeds are in SI units.
// Drills 1 and 3 launch and land at the same height with the same vertical
// impulse. The supported vault between them is a separate movement.
import {course} from '../architecture/skate-plan.js';

export const g=9.81,airTime=.6,walkOff=.41,landing=.45;
export const speeds=[3,4.5];
export const clamp=u=>Math.max(0,Math.min(u,1));
export function ease(u){const f=clamp(u);return f*f*(3-2*f);}
export const pads=course.gates.map(([at],i)=>{
  const vault=i===1;
  const time=vault?.71:airTime;
  const speed=vault?3.5:speeds[i/2];
  const half=speed*time/2;
  return {at,vault,line:at-half,target:at+half,speed,time};
});
export const ledge={width:.55,height:.817};
const move=(x,y,t)=>x+(y-x)*t;
const launchSpeed=i=>pads[i].time*g/2;
export function ascent(i,time){
  return time<=0||time>=pads[i].time?0:(launchSpeed(i)-g*time/2)*time;
}

export function trial(award){
  const s={};
  const pad=()=>pads[s.index];
  const speed=()=>pad().vault?pad().speed:speeds[+s.fast];
  const delta=()=>s.at-pad().line;
  const inZone=()=>s.phase==='run'&&Math.abs(delta())<=walkOff;
  const slow=()=>s.phase==='fly'||s.phase==='run'&&delta()>-1.03;
  function phase(name){s.phase=name;s.age=0;}
  function ready(){
    phase('ready');
    Object.assign(s,{at:s.from,v:0,air:0,launch:null,land:null,drop:0,stride:0,reason:'',error:0});
  }
  function reset(){
    Object.assign(s,{index:0,from:0,fast:false,results:[]});ready();
  }
  reset();
  function pace(){
    if(s.phase==='ready'&&!pad().vault)s.fast=!s.fast;
  }
  function run(){
    if(s.phase!=='ready')return;
    phase('run');
  }
  function settle(reason){
    s.reason=reason;
    s.stop=s.at;s.incoming=s.v;
    // The precision drills stick the landing. Only failed approaches
    // and the supported vault include a short decelerating runout.
    s.settleTime=reason==='late'||reason==='early'?.18:.43;
    phase('settle');
  }
  function jump(){
    if(s.phase!=='run')return;
    if(!inZone()){settle(delta()<0?'early':'late');return;}
    s.launch=s.at;phase('fly');
  }
  function retry(){
    if(s.phase!=='done'&&s.phase!=='miss')return;
    s.replay=s.phase==='done';
    s.back=s.at;
    phase('rewind');
  }
  function advance(dt){
    if(s.phase==='ready'||s.phase==='miss'||s.phase==='done')return;
    // The island clock and the player's reaction time never affect the
    // measured range. Slow the demonstration near takeoff to ease input.
    s.age+=dt*(s.phase==='fly'?.5:slow()?.24:1);
    if(s.phase==='run'){
      const accel=.52,t=Math.min(accel,s.age);
      s.v=speed()*t/accel;
      s.at=s.from+speed()*(t*t/(2*accel)+s.age-t);
      s.stride=s.at-s.from;
      if(delta()>walkOff){
        s.at=pad().line+walkOff;
        settle('late');
      }
    }else if(s.phase==='fly'){
      const {time,target}=pad();
      const t=Math.min(time,s.age);
      s.air=t/time;
      s.at=s.launch+s.v*t;
      s.drop=ascent(s.index,t);
      if(t===time){
        s.land=s.at;s.error=s.at-target;
        settle(Math.abs(s.error)>landing?(s.error>0?'long':'short'):'');
      }
    }else if(s.phase==='settle'){
      const t=clamp(s.age/s.settleTime);
      s.v=s.incoming*(1-t);
      s.at=s.land!==null&&!pad().vault?s.land:s.stop+s.incoming*s.settleTime*(t-t*t/2);
      if(s.age<s.settleTime+.15)return;
      if(s.reason){phase('miss');return;}
      s.results.push({label:pad().vault?'撐越':s.fast?'快跑':'慢跑',speed:s.incoming,
        from:s.launch,to:s.land,range:s.land-s.launch,time:pad().time});
      if(s.index===pads.length-1){
        phase('done');award?.();
      }else{
        ++s.index;s.from=s.at;ready();
      }
    }else if(s.phase==='rewind'){
      const to=s.replay?0:s.from;
      const u=ease(s.age/(.57+.068*(s.back-to)));
      s.at=move(s.back,to,u);
      if(u===1){if(s.replay)reset();else ready();}
    }
  }
  return {s,pad,speed,delta,slow,inZone,run,pace,jump,retry,advance};
}
