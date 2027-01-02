import {step,area,hall,ground,barriers} from './layout.mjs';
import {available,swimMove,swimStep} from './activity.mjs';

// A single location in the walking world, not a portal to another renderer.
export function createSportsPhysics({x:cx=0,front=-hall.z2,scale=1}={}){
if(!Number.isFinite(scale)||scale<=0)throw new RangeError('Positive uniform scale required');
const sx=scale,sy=scale,sz=scale;
const innerFront=hall.z2;
const doorway=3.35, lip=.67;
const sportsDoor=Object.freeze({x:cx,z:front-9*scale,yaw:Math.PI,pitch:0});
const sportsSite=Object.freeze({cx,front,sx,sy,sz,innerFront,doorway,
  // Native X is mirrored: the pool wing is on the low side of the plan.
  minX:cx-hall.x2*sx,maxX:cx-hall.x1*sx,rear:front+(innerFront-ground.z1)*sz});
function worldSports(x,y,z){return [cx-x*sx,y*sy,front+(innerFront-z)*sz];}
function local(x,z){return {x:(cx-x)/sx,z:innerFront-(z-front)/sz};}
const inBounds=(x,z)=>x>sportsSite.minX&&x<sportsSite.maxX&&z>=front&&z<sportsSite.rear;
const inApron=(x,z)=>x>sportsSite.minX-1.6*scale&&x<sportsSite.maxX+1.6*scale&&z>=front-14*scale&&z<front;
function sportsFoot(x,z){return inBounds(x,z);}
function sportsFrom(x,z,elevation=0){
 const p=local(x,z), y=elevation/sy;
 if(y<-.08)return {...p,y,level:3};
 return {...p,y,level:y>.015?1:0};
}
const portalX=(x0,z0,x1,z1)=>x0+(x1-x0)*(front-z0)/(z1-z0);
const tooClose=(x,z)=>barriers.some(b=>x>b.x1-.34&&x<b.x2+.34&&z>b.z1-.34&&z<b.z2+.34);
function sportsAdvance(x0,z0,elevation,x1,z1){
 const a=inBounds(x0,z0),b=inBounds(x1,z1);
 if(!a&&!b)return undefined;
 if(a!==b){
   if(!(Math.min(z0,z1)<front&&Math.max(z0,z1)>=front))return null;
   if(Math.abs(portalX(x0,z0,x1,z1)-cx)>(doorway-.6)*sx||Math.abs(elevation)>.023*sy)return null;
   if(a)return 0;
 }
 const dest=local(x1,z1),prior=a?sportsFrom(x0,z0,elevation):{...dest,y:0,level:0};
 const moved=prior.level===3?swimMove(prior,dest.x,dest.z):step(prior,dest.x,dest.z);
 if(!moved)return null;
 if(moved.level===0&&tooClose(dest.x,dest.z))return null;
 // Exterior footprint and player radius control side/back walls.
 if(dest.x<ground.x1+.6||dest.x>ground.x2-.6||dest.z<ground.z1+.55)return null;
 if(dest.z>ground.z2-lip&&Math.abs(dest.x)>doorway-.6)return null;
 return moved.y*sy;
}
function sportsZone(x,z,h=0){
 if(inBounds(x,z)){const p=sportsFrom(x,z,h);return p.level===3?'1F · 泳道':area(p);}
 return inApron(x,z)&&Math.abs(x-cx)<4.5*scale?'入口外':'';
}
function sportsAction(x,z,h){return inBounds(x,z)?available(sportsFrom(x,z,h)):'';}
function sportsWater(x,z,h,action){
 if(!inBounds(x,z)||!['southEntry','northEntry','southExit','northExit'].includes(action))return null;
 const p=sportsFrom(x,z,h), n=swimStep(p,action);
 if(n===p||n.level===p.level)return null;
 const [xx,y,zz]=worldSports(n.x,n.y,n.z);return {x:xx,z:zz,elevation:y};
}

return Object.freeze({sportsDoor,sportsSite,worldSports,sportsFoot,sportsFrom,sportsAdvance,sportsZone,sportsAction,sportsWater});
}
