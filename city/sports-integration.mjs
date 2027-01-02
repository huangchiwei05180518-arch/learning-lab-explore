import {gym,gymSign} from './architecture/sites.js';
import {courtGear,changingGear,courtsideName,viewPoint,turnstile,atGate,inFoyer,entersHall} from './architecture/arena-kit.js';
import {sportsPlan} from './architecture/arena-zones.js';
import {paving} from './ground-finish.js';
import {biaStation,hitsBia,nearBia} from './body-composition-data.mjs';
import {tank as basin,barriers,shuttleCourt} from '../packages/sports-hall/v2/layout.mjs';
import {pool,swimMove} from '../packages/sports-hall/v2/activity.mjs';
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
  doorHalfWidth:(nativeSite.doorway-.6)*CITY_SPORTS_SCALE});
const margin=.16/CITY_SPORTS_SCALE;
export const sportsBounds=Object.freeze(gym.bounds([gym.footprint[0]-.1,gym.footprint[1]+.1,rear-margin,nativeSite.innerFront+margin]));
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
// The shared activity gives the reach of a swimmer's hands. Keep the
// first-person eye behind them, including when entering at either ladder.
// The same rim governs contact, re-entry and the public five-lane model.
export {basin};
export const poolWalls=barriers.filter(b=>b!==basin&&b.x1>0);
const stroke=.88,side=.42;
export const swimLimits={x1:pool.x1+side,x2:pool.x2-side,z1:pool.z1+stroke,z2:pool.z2-stroke};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function waterPose(x,z,elevation){
 const p=sportsFrom(x,z,elevation);
 const pose=swimMove(p,p.x,p.z);
 if(!pose||Math.abs(p.y-pose.y)>.001)return null;
 const {x1,x2,z1,z2}=swimLimits;
 const [u,v]=gym.world(clamp(p.x,x1,x2),clamp(p.z,z1,z2));
 return {x:u,z:v,elevation};
}
// As the return swimmer approaches the changing-room door, keep its
// lintel clear of the frame and controls and water in the lower frame.
// Never move the eye or save a different orientation. Fade out on tilt.
export function returnSwimFrame(p,aspect,height,ease){
 if(p.room||p.flying||!(p.elevation<0)||!sportsFoot(p.x,p.z))return;
 const {z,yaw,pitch}=gym.locate(p);
 const facing=ease(-Math.cos(yaw),.52,.94);
 const near=ease(z,swimLimits.z2-6,swimLimits.z2-.2);
 const weight=near*facing*(1-ease(Math.abs(pitch+.12),.085,.49));
 if(!weight)return;
 const wide=ease(aspect,.85,1.1),short=1-ease(height,566,835);
 return {tilt:weight*(.105-.04*wide),extra:weight*(4*wide+(11-7*wide)*short)};
}
export function sportsWater(x,z,elevation,action){
 // A stale button or held input can never send the swimmer to the other bank.
 if(!action||sportsAction(x,z,elevation)!==action)return null;
 const next=nativeCitySports.sportsWater(...cityToNative(x,z),elevation,action);
 if(!next)return null;
 const [xx,y,zz]=nativeToCity(next.x,next.elevation,next.z);
 return y<0?waterPose(xx,zz,y):{x:xx,z:zz,elevation:y};
}
// City-only freestanding equipment and net posts, in the workshop frame.
// The same mount centres feed the exercise aisles and the renderer.
export const trainers=[-24.4,-19.6].flatMap(x=>[3,9,15,20.5].map(z=>[x,z]));
export const coachDesk=[-21.6,25.6];
// The lifeguard sits at the dry end of the deck, facing down the lanes.
export const guardChair=[32.55,12.35];
// Use the same point for the guided look and the walk through the door.
// Pitch is a render offset only: turning, dragging or leaving still uses
// the visitor's own heading. The ramp ends before the upper landing.
export const lobbyView=Object.freeze([0,28.726,0,.441]);
const entryZone=[-3,3,24,gym.origin[1]+5.6];
export function lobbyLift(p,ease){
 if(p.room||p.flying||p.elevation>2.55||!gym.within(p.x,p.z,entryZone))return 0;
 const {x,z,yaw,pitch}=gym.locate(p);
 const along=ease(z,entryZone[2],27.14)*(1-ease(z,gym.origin[1]-.4,entryZone[3]));
 const facing=ease(Math.cos(yaw),.67,.982)*(1-ease(Math.abs(x),.57,entryZone[1]));
 // Keep vertical drag strictly monotone even at full assistance.
 return along*facing*ease(pitch,-.54,.084)*Math.max(0,Math.min(.224,(lobbyView[3]-pitch)*.643));
}
// West sideline. Each landing has an open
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
 return Math.abs(a.z)<stand.aisle&&d>=-3*stand.tread&&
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
 [shuttleCourt.x-shuttleCourt.side-.146,shuttleCourt.x+shuttleCourt.side+.146,shuttleCourt.z-.196,shuttleCourt.z+.196],
 ...[-14.1,14.1].map(z=>[-.264,.264,z-.268,z+.268]),
 ...[...courtGear,...changingGear,...turnstile.posts,...turnstile.rails].map(([l,r,n,f])=>[l-.24,r+.24,n-.24,f+.24]),
 [-10.13,-5.342,24.22,26.036],[guardChair[0]-.95,guardChair[0]+.95,guardChair[1]-1.05,guardChair[1]+1.05],
 [coachDesk[0]-1.02,coachDesk[0]+1.12,coachDesk[1]-.45,coachDesk[1]+.46]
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
// Close the gaps between collision samples. Sweep the eye clearance
// along each actual move, leaving both open gates free.
const padded=({x1,x2,z1,z2},r)=>[x1-r,x2+r,z1-r,z2+r];
const wetSolids=[padded(basin,.34),...poolWalls.map(w=>padded(w,.6)),
 ...changingGear.map(([l,r,n,f])=>[l-.42,r+.42,n-.42,f+.42])];
const wetEdge=Math.min(...wetSolids.map(w=>w[0]));
function crossesWetWall(a,b,x,z){
 const dx=x-a,dz=z-b;
 if(!dx&&!dz)return false; // The native point test still validates old saves.
 for(const [l,r,n,f] of wetSolids){
  if(Math.max(x,a)<=l||Math.min(x,a)>=r||Math.max(z,b)<=n||Math.min(z,b)>=f)continue;
  if(a>l&&a<r&&b>n&&b<f){
   // An older save can be in the extra margin. Allow retreat, never
   // a shortcut through to the opposite side of the partition.
   const d=Math.min(a-l,r-a,b-n,f-b);
   if(a-l===d&&dx<=0||r-a===d&&dx>=0||b-n===d&&dz<=0||f-b===d&&dz>=0)continue;
   return true;
  }
  // The x and z ranges overlap. The remaining separating axis is
  // perpendicular to the segment. A corner miss stays walkable.
  if(Math.abs(dx*(n+f-2*b)-dz*(l+r-2*a))<=Math.abs(dx)*(f-n)+Math.abs(dz)*(r-l))return true;
 }
 return false;
}
export function sportsAdvance(x0,z0,elevation,x1,z1){
 if(outsideFrame(x1,z1))return null;
 const [a,b]=cityToNative(x0,z0),[c,d]=cityToNative(x1,z1);
 // At the exact lintel seam treat the crossing as the first indoor step.
 const inside=z=>Math.abs(z)<1e-6?1e-6:z;
 const arriving=nativeCitySports.sportsFoot(c,inside(d));
 if(arriving||nativeCitySports.sportsFoot(a,inside(b))){
  const next=nativeCitySports.sportsFrom(c,inside(d),elevation);
  if(next.level===3){
   const s=swimLimits;
   if(next.x<s.x1-1e-7||next.x>s.x2+1e-7||next.z<s.z1-1e-7||next.z>s.z2+1e-7)return null;
  }
  if(next.level===0&&(next.x>wetEdge||-a/CITY_SPORTS_SCALE>wetEdge)){
   const prev=nativeCitySports.sportsFrom(a,inside(b),elevation);
   if(crossesWetWall(prev.x,prev.z,next.x,next.z))return null;
  }
  if(arriving&&(next.level===0||next.level===1)){
   // Only the central flight of the seating changes height.
   const floor=standFloor(next.x,next.z);
   if(floor!==undefined){
    if(floor===null||Math.abs(floor-next.y)>stand.rise/3+.001)return null;
    if(x0===x1&&z0===z1&&Math.abs(floor-next.y)>.001)return null;
    return floor*CITY_SPORTS_SCALE;
   }
  }
  if(arriving&&next.level===0&&gymBlocked(next.x,next.z))return null;
 }
 return nativeCitySports.sportsAdvance(a,inside(b),elevation,c,inside(d));
}

// The turnstiles hold anyone coming in without a swiped card, on foot or
// with the guide. Leaving needs none.
export function closedGate(x,z,tx,tz,controls){
 if(!sportsFoot(tx,tz)||controls.active('gymGate'))return false;
 const [u,to]=gym.local(tx,tz);
 return Math.abs(u)<turnstile.posts.at(-1)[1]&&entersHall(gym.local(x,z)[1],to);
}
// What a visitor in front of the flaps has to do next.
export function gateStage(place,controls){
 if(place.room||place.flying||place.elevation)return '';
 const [u,v]=gym.local(place.x,place.z);
 if(!inFoyer(u,v)||!atGate(u,v))return '';
 return controls.active('gymGate')?'open':controls.active('gymPass')?'swipe':'card';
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
const [west,,north,south]=gym.bounds(gym.plot);
export const sportsYard=Object.freeze([
 [west-9,-41,north-8,south+1.4],
 [-41,-17,centerZ-6.5,centerZ+6.5]
].map(Object.freeze));
const inside=(x,z,[l,r,n,s])=>x>=l&&x<=r&&z>=n&&z<=s;
export const sportsGroundAt=(x,z)=>!outsideFrame(x,z)&&(sportsPaved(x,z)||
 (!inside(x,z,sportsBounds)&&sportsYard.some(rect=>inside(x,z,rect))));
// The forecourt and the pool wing share an air boundary. The approach
// formerly ended two metres inside the actual apron, trapping lateral flight.
export const sportsAirspace=(x,z)=>inside(x,z,sportsYard[0]);
export const sportsFlightArea=(x,z)=>sportsPaved(x,z)||
 inside(x,z,[west-10,sportsYard[0][1],north-10,south+2.45]);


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
