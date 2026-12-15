// The odometer spans a conventional mean centre-to-centre distance.
// Ephemeris and line of sight use the actual positions, never this scale.
export const MEAN_KM=384400, LIGHT_KM_S=299792.458;
export const NEAR=36,FAR=46,RISE=58,LAND=68;
export const stops=[
  [NEAR,'月球近側'],[FAR,'繞到月背'],[RISE,'地球升起'],[LAND,'登上月面']
];
const clamp=t=>Math.max(0,Math.min(1,t));
export const mix=(a,b,u)=>a+(b-a)*u;
export function smooth(a,b,t){
  const x=clamp((t-a)/(b-a));
  return x*x*(3-2*x);
}
// Clock mapping for the illustrative itinerary. Coasting days, a partial
// orbit and a short descent are displayed at different time scales.
export function travelSeconds(t){
  if(t<=12)return 5400*smooth(0,12,t);
  if(t<=NEAR)return 5400+243000*smooth(12,NEAR,t);
  if(t<=RISE)return 248400+5580*(t-NEAR)/(RISE-NEAR);
  return 253980+900*smooth(RISE,LAND,t);
}

export function course(epoch,initialSpeed=1){
  const speeds=[1,2,5];
  let t=0,goal=NEAR,start=0,speed=initialSpeed,skip=0,paused=false,back=false;
  function read(){
    const held=t===goal;
    const seconds=back?2*travelSeconds(start)-travelSeconds(t):travelSeconds(t);
    const rate=skip||speed;
    return {t,goal,start,held,back,paused,skip,speed,rate,seconds,epoch:epoch+Math.round(seconds*1000),
      moving:!held&&!paused,progress:start===goal?1:clamp((t-start)/(goal-start)),
      remaining:Math.ceil(Math.abs(t-goal)/rate),done:held&&back};
  }
  function advance(dt){
    if(t===goal||paused||!(dt>0))return;
    const move=Math.min(dt,.15)*(skip||speed);
    t=back?Math.max(0,t-move):Math.min(goal,t+move);
    if(t===goal)skip=0;
  }
  function go(target,fast=true){
    if(back||target<=t||!stops.some(([s])=>s===target))return;
    start=t;goal=target;
    paused=false;
    skip=fast?Math.min(9,Math.max(speed,(goal-start)/3.6)):0;
  }
  function home(){
    if(back)return;
    back=true;paused=false;skip=0;start=t;goal=0;
  }
  function primary(){
    if(t!==goal){paused=!paused;return;}
    if(t===LAND){home();return;}
    const next=stops.find(([s])=>s>t);
    if(next)go(next[0],false);
  }
  return {read,advance,primary,go,home,
    pause(){if(t!==goal)paused=true;},
    faster(){speed=speeds[(speeds.indexOf(speed)+1)%speeds.length];skip=0;},
    hurry(){if(back){skip=9;paused=false;}}
  };
}

export function signalTime(distance){
  return 1000*distance/LIGHT_KM_S;
}

// A direct line to an Earth receiver at the sub-spacecraft point.
// A relay would give another path. This demonstration deliberately has none.
export function blocked(x,y,z,dx,dy,dz,radius){
  const length2=dx*dx+dy*dy+dz*dz;
  if(!length2)return false;
  const u=clamp(-(x*dx+y*dy+z*dz)/length2);
  return (x+u*dx)**2+(y+u*dy)**2+(z+u*dz)**2<radius*radius;
}
