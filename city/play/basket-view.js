import {Vector3} from '../../vendor/three.module.js';
import {gym} from '../architecture/sites.js';
import {light,motionDetail} from '../display.js';
import {ballAt,flying,station} from './shots.js';
import {shotFor} from '../../packages/sports-hall/v2/activity.mjs';

const tau=Math.PI*2,blend=t=>t*t*(3-2*t);
const mix=(a,b,t)=>a+(b-a)*t;

// Draw the visible half of four seams wrapped onto a rotating sphere.
// Cache the court itself in its existing canvas between camera moves.
function leather(c,[x,y,f],roll){
  const r=.119*f;
  c.save();c.translate(x,y);c.scale(r,r);
  c.beginPath();c.arc(0,0,1,0,tau);
  const skin=c.createRadialGradient(-.38,-.49,.05,-.12,-.21,1.22);
  for(const [k,tint] of [[0,'#ffca72'],[.31,'#ff953a'],[.68,'#dd5215'],[.9,'#8a2c1c'],[1,'#fa8b45']])
    skin.addColorStop(k,tint);
  c.fillStyle=skin;c.fill();
  c.strokeStyle='#571e10';c.lineWidth=Math.max(.025,.84/r);c.stroke();
  c.clip();c.rotate(-.376);c.lineJoin='round';c.lineCap='round';
  const cs=Math.cos(roll),sn=Math.sin(roll),n=r<17?24:56;
  for(let band=0;band<4;band++){
    c.beginPath();let pen=false;
    for(let i=0;i<=n;i++){
      const a=i*tau/n,A=Math.sin(a),B=Math.cos(a);
      const v=band===1?0:band===0?B:(band===2?1:-1)*(.39+.39*A*A);
      const u=band<2?1:Math.sqrt(1-v*v);
      const dx=band===0?0:B*u,dz=A*u;
      const depth=dx*.35+dz*.937;
      if(v*sn+depth*cs<-.02){pen=false;continue;}
      const sx=dx*.937-dz*.35,sy=v*cs-depth*sn;
      if(pen)c.lineTo(sx,sy);else c.moveTo(sx,sy);
      pen=true;
    }
    c.strokeStyle='#431e17';c.lineWidth=Math.max(.047,.97/r);c.stroke();
  }
  c.restore();
}

export function basketView(host,s,sign,surface,meter,reduce){
  const {camera,renderer,scene}=host,source=camera.clone();
  const ctx=surface.getContext('2d',{willReadFrequently:true});
  // Only the camera moves. Retain the hall's shadows and restore the
  // visitor's full drawing ratio at each landing, including mid-walk exit.
  const gpu=renderer.isWebGLRenderer,detail=motionDetail(true);
  const ratio=gpu?renderer.getPixelRatio():1,shadows=gpu&&renderer.shadowMap.autoUpdate;
  const eye=new Vector3(),aim=new Vector3(),v=new Vector3();
  let w=0,h=0,lens=1,previous,restoreFrom,ready=false;
  const world=(vec,x,y,z)=>{
    const [a,b]=gym.world(x,z);
    return vec.set(a,y*gym.heightScale,b);
  };
  function project(x,y,z){
    world(v,x,y,z).applyMatrix4(camera.matrixWorldInverse);
    const f=lens/-v.z;
    return [w*.5+v.x*f,h*.5-v.y*f,f*gym.scale];
  }
  function size(){
    const width=surface.clientWidth,height=surface.clientHeight;
    if(!width||!height||width===w&&height===h)return;
    w=width;h=height;
    const scale=Math.min(devicePixelRatio||1,light()?1:1.6,Math.sqrt(520000/(w*h)));
    const a=Math.ceil(w*scale),b=Math.ceil(h*scale);
    surface.width=surface.height=1;
    meter(null,true,a*b*4,'hoop');
    surface.width=a;surface.height=b;
    ctx.setTransform(a/w,0,0,b/h,0,0);
    renderer.setSize(w,h,false);
    previous=null;
  }
  function frame(f=1,leaving=false){
    size();if(!w||!h)return;
    const k=blend(f);
    const spot=station(s.index,sign);
    if(leaving){
      restoreFrom??=camera.clone();
      camera.position.copy(source.position).lerp(restoreFrom.position,k);
      camera.quaternion.copy(source.quaternion).slerp(restoreFrom.quaternion,k);
      camera.fov=mix(source.fov,restoreFrom.fov,k);
    }else{
      const t=s.phase==='walk'?blend(Math.min(1,s.clock/s.duration)):1;
      const prev=t===1?spot:station(s.from,sign);
      const x=mix(prev.x,spot.x,t),z=mix(prev.z,spot.z,t),dz=spot.targetZ-z;
      const range=Math.hypot(x,dz),setback=1.37,high=1.49;
      const distance=range+setback;
      world(eye,x*distance/range,high,z-setback*dz/range);
      // Fit the apex as well as the leather in the clear space between
      // the score strip and the grip, including short landscape windows.
      const top=h<360?52:62,bottom=h<360?78:107;
      const lo=Math.atan((spot.startY-high-.14)/setback);
      const hi=Math.atan(1.84/(setback+range*.505));
      const span=Math.max(100,h-top-bottom);
      lens=Math.min(w*.99,h*.99,span/(2*Math.tan((hi-lo)/2)));
      const elevation=(hi+lo)/2+Math.atan((top-bottom)*.5/lens);
      world(aim,0,high+distance*Math.tan(elevation),spot.targetZ);
      camera.position.copy(source.position).lerp(eye,k);
      camera.lookAt(aim);camera.quaternion.slerp(source.quaternion,1-k);
      camera.fov=mix(source.fov,360/Math.PI*Math.atan(.5*h/lens),k);
    }
    camera.aspect=w/h;camera.updateProjectionMatrix();camera.updateMatrixWorld();
    if(gpu){
      renderer.shadowMap.autoUpdate=false;
      const moving=leaving||f<1||s.phase==='walk';
      const base=moving?Math.min(ratio,1.2,Math.sqrt(384000/(w*h))):ratio;
      const quality=detail(moving,base,w,h,performance.now());
      if(quality!==renderer.getPixelRatio())renderer.setPixelRatio(quality);
    }
    renderer.render(scene,camera);
    ready=!leaving&&s.phase!=='walk'&&f===1;
  }
  // Match the cord tiers on the existing mesh. Redraw only the strands
  // closer than the ball, so the basket passes in front of a made shot.
  function net([x,y,z]){
    const {targetZ,targetY}=s.ball;
    const rows=[[targetY,.33,0],[2.74,.28,.5],[2.57,.24,0],[2.36,.21,.5]];
    const point=(i,j)=>{
      const [b,r,u]=rows[i],theta=(j+u)*tau/12;
      return [r*Math.cos(theta),b,targetZ+r*Math.sin(theta)];
    };
    function cord(a,b,r,col){
      const [u,v,f]=project(...a),[m,n,g]=project(...b);
      if(f+g<z*2)return;
      ctx.beginPath();ctx.moveTo(u,v);ctx.lineTo(m,n);ctx.lineWidth=Math.max(.84,r*f);
      ctx.strokeStyle=col;ctx.stroke();
    }
    ctx.save();ctx.beginPath();ctx.arc(x,y,z*.122,0,tau);ctx.clip();
    ctx.lineCap='round';
    for(let i=0;i<12;i++){
      cord(point(0,i),point(0,i+1),.042,'#c35121');
      cord(point(3,i),point(3,i+1),.019,'#ede8da');
      for(let j=0;j<3;j++){
        cord(point(j,i),point(j+1,i),.018,'#f5f0df');
        cord(point(j,i),point(j+1,i+(j%2?1:-1)),.018,'#f5f0df');
      }
    }
    ctx.restore();
  }
  function clear(){
    if(previous)ctx.clearRect(...previous);
    previous=null;
  }
  function paint(){
    clear();
    if(!ready||s.phase==='walk')frame();
    const spot=station(s.index,sign);
    if(s.phase==='walk'||s.phase==='scored'||s.phase==='award')return;
    const pos=flying(s.phase)?ballAt(s):[spot.x,spot.startY,spot.z];
    const ball=project(...pos),[x,y,f]=ball,r=Math.ceil(.132*f)+3;
    const roll=s.phase==='net'?s.ball.targetTime+s.clock:s.phase==='flight'?s.clock:0;
    leather(ctx,ball,reduce?.12:.12-roll*8-(s.phase==='aim'?s.power*.5:0));
    previous=[x-r,y-r,r*2,r*2];
    if(s.phase==='net'&&s.ball.made||s.phase==='flight'&&Math.abs(pos[2]-spot.targetZ)<.35)
      net(ball);
    if(s.phase!=='aim')return;
    // This spot on the actual rim plane shows where the ball would
    // cross at release. It is not a precomputed flight animation.
    const u=shotFor(spot,s.power);
    const [a,b,m]=project(u.targetX,u.targetY,u.targetZ);
    const size=Math.max(7,m*.105);
    ctx.beginPath();ctx.arc(a,b,size,0,tau);
    ctx.strokeStyle='#172f3d';ctx.lineWidth=4.25;ctx.stroke();
    ctx.strokeStyle=u.made?'#66ffc3':'#ffedcd';ctx.lineWidth=2.7;ctx.stroke();
    ctx.fillStyle=ctx.strokeStyle;ctx.beginPath();ctx.arc(a,b,2.15,0,tau);ctx.fill();
    const l=Math.min(x-r,a-size-4),t=Math.min(y-r,b-size-4);
    previous=[l,t,Math.max(x+r,a+size+4)-l,Math.max(y+r,b+size+4)-t];
  }
  function restore(){
    if(gpu){
      renderer.shadowMap.autoUpdate=shadows;
      if(renderer.getPixelRatio()!==ratio)renderer.setPixelRatio(ratio);
    }
    surface.width=surface.height=1;
    meter(null,true,0,'hoop');
  }
  return {
    transition(t,leaving){if(leaving)clear();frame(t,leaving);},
    paint,restore,resize(){
      if(!ready||surface.clientWidth!==w||surface.clientHeight!==h)frame();
    }
  };
}
