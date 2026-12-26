// Shared by the optional bird’s-eye view and direct trips in the street renderer.
export const smooth=t=>t*t*(3-2*t);
export const mix=(a,b,t)=>a+(b-a)*t;
// Do not let one stalled render or a background tab consume a whole
// descent. The two exit buttons remain live while frames are arriving.
export function advance(job,now,limit=180){
  const step=now-(job.time??now);
  job.elapsed=(job.elapsed||0)+Math.max(0,Math.min(limit,step));
  job.time=now;
  return Math.min(1,job.elapsed/job.duration);
}
export function blend(a,b,t,landing=false){
  if(t<=0)return a;
  if(t>=1)return b;
  // Turn above the roofs. Finish moving sideways before descending.
  const u=smooth(t),v=landing?smooth(Math.min(1,t*1.85)):u;
  const dy=b.yaw-a.yaw;
  const descent=smooth(Math.max(0,(t-.28)/.72));
  const y=landing&&a.y>b.y?b.y+5*Math.expm1(Math.log1p((a.y-b.y)/5)*(1-descent)):mix(a.y,b.y,u);
  // Keep looking at the door instead of the horizon above the roof.
  const pitch=landing?Math.atan2(5*Math.tan(b.pitch)+b.y-y,5):b.pitch;
  return {x:mix(a.x,b.x,v),z:mix(a.z,b.z,v),y,fov:mix(a.fov,b.fov,u),
    pitch:mix(a.pitch,pitch,landing?v:u),
    yaw:a.yaw+Math.atan2(Math.sin(dy),Math.cos(dy))*v};
}

// The active view can be turned or resized. Use the displayed eye at
// departure, and take a new reading of the actual destination lens per
// frame. The street remains at full scale throughout the trip.
function above(door,y){
  return {...door,y,pitch:Math.atan2(5*Math.tan(door.pitch)+door.y-y,5),fov:62};
}
function lift(door,y,t){
  const k=smooth(t);
  const level=door.y+5*Math.expm1(Math.log1p((y-door.y)/5)*k);
  return {...above(door,level),fov:mix(door.fov,62,k)};
}
function threshold(eye,via){
  return via?{...eye,...via,pitch:0}:eye;
}
export function mapPath(start,from,to){
  // The pier has a roof. Approach along its open aisle in both directions.
  const walkOut=from.via?860:0,walkIn=to.via?860:0;
  const climb=from.high?0:850,drop=to.high?0:850;
  const span=Math.hypot(to.x-from.x,to.z-from.z);
  const height=Math.max(29,from.high?0:start.y,Math.min(66,span*.46));
  const crossing=Math.min(1260,735+span*4.5);
  const release=walkOut+climb,land=release+crossing;
  const job={duration:land+drop+walkIn,elapsed:0};
  const first=threshold(start,from.via);
  const foot=via=>({x:via.x,z:via.z});
  const ascent=from.via?foot(first):from;
  const descent=to.via?foot(to.via):to;
  const a=from.high?start:above(first,height);
  return {
    retain:!!release,center:from,done:false,
    draw(target,now,loading){
      advance(job,now,64);
      // Wait above the destination for its details, including on a slow
      // connection. Neither a stalled frame nor a resumed tab can skip it.
      if(loading)job.elapsed=Math.min(land,job.elapsed);
      const t=job.elapsed;
      if(t<walkOut)return blend(start,first,t/walkOut);
      if(t<release){
        this.center=ascent;
        return lift(first,height,(t-walkOut)/climb);
      }
      this.retain=false;
      this.waiting=loading&&t>=land;
      const last=threshold(target,to.via);
      const q=Math.min(1,(t-release)/crossing);
      this.center={x:mix(from.x,to.x,smooth(q)),z:mix(from.z,to.z,smooth(q)),high:true};
      if(t<land||this.waiting)return blend(a,to.high?target:above(last,height),q);
      this.center=descent;
      if(t<land+drop)return lift(last,height,1-(t-land)/drop);
      this.center=to;
      if(t<job.duration)return blend(last,target,(t-land-drop)/walkIn);
      this.done=true;
      return target;
    }
  };
}
