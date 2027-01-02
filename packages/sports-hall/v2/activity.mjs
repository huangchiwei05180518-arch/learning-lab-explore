import {tank,court} from './layout.mjs';
// The reach of the water inside the coping, with a hand's width to spare.
export const pool={x1:tank.x1+.3,x2:tank.x2-.3,z1:tank.z1+.3,z2:tank.z2-.3};
const {z1:north,z2:south}=tank;
export function available(p){
 if(p.level===3)return p.z>south-1.8?'southExit':p.z<north+1.8?'northExit':'';
 if(p.level!==0)return '';
 if(p.x>=pool.x1&&p.x<=pool.x2&&p.z>=south&&p.z<=south+2.5)return 'southEntry';
 if(p.x>=pool.x1&&p.x<=pool.x2&&p.z<=north&&p.z>=north-1.5)return 'northEntry';
 if(Math.abs(p.x)<8.8&&Math.abs(p.z)<11)return 'basket';
 return '';
}
export function swimStep(p,action){
 if(action==='southEntry')return {...p,z:south-.6,level:3,y:-1.24};
 if(action==='northEntry')return {...p,z:north+.6,level:3,y:-1.24};
 if(action==='southExit')return {...p,z:south+.7,level:0,y:0};
 if(action==='northExit')return {...p,z:north-.7,level:0,y:0};
 return p;
}
export function swimMove(p,x,z){
 if(p.level!==3)return null;
 if(x<pool.x1||x>pool.x2||z<pool.z1||z>pool.z2)return null;
 return{x,z,level:3,y:-1.24};
}
export function powerAt(seconds){const phase=((seconds/1.7)%1+1)%1;return 1-Math.abs(phase*2-1);}
// A 0.45 m ring and a 0.25 m ball leave under 10 cm each side. The sideways
// spread is matched to it, so the release window on the meter is unchanged.
export const ball=.119,spread=1.5;
// Cord rows of the net: height, radius and half-turn of each row.
export const netRows=[[court.ringY,court.rim,0],[2.74,.18,.5],[2.57,.155,0],[2.4,.135,.5]];
export function shotFor(p,power){
 const z=p.z>=0?court.ring:-court.ring, andX=(power-.64)*spread;
 return {x:p.x,z:p.z,startY:1.42,targetZ:z,targetX:andX,targetY:court.ringY,
 targetTime:.64+Math.min(.55,Math.hypot(p.x,z-p.z)/25),made:Math.abs(andX)<=court.rim-ball};
}
export function positionInFlight(shot,s){
 const t=s/shot.targetTime; const arc=(t-t*t)*4*.92;
 return [shot.x+(shot.targetX-shot.x)*t,shot.startY+(shot.targetY-shot.startY)*t+arc,shot.z+(shot.targetZ-shot.z)*t];
}
