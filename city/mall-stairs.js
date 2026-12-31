import {homeShelves} from './architecture/department-plan.js';
import {till} from './architecture/fixtures.js';
import {storyFurniture} from './architecture/book-plan.js';
import {mezzanine,deckRails,lift,liftWalls,contains,theatreWalls,auditoriumSeats,screenBase,
  projectorBase,inBooth,inTheatre,pictureWalls,wideBank,wideScreen,inEastHouse} from './architecture/mall-plan.js';
// Feet and geometry share the same stair profile; no scene change or teleport.
export const cinemaStair=Object.freeze({
 left:-4.62,right:-2.98,bottom:33.06,top:36.68,level:2.55,steps:15
});
const {left,right,bottom,top,level,steps}=cinemaStair;
const riser=level/steps, tread=(top-bottom)/steps;
// One reversible, demand-start escalator beside the public stair. It uses
// the same fifteen tread elevations and the same landings. No new floor ID.
export const belt=Object.freeze({left:-5.41,right:left,tread,riser,speed:.63});
const powered=x=>x>=belt.left+.15&&x<=belt.right-.15;
const inLane=x=>powered(x)||x>=left+.15&&x<=right-.16;
export const ridingBelt=(x,z)=>powered(x)&&z>=bottom&&z<top;
export const atStair=(x,z)=>x>belt.left-.3&&x<right+.3&&z>bottom-.84&&z<top+.84;
const eps=1e-7;
const inStairBody=(x,z)=>x>=belt.left-.12&&x<=right+.12&&z>=bottom&&z<top;
export function stairFloorAt(x,z){
 if(!inLane(x)||z<bottom||z>=top)return null;
 return Math.min(steps,Math.floor((z-bottom)/tread)+1)*riser;
}
// Feet retain the exact tread for collision and resume. The eye follows
// its continuous pitch line so a 17 cm riser does not jerk the window.
export function stairEyeLevel(x,z,y){
 const h=stairFloorAt(x,z);
 return h!==null&&Math.abs(h-y)<eps?level*(z-bottom)/(top-bottom):y;
}
export const stairTreads=Object.freeze(Array.from({length:steps},(_,i)=>
 Object.freeze({near:bottom+i*tread,far:bottom+(i+1)*tread,y:riser*(i+1)})));
export const upperProps=Object.freeze([...homeShelves.map(s=>s.bounds),till,...storyFurniture,...deckRails,...liftWalls,...theatreWalls,
  auditoriumSeats,screenBase,projectorBase,...pictureWalls,wideBank,wideScreen]);
export function canWalkCinemaUpper(x,z){
 if(!mezzanine.some(bounds=>contains(x,z,bounds))&&!contains(x,z,lift))return false;
 if(z<top&&x>right-.1&&x<right+.24)return false;
 return !upperProps.some(bounds=>contains(x,z,bounds,.12));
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
  if(from!==null)return powered(x)===powered(toX)?to:null;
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
 if(elevation>=level-eps&&canWalkCinemaUpper(x,z)){
   if(inEastHouse(x,z,elevation))return 'cinema-east';
   if(inBooth(x,z,elevation))return 'cinema-booth';
   if(inTheatre(x,z,elevation))return 'cinema-upper';
   return 'mall-balcony';
 }
 return null;
}
