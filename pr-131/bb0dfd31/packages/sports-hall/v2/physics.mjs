import {step,area,ground,stair,height,barriers,postBarriers} from './layout.mjs';
import {available,swimMove,swimStep} from './activity.mjs';

// A single location in the walking world, not a portal to another renderer.
export function createSportsPhysics({x:cx=0,front=-29.4,scale=1}={}){
if(!Number.isFinite(scale)||scale<=0)throw new RangeError('Positive uniform scale required');
const sx=scale,sy=scale,sz=scale;
const innerFront=29.4;
const doorway=3.35, lip=.67;
const sportsDoor=Object.freeze({x:cx,z:front-9*scale,yaw:Math.PI,pitch:0});
const sportsSite=Object.freeze({cx,front,sx,sy,sz,innerFront,doorway,
  maxX:37*sx,rear:front+(innerFront-ground.z1)*sz});
function worldSports(x,y,z){return [cx-x*sx,y*sy,front+(innerFront-z)*sz];}
function local(x,z){return {x:(cx-x)/sx,z:innerFront-(z-front)/sz};}
const inBounds=(x,z)=>Math.abs(x-cx)<sportsSite.maxX&&z>=front&&z<sportsSite.rear;
const inApron=(x,z)=>Math.abs(x-cx)<sportsSite.maxX+1.6*scale&&z>=front-14*scale&&z<front;
function sportsFoot(x,z){return inBounds(x,z);}
function sportsFrom(x,z,elevation=0){
 const p=local(x,z), y=elevation/sy;
 if(y<-.08)return {...p,y,level:3};
 if(y>height-.015&&!(p.z>stair.z1&&p.z<stair.z2))return {...p,y,level:2};
 return {...p,y,level:y>.015?1:0};
}
const portalX=(x0,z0,x1,z1)=>x0+(x1-x0)*(front-z0)/(z1-z0);
const tooClose=(x,z)=>[...barriers,...postBarriers].some(b=>x>b.x1-.34&&x<b.x2+.34&&z>b.z1-.34&&z<b.z2+.34);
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
 if(Math.abs(dest.x)>36.2||dest.z<ground.z1+.55)return null;
 if(dest.z>ground.z2-lip&&Math.abs(dest.x)>doorway-.6)return null;
 if(moved.level===2){
   if(Math.abs(dest.x)>15.6||(dest.z< -20.73||dest.z>21||(dest.z>20.5&&Math.abs(dest.x)>1.74)))return null;
   if(Math.abs(dest.x)<11.18&&Math.abs(dest.z)<15.98)return null;
 }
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
