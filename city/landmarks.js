// The same place key, lettering and line art travel from the facade to the
// map. These are local mounting points in the existing architectural plans.
// Naming, entrances, transforms and teaching records belong to those plans.
import {rainGate} from './power-hall.js?v=city-power-hall-1';
import {doors,halls} from './places.js?v=island-streets-1';
import {districtById} from './districts.js?v=island-streets-1';
import {siteFor,gymSign,metroLine,stationSite,gridHall,waferLab,spaceCentre} from './architecture/sites.js';

const pi=Math.PI,west=-pi/2;
const rail='M6 3h12q2 0 2 3v10q0 2-2 2H6q-2 0-2-2V6q0-3 2-3ZM4 12h16M12 4v7M8 15h.1M16 15h.1M8 18l-3 3M16 18l3 3';
const metro='M4 17V5l8 8 8-8v12M6 20h12';
const bus='M5 6q0-3 7-3t7 3v12H5ZM5 7h14M5 13h14M8 16h.2M16 16h.2M7 19v2M17 19v2';
const camp=districtById.get('camp-visitor');
const badges=[
 // id, ink, 24-unit path, [local x, sign centre y, local z, yaw, fascia width, roofline].
 ['physics','#006b70','M8.5 3h7M10 3v6L3.8 19q-.7 2 1.8 2h12.8q2.5 0 1.8-2L14 9V3M8 13.5q2-1 4 0t4 0M12 17h.1',[0,3.48,.84,0,4.68,5.75]],
 ['art-gallery','#993e63','M4 21V5h10v8H4m0 0 10-8M14 13l6-8v16H4l10-8 6 8',[0,3.407,1.072,0,4.1,5.55]],
 ['museum','#994321','M2 8 12 3l10 5Zm3 3v6m5-6v6m4-6v6m5-6v6M3 20h18M12 6h.1',[0,3.56,.91,0,3.94,5.46]],
 ['school','#a34121','M2 9 12 4l10 5-10 5ZM6 11v6q6 5 12 0v-6m3-1v6',[0,2.908,-1.193,pi,2.738,5.04]],
 ['library','#196848','M12 6Q7 3 2.4 5v13Q7 16 12 20q5-4 9.6-2V5Q17 3 12 6v14M5.5 8.6l3 .5M15.5 9.1l3-.5',[-3.68,2.967,-1.184,pi,1.95,5.77]],
 ['sports','#126395','M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM3 12h18M12 3v18M6 6q7 6 0 12M18 6q-7 6 0 12',[...gymSign,0,5.74,18.07]],
 ['power-hall','#9f5300','M14 2 4 14h7l-1 8 10-13h-7Z',[gridHall.origin[0],3.338,gridHall.front-.949,pi,4.28,3.94]],
 ['wafer-hall','#30559c','M5 5h14v14H5ZM9 9h6v6H9ZM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3M19 9h3m-3 6h3',[waferLab.origin[0],3.16,waferLab.front-.604,pi,4.7,3.94]],
 ['spaceport','#414ca0','M7 12Q11 3 21 3q0 10-9 14Zm1-2H5l-3 5 6-1m6 2v3l-5 3 1-6m-4 1-3 4M17 9a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',[spaceCentre.hall[0]-.966,3.31,0,west,3.128,5.6]],
 ['observatory','#554389','M15 3A9 9 0 1 0 21 15 8.4 8.4 0 0 1 15 3ZM7 9v5m-2.5-2.5h5',[-2.879,3.034,-3.351,.69+pi,2.72,4.88]],
 ['hospital','#126865','M9 3h6v6h6v6h-6v6H9v-6H3V9h6Z',[0,3.39,2.388,0,3.357,5.61]],
 ['garden','#527429','M12 8C2 3-1 18 9 21q3 1 6 0C25 18 22 3 12 8ZM10 10l2-2 2 2m-2-2 2-5M8 5l4 3 5-2',[.14,2.54,-3.1,0,3.76,3.65]],
 ['fire-station','#b53827','M13 2Q18 7 15 12l4-3C25 23 4 26 4 14q0-4 5-8l.3 5Q13 7 13 2ZM12 13q-6 7 0 8 6-1 0-8Z',[-27.35,3.37,38.05,0,5.62,7.34]],
 ['police-station','#195589','M12 2q4 3 8 3v6q0 7-8 11-8-4-8-11V5q4 0 8-3ZM8 11l3 3 5-6',[-38.17,3.26,38.42,0,4.68,4.68]],
 ['shopping-centre','#016961','M5 8h14l2 13H3ZM9 10V6a3 3 0 1 1 6 0v4m-6 4q3 4 6 0',[-12,3.209,38.314,0,3.863,6.8]],
 ['cinema','#824778','M3 5h18v14H3ZM3 9h5m8 0h5M3 15h5m8 0h5M8 5v14m8-14v14'],
 ['clothing-shop','#a44d2e','M8 4q4 5 8 0l6 4-3 4-2-1v10H7V11l-2 1-3-4Z',[8,3.56,38.55,0,3.66,6.42]],
 ['market','#805622','M3 9l2-5h14l2 5q0 4-4.5 2-2 2-4.5 0-2.5 2-4.5 0Q3 13 3 9ZM5 13v7h14v-7M10 20v-5h4v5',[12.85,2.595,37.458,0,2.329,4.46]],
 ['island-station','#006477',rail,[0,3.992,4.303,0,6.34,9.36]],
 ['island-sports','#006477',rail,[stationSite.railX+3.29,3.19,stationSite.sportsPlatform[2]-.46,pi,3.59,3.95]],
 ['aviation-terminal','#0b5988','M12 2q2 0 2 6l8 6v2l-8-3v5l2 2v1l-4-1-4 1v-1l2-2v-5l-8 3v-2l8-6q0-6 2-6Z',[-37.45,3.256,61.865,pi,4.612,8.063]],
 ['passenger-pier','#075679','M3 13l9-4 9 4-3 5M6 18l-3-5m3-2V6h12v5M12 3v3m0 4v6m-9 5q2 0 3-2 3 3 6 0 3 3 6 0 1 2 3 2',[88.27,2.94,58,west,4.23,3.96]],
 ['camp-visitor','#59683f','M5 21V3m0 1h13l-3 4 3 4H5m-3 9h7',[0,2.28,-6.44,pi,2.488,4.79]],
 ...metroLine.stairs.map(s=>{const [x,z]=s.point(s.top-.49);return [s.id,'#116b64',metro,[x,2.612,z,s.axis?pi:west,s.axis?2.17:2.59,3.36]];}),
 ...['old','plaza','shops'].map(id=>['shuttle-'+id,'#785600',bus])
];
function entry([id,color,path,mount]){
  const door=doors.find(d=>d.id===id),site=door?.site||siteFor.get(id);
  const name=halls[id]?.name||districtById.get(id)?.name||(id==='market'?'鄰里市場':'');
  const base={id,name,color,path,mount};
  // One mall exterior, three directory entries. Locate the cinema on
  // the inset inside the mall, without inventing a second street door.
  const room=site?.rooms?.find(r=>r[0]===id);
  if(room){
    const [,u,w,h]=room,z=site.origin[1];
    base.floor=site.bounds([u-w/2,u+w/2,z-h/2,z+h/2]);
  }
  if(!mount)return base;
  const [u,,v,,,top]=mount;
  const [x,z]=site?site.world(u,v):[camp.x+u,camp.z+v];
  const owner=door?'plaza':site?.id||camp.id;
  const rect=site===metroLine?site.stairs.find(s=>s.id===id).shell:
    site===stationSite?id==='island-station'?site.hall:site.sportsPlatform:
    site===spaceCentre?site.hall:site?.id==='air'?site.terminal:
    site?.id==='market'?site.plot:site?.footprint;
  // Floating names clear the actual roof. Keep physical lettering on
  // the street lintel, where it remains readable beside the doorway.
  if(door?.annex)return {...base,site,owner,x,z,top:door.roof-.246,rect:door.hall.pickBounds.slice(0,4)};
  return {...base,site,owner,x,z,top:top*(site?.heightScale||1),rect:rect&&site.bounds(rect)};
}
export const landmarks=badges.map(entry);
// A second public gate can have a different bearing and doorway without
// duplicating the workshop's learning record, street block or equipment.
export const waymarks=[...landmarks];
if(rainGate){
  const {sideDoor:d,hall,roof}=gridHall.extension;
  const mount=[d.x-.55,3.48,d.z,west,3.26,roof];
  const [x,z]=gridHall.world(mount[0],mount[2]);
  waymarks.push({...rainGate,x,z,mount,site:gridHall,top:roof,rect:gridHall.bounds(hall),
    owner:gridHall.id,color:'#006650',path:'M12 2Q5 10 5 14a7 7 0 1 0 14 0Q19 10 12 2ZM8 14q0 3 3 3'});
}
export const buildingById=new Map(waymarks.map(d=>[d.id,d]));
export function emblem({path}){
  return '<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.85"><path d="'+path+'"/></svg>';
}
