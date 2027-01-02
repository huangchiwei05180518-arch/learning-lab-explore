import * as T from '../../vendor/three.module.js';
import {shell} from '../architecture/shell.js';
import {strip} from './approach.js';
import {paint,seascape,cumulus} from './approach-coast.js';

const white=0xfff9de,red=0xe45a36,slate=0x284358;
const sockX=-16,sockSites=[83,138];
function fittings(dst,night){
  const parts=[],s=shell(parts);
  const {box,tube,face}=s;
  // A breakwater and two hangar lights. The centre of the simulation
  // stops just behind the existing hardstand, not under the airport.
  const length=strip.threshold+5;
  box(0x907e66,0,-1,4+length/2,24,1.48,length);
  // The shoulders end at the asphalt, never underneath it. A nearly
  // coplanar full slab can obscure half the runway on a long approach.
  const edge=strip.width/2,apron=8.7,verge=11.5;
  for(const a of [-1,1]){
    box(0x96ae6e,a*(apron+verge)/2,-.33,4+length/2,verge-apron,.56,length);
    box(0xadac99,a*(edge+apron)/2,-.212,5+length/2,apron-edge,.408,length-2);
  }
  box(0xadac99,0,-.212,strip.threshold+4,strip.width,.408,8);
  box(0x96ae6e,0,-.33,strip.threshold+8.5,apron*2,.56,1);
  const pole=(c,x,z,a,b,r,u=r)=>tube(c,[x,a,z],[x,b,z],r,u,9);
  // Low-profile windsocks at the touchdown zone. Keep supporting
  // structures out of the lateral clearance envelope.
  for(const z of sockSites){
    box(slate,sockX,-.55,z,1.94,1.39,1.94);
    box(white,sockX,.19,z,2.1,.11,2.1);
    pole(slate,sockX,z,.19,3.9,.088,.044);
  }
  for(const x of [-1,1]){
    for(let d=6;d<153;d+=4)box(0x87958b,11.75*x,-.58,d,.82,.68,2.87,0,.36,.31);
    for(let d=147;d<=204;d+=7.5){
      const p=d===177?9:3;
      for(let t=1;t<=p;t+=2){
        box(0x80544a,t*x,-.48,d,.14,1.36,.14);
        box(white,t*x,.23,d,.52,.28,.28);
      }
    }
  }
  // Two beacons on rocks identify the passage, even with reduced detail.
  function beacon(x,z,h){
    pole(night?0x3b586b:0x536d68,x,z,-1,h+.18,3.01,1.19);
    for(let i=0;i<4;i++)pole(i%2?white:red,x,z,h+i*1.45,h+(i+1)*1.45,1.02-.09*i,.93-.09*i);
    pole(slate,x,z,h+5.8,h+6.12,1.09);
    pole(0xffdc73,x,z,h+6.12,h+7.24,.69);
    pole(red,x,z,h+7.24,h+8.07,1.16,.06);
  }
  beacon(-47,122,6);beacon(55,171,7);
  for(const [x,z,l] of [[24,222,1],[-36,157,.8],[52,86,.68],[-18,298,.67]]){
    s.group(x,-.92,z,.33,()=>{
      box(white,0,.27,0,.99,.62,4.18);
      box(slate,0,.385,0,1.01,.19,4.24);
      box(slate,0,2.91,0,.05,5.75,.05);
      const flag=(a,b,c,ink)=>{face(ink,a,b,c);face(ink,c,b,a);};
      flag([0,5.67,0],[.31,1,.07],[.08,1,2.39],white);
      flag([0,4.94,0],[.03,1,-2.13],[.26,1,-.18],red);
    },l);
  }
  // Warm pools on the water side and the last pairs of taxiway lights.
  for(const a of [-1,1])for(let z=12;z<142;z+=5){
    box(z<38?0x62d7ff:night?0xffedb3:0xfff6c5,7.49*a,.12,z,.21,.18,.35);
  }
  s.finish();
  dst.add(...parts);
}
function streamer(dst,z){
  const parts=[],s=shell(parts);
  for(let i=0;i<5;i++){
    const point=j=>[j*.49,-.004*j*j,0];
    s.tube(i%2?white:0xff591d,point(i),point(i+1),.417-.043*i,.374-.043*i,9);
  }
  s.finish();
  const arm=new T.Group();
  arm.add(...parts);arm.position.set(sockX,3.89,z);
  dst.add(arm);
  return arm;
}
function paintStrip(dst,night){
  const t=strip.threshold,half=strip.width/2;
  const floor=paint(dst),ink=paint(dst,{polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-3});
  const line=(x,z,w,d,c=white)=>ink.rect(x,.018,z,w,d,c);
  const hue=night?0x303e52:0x485966;
  for(let j=0;j<7;j++){
    floor.rect(j===0?0:(j%2?1:-1)*Math.ceil(j/2)*2,0,(t+5.5)/2,2,t-5.5,j%3?hue:night?0x354456:0x465462);
  }
  floor.done();
  // Touchdown bars, shoulder lines, centre dashes and threshold piano keys.
  for(const a of [-1,1]){
    line(a*(half-strip.inset),85,.21,116);
    line(a*(half+1.33),85,.15,116,0xffb649);
    for(let i=0;i<5;i++)line(a*(1.38+i*1.07),t-3,.66,4.6);
    for(let j=0;j<3;j++)line(a*(4.51+j*.54),126,.32,4.9);
    for(let i=0;i<2;i++)line(a*(4.27+i*.59),92,.4,4.3);
    line(a*4.38,111,1.66,7.6);
    for(let z=strip.last;z<strip.first;z+=5)line(a*7.89,z,.52,3.7,0x8cffe2);
  }
  line(0,t-.32,14,.54,0xaeffe9);
  for(let z=34;z<128;z+=7.5)line(0,z,.3,3.9);
  line(0,18,.24,26,0xffb649);
  // Direction 36 points towards the terminal on today's north-facing apron.
  for(const side of [-1,1]){
    const x=side*1.64;
    for(const z of [131,133.45,135.9])line(x,z,2.29,.59);
    line(x+side*-.88,133.45,.55,4.9);
    if(side>0)line(x+.88,134.73,.55,2.55);
  }
  ink.done();
}

function shadow(dst){
  const g=paint(dst,{transparent:true,depthWrite:false,color:0x152b44,opacity:.36});
  const p=(x,z)=>g.v(x,.048,z,0xffffff);
  g.rect(0,.048,.1,1.42,9.7,0xffffff);
  for(const a of [-1,1]){
    g.quad(p(.1,-1.44),p(4.88*a,2.27),p(4.79*a,2.64),p(.1,1.16));
    g.quad(p(.1,3.24),p(1.97*a,4.7),p(1.9*a,5.1),p(.1,4.68));
  }
  return g.done();
}

export function trainingField(dst,night){
  const sky=seascape(dst,night);
  fittings(dst,night);paintStrip(dst,night);
  const sleeves=sockSites.map(z=>streamer(dst,z));
  const shade=shadow(dst);
  cumulus(dst,night);
  dst.traverse(m=>{if(m.isMesh)m.userData.localGeometry=true;});
  return {shade,sky,sleeves};
}
