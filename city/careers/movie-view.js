// Only the camera crosses the row. The pedestrian stays on the aisle, so
// maps, handrails, flight envelopes and recovery all keep the same position.
const blend=(a,b,w)=>a+(b-a)*w;
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
const arc=(a,b,w)=>a+w*Math.atan2(Math.sin(b-a),Math.cos(b-a));
export function chairView(house,row,column,aspect,scale=1){
  const [x0,z0,dx,dz]=house.seat;
  const [sx,sy,sz,sw,sh]=house.screen;
  const x=x0+column*dx,z=z0+row*dz-.057,y=4.016+.188*row;
  const run=z-sz,side=sx-x;
  // Bisect the two edge bearings, then frame all four corners including
  // the upper near corner from the first row of a portrait phone.
  const a=(Math.atan2(side-sw/2,run)+Math.atan2(side+sw/2,run))/2;
  const pitch=Math.atan2(sy-y,scale*Math.hypot(side,run));
  const sn=Math.sin(a),cs=Math.cos(a),up=Math.sin(pitch),fw=Math.cos(pitch);
  let span=0;
  for(const u of [side-sw/2,side+sw/2]){
    const d=scale*(run*cs+u*sn);
    for(const v of [sy-sh/2-y,sy+sh/2-y]){
      const depth=d*fw+v*up;
      span=Math.max(span,Math.abs(scale*(u*cs-run*sn))/(aspect*depth*.923),
        Math.abs(v*fw-d*up)/(depth*.723));
    }
  }
  return {x,y,z,yaw:-a,pitch,fov:2*Math.atan(span)*180/Math.PI};
}

// Reuse the one street camera and renderer while the normal walk is paused.
// Distance along the aisle, crossing a row, and sitting down are reversible.
export function takeSeat(desk,finish){
  const {job:{row,seat,index,film},screens}=desk,house=screens[index];
  let raf=0,at=0,start,previous=0,otherEnd=0,exitTime=0,back=false,closed=false,buffer;
  const seconds=8,walk=1.66;
  const shot={
    index,film,phase:0,
    // One reusable canvas plus a transient getImageData read, with gutter.
    bytes:2*326*186*4,
    get ctx(){
      return buffer??=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
    },
    aim(camera,site){
      const pos=camera.position;
      const t=chairView(house,row,seat,camera.aspect,site.scale);
      const a=ease(at/.42),b=ease((at-.39)/.44),c=ease((at-.76)/.24);
      const [u,v]=site.local(pos.x,pos.z);
      const x=blend(blend(u,house.aisle[0],a),t.x,b);
      const z=blend(blend(v,t.z-.206,a),t.z,c);
      const [xp,zp]=site.world(x,z);
      pos.set(xp,blend(blend(pos.y,4.54,a),t.y,c),zp);
      const spin=ease(at/.93);
      camera.rotation.set(blend(camera.rotation.x,t.pitch,spin),arc(camera.rotation.y,t.yaw+site.heading,spin),0,'YXZ');
      camera.fov=blend(camera.fov,t.fov,ease(at));
    }
  };
  function suspend(){
    start=undefined;
    if(back){otherEnd=at;exitTime=performance.now();}
  }
  // Browsers can suspend all animation callbacks in background tabs.
  document.addEventListener('visibilitychange',suspend);
  function release(){
    if(closed)return;
    closed=true;cancelAnimationFrame(raf);
    document.removeEventListener('visibilitychange',suspend);
    desk.show(null);
    if(buffer){buffer.canvas.width=buffer.canvas.height=0;buffer=null;}
  }
  function stand(){
    if(back)return;
    back=true;otherEnd=at;exitTime=performance.now();
  }
  function draw(now){
    if(closed)return;
    if(document.hidden){start=undefined;raf=requestAnimationFrame(draw);return;}
    // A hidden tab cannot watch the rest of a film by running down a timer.
    if(start===undefined)start=now-elapsed*1000;
    if(now-previous<1000/24){raf=requestAnimationFrame(draw);return;}
    previous=now;
    elapsed=Math.max(0,(now-start)/1000);
    at=back?Math.max(0,otherEnd-(now-exitTime)/1350):Math.min(1,elapsed/walk);
    shot.phase=Math.max(0,Math.min(1,(elapsed-walk)/seconds));
    if(!desk.show(shot)){
      release();finish('unavailable');return;
    }
    if(!back&&shot.phase===1){
      desk.job.seen=true;stand();
    }
    if(back&&at===0){release();finish(desk.job.seen?'seen':'left');return;}
    raf=requestAnimationFrame(draw);
  }
  let elapsed=0;
  raf=requestAnimationFrame(draw);
  return {release,stand};
}
