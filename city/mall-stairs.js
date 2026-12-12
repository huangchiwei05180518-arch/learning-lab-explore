// Feet and geometry share the same stair profile; no scene change or teleport.
export const cinemaStair=Object.freeze({
 left:-5.03,right:-2.98,bottom:33.06,top:36.68,level:2.55,steps:15
});
const {left,right,bottom,top,level,steps}=cinemaStair;
const riser=level/steps, tread=(top-bottom)/steps;
const inLane=x=>x>=left+.16&&x<=right-.16;
const eps=1e-7;
const inStairBody=(x,z)=>x>=left-.12&&x<=right+.12&&z>=bottom&&z<top;
export function stairFloorAt(x,z){
 if(!inLane(x)||z<bottom||z>=top)return null;
 return Math.min(steps,Math.floor((z-bottom)/tread)+1)*riser;
}
export const stairTreads=Object.freeze(Array.from({length:steps},(_,i)=>
 Object.freeze({near:bottom+i*tread,far:bottom+(i+1)*tread,y:riser*(i+1)})));
export const upperProps=Object.freeze([[-1.45,-.59,33.28,35.87],[.79,1.30,33.31,36.16]]);
const inside=(x,z,[l,r,n,s],pad=0)=>x>=l-pad&&x<=r+pad&&z>=n-pad&&z<=s+pad;
export function canWalkCinemaUpper(x,z){
 if(!inside(x,z,[-5.44,1.44,32.73,37.17]))return false;
 if(z<top && x<right+.24)return false;
 return !upperProps.some(bounds=>inside(x,z,bounds,.12));
}
export function validMallElevation(x,z,y=0){
 const stair=stairFloorAt(x,z);
 if(!Number.isFinite(y))return false;
 if(stair!==null)return Math.abs(y-stair)<eps;
 if(inStairBody(x,z)&&y===0)return false;
 return y===0||(Math.abs(y-level)<eps&&canWalkCinemaUpper(x,z));
}
export function mallWalkElevation(x,z,y,toX,toZ){
 const from=stairFloorAt(x,z),to=stairFloorAt(toX,toZ);
 if(to!==null){
  if(Math.abs(to-y)>riser+eps)return null;
  if(from!==null)return to;
  return y===0&&z<bottom?to:y>=level-eps&&z>=top&&canWalkCinemaUpper(x,z)?to:null;
 }
 if(from!==null){
  if(y<=riser+eps&&toZ<bottom&&inLane(toX))return 0;
  if(y>=level-riser-eps&&toZ>=top&&inLane(toX)&&canWalkCinemaUpper(toX,toZ))return level;
  return null;
 }
 if(y>eps)return canWalkCinemaUpper(toX,toZ)?level:null;
 if(inStairBody(toX,toZ))return null;
 return 0; // Caller still checks the original ground collision.
}
export function cinemaVerticalZone(x,z,elevation){
 if(stairFloorAt(x,z)!==null&&elevation>0)return 'cinema-stairs';
 if(elevation>=level-eps&&canWalkCinemaUpper(x,z))return 'cinema-upper';
 return null;
}
