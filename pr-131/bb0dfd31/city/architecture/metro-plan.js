// Fictional line. Station hardware is optional: the original ride stays
// available by walking straight to the green boarding square.
import {metroLine as line} from './sites.js';
import {fixture} from './fixtures.js';

// Above and below use the same (x,z). Only a walk through the open end
// of a stairwell may change the floor. Flying over the roof never boards.
export const subwayY=line.datum;
const {stairs}=line;
// The gate and the on-screen inset share one face in stair coordinates.
// The sign is at street level, even though the platform origin is B1.
export function gateBoard(stair){
  return {width:2*stair.half+.48,height:.623,y:2.505,face:.228};
}
export const gateFaces=new Map(stairs.map(stair=>{
  const {width,height,y,face}=gateBoard(stair);
  const corners=[];
  for(const side of [-1,1]){
    const [x,z]=line.world(...stair.point(stair.top-face,side*width/2));
    corners.push([x,y-height/2,z],[x,y+height/2,z]);
  }
  return [stair.id,corners];
}));
export function stairAt(x,z){
  return stairs.find(s=>line.within(x,z,s.opening));
}
export function gateBlocked(x,z){
  if(!line.within(x,z,line.footprint,.3))return false;
  const [u,v]=line.local(x,z);
  return stairs.some(s=>line.within(x,z,s.shell,.13)&&
    ((s.axis?v:u)>s.top||Math.abs((s.axis?u:v)-s.at)>s.half-.15));
}
export function surfaceMetroAt(x,z){
  if(gateBlocked(x,z))return false;
  // Public sidewalk around the entrance and over the tunnel, to the pier.
  return line.within(x,z,[5.7,10.25,line.centreZ-2.14,line.centreZ+2.51])?true:null;
}
function height(s,u,v){
  const d=s.axis?v:u,off=(s.axis?u:v)-s.at;
  if(Math.abs(off)>s.half-.15||d<s.top||d>=s.end)return null;
  return subwayY*(d-s.top)/(s.end-s.top);
}
export function metroLevel(x,z,y){
  if(!(y<0)||!line.within(x,z))return '';
  if(y===subwayY&&metroFoot(x,z))return 'B1';
  const flight=stairAt(x,z),h=flight&&height(flight,...line.local(x,z));
  return h!=null&&Math.abs(h-y)<1e-4?'樓梯':'';
}
export function metroAdvance(x,z,y,tx,tz){
  if(!line.within(tx,tz,line.footprint,.48)&&!line.within(x,z,line.footprint,.48))return;
  // Never drop through a sidewalk, or walk across an opening from its side.
  if(y===0&&!gateBlocked(tx,tz))return;
  if(y>0)return;
  const [u,v]=line.local(tx,tz),[a,b]=line.local(x,z);
  for(const s of stairs){
    const d=s.axis?v:u,c=Math.abs((s.axis?u:v)-s.at);
    if(c>s.half+.43||d<s.top-.56||d>s.end+.28)continue;
    if(d>=s.end&&y<0)break;
    if(c>s.half-.15)return null;
    const last=s.axis?b:a;
    if(d<s.top)return y===0||last<=s.top+.37?0:null;
    if(y===0&&(last>s.top||Math.abs((s.axis?a:b)-s.at)>s.half-.15))return null;
    const h=height(s,u,v);
    return h!=null&&Math.abs(h-y)<.32?h:null;
  }
  if(y<0)return Math.abs(y-subwayY)<.32&&metroFoot(tx,tz)===true?subwayY:null;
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
  const approach=edge;
  return {id,z,campus,code,tag,edge,approach,columns,desk,ticket,reader,map,bench,fixtures,
    stair:stairs.find(s=>s.id===id),accent:campus?0x225377:0x0c6664,ink:campus?'#174773':'#095653'};
}
export const platforms=[
  station('metro-centre',line.centreZ,false,line.platform),
  station('metro-campus',line.campusZ,true,line.campus)
];
export const platformFor=id=>platforms.find(s=>s.id===id);

export function metroFoot(x,z){
  const [u,v]=line.local(x,z);
  if(u>=line.track[0]&&u<=line.track[1]&&v>=line.track[2]&&v<=line.track[3])return false;
  for(const p of platforms){
    // Leave room for the camera at the projecting counter and clipboard,
    // also on the back of the kiosk where the platform footprint ends.
    if(!line.within(x,z,p.approach,.473))continue;
    if(p.columns.some(([a,b])=>Math.abs(u-a)<=.19&&Math.abs(v-b)<=.19)||
       p.fixtures.some(b=>b.within(u,v,b.footprint,b===p.desk?.382:.158)))return false;
    if(line.within(x,z,p.approach))return true;
  }
  return null;
}
