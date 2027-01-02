export const pool={x1:22.3,x2:32.7,z1:-15.7,z2:6.7};
export function available(p){
 if(p.level===3)return p.z>5.2?'southExit':p.z< -14.2?'northExit':'';
 if(p.level!==0)return '';
 if(p.x>=pool.x1&&p.x<=pool.x2&&p.z>=7&&p.z<=9.5)return 'southEntry';
 if(p.x>=pool.x1&&p.x<=pool.x2&&p.z<=-16&&p.z>=-18.1)return 'northEntry';
 if(Math.abs(p.x)<8.8&&p.z> -11.5&&p.z<11.5)return 'basket';
 return '';
}
export function swimStep(p,action){
 if(action==='southEntry')return {...p,z:6.4,level:3,y:-1.24};
 if(action==='northEntry')return {...p,z:-15.4,level:3,y:-1.24};
 if(action==='southExit')return {...p,z:7.7,level:0,y:0};
 if(action==='northExit')return {...p,z:-16.7,level:0,y:0};
 return p;
}
export function swimMove(p,x,z){
 if(p.level!==3)return null;
 if(x<pool.x1||x>pool.x2||z<pool.z1||z>pool.z2)return null;
 return{x,z,level:3,y:-1.24};
}
export function powerAt(seconds){const phase=((seconds/1.7)%1+1)%1;return 1-Math.abs(phase*2-1);}
export function shotFor(p,power){
 const z=p.z>=0?12.3:-12.3, andX=(power-.64)*2.9;
 return {x:p.x,z:p.z,startY:1.42,targetZ:z,targetX:andX,targetY:2.9,
 targetTime:.64+Math.min(.55,Math.hypot(p.x,z-p.z)/25),made:Math.abs(andX)<=.18};
}
export function positionInFlight(shot,s){
 const t=s/shot.targetTime; const arc=(t-t*t)*4*.92;
 return [shot.x+(shot.targetX-shot.x)*t,shot.startY+(shot.targetY-shot.startY)*t+arc,shot.z+(shot.targetZ-shot.z)*t];
}
