import {sites} from './architecture/sites.js';
import {fireLookoutBlocked} from './fire-lookout.js?v=island-streets-1';
import {readingBlocked} from './campus-reading.js?v=city-campus-reading-1-sign-1';
import {canWalkExtended} from './districts.js?v=island-streets-1';

import {sportsBounds,sportsDoor,sportsGroundAt,sportsRoofTop,sportsSign,sportsZone} from './sports-integration.mjs?v=city-bia-visible-4';
export {sportsDoor};

export const halls = {
  physics: {name:'物理實驗樓', room:'量子實驗室', title:'電子雙縫實驗', action:'操作雙縫實驗', image:'bench', alt:'側看操作台上的電子源、狹縫隔板與偵測屏。', x:-8, sign:[-8,6.8,0], station:[-8,-5.2]},
  museum: {name:'博物館', room:'雕塑展廳', title:'迴帶', action:'近看《迴帶》', image:'ribbon', alt:'銅色的扭帶雕塑陳列在博物館展座上。', x:8, sign:[8,5.9,0], station:[8,-6]},
  sports: {name:'體育館',room:'入口',title:'體育館',action:'朝門口前進',image:'sports-cover',alt:'磚紅色體育館入口示意。',x:sportsDoor.x,sign:sportsSign,pickBounds:[sportsBounds[0],sportsBounds[1],sportsBounds[2],sportsBounds[3],sportsRoofTop],station:[sportsDoor.x,sportsDoor.z]}
};

export const plazaStart={x:-6.8,z:7.6,yaw:Math.atan2(1.2,7.6),pitch:.015};

export function hallAt(x,z) {
  if(sportsZone(x,z))return 'sports';
  return ['physics','museum'].find(id => Math.abs(x-halls[id].x)<5.5 && z<0.1 && z>-10.6) || 'plaza';
}

export function canWalk(x,z) {
  // Campus metro gate: one post is inside the plaza, the other outside.
  // Add .24 clearance to each post's .08 × .10 half-extents.
  if(Math.abs(z-12.5)<=.34&&(Math.abs(x-14.55)<=.32||Math.abs(x-16.51)<=.32))return false;
  if (readingBlocked(x,z)||fireLookoutBlocked(x,z)) return false;
  // A grass verge from the old sports yard overlaps the west end of
  // the civic street. It cannot override a nearby building's walls.
  if(sportsGroundAt(x,z)&&!sites.some(s=>s.within(x,z,s.footprint,.16)))return true;
  if (Math.abs(x)>16 || z>13.8 || z< -11) return canWalkExtended(x,z);
  for (const hall of [halls.physics,halls.museum]) {
    const dx=Math.abs(x-hall.x);
    if (dx<5.65 && z>-10.95 && z<.42) {
      if (dx>5.02 || z< -10.05 || (z>-.44 && dx>1.72)) return false;
      if (Math.abs(x-hall.station[0])<2.05 && Math.abs(z-hall.station[1])<1.25) return false;
    }
  }
  if (Math.abs(Math.abs(x)-4.8)<1.28 && (Math.abs(z-6.8)<.52 || Math.abs(z-11.8)<.52))return false;
  if (Math.abs(Math.abs(x)-13.7)<1.18 && [1.9,4.25,9.75].some(row=>Math.abs(z-row)<.85))return false;
  if (Math.abs(x)<2 && z>3.3 && z<7.1) return false;
  return true;
}
