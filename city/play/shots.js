// Keep the same court, flight curve, make/miss tolerance and charge
// window as a free throw. Only the approach and practice tempo change.
import {shotFor,positionInFlight,spread} from '../../packages/sports-hall/v2/activity.mjs';
import {chargePower,chargeTimeMs,shootingWindow} from '../../packages/sports-hall/v2/shot-controls.mjs';

const spots=[[0,9],[-4.55,8.22],[0,2.7]];
export const windowEdges=shootingWindow;
export const centered=(windowEdges[0]+windowEdges[1])/2;
const crossing=.49;
export function station(i,sign){
  const [x,z]=spots[i];
  const target=shotFor({x:x*sign,z:z*sign},centered);
  return {...target,range:Math.hypot(x,target.targetZ-target.z)};
}
export const aiming=phase=>phase==='ready'||phase==='miss';
export const flying=phase=>phase==='flight'||phase==='net';

export function practice(sign,award){
  const s={index:0,phase:'ready',fast:false,hits:[],power:0,clock:0};
  function phase(next){
    s.phase=next;s.clock=0;
    if(next==='award')award();
  }
  function take(){
    if(!aiming(s.phase))return;
    phase('aim');s.power=0;
  }
  function release(){
    if(s.phase!=='aim')return;
    s.ball=shotFor(station(s.index,sign),s.power);
    phase('flight');
  }
  function cancel(){
    if(s.phase==='aim')phase('ready');
  }
  function walk(){
    if(!['award','scored'].includes(s.phase))return;
    s.from=s.index;
    if(s.phase==='award'){
      s.hits=[];s.index=0;s.fast=!s.fast;
    }else s.index++;
    phase('walk');
    s.duration=.86+.16*Math.abs(s.index-s.from);
  }
  function tick(dt){
    s.clock+=dt;
    switch(s.phase){
      case 'aim':{
        // Repeated back and forth: a missed window needn't cost a shot.
        const t=s.clock*1000*(s.fast?1:[.4,.48,.56][s.index])%(2*chargeTimeMs);
        s.power=chargePower(Math.min(t,2*chargeTimeMs-t));
        break;
      }
      case 'flight':
        if(s.clock>=s.ball.targetTime){
          const extra=s.clock-s.ball.targetTime;
          phase('net');s.clock=extra;
        }
        break;
      case 'net':
        if(s.clock>=crossing){
          if(!s.ball.made){phase('miss');break;}
          s.hits.push(s.ball.targetTime);
          phase(s.hits.length===spots.length?'award':'scored');
        }
        break;
      case 'walk':if(s.clock>=s.duration)phase('ready');break;
    }
  }
  return {s,tick,take,release,walk,cancel};
}

// The original parabolic model ends at the plane of the rim. Keep
// through-basket movement below it, and let rim misses glance away.
export function ballAt(s){
  const {ball,clock:t}=s;
  if(s.phase==='flight')return positionInFlight(ball,t);
  const {targetX:x,targetY:y,targetZ:z,targetTime:span}=ball;
  if(ball.made)return [x*Math.max(.36,1-t*3),y-2.2*t/span-4.9*t*t,z];
  // Within a ball's radius of the ring it glances off; wider shots drop past.
  const deflect=Math.abs(x)<.169*spread,side=Math.sign(z);
  return [x+Math.sign(x)*t*(deflect?1.27:.34),y+t*(deflect?.58:-2.2/span)-4.9*t*t,
          z+side*t*(deflect?-1.7:.56)];
}
