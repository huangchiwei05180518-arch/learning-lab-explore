import {oldTaichungStation} from './taichung-station.js?v=city-taichung-2-public-interiors-1';

export const railTourEntry={x:oldTaichungStation.x,z:54.65,yaw:0,pitch:.10};
export const roundhouseSite={x:-96.5,z:railTourEntry.z};
const walkZ=railTourEntry.z, seamX=-67, borderX=-76, arrivingX=-85.5;
const forecourtPose={x:railTourEntry.x,z:walkZ};
export const railTourRoundhouseEntry={x:-87.5,z:walkZ,yaw:Math.PI/2,pitch:-.10};

export function railWalkable(x,z){
  return (x<=seamX&&x>=-86&&Math.abs(z-walkZ)<=1.85)
    || (x<=-84&&x>=-88.7&&Math.abs(z-walkZ)<=4.65);
}

export function railWalkStage(x,z){
  if(railWalkable(x,z))return x<=arrivingX?'roundhouse':x<=borderX?'changhua':'taichung';
  if(z>=48&&z<=57.8&&x>=seamX&&x<=-52)return 'station';
  return '';
}

export function railModelInRange({mode,x,z}){
  return mode==='walk'&&x<=seamX-1.5&&Math.abs(z-walkZ)<=7;
}

export function buildRailWalk(b){
  const stone=0xe4d6b8,green=0x227a72,rail=0x586461,sleeper=0x8c7258;
  function floor(color,l,r,z,depth,height){b.box(color,(l+r)/2,height-.06,z,r-l,.12,depth);}
  floor(0xa9b58f,-108,-67.4,walkZ,30,.006);
  floor(stone,-88.8,-67.6,walkZ,3.7,.098);
  floor(stone,-88.8,-84,walkZ,9.3,.099);
  floor(green,-88.75,-57.25,walkZ,.16,.106);
  floor(0xb4a98c,-96.2,-67.6,walkZ-3.05,1.72,.097);
  for(const offset of [-.43,.43]) floor(rail,-96.2,-67.6,walkZ-3.05+offset,.08,.173);
  for(let x=-68.4;x>-96;x-=.91)b.box(sleeper,x,.117,walkZ-3.05,.16,.07,1.49);
  for(const x of [-59,-66,-72,-79,-85]){
    for(const direction of [-1,1]){
      const z=walkZ+direction*.32;
      const angle=-direction*Math.PI/4;
      b.box(green,x,.112,z,.60,.018,.087,0,angle,0);
    }
  }
  for(const z of [walkZ-1.62,walkZ+1.62])b.box(green,borderX,.57,z,.27,1.14,.20);
  floor(green,borderX-.13,borderX+.13,walkZ,3.48,.126);
  for(const x of [-69.8,-77.8,-85]){
    b.rod(rail,x,1.21,walkZ+2.05,.08,2.42,.08);
    b.box(0xffefc2,x,2.44,walkZ+2.05,.32,.15,.29);
  }
  for(const [x,z,h] of [[-72,walkZ-6,3],[-78,walkZ+6,3.5],[-83.3,walkZ-6,3.8],[-101,walkZ-10,4.2],[-104,walkZ+8,4]]){
    b.rod(sleeper,x,h*.42,z,.12,h*.84,.12);
    b.ball(0x6f956b,x,h*.78,z,h*.32,h*.32,h*.29);
  }
}

export function createRailTour(){
  let stops=[],direction='',origin;
  function cancel(){stops=[];direction='';}
  const turnDelta=(goal,current)=>Math.atan2(Math.sin(goal-current),Math.cos(goal-current));
  const limit=(value,step)=>Math.max(-step,Math.min(step,value));
  return {
    get direction(){return direction;},
    cancel,
    start(place,way){
      const stage=railWalkStage(place.x,place.z);
      if(!stage||!['out','back'].includes(way)||(way==='out'&&stage==='roundhouse')||(way==='back'&&stage==='station'))return false;
      if(stage==='station')origin={x:place.x,z:place.z,yaw:place.yaw,pitch:place.pitch};
      const end=way==='out'?railTourRoundhouseEntry:origin??railTourEntry;
      stops=[{x:place.x,z:walkZ},way==='out'?railTourRoundhouseEntry:forecourtPose,end];
      direction=way;
      return true;
    },
    advance(place,dt,translate){
      let budget=dt*6.24;
      while(stops.length&&budget>.000001){
        const point=stops[0], dx=point.x-place.x,dz=point.z-place.z;
        const gap=Math.hypot(dx,dz);
        if(gap<.00001){
          if(stops.length===1){
            const yaw=turnDelta(point.yaw,place.yaw),pitch=point.pitch-place.pitch;
            const step=4*dt;
            if(Math.max(Math.abs(yaw),Math.abs(pitch))>step){
              place.yaw+=limit(yaw,step);place.pitch+=limit(pitch,step);return;
            }
            Object.assign(place,{yaw:point.yaw,pitch:point.pitch});direction='';
          }
          stops.shift();
          continue;
        }
        const step=Math.min(budget,gap), angle=Math.atan2(-dx,-dz);
        place.yaw+=limit(turnDelta(angle,place.yaw),5*dt);
        place.pitch*=Math.max(0,1-7*dt);
        const x=place.x,z=place.z;
        translate(dx/gap*step,dz/gap*step);
        if(Math.hypot(x-place.x,z-place.z)<.000001){cancel();break;}
        budget-=step;
      }
    }
  };
}
