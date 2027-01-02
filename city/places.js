import {labAdvance,labFloor,labRoof} from './architecture/quantum-layout.js';
import {artWalkable} from './architecture/art-layout.js';
import {galleryAdvance,museumRoof} from './architecture/museum-layout.js';
import {campusBlocked} from './architecture/learning-plan.js';
import {civicOutsideBlocked} from './architecture/civic-plan.js';
import {onApron,shuttleObstacle} from './architecture/shuttle-plan.js';
import {gateBlocked} from './architecture/metro-plan.js';
import {defineSite,sites,stationSite,library} from './architecture/sites.js';
import {fireLookoutBlocked} from './fire-lookout.js?v=island-streets-1';
import {readingBlocked} from './campus-reading.js?v=city-campus-reading-1-sign-1';
import {fieldBlocked} from './architecture/z01-ground.js';
import {canWalkExtended} from './districts.js?v=island-streets-1';

import {sportsBounds,sportsDoor,sportsPaved,sportsGroundAt,sportsRoofTop,sportsSign,sportsZone} from './sports-integration.mjs?v=city-bia-visible-4';
export {sportsDoor};

export const halls = {
  physics: {name:'物理實驗樓', room:'量子實驗室', title:'電子雙縫實驗', action:'操作雙縫實驗', image:'bench', alt:'側看操作台上的電子源、狹縫隔板與偵測屏。', x:labFloor.position[0], station:labFloor.world(0,-5.2)},
  museum: {name:'博物館', room:'雕塑展廳', title:'迴帶', action:'近看《迴帶》', image:'ribbon', alt:'銅色的扭帶雕塑陳列在博物館展座上。', x:8, station:[8,-6]},
  'art-gallery':{name:'美術館',room:'光影展廳',title:'皮影小試驗',action:'試皮影',image:'art-gallery',alt:'光影展廳內的燈、影偶和投影幕。',x:0,station:[0,-5.8]},
  sports: {name:'體育館',room:'入口',title:'體育館',action:'朝門口前進',image:'gym',alt:'體育館波浪屋頂和正門示意。進門在服務臺領卡，中間閘門刷卡進場，左邊是健身房，右邊經更衣區到泳池。',x:sportsDoor.x,sign:sportsSign,pickBounds:[sportsBounds[0],sportsBounds[1],sportsBounds[2],sportsBounds[3],sportsRoofTop],station:[sportsDoor.x,sportsDoor.z]}
};

export const plazaStart={x:-6.8,z:7.6,yaw:Math.atan2(1.2,7.6),pitch:.015};

export function overview(aspect) {
  const spread=Math.max(1,1.85/aspect);
  return {eye:[3.1*spread,17.8*spread+0.7,36*spread], at:[0,1.65,5.1], fov:48};
}

// The planted roof in front of the plaza belongs to the library. It
// has an ordinary street entrance, not a separate interior in halls.
const [lx,lz]=library.world(0,2.6);
export const plazaTargets={...halls,library:{
  sign:[lx,4.31,lz],pickBounds:[...library.bounds(library.eaves),library.roof]
}};

// The buttons on the initial poster must work even if Three never arrives.
// Use the same camera as the plaza to place them before the first paint.
export function plazaSigns(aspect) {
  const {eye,at,fov}=overview(aspect);
  const unit=v=>{const k=Math.hypot(...v);return v.map(n=>n/k);};
  const relative=p=>p.map((n,i)=>n-eye[i]);
  const [x,y,z]=unit(relative(at)),[a,,b]=unit([-z,0,x]);
  const scale=Math.tan(fov*Math.PI/360);
  return Object.entries(plazaTargets).map(([id,hall])=>{
    const [u,v,w]=relative(hall.sign),depth=x*u+y*v+z*w;
    const px=(a*u+b*w)/(depth*scale*aspect);
    const py=(-b*y*u+(b*x-a*z)*v+a*y*w)/(depth*scale);
    return {id,px,py,depth};
  });
}

// Three street doors, three independent local rooms. The inner coordinate
// frame never moves with a campus relocation (lab/collection coordinates,
// camera poses and equipment mounts remain valid). Only the jambs and the
// short vestibule occupy the lot above ground.
function doorway(id,position,heading,tint,ink,forecourt=0){
  const hall=halls[id],footprint=[-3.622,3.622,-2.72,.25];
  // The gallery light tube, struts and soffit project over the pedestrian
  // threshold. Reserve air above the walk without extending the wall.
  const eaves=id==='art-gallery'?[...footprint.slice(0,3),1.015]:null;
  const site=defineSite({id,position,heading,origin:[0,0],footprint,forecourt,eaves});
  const [x,z]=site.world(0,.44);
  hall.sign=[x,4.61,z];
  const roof=id==='physics'?labRoof:id==='museum'?museumRoof:5.84;
  const annex=id==='physics'?[-5.392,3.622,-6.82,-2.67]:id==='museum'?[-3.622,5.392,-7.72,-2.67]:null;
  const lot=annex?[annex[0],annex[1],annex[2],footprint[3]]:footprint;
  hall.pickBounds=[...site.bounds(lot),annex?roof-.29:4.222];
  // The outside landing is far enough back to see the nameplate, lintel
  // and pavement together. Keep a clear path straight back to the jamb.
  return {id,site,tint,ink,hall,half:1.56,landing:5.78,roof,annex};
}
export const doors=[
  doorway('physics',[-8,0],0,0x137470,'#0a5755'),
  // Recess this entrance to keep the sundial and both parallax marks
  // in place. The landing ends before the reflecting pool.
  doorway('art-gallery',[0,-2.67],0,0x8d4e62,'#70334d',2.67),
  doorway('museum',[8,0],0,0xb45b35,'#813918')
];
const doorById=new Map(doors.map(d=>[d.id,d]));
export function hallAt(x,z,room){
  if(doorById.has(room))return room;
  if(sportsZone(x,z))return 'sports';
  // Older sessions predate distinct room IDs. Recover them only on restore.
  if(room==null&&z<.1&&z>-10.6){
    return ['physics','museum'].find(id=>Math.abs(x-halls[id].x)<5.5)||'plaza';
  }
  return 'plaza';
}
export function enterRoom(id){
  const hall=halls[id];
  return {room:id,elevation:0,x:hall.x,z:id==='physics'?-1.05:id==='museum'?-1.62:-1.4,yaw:0,pitch:id==='physics'?-.09:id==='museum'?.105:.022};
}
export function outsideDoor(id,dx=0,heading=0){
  const door=doorById.get(id);
  const [x,z,yaw]=door.site.pose([dx,door.landing,heading]);
  return {room:'',elevation:0,x,z,yaw,pitch:Math.cos(heading)>.49?.153:.081};
}
// The same surfaces handle manual steps, the guide and session restore.
// A stationary probe checks the exact saved floor, never a nearby storey.
export function roomAdvance(id,x,z,y,tx,tz){
  const d=doorById.get(id);
  if(!d||!Number.isFinite(y))return null;
  if(id==='physics')return labAdvance(x,z,y,tx,tz,d.half);
  if(id==='museum')return galleryAdvance(x,z,y,tx,tz,d.half);
  return y===0&&artWalkable(tx,tz,d.half)?0:null;
}
export function roomWalkable(id,x,z,y=0){
  const h=roomAdvance(id,x,z,y,x,z);
  return h!==null&&Math.abs(h-y)<.0001;
}
export function facingDoor(place){
  for(const {id,site,landing} of doors){
    const {x,z,yaw}=site.locate(place);
    if(z>=0&&z<landing+.44&&Math.abs(x)<1.91&&Math.cos(yaw)>.49)return id;
  }
  return '';
}
export function roomStep(place,x,z){
  if(place.room){
    const door=doorById.get(place.room);
    const dx=x-door.hall.x;
    // A physical step is distinct from the explicit return-to-entry action.
    // Cross at the same x, eye angle and depth, not at the map landing.
    if(!place.elevation&&z>0&&Math.abs(dx)<=door.half){
      const [wx,wz,yaw]=door.site.pose([dx,z,place.yaw]);
      return {room:'',x:wx,z:wz,yaw,elevation:0};
    }
    const h=roomAdvance(place.room,place.x,place.z,place.elevation??0,x,z);
    return h===null?null:{x,z,elevation:h};
  }
  for(const {id,site,hall,half} of doors){
    if(!site.within(x,z,site.footprint,.28))continue;
    const [dx,dz]=site.local(x,z);
    if(dz>0||Math.abs(dx)>half)continue;
    const [from,prev]=site.local(place.x,place.z);
    if(prev>=0&&Math.abs(from)<=half&&dz>=-.52&&
       roomWalkable(id,hall.x+dx,dz))return {room:id,x:hall.x+dx,z:dz,yaw:place.yaw-site.heading,elevation:0};
  }
}

export function pavilionRoof(x,z){
  for(const {site,annex,roof} of doors){
    if(site.within(x,z,site.footprint,.48)||annex&&site.within(x,z,annex,.48)
      ||site.eaves&&site.within(x,z,site.eaves,.21))return roof;
  }
  return 0;
}
export function canWalk(x,z) {
  // Campus metro gate: one post is inside the plaza, the other outside.
  // Add .24 clearance to each post's .08 × .10 half-extents.
  if(fieldBlocked(x,z)||campusBlocked(x,z)||gateBlocked(x,z)||shuttleObstacle(x,z))return false;
  for(const {site,half,annex} of doors){
    if(annex&&site.within(x,z,annex,.211))return false;
    if(!site.within(x,z,site.footprint,.171))continue;
    const [u,v]=site.local(x,z);
    if(v<=0||Math.abs(u)>half)return false;
  }
  // The shuttle apron overlaps the patrol car's turning path.
  if(onApron(x,z))return !civicOutsideBlocked(x,z);
  // The north walk ends inside the gym's front paving. Its clearance
  // band is not a platform edge. Keep both sides of this seam traversable.
  if(sportsPaved(x,z)&&stationSite.within(x,z,stationSite.northWalk,.18))return true;
  if (readingBlocked(x,z)||fireLookoutBlocked(x,z)) return false;
  // A grass verge from the old sports yard overlaps the west end of
  // the civic street. It cannot override a nearby building's walls.
  if(sportsGroundAt(x,z)&&!sites.some(s=>s===stationSite?
    s.within(x,z,s.terminal,.16)||s.distance({x,z})<.16:s.within(x,z,s.footprint,.16)))return true;
  if (Math.abs(x)>16 || z>13.8 || z< -11) return canWalkExtended(x,z);
  if (Math.abs(Math.abs(x)-4.8)<1.28 && (Math.abs(z-6.8)<.52 || Math.abs(z-11.8)<.52))return false;
  if (Math.abs(Math.abs(x)-13.7)<1.18 && [1.9,4.25,9.75].some(row=>Math.abs(z-row)<.85))return false;
  if (Math.abs(x)<2 && z>3.3 && z<7.1) return false;
  return true;
}
