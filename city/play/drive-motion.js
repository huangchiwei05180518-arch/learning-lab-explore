import {units,fireWalls,garageObstacles,wheelFrame,vehicleSections,pullOut,
  waterPoints,incidentStaging} from '../architecture/fire-plan.js';
import {fire,frontage,street,busLine} from '../architecture/sites.js';
import {shuttleEnvelope,shuttleStops} from '../shuttle.js?v=city-shuttle-1';

// All distances follow the centre of the rear axle, in firehouse plan units.
// Reuse the original quarter turn and parking rig. +Z faces the street, so
// from the driver's seat a positive steering angle goes LEFT towards the mall.
export const unit=units.find(u=>u.id==='water');
const k=unit.scale,home=unit.z,first=pullOut(unit,0),end=pullOut(unit,1);
const rear=wheelFrame.rear*k,track=wheelFrame.track*k,base=rear+wheelFrame.front*k;
const line=first.z-rear,radius=end.z-line,arc=radius*Math.PI/2;
const [west,planned]=incidentStaging.map(p=>fire.local(...p)[0]);
const axle=first.z-home,turnAngle=Math.atan(base/radius);
const scales=vehicleSections(unit).map(p=>p.map(v=>v*k));
const half=Math.max(...scales.map(([w])=>w));
const length=3.28,width=1.59,post=1.56;
// The public bus may still be parked at the shops. Even the practice sign
// beyond the box must stop short of the parked bus, in either direction.
const curb=shuttleStops.find(s=>s.id==='shops').car;
const edge=fire.local(...curb)[0]-shuttleEnvelope.halfLength*busLine.scale/fire.scale;
const east=Math.min(planned,edge-post-length-.42);
const inside=radius-track,outer=Math.hypot(inside,base);
export const course={rear,track,base,line,radius,axle,arc,west,east,lane:end.z,length,width,post,
  zone:.34,front:outer,back:inside,difference:outer-inside,scale:fire.scale};
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));

// Signed distance along a straight, a constant-lock turn and a straight.
// During review evaluate the very same curve backwards, including the
// player's actual steering point. No sampled path or replay buffer.
export function position(distance,side=0,at=0){
  const bend=side?Math.max(0,distance-at):0;
  const radians=Math.min(bend,arc)/radius;
  const yaw=side*radians,s=Math.sin(yaw),c=Math.cos(yaw);
  return {x:unit.x+side*(radius*(1-c)+Math.max(0,bend-arc))+rear*s,
    z:home+distance-bend+radius*Math.abs(s)+rear*(c-1),yaw,
    angle:side&&distance>=at&&bend<arc?side*turnAngle:0};
}

// OBB vs fixed obstacle. The two road axes and the two axes of this
// truck are all the separating axes. Mirrors have their own short box.
function obstacle([left,right,north,south],name){
  return {x:(left+right)/2,z:(north+south)/2,w:(right-left)/2,h:(south-north)/2,name};
}
const obstacles=[
  ...fireWalls.map(r=>obstacle(r,'door')),
  ...garageObstacles.map(r=>obstacle(r.bounds?r.bounds(r.footprint):r,'bay'))
];
for(const u of units){
  if(u===unit)continue;
  for(const [w,b,f] of vehicleSections(u)){
    obstacles.push(obstacle([u.x-w*u.scale,u.x+w*u.scale,u.z+b*u.scale,u.z+f*u.scale],'bay'));
  }
}
for(const spot of waterPoints){
  const [x,z]=fire.local(...spot);
  obstacles.push(obstacle([x-.28,x+.28,z-.21,z+.21],'hydrant'));
}
const shoulders=street.road.map(([l,r,n,f])=>[l,r,f]);
export function contact(p){
  const c=Math.cos(p.yaw),s=Math.sin(p.yaw),a=Math.abs(s);
  for(const [w,b,f] of scales){
    const h=(f-b)/2,m=b+h,x=p.x+s*m,z=p.z+c*m;
    const dx=w*c+h*a,dz=w*a+h*c;
    for(const o of obstacles){
      const u=x-o.x,v=z-o.z;
      if(Math.abs(u)>dx+o.w||Math.abs(v)>dz+o.h)continue;
      if(Math.abs(u*c-v*s)<=w+o.w*c+o.h*a&&Math.abs(u*s+v*c)<=h+o.w*a+o.h*c)return o.name;
    }
    // The outside front corner swings beyond the centreline before
    // straightening. Test it against each section of the actual avenue.
    for(const v of [b,f])for(const t of [-w,w]){
      const [u,y]=frontage.local(...fire.world(p.x+t*c+v*s,p.z-t*s+v*c));
      if(shoulders.some(([l,r,edge])=>u>=l&&u<=r&&y>edge))return 'kerb';
    }
  }
}
const deceleration=1.55;
export function practice(shutter=1){
  const s={};
  function reset(){
    Object.assign(s,{leg:shutter<1?'locked':'ready',shutter,side:0,at:0,speed:0,d:0,
      reason:'',brake:false,goal:0,paused:false});
  }
  const remaining=()=>s.side?s.goal-s.d:axle-s.d;
  const green=()=>!s.side&&Math.abs(remaining())<=course.zone;
  const straight=()=>s.side!==0&&s.d>=s.at+arc;
  // Keep the bumpers inside the painted rectangle, not just the axles.
  const fits=delta=>straight()&&delta>=scales[0][2]-length&&delta<=length+scales[0][1]&&
    Math.abs(s.at-axle)+half<=width;
  const cue=()=>!s.brake&&fits(remaining()-s.speed**2/(2*deceleration));
  function action(key){
    if(s.leg==='locked'&&key==='go'){s.leg='opening';return;}
    if(s.leg==='ready'&&key==='go'){s.leg='run';return;}
    if(s.leg!=='run'||s.paused)return;
    if(key==='brake')s.brake=true;
    if(key==='go')s.brake=false;
    if(!s.side&&(key==='left'||key==='right')){
      s.side=key==='left'?1:-1;s.at=s.d;
      s.goal=s.at+arc+Math.abs((s.side>0?east:west)-unit.x)-radius-rear;
    }
  }
  function fail(reason){s.leg='miss';s.speed=0;s.reason=reason;}
  function step(dt){
    if(s.paused)return;
    if(s.leg==='opening'){
      s.shutter=clamp(s.shutter+dt/1.166);
      if(s.shutter===1)s.leg='ready';
      return;
    }
    if(s.leg!=='run')return;
    // Slow the roll close to the chalk band. The driver still decides
    // exactly when to steer or stop. Ease off the accelerator on the
    // final approach too, so a touch user has about 2 s to react. With
    // no brake input the tender still rolls right through the box.
    const aim=s.brake?0:s.side?clamp(1.02+.68*(remaining()-2),1.02,1.92):
      clamp(.26+1.45*(remaining()-.45),.26,1.78);
    const next=s.speed+clamp(aim-s.speed,-dt*(s.brake?deceleration:2.2),dt*1.55);
    const d=s.d+dt*(s.speed+next)/2;
    const hit=contact(position(d,s.side,s.at));
    if(hit)return fail(hit);
    s.d=d;s.speed=next;
    if(!s.side)return;
    if(straight()&&Math.abs(s.at-axle)+half>width)return fail('offset');
    if(remaining()<scales[0][2]-length)return fail('past');
    if(!s.speed&&s.brake&&fits(remaining()))s.leg='done';
  }
  reset();
  return {s,action,reset,cue,green,remaining,straight,
    pose:(d=s.d)=>position(d,s.side,s.at),
    advance(dt){
      // Steps smaller than the thinnest jamb, even on a slow phone.
      while(dt>0){const t=Math.min(dt,1/80);step(t);dt-=t;}
    }
  };
}
