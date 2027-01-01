import {gym,gymSign} from './architecture/sites.js';
import {courtGear,changingGear,courtsideName,viewPoint} from './architecture/arena-kit.js';
import {sportsPlan} from './architecture/arena-zones.js';
import {paving} from './ground-finish.js';
import {biaStation,hitsBia,nearBia} from './body-composition-data.mjs';
import {stair} from '../packages/sports-hall/v2/layout.mjs';
import {createSportsPhysics} from '../packages/sports-hall/v2/physics.mjs';

// The workshop still owns its layout and dynamics. This city-only rigid
// transform takes its south-facing renderer/physics frame to an east-facing lot.
// The workshop rim is at 2.90 units; city lands it at 3.05 by scaling the
// entire hall, not lifting an isolated element or changing the camera.
export const CITY_SPORTS_SCALE=gym.scale;
export const nativeCitySports=createSportsPhysics({x:0,front:0,scale:CITY_SPORTS_SCALE});
const [frontX,centerZ]=gym.position, nativeSite=nativeCitySports.sportsSite;
// The workshop frame is already uniformly scaled and rotated by pi around
// the doorway. Use the same site frame for its physics, signs and visits.
export const sportsTurn=gym.heading-Math.PI;
const c=Math.cos(sportsTurn),s=Math.sin(sportsTurn);
export function nativeToCity(x,y,z){return [frontX+x*c+z*s,y,centerZ+z*c-x*s];}
const cityToNative=(x,z)=>[(x-frontX)*c-(z-centerZ)*s,(z-centerZ)*c+(x-frontX)*s];
export function worldSports(x,y,z){return nativeToCity(...nativeCitySports.worldSports(x,y,z));}
const rear=nativeSite.innerFront-nativeSite.rear/CITY_SPORTS_SCALE;
export const sportsSite=Object.freeze({frontX,centerZ,rearX:gym.world(0,rear)[0],
  halfWidth:nativeSite.maxX,doorHalfWidth:(nativeSite.doorway-.6)*CITY_SPORTS_SCALE});
const margin=.16/CITY_SPORTS_SCALE;
export const sportsBounds=Object.freeze(gym.bounds([-37.1,37.1,rear-margin,nativeSite.innerFront+margin]));
export const sportsRoofTop=gym.roof;
const [doorX,doorZ,doorYaw,doorPitch]=gym.pose(gym.entrances.sports);
export const sportsDoor=Object.freeze({x:doorX,z:doorZ,yaw:doorYaw,pitch:doorPitch});
export const sportsSign=Object.freeze(worldSports(...gymSign));
export const sportsFoot=(x,z)=>nativeCitySports.sportsFoot(...cityToNative(x,z));
export const sportsFrom=(x,z,elevation)=>nativeCitySports.sportsFrom(...cityToNative(x,z),elevation);
export function sportsZone(x,z,elevation){
 const native=cityToNative(x,z);
 const zone=nativeCitySports.sportsZone(...native,elevation);
 if(!zone||zone==='入口外')return zone;
 const a=nativeCitySports.sportsFrom(...native,elevation);
 if(a.level===1&&standFloor(a.x,a.z)>0){
  const step=Math.round(3*a.y/stand.rise);
  return '1F · 觀眾席'+(step%3?'階梯':'第'+step/3+'排');
 }
 if(!elevation){
  const name=courtsideName(a.x,a.z);
  if(name)return '1F · '+name;
  if(Math.abs(a.x+stand.lane)<.85&&a.z>=-stand.aisle&&a.z<stand.turn+.8)return '1F · 觀賽走道';
  for(const {frame,spec} of sportsPlan.mounted){
   if(spec.area&&frame.reach(frame.id,a.x,a.z))return '1F · '+spec.area;
  }
 }
 return zone;
}
export const sportsAction=(x,z,elevation)=>{
 const native=cityToNative(x,z);
 if(nativeCitySports.sportsFoot(...native)&&nearBia(nativeCitySports.sportsFrom(...native,elevation)))return 'bia';
 return nativeCitySports.sportsAction(...native,elevation);
};
const [biaX,,biaZ]=worldSports(biaStation.spawnX,0,biaStation.spawnZ);
const [biaTX,,biaTZ]=worldSports(biaStation.x,0,biaStation.z);
export const biaApproach=Object.freeze({mode:'walk',x:biaX,z:biaZ,elevation:0,pitch:-.16,yaw:Math.atan2(biaX-biaTX,biaZ-biaTZ)});
export function sportsWater(x,z,elevation,action){
 const next=nativeCitySports.sportsWater(...cityToNative(x,z),elevation,action);
 if(!next)return null;
 const [xx,y,zz]=nativeToCity(next.x,next.elevation,next.z);
 return {x:xx,z:zz,elevation:y};
}
// City-only freestanding equipment and net posts, in the workshop frame.
// The same mount centres feed the exercise aisles and the renderer.
export const trainers=[-31,-25,-20.5].flatMap(x=>[3,9,15].map(z=>[x,z]));
export const nets=[-31,-23];
// Use the same point for the guided look and the walk through the door.
// Pitch is a render offset only: turning, dragging or leaving still uses
// the visitor's own heading. The ramp ends before the upper landing.
export const lobbyView=Object.freeze([0,28.726,0,.441]);
const entryZone=[-3,3,stair.z2-2.8,gym.origin[1]+5.6];
export function lobbyLift(p,ease){
 if(p.room||p.flying||p.elevation>2.55||!gym.within(p.x,p.z,entryZone))return 0;
 const {x,z,yaw,pitch}=gym.locate(p);
 const along=ease(z,entryZone[2],stair.z2+.34)*(1-ease(z,gym.origin[1]-.4,entryZone[3]));
 const facing=ease(Math.cos(yaw),.67,.982)*(1-ease(Math.abs(x),.57,entryZone[1]));
 // Keep vertical drag strictly monotone even at full assistance.
 return along*facing*ease(pitch,-.54,.084)*Math.max(0,Math.min(.224,(lobbyView[3]-pitch)*.643));
}
// West sideline, underneath the running deck. Each landing has an open
// cross aisle in front of the chairs, with two intermediate treads up to it.
export const stand=Object.freeze({front:11.56,depth:1.48,rise:.405,tread:.28,
 rows:3,aisle:1.27,end:7.77,seatDepth:.51,lane:10.46,turn:17.66,rail:9.88});
// The reading angle belongs to the seat, including manual arrivals and
// after closing a shift. Changing a HUD action never changes the zoom.
const [seatX,seatZ]=viewPoint(stand);
export function standLens(p,fov){
 if(fov<=69||p.elevation<=0||p.elevation>stand.rows*stand.rise*gym.scale+.01)return fov;
 const [x,z]=gym.local(p.x,p.z);
 const near=Math.min(1,Math.max(0,(5-Math.hypot(x-seatX,z-seatZ))/4));
 return fov-near*near*(3-2*near)*(fov-69);
}
// Slow down only on the central flight. Include one approach tread at
// each end so even the first step on a delayed frame cannot skip a riser.
export function onStandSteps(x,z,elevation){
 const a=sportsFrom(x,z,elevation),d=-a.x-stand.front;
 return a.level<2&&Math.abs(a.z)<stand.aisle&&d>=-3*stand.tread&&
   d<=(stand.rows-1)*stand.depth+stand.tread;
}
// undefined delegates to the hall, null blocks a rail, chair or drop.
// Keep one player clearance on each side of the stair and row entrances.
function standFloor(x,z){
 const {front,depth,rise,tread,rows,aisle,end,seatDepth}=stand;
 const d=-x-front,a=Math.abs(z),pad=.225;
 if(a>end+pad||d< -2*tread-pad||d>rows*depth+pad)return;
 if(a<=aisle-pad){
  if(d< -2*tread)return 0;
  if(d>rows*depth-pad)return null;
  const row=Math.min(rows-1,Math.floor((d+2*tread)/depth));
  const offset=d-row*depth;
  return rise*(row+(offset< -tread?1:offset<0?2:3)/3);
 }
 if(d< -pad&&a>aisle+pad)return;
 const row=Math.floor(d/depth),offset=d-row*depth;
 if(a>end-pad||d<0||row>=rows||offset<pad||offset>depth-seatDepth-pad)return null;
 return rise*(row+1);
}
const obstructions=[
 // The padded sideline rail keeps both free walkers and the route planner
 // in the spectator aisle. The court is open beyond either end.
 [-stand.rail-.265,-stand.rail+.265,-stand.end-.23,stand.end+.23],
 ...trainers.map(([x,z])=>[x-1.39,x+1.39,z-.818,z+.818]),
 ...nets.map(x=>[x-3.046,x+3.046,-12.196,-11.804]),
 ...[-14.1,14.1].map(z=>[-.264,.264,z-.268,z+.268]),
 ...[...courtGear,...changingGear].map(([l,r,n,f])=>[l-.24,r+.24,n-.24,f+.24]),
 [-10.13,-5.342,24.22,26.036],[32.697,34.517,-6.96,-4.77],
 [-29.62,-27.474,9.223,10.131]
];
export const gymBlocked=(x,z)=>hitsBia(x,z)||sportsPlan.blocked(x,z)||obstructions.some(([l,r,n,f])=>x>=l&&x<=r&&z>=n&&z<=f);
// At eye level the branching doorway piers project farther than the
// ground plan. Keep a small walking margin on all four exterior faces.
// The central opening uses the native court's exact playable clearance.
function outsideFrame(x,z){
 if(!gym.within(x,z,gym.footprint,1.31)||sportsFoot(x,z))return false;
 const [u,v]=gym.local(x,z),[l,r,n,f]=gym.footprint;
 const d=Math.abs(u);
 if(v>=f&&d*gym.scale<=sportsSite.doorHalfWidth+1e-6)return false;
 const margin=d<4.83?1.31:.891;
 return u>=l-.725&&u<=r+.725&&v>=n-.752&&v<=f+margin;
}
// The workshop treats the stair as a sloping walking surface. In the
// city its solid risers and handrails also need clearance at eye level.
// Keep the centre open on the flight and at the upstairs landing.
function hitsStair({x,z,level}){
 const pad=.34;
 if(z<stair.z1-pad||z>stair.z2+.08||x<stair.x1-pad||x>stair.x2+pad)return false;
 return (level===0&&z<stair.z1)||x<stair.x1+pad||x>stair.x2-pad;
}
export function sportsAdvance(x0,z0,elevation,x1,z1){
 if(outsideFrame(x1,z1))return null;
 const [a,b]=cityToNative(x0,z0),[c,d]=cityToNative(x1,z1);
 // At the exact lintel seam treat the crossing as the first indoor step.
 const inside=z=>Math.abs(z)<1e-6?1e-6:z;
 if(nativeCitySports.sportsFoot(c,inside(d))){
  const next=nativeCitySports.sportsFrom(c,inside(d),elevation);
  if(next.level===0||next.level===1){
   // Only the central flight changes height. The 2F loop above this
   // footprint and the main staircase keep the original workshop physics.
   const floor=standFloor(next.x,next.z);
   if(floor!==undefined){
    if(floor===null||Math.abs(floor-next.y)>stand.rise/3+.001)return null;
    if(x0===x1&&z0===z1&&Math.abs(floor-next.y)>.001)return null;
    return floor*CITY_SPORTS_SCALE;
   }
  }
  if(hitsStair(next)||(next.level===0&&gymBlocked(next.x,next.z)))return null;
 }
 return nativeCitySports.sportsAdvance(a,inside(b),elevation,c,inside(d));
}

// These three contiguous slabs use the same colour and walking datum. Start
// on the existing west plaza rim; their common edges are never overlaid.
export const sportsPavingTop=0;
export const sportsPavingColor=paving;
export const sportsFrontPaving=Object.freeze([
 [-17,-15.44,centerZ+1.05,1.1],
 [-38,-15.44,centerZ-1.05,centerZ+1.05],
 [frontX,-38,centerZ-3.5,centerZ+3.5]
].map(Object.freeze));
export const sportsPaved=(x,z)=>sportsFrontPaving.some(([l,r,n,s])=>x>=l&&x<=r&&z>=n&&z<=s);
export const sportsUnderRoof=(x,z)=>gym.within(x,z,gym.eaves,.13)||gym.within(x,z,gym.canopy,.13);
export const sportsSkyFloor=(x,z)=>sportsUnderRoof(x,z)?sportsRoofTop+.25:gym.treeAt(x,z,true);
// The west lot is solid ground, not an air bridge. Keep its southern edge
// clear of the existing station; the other sides have room to fly around.
const [west,,north,south]=sportsBounds;
export const sportsYard=Object.freeze([
 [west-9,-41,north-8,south+1.4],
 [-41,-17,centerZ-6.5,centerZ+6.5]
].map(Object.freeze));
const inside=(x,z,[l,r,n,s])=>x>=l&&x<=r&&z>=n&&z<=s;
export const sportsGroundAt=(x,z)=>!outsideFrame(x,z)&&(sportsPaved(x,z)||
 (!inside(x,z,sportsBounds)&&sportsYard.some(rect=>inside(x,z,rect))));
export const sportsFlightArea=(x,z)=>sportsPaved(x,z)||
 inside(x,z,[west-10,-43,north-10,south+2.45]);


function subtractRect(rect,mask){
 const [L,R,N,S]=rect,[a,b,c,e]=mask;
 const l=Math.max(a,L),r=Math.min(b,R),n=Math.max(c,N),s=Math.min(e,S);
 if(l>=r||n>=s)return [rect];
 return [[L,l,N,S],[r,R,N,S],[l,r,N,n],[l,r,s,S]].filter(([x0,x1,z0,z1])=>x1>x0&&z1>z0);
}
function outside(x,z,w,d,masks){
 const footprint=[x-w/2,x+w/2,z-d/2,z+d/2];
 return masks.reduce((remaining,part)=>remaining.flatMap(rect=>subtractRect(rect,part)),[footprint])
  .map(([x0,x1,z0,z1])=>[(x0+x1)/2,(z0+z1)/2,x1-x0,z1-z0]);
}
export const outsideSportsPaving=(x,z,w,d)=>outside(x,z,w,d,sportsFrontPaving);
export const outsideSportsGround=(x,z,w,d)=>outside(x,z,w,d,[sportsBounds]);
export const sportsYardGround=()=>sportsYard.flatMap(([l,r,n,s])=>
 outside((l+r)/2,(n+s)/2,r-l,s-n,[sportsBounds,...sportsFrontPaving]));
