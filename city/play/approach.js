// Shortened island training strip. Positive x goes to screen right.
// d is the remaining distance along the centreline to the *parked* model.
// With coordinated turns assisted, the horizontal airspeed vector plus
// the crosswind gives ground track. Distances, speeds and sink rates
// belong to this model, not a real aircraft or an operating procedure.
export const strip=Object.freeze({
  threshold:144, width:14, first:138, last:72, start:324, height:20,
  speed:20, sink:2, soft:.88, flareAt:4, lastLift:.48, maxSink:1.34,
  // White line centre inset and the projected outer tyre at maximum yaw.
  inset:.41, wheel:1.19
});
const timestep=1/120,rad=Math.PI/180;
export const limit=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const ease=x=>{const t=limit(x);return t*t*(3-2*t);};
export const drift=(yaw,wind)=>strip.speed*Math.sin(yaw*rad)+wind;
export const bearing=wind=>-Math.asin(wind/strip.speed)/rad;

export function approach(earned){
  const s={};
  let elapsed=0,contact,seconds;
  function lineUp(wind=1.4){
    elapsed=0;contact=null;
    Object.assign(s,{phase:'ready',wind,x:0,d:strip.start,h:strip.height,
      speed:strip.speed,yaw:0,trim:0,bank:0,sink:strip.sink,flare:null,
      dx:wind,reason:'',time:0,result:null});
  }
  lineUp();
  function start(){
    if(s.phase==='ready')s.phase='final';
  }
  function turn(steps){
    if(s.phase==='final')s.trim=limit(s.trim+2*steps,-12,12);
  }
  function lift(){
    if(s.phase==='final'&&s.flare===null)s.flare=s.h;
  }
  function finish(reason){
    s.result={h:s.h,x:s.x,d:s.d,dx:s.dx,sink:s.sink,yaw:s.yaw,flare:s.flare,wind:s.wind,time:s.time};
    s.reason=reason;
    if(reason){s.phase='miss';return;}
    // Once down, let the guided rollout bring the craft to its own stand.
    // Constant deceleration covers the exact distance with its current entry speed and
    // ends at rest. The first portion stays inside the painted sidelines.
    contact={...s.result,speed:s.speed};
    seconds=0;
    s.phase='roll';
    s.h=0;
  }
  function run(dt){
    const angle=s.trim-s.yaw;
    s.bank+=(limit(angle*2.4,-14,14)-s.bank)*(1-Math.exp(-dt*7));
    s.yaw+=angle*(1-Math.exp(-dt*3.2));
    s.dx=drift(s.yaw,s.wind);
    s.speed=strip.speed*Math.cos(s.yaw*rad);
    if(s.flare!==null)s.sink+=(strip.soft-s.sink)*(1-Math.exp(-dt/.32));
    dt=Math.min(dt,s.h/s.sink);
    s.x+=s.dx*dt;
    s.d-=s.speed*dt;
    s.h=Math.max(0,s.h-s.sink*dt);
    s.time+=dt;
    if(Math.abs(s.x)>25)return finish('drift');
    if(s.d<strip.last)return finish('long');
    // Stop an off-axis approach before reaching the windsocks. Once
    // down the tyres must be inside both of the actual painted lines.
    if(s.d<=strip.threshold+10&&Math.abs(s.x)>strip.width/2)return finish('outside');
    if(s.h>.0001)return;
    if(Math.abs(s.x)+strip.wheel>strip.width/2-strip.inset)return finish('side');
    if(s.d>strip.first)return finish('short');
    if(s.sink>strip.maxSink)return finish(s.flare===null?'sink':'late');
    if(Math.abs(s.dx)>1.8)return finish('drift');
    finish('');
  }
  function roll(dt){
    const span=2*contact.d/contact.speed;
    seconds+=dt;
    const t=limit(seconds/span),k=1-ease(t*2.2);
    s.d=contact.d*(1-t)**2;
    s.speed=contact.speed*(1-t);
    s.x=contact.x*k;s.dx=0;
    s.yaw=contact.yaw*(1-ease(t*4));
    s.bank*=Math.exp(-dt*18);
    s.sink=0;
    if(t===1){s.phase='done';earned();}
  }
  function advance(dt){
    elapsed+=dt;
    while(elapsed>=timestep-1e-9){
      elapsed-=timestep;
      if(s.phase==='final')run(timestep);
      else if(s.phase==='roll')roll(timestep);
      else{elapsed=0;break;}
    }
  }
  return {s,lineUp,start,turn,lift,advance};
}
