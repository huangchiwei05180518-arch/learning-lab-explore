import * as T from '../vendor/three.module.js';
import {block,roof,tree,beam,blob} from '../knowledge-island/world/model-kit.js';
import {daylight,modernStation,ribbon} from '../knowledge-island/world/rail-geography-scene.js';
import {mapPoint,pathAlong} from '../knowledge-island/world/rail-geography-route.js';
import {railSegments,railStations} from '../knowledge-island/world/central-rail-geodata.js';

const factor=11;
const scenicPoint=point=>mapPoint(point).map(value=>value*factor);
// The mapped crossing is at the Taichung–Changhua boundary in the Dadu River bed.
const river=scenicPoint([56640,132510]);
const riverDirection=[-.91,-.4146];
const riverWidth=34;
const distanceToCrossing=({x,z})=>Math.hypot(x-river[0],z-river[1]);
const distanceToRiver=({x,z})=>Math.abs((x-river[0])*riverDirection[1]-(z-river[1])*riverDirection[0]);
const elevation=point=>{
  const riverApproach=Math.max(0,1-Math.max(0,distanceToRiver(point)-riverWidth*.60)/17);
  const cityApproach=Math.max(0,Math.min(1,(point.x-367)/95));
  return .22+2.1*riverApproach+2.25*cityApproach;
};
const scenicHeadings={left:Math.PI/2,front:0,right:-Math.PI/2};
const lines=railSegments.map(segment=>segment.map(scenicPoint));
const paths=lines.map(pathAlong);
const palette=[0xd1b59b,0xe7dac2,0xb49a82,0xa9b2a1,0xdbba99];
const crops=[0x899965,0x78975e,0xa6ad63,0xa6a170];

export function scenicTrainPose(ride,view='right',glance=0){
  const x=ride.x*factor,z=ride.z*factor;
  return {x,z,y:elevation({x,z}),yaw:ride.yaw+scenicHeadings[view]+glance};
}

const overRiver=point=>distanceToCrossing(point)<44&&distanceToRiver(point)<riverWidth*.51;
export const scenicRideSpeed=ride=>overRiver(scenicTrainPose(ride)) ? .44 : 1;

export function sceneryCue(ride){
  const point=scenicTrainPose(ride);
  if(overRiver(point))return '跨越大肚溪';
  if(distanceToCrossing(point)<62)return '大肚溪鐵橋一帶';
  if(point.x>405)return '臺中市區';
  const hub=scenicPoint(railStations[4].point);
  if(Math.hypot(point.x-hub[0],point.z-hub[1])<17)return '新烏日站・高鐵臺中站旁';
  if(point.x<(-62))return '彰化市區';
  return '沿線街景與田野';
}

function buildCabin(){
  const car=new T.Group();
  const frame=0x3d5c59, trim=0xc0cec1, outer=0x53766d, floor=0x566d67;
  block(car,0,.21,0,2.88,.19,8.2,floor);
  block(car,0,2.65,0,2.94,.16,8.26,trim);
  for(const x of [-1.41,1.41]){
    block(car,x,.63,0,.13,.77,8.15,outer);
    block(car,x,2.46,0,.15,.30,8.15,frame);
    for(const z of [-3.92,-1.27,1.27,3.92])block(car,x,1.67,z,.16,1.48,.20,frame);
    for(const z of [-2.75,2.75]){
      block(car,x*.79,.65,z,.52,.17,1.55,0x526a7e);
      block(car,x*.94,.93,z,.20,.53,1.56,0x657e92);
    }
  }
  for(const z of [-4.03,4.03]){
    block(car,0,.63,z,2.78,.78,.16,outer);
    block(car,0,2.44,z,2.78,.32,.16,frame);
    for(const x of [-1.31,1.31])block(car,x,1.65,z,.21,1.44,.17,frame);
  }
  for(const x of [-1.1,1.1])block(car,x,2.548,0,.22,.052,6.56,0xf1edd8);
  return car;
}

function beside(p,side,offset){
  return [p.x+Math.cos(p.yaw)*side*offset,p.z-Math.sin(p.yaw)*side*offset];
}

function tracks(scene,path){
  let previous=path.at(0);
  for(let offset=4;offset<=path.length+4;offset+=4){
    const point=path.at(offset);
    const gap=Math.hypot(point.x-previous.x,point.z-previous.z);
    if(gap<.01)break;
    const [x,z]=[(point.x+previous.x)/2,(point.z+previous.z)/2];
    const y=elevation({x,z});
    const angle=Math.atan2(point.x-previous.x,point.z-previous.z);
    block(scene,x,y-.19,z,3.3,.29,gap+.20,0x77766c,angle);
    for(const side of [-1,1]){
      const a=beside(previous,side,.61),b=beside(point,side,.61);
      beam(scene,[a[0],elevation(previous),a[1]],[b[0],elevation(point),b[1]],.095,0x394f50);
    }
    if(y>1.1&&offset%12===0)block(scene,x,(y-.23)/2,z,1.42,y-.23,1.0,0x9c9c8c,angle);
    previous=point;
  }
}

function corridor(scene,path,leg){
  for(let step=12,index=0;step<path.length;step+=12,index++){
    const p=path.at(step);
    if(distanceToRiver(p)<riverWidth*.83&&Math.hypot(p.x-river[0],p.z-river[1])<44)continue;
    if(railStations.some(({point})=>Math.hypot(p.x-scenicPoint(point)[0],p.z-scenicPoint(point)[1])<9))continue;
    const city=leg<2||leg===5&&path.length-step<45;
    for(const side of [-1,1]){
      const coast=(index+leg+side+12)%6;
      const [x,z]=beside(p,side,8+coast*1.75);
      const angle=p.yaw-Math.PI/2;
      if(city||coast===4){
        const height=(city?3.9:2.65)+coast*.72;
        const color=palette[(coast+index)%palette.length];
        block(scene,x,height*.5,z,5.9,height,7.5,color,angle);
        block(scene,x,height+.13,z,6.1,.27,7.76,0x626d64,angle);
        for(const side of [-1,1]){
          const [wx,wz]=[x+side*Math.sin(p.yaw)*3.77,z+side*Math.cos(p.yaw)*3.77];
          block(scene,wx,height*.73,wz,4.55,.52,.13,0x78998e,angle);
        }
        const [outerX,outerZ]=beside(p,side,30+coast*2.6);
        const outerHeight=3.4+(coast%4)*1.42;
        block(scene,outerX,outerHeight*.5,outerZ,9.5,outerHeight,10.8,palette[(coast+2)%palette.length],angle);
        block(scene,outerX,outerHeight+.14,outerZ,9.8,.28,11.0,0x69756a,angle);
        tree(scene,...beside(p,side,23+coast),.76,{tint:0x778c69});
      }else{
        const [fieldX,fieldZ]=beside(p,side,27+coast*.8);
        block(scene,x,.035,z,13,.055,10.45,crops[coast%crops.length],angle);
        block(scene,fieldX,.026,fieldZ,20,.047,10.8,crops[(coast+1)%crops.length],angle);
        if(index%2===0){
          for(let row=-1;row<=1;row++){
            block(scene,x+row*1.33*Math.cos(angle),.081,z-row*1.33*Math.sin(angle),.14,.031,9.3,0xb4b17b,angle);
          }
        }
        if(coast%3===0)tree(scene,...beside(p,side,20),.94,{tint:0x728a58});
      }
    }
  }
}

function platforms(scene){
  for(let i=0;i<railStations.length;i++){
    const path=paths[Math.min(i,paths.length-1)];
    const p=path.at(i===paths.length?path.length:0);
    const [x,z]=beside(p,1,3.48);
    const y=elevation(p);
    block(scene,x,y+.11,z,3.62,.45,18.5,0xd3ccb2,p.yaw);
    block(scene,x,y+3.02,z,3.94,.17,14.4,0x516e66,p.yaw);
    for(const d of [-5.5,0,5.5]){
      block(scene,x+d*Math.sin(p.yaw),y+1.49,z+d*Math.cos(p.yaw),.16,3.06,.16,0x6e897c);
    }
    const [sx,sz]=beside(p,1,10.1);
    if(i===0||i===6||i===4)modernStation(scene,sx,sz,i!==6);
    else{
      block(scene,sx,1.40,sz,8,2.8,6.2,0xd4bd9b,p.yaw);
      roof(scene,sx,2.8,sz,8,6.2,.56,0x6d7569,'hip');
    }
  }
}

export function makeTrainScenery(){
  const scene=daylight(0xbbd2d1);
  scene.fog=new T.FogExp2(0xc8d9d5,.011);
  block(scene,110,-.39,320,1100,.77,760,0xa7aa7a);
  const edges=[-67,67].map(d=>[river[0]+d*riverDirection[0],river[1]+d*riverDirection[1]]);
  ribbon(scene,edges,.035,riverWidth*1.65,0xc4b38c,.015);
  ribbon(scene,edges,.05,riverWidth,0x669aa2,.014);
  const sandbar=edges.map(([x,z])=>[x+.9,z-9.6]);
  ribbon(scene,sandbar,.063,3.1,0xbdad81,.013);
  for(const [x,z,w,h,d] of [[58,410,30,12,46],[94,431,29,15,40],[54,462,29,18,32]]){
    blob(scene,x,.6,z,w,h,d,0x83976d,.28);
  }
  paths.forEach((path,i)=>{tracks(scene,path);corridor(scene,path,i);});
  platforms(scene);
  const train=buildCabin();
  scene.add(train);
  return {scene,train};
}
