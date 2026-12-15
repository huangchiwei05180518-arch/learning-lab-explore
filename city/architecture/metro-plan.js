// Fictional line. Station hardware is optional: the original ride stays
// available by walking straight to the green boarding square.
import {metroLine as line} from './sites.js';
import {fixture} from './fixtures.js';

export const archPosts=[14.55,16.51];
export function gateBlocked(x,z){
  const [u,v]=line.local(x,z);
  return Math.abs(v-12.5)<=.34&&archPosts.some(px=>Math.abs(u-px)<=.32);
}

const turn=Math.PI;
function station(id,z,campus,edge){
  const code=campus?'M2':'M1',tag=campus?'campus':'centre';
  const desk=fixture(tag+'Office',[campus?15.89:15.426,.115,z+2.037,turn],
    [-.891,.891,-.436,.586],{
      views:[[0,1.986,0,-.112]],
      ports:{[tag+'-duty']:[.516,1.203,.18],[tag+'-dispatch']:[-.506,1.136,.211]}
    });
  const ticket=fixture(tag+'Ticket',[campus?16.83:15.044,.115,z-2.023,0],[-.531,.531,-.353,.349],{
    views:[[0,1.935,0,-.142]],ports:{[tag+'-ticket']:[0,1.315,.352]}
  });
  const reader=fixture(tag+'Reader',[campus?17.35:16.645,.115,z+(campus?1.873:-1.875),campus?turn:0],
    [-.476,.476,-.252,.274],{
      views:[[0,1.501,0,-.289]],ports:{[tag+'-reader']:[0,1.077,.202]}
    });
  const map=fixture(tag+'Board',[18.87,.115,z+(campus?-2.245:2.245),campus?0:turn],
    [-1.017,1.017,-.127,.14],{
      views:[[campus?-1.122:1.122,1.927,(campus?-1:1)*.519,-.082]],
      ports:{[tag+'-map']:[0,1.526,.124]}
    });
  const bench=fixture(tag+'Bench',[campus?18.886:18.64,.115,z+(campus?1.996:-1.996),campus?turn:0],[-.912,.912,-.286,.339],{
    ports:{[tag+'-seats']:[0,.451,0]}
  });
  const columns=[[19.97,z-2.29],[19.97,z+2.29],
    ...(campus?[[15.092,z-.97],[15.092,z+.97]]:[[14.107,z-2.292],[14.107,z+2.292]])];
  const fixtures=[ticket,desk,reader,map,bench];
  const approach=[campus?14.83:12.79,edge[1],edge[2],edge[3]];
  return {id,z,campus,code,tag,edge,approach,columns,desk,ticket,reader,map,bench,fixtures,
    zone:campus?line.link:null,accent:campus?0x225377:0x0c6664,ink:campus?'#174773':'#095653'};
}
export const platforms=[
  station('metro-centre',line.centreZ,false,line.platform),
  station('metro-campus',line.campusZ,true,line.campus)
];
export const platformFor=id=>platforms.find(s=>s.id===id);

export function metroFoot(x,z){
  const [u,v]=line.local(x,z);
  if(u>=line.track[0]&&u<=line.track[1]&&v>=line.track[2]&&v<=line.track[3])return false;
  if(gateBlocked(x,z))return false;
  for(const p of platforms){
    // Leave room for the camera at the projecting counter and clipboard,
    // also on the back of the kiosk where the platform footprint ends.
    if(!line.within(x,z,p.approach,.473))continue;
    if(p.columns.some(([a,b])=>Math.abs(u-a)<=.19&&Math.abs(v-b)<=.19)||
       p.fixtures.some(b=>b.within(u,v,b.footprint,b===p.desk?.382:.158)))return false;
    if(line.within(x,z,p.approach))return true;
  }
  return line.within(x,z,line.link)?true:null;
}
