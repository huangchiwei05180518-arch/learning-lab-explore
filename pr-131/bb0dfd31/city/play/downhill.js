// Metres on the island's east shoulder. +x is the skier's right,
// d is the horizontal distance downhill (local -Z). Only the snow
// profile is graded. The ecosystem, path and walking feet stay put.
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export function ease(x){x=clamp(x);return x*x*(3-2*x);}
export function piste({districtById,walkingHeight}){
  const grass=districtById.get('ecosystem-grass'),lake=districtById.get('ecosystem-lake');
  const x=grass.x+11,z=grass.entry[1]+4;
  const dx=lake.x-x,dz=lake.z-17-z,length=Math.hypot(dx,dz);
  const yaw=Math.atan2(dx,dz)+Math.PI;
  const at=(side,d)=>[x+(d*dx-side*dz)/length,z+(d*dz+side*dx)/length];
  const ground=(side,d)=>walkingHeight(...at(side,d));
  // Half-metre stations carry one smooth profile for the rider, mesh
  // and markings. Slightly raise the outside edge over the triangulated
  // terrain. Banks follow the original ground again beyond the poles.
  const rows=[];
  for(let d=-12;d<=length+10;d+=.5){
    const top=Math.max(ground(-4,d),ground(-2,d),ground(0,d),ground(2,d),ground(4,d));
    rows.push(top+.42+.51*ease((d-.78*length)/10));
  }
  function height(d){
    const q=clamp((d+12)*2,0,rows.length-1),i=Math.floor(q);
    return rows[i]+(q-i)*((rows[i+1]??rows[i])-rows[i]);
  }
  const angle=d=>Math.atan((height(d-.5)-height(d+.5)));
  const green=[length*.82,length*.97];
  const gates=[.23,.46,.69].map((ratio,i)=>({d:length*ratio,x:i===1?1.83:-1.83,half:1.32}));
  // The arch is beyond the mat. Even after a missed stop the follow
  // camera must remain upstream of that overhead structure.
  return {at,ground,yaw,length,gates,green,height,angle,arch:length+3.65};
}

// This is a scaled teaching run. Before braking, resolve gravity on the
// incline, with a rolling loss and a quadratic resistance. During the
// wedge compare *equal net deceleration* in both runs, so v²/(2a) is
// distance along the curved track, not the horizontal distance on a map.
const decel=3.55;
export const stopLength=v=>v*v/(2*decel);
export function downhill(track,stamp){
  const {angle,green,gates}=track;
  const s={};
  function ready(low=false){
    Object.assign(s,{phase:'ready',x:0,d:0,yaw:0,v:0,edge:0,aim:0,time:0,total:0,
      low,passed:0,reason:'',brake:null,peak:0,stopped:null});
  }
  ready();
  function start(){
    if(s.phase!=='ready')return;
    s.phase='run';s.v=1.85;
  }
  function steer(x){
    if(s.phase==='run'&&!s.brake&&Number.isFinite(x))s.aim=clamp(x,-3.14,3.14);
  }
  function brake(auto=false){
    if(s.phase!=='run'||s.brake)return;
    s.brake={at:s.d,v:s.v,along:s.total,auto};
    s.aim=s.x;
  }
  function predicted(){
    if(s.brake)return s.brake.at+stopLength(s.brake.v)*Math.cos(angle(s.brake.at));
    return s.d+stopLength(s.v)*Math.cos(angle(s.d));
  }
  function finish(){
    const b=s.brake;
    s.stopped={distance:s.total-b.along,at:s.d,speed:b.v};
    if(!s.reason){
      if(s.passed<gates.length||s.d<green[0])s.reason='early';
      else if(s.d>green[1])s.reason='late';
    }
    s.phase=s.reason?'miss':'done';
    if(!s.reason)stamp();
  }
  function step(dt){
    const beta=angle(s.d),g=gates[s.passed],old=s.x,from=s.d;
    const speed=s.v;
    const turn=clamp(14*(s.aim-s.x)-6.4*speed*Math.sin(s.yaw),-8.7,8.7);
    const yaw=clamp(s.yaw+turn*dt/Math.max(1,speed),-.74,.74);
    s.yaw=s.brake?s.yaw*Math.exp(-4*dt):yaw;
    const lean=s.brake?0:clamp(turn/10,-.67,.67);
    s.edge+=(lean-s.edge)*(1-Math.exp(-8*dt));
    if(s.brake)dt=Math.min(dt,speed/decel);
    const a=s.brake?-decel:9.81*(Math.sin(beta)*Math.cos(s.yaw)-.034*Math.cos(beta))
      -(s.low?.053:.098)*speed*speed-.53*Math.abs(s.edge);
    s.v=s.brake?Math.max(0,speed+a*dt):Math.max(1.5,speed+a*dt);
    s.peak=Math.max(s.v,s.peak);
    const move=.5*(speed+s.v)*dt;
    s.total+=move;
    s.x+=move*Math.sin(s.yaw);
    s.d+=move*Math.cos(s.yaw)*Math.cos(beta);
    s.time+=dt;
    if(g&&from<g.d&&s.d>=g.d){
      const at=old+(s.x-old)*(g.d-from)/(s.d-from);
      // Boots plus clearance must fit between both poles.
      if(Math.abs(at-g.x)<=g.half-.22)s.passed++;
      else{s.reason='gate';brake(true);}
    }
    if(!s.brake&&s.d>green[1]){s.reason='late';brake(true);}
    if(s.brake&&s.v<1e-6){s.v=0;finish();}
  }
  function advance(dt){
    for(let left=Math.min(dt,.1);s.phase==='run'&&left>1e-8;left-=1/120)
      step(Math.min(left,1/120));
  }
  return {s,ready,start,steer,advance,brake:()=>brake(),predicted};
}
