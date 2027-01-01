// Z01 | Clearance study, NOT a playable dispatch. The sample follows
// the rear axle from its real bay. Its tangent is the direction of travel.
import {fire,clinic} from './sites.js';
import {units,pullOut,wheelFrame} from './fire-plan.js';

export const responseUnit=units.find(u=>u.id==='medical');
const {axis,outer}=clinic.services.door;
export const [redX,redZ]=clinic.world(axis,outer);
const departure=pullOut(responseUnit,0),exit=pullOut(responseUnit,1);
const axle=wheelFrame.rear*responseUnit.scale;
const radius=exit.z-(departure.z-axle);
const [mouth,avenue]=fire.world(exit.x-axle,exit.z);
const [bay,rest]=fire.world(responseUnit.x,responseUnit.z-axle);
const curb=avenue-radius;
const road=-18.74,stem=-17.806,clinicLane=15.55;
const end=redZ+2.08;
const turn=clinicLane+radius;
const pi=Math.PI;
// Offset the rear door from the red entrance. The hospital entrance axis
// itself would put the van through a column of the raised fire gallery.
export const dockX=redX-1.68;
export const transfer=[dockX,end];
export const emergencyApron=[dockX-3.342,redX+3.3,13.49,turn+3.95];
export const notch=[dockX+1.418,17.92];
export const refugeX=dockX-2.791;
const ramp={id:'urgent-turn',name:'急診迴車區',x:dockX,z:turn};
export function apronAt(x,z){
  const [l,r,n,s]=emergencyApron;
  if(x>=l&&x<=r&&z>=n&&z<=s&&(x<=notch[0]||z<=notch[1]))return ramp;
}

// Join the middle straight with two reverse curves. No lateral teleport
// at a curb and no instantaneous changes of heading at a junction.
const shiftStart=37.59,shiftEnd=28.51;
const run=shiftStart-shiftEnd,offset=stem-road;
const shiftR=(run*run+offset*offset)/(4*offset);
const swing=2*Math.atan2(offset,run);
const half=pi/2;
// A line has two end points. A bend gives centre, radius, start and end
// angles. Interpreting these once keeps the paint and sweep test aligned.
export const mainLane=[
  [mouth,avenue,road-radius,avenue],
  [road-radius,curb,radius,0,half],
  [road,curb,road,shiftStart],
  [road+shiftR,shiftStart,shiftR,-half,-half-swing],
  [stem-shiftR,shiftEnd,shiftR,half-swing,half],
  [stem,shiftEnd,stem,turn],
  [stem-radius,turn,radius,half,pi],
  [stem-radius,clinicLane,dockX+radius,clinicLane]
];
const depot=dir=>[
  [bay,rest,bay,curb],
  [bay+dir*radius,curb,radius,-dir*half,0]
];
const apron=[
  [dockX+radius,turn,radius,pi,1.5*pi],
  [dockX,turn,dockX,end,true,'back']
];
export const responseRoute=[...depot(1),...mainLane,...apron];
export const returnRoute=[
  [dockX,end,dockX,clinicLane-radius],
  [dockX+radius,clinicLane-radius,radius,-half,0],
  ...mainLane.slice().reverse().map(a=>a.length===4?[a[2],a[3],a[0],a[1]]:[...a.slice(0,3),a[4],a[3]]),
  [mouth,avenue,bay-radius,avenue],
  [bay-radius,curb,radius,0,half,'back'],
  [bay,curb,bay,rest,true,'back']
];
export function traceLine(segments,spacing){
  const path=[];
  for(const [x,z,k,a,b,reverse] of segments){
    const arc=b!==undefined&&b!==true;
    const d=arc?Math.abs(b-a)*k:Math.hypot(k-x,a-z);
    const count=Math.ceil(d/spacing);
    for(let j=0;j<=count;j++){
      const t=j/count,f=arc?a+(b-a)*t:0;
      const yaw=arc?Math.sign(b-a)*half+f:Math.atan2(k-x,a-z);
      path.push({x:arc?x+k*Math.sin(f):x+(k-x)*t,z:arc?z+k*Math.cos(f):z+(a-z)*t,
        yaw:yaw+(reverse?pi:0),reverse:!!reverse,m:j?d/count:0});
    }
  }
  return path;
}
