import {course} from '../architecture/skate-plan.js';

const tick=1/120;
export const brakeGrip=2.85;
export const steeringSpan=1.92;
const clamp=(x,l,h)=>Math.min(h,Math.max(l,x));
// A point mass rolling along a flat strip. A kick imparts forward
// speed, loading an edge steers, drag and a planted foot dissipate speed.
// This is a game model, not braking advice or a real road simulator.
export function ride(signal=()=>{}){
  const s={phase:'ready',at:0,x:0,speed:0,goal:0,roll:0,yaw:0,lean:0,braking:false,
    kick:0,foot:0,gate:0,reason:'',age:0,stopped:0,high:0,actions:0,stopAt:0,try:1,brakeSpeed:0};
  const track=new Float32Array(2*Math.ceil(course.length*16+2));
  let carry=0,last=0,rewindFrom=0,rewindTime=0,brakeAt=-1;
  function phase(name){
    s.phase=name;s.age=0;signal(name);
  }
  function aim(target){
    if(['ready','rolling'].includes(s.phase))s.goal=clamp(target,-steeringSpan,steeringSpan);
  }
  function push(){
    if(s.phase==='ready')phase('rolling');
    if(s.phase!=='rolling'||s.braking||s.kick>0||s.speed>5.48)return;
    brakeAt=-1;s.actions++;
    s.kick=.68;s.stopped=0;
    s.speed=Math.min(5.55,s.speed+(s.speed<.25?2.47:1.49));
    s.high=Math.max(s.high,s.speed);signal('push');
  }
  function brake(hold){
    if(hold&&s.phase==='rolling'&&!s.braking&&s.speed>.01){
      brakeAt=s.roll;s.brakeSpeed=s.speed;s.kick=0;signal('brake');
    }
    s.braking=!!hold&&s.phase==='rolling';
  }
  function finish(reason=''){
    s.reason=reason;
    s.speed=0;s.braking=false;s.kick=0;
    phase(reason?'miss':'done');
  }
  function poseAt(u){
    const i=Math.min(last,Math.max(0,Math.round(u*16)));
    return {at:u,x:track[i*2],yaw:track[i*2+1]};
  }
  function reset(){
    if(s.phase==='rewind')return;
    rewindFrom=s.at;rewindTime=.64+.043*rewindFrom;
    s.braking=false;s.lean=0;s.kick=0;s.speed=0;
    phase('rewind');
  }
  function step(dt){
    s.age+=dt;
    s.foot+=((s.braking?1:0)-s.foot)*Math.min(1,dt*16);
    if(s.phase==='rewind'){
      const f=Math.min(1,s.age/rewindTime);
      Object.assign(s,poseAt(rewindFrom*(1-f*f*(3-2*f))));
      if(f===1){
        last=0;brakeAt=-1;
        Object.assign(s,{x:0,yaw:0,roll:0,goal:0,gate:0,high:0,actions:0,stopAt:0,
          brakeSpeed:0,stopped:0,reason:'',try:s.try+1});
        phase('ready');
      }
      return;
    }
    if(s.phase!=='rolling')return;
    s.kick=Math.max(0,s.kick-dt);
    if(!s.speed){s.stopped+=dt;return;}
    const v=s.speed;
    // Desired rolling direction is bounded. Lateral motion is a component
    // of wheel travel; changing the controls at rest cannot slide the board.
    const angle=clamp((s.goal-s.x)*1.09,-.548,.548);
    const turn=(angle-s.yaw)*Math.min(1,dt*(13-v*.87));
    s.yaw+=turn;
    s.lean+=(clamp(angle*.64+turn*6,-.375,.375)-s.lean)*Math.min(1,dt*8);
    const drag=.093+.0078*v*v+Math.abs(turn)/dt*.064;
    const deceleration=drag+(s.braking?brakeGrip:0);
    s.speed=Math.max(0,v-deceleration*dt);
    const travel=(v+s.speed)*.5*Math.min(dt,v/deceleration);
    s.roll+=travel;s.x+=travel*Math.sin(s.yaw);s.at+=travel*Math.cos(s.yaw);
    s.stopAt=s.at+Math.cos(s.yaw)*s.speed*s.speed/(2*(drag+brakeGrip));
    for(const i=Math.floor(s.at*16);last<i;){
      last++;track[2*last]=s.x;track[2*last+1]=s.yaw;
    }
    const gate=course.gates[s.gate];
    if(gate&&s.at>=gate[0]-.51){
      if(Math.abs(s.x-gate[1])>course.clearance){
        finish(s.x>gate[1]?'偏右了，提早往左壓':'偏左了，提早往右壓');return;
      }
      s.gate++;signal('gate');
    }
    if(s.at>course.stop[1]){
      finish('滑過頭了，速度快要早點煞');return;
    }
    if(s.speed===0){
      s.lean=0;s.yaw=0;s.stopped=0;
      if(brakeAt>=0&&s.at>=course.stop[0]&&s.gate===course.gates.length&&s.braking){
        s.stoppingDistance=s.roll-brakeAt;finish();
      }else signal('stopped');
    }
  }
  function advance(elapsed){
    carry+=clamp(elapsed,0,.125);
    while(carry>=tick){step(tick);carry-=tick;}
  }
  return {s,advance,push,aim,brake,reset,poseAt,scratch:track.byteLength};
}
