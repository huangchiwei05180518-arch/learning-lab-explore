import {exhibitionRun} from './exhibition-plan.js';
// The internal address stays independent of the placement of the entrance
// on the plaza. These data are mounts, not a second learning catalogue.
import {inSight} from './fixtures.js';
import {defineSite} from './sites.js';
import {fitInterior,roomAsset} from './interior-plan.js';

export const galleryWidth=10.46;
const half=galleryWidth/2,wing=galleryWidth;
// A visitor can turn left immediately on entry or from the back of
// the sculpture. Keep the theatre's rear screen outside its opening.
// The same plan sizes the jambs, columns, floor inlays and walk test.
export const passages=[{z:-2.68,half:1.681},{z:-7.798,half:1.119}];
const millDoors=[passages[0],{z:-8.176,half:1.702}];
const theatreColumns=[-.57,-5.446,-9.462],millColumns=[-.57,-5.446,-10.154];
export const doorways=side=>side<0?millDoors:passages;
export const columnStations=side=>side<0?millColumns:theatreColumns;
export const galleryRise=5.2,museumRoof=12.74;
const R=galleryRise,tau=2*Math.PI;
export const rotunda={centre:-16.78,radius:4.85,inner:3.412,outer:6.288,flat:.43,port:1.705};
const {centre,radius,inner,outer,flat,port}=rotunda;
// The wing and its contents share the same datum. The shadow stage and
// ribbon keep their original poses. Industry moves up one complete turn.
function hall(id,name,centre,wall,accent,ink,hint,bays=[],casework){
  return {id,name,centre,wall,accent,ink,hint,bays,casework};
}
const sculpture=hall('sculpture','雕塑區',0,0xe7d7ba,0x965025,'#863a1c','左側是陶藝，右側是光影。從雕塑後方上樓。',
  [['plinth',0,0,-6,0]]);
const shadow=hall('shadow','光影區',wing,0x714656,0x832849,'#63203d','觀察燈、影偶和幕的位置。',
  [['puppet',wing,0,-.752,0]]);
const industry=hall('industry','製糖工藝區',-wing,0xc6d1bf,0x1a665c,'#165850','走到壓榨機前，看看甘蔗的兩個出口。',
  [['rollers',-wing,R,-6.268,0]]);
// The plinth bounds are shared by artwork, route stops and foot clearance.
const pottery=hall('pottery','陶藝區',-wing,0xf0d4ad,0xa3562f,'#8b442b','看看三件陶器的頸部和腹部有什麼不同。',
  [],[-5.907,2.805,1.268,-1.822,.082]);
const power=hall('steam','蒸汽動力區',0,0xdad2b8,0x446f69,'#185e57','左側看製糖，右側看鐵道，後方坡道通往自然史。',
  [],[-5.85,2.337,1.393,-1.327,.028]);
const rail=hall('rail','鐵道交通區',wing,0xe3d2ac,0x934128,'#843f2b','沿車輪旁的連桿，找出一起轉動的輪子。',
  [],[-5.92,3.266,1.24,-1.273,.11]);
const minerals=hall('rock','岩石礦物區',-wing,0xdcd4b6,0x885636,'#683d28','從岩層的側面找出不同顏色的沉積層。',
  [],[-5.923,2.953,1.606,-1.613,.091]);
const whale=hall('whale','鯨類骨骼區',0,0xdaebdf,0x14556b,'#11475a','左側看岩層，右側看珊瑚。抬頭沿著脊椎找到尾端。',
  [],[-5.735,2.421,1.087,-1.196,.373]);
const reef=hall('reef','珊瑚生態區',wing,0xaccbc4,0x215a6d,'#135565','找出分枝狀和桌面形的珊瑚。',
  [],[-5.959,2.996,1.561,-1.653,.089]);
export const collections=[
  {theme:'人文與藝術',halls:[pottery,sculpture,shadow]},
  {theme:'產業與交通',halls:[industry,power,rail]},
  {theme:'自然史',halls:[minerals,whale,reef]}
];
for(const [n,deck] of collections.entries()){
  for(const zone of deck.halls){
    zone.level=n;
    zone.title=(n+1)+'F · '+zone.name;
  }
}
// Permanent access datum behind the west arcade. Only the exhibition
// records determine whether this wall opens or any floor exists past it.
export const westRear=millColumns.at(-1)-.298;
export const museumRuns=collections.map((deck,n)=>exhibitionRun({
  host:'museum',floor:n+1,x:deck.halls[0].centre,front:westRear,y:n*R,half:3.56,gate:1.31,height:4.627
}));
export const museumFloor=defineSite({id:'museum',origin:[0,0],position:[8,0],
  footprint:[-3*half,3*half,Math.min(centre-outer,...museumRuns.map(r=>r.back)),.18]});
const zones=[sculpture,shadow,industry];
const gallery=roomAsset('./museum-objects.js');
const rig=roomAsset('../qiaotou/press-rig.mjs');
const devices={
  plinth:{
    action:['city-museum-ribbon','近看《迴帶》'],body:[-1.92,1.92,-1.12,1.12],
    view:[-.93,3.161,-.276,.177],reach:[-4.5,4.5,-4.12,4.84],
    caption:'移到展座前',note:'從這裡沿著亮邊看，找找扭轉的地方。',
    load:()=>gallery().then(m=>m.plinth)
  },
  puppet:{
    action:['city-museum-shadow','試皮影'],body:[-2.643,2.643,-8.952,-4.08],
    view:[-.621,-1.902,-.061,.057],reach:[-3.767,3.767,-8.92,-1.27],
    caption:'去光影區',note:'燈與幕的位置固定，改變影偶離燈的距離試試。',
    load:()=>gallery().then(m=>m.theatre)
  },
  rollers:{
    action:['qiaotou-sugar-press','試壓一束甘蔗','復原'],body:[-2.526,2.526,-1.191,1.191],
    view:[-.018,4.765,0,-.105],reach:[-3.48,3.48,.657,5.031],
    caption:'去製糖區',note:'甘蔗從左邊進入，找找滾輪下方和右側的出口。',
    ports:{feed:[-1.371,1.31,0],out:[.307,.644,.185]},
    load:()=>Promise.all([gallery(),rig()]).then(([m,kit])=>(s,frame)=>m.sugarPress(s,frame,kit))
  }
};
export const exhibits=fitInterior(zones,devices,{levels:true});
const frames=new Map(exhibits.mounted.map(({id,frame})=>[id,frame]));
const puppetSide=frames.get('puppet').pose([-3.714,-5.523,-1.433,.039]);
const turnNames=['1F · 迴廊','1F ↔ 2F · 迴廊','2F · 迴廊','2F ↔ 3F · 迴廊','3F · 迴廊'];
const ramps=turnNames.map((title,i)=>({id:'ramp',title,name:'螺旋迴廊',hint:[
  '往右上樓，到二樓看產業與交通。','沿坡道走到下一個平臺。','往右上樓看自然史，往左下樓回一樓。',
  '沿坡道走到下一個平臺。','往左下樓，經產業與交通回到一樓。'
][i]}));
export function galleryAt(x,z,h=0){
  const [u,v]=museumFloor.local(x,z);
  const run=museumRuns[Math.round(h/R)]?.zone(u,v,h);
  if(run)return run;
  if(v<westRear-.007)return ramps[h<.001?0:h<R-.001?1:h<R+.001?2:h<2*R-.001?3:4];
  return collections[Math.round(h/R)]?.halls[u< -half?0:u>half?2:1];
}
// Two turns of a single continuous ramp, with a horizontal landing at
// the door to each storey. The previous height identifies the current
// turn even as the bearing wraps through zero. Never jump between turns.
export function rampHeight(a){
  return R*Math.max(0,Math.min(1,(a-flat)/(tau-2*flat)));
}
export function galleryAdvance(x,z,y,tx,tz,jamb){
  const [u,v]=museumFloor.local(tx,tz),d=Math.abs(u),n=Math.round(y/R),base=n*R;
  if(!Number.isFinite(u+v+y)||n<0||n>2||d>3*half-.512||v>.12)return null;
  if(u< -outer&&v<westRear+.407&&museumRuns[n].active)return museumRuns[n].walkable(u,v,y)?base:null;
  if(v<westRear+.407){
    if(d<port-.232&&v>=centre+radius-.19)return Math.abs(y-base)<.0001?base:null;
    if(v> -10.734)return null;
    const r=Math.hypot(u,v-centre);
    if(r<inner+.27||r>outer-.27)return null;
    const a=Math.atan2(u,v-centre),h=rampHeight(a<0?a+tau:a);
    const level=h+Math.round((y-h)/R)*R;
    if(level<0||level>2*R||Math.abs(y-level)>(x===tx&&z===tz?.0001:.117))return null;
    return level;
  }
  if(Math.abs(y-base)>.0001||v>-.44&&(n!==0||d>jamb)||d>half&&v>-.753)return null;
  if(Math.abs(d-half)<.534&&columnStations(u).some(z=>Math.abs(z-v)<.324))return null;
  if(Math.abs(d-half)<.392&&!doorways(u).some(p=>Math.abs(v-p.z)<p.half-.226))return null;
  if(n===0&&u>half&&v< -8.99)return null;
  const zone=collections[n].halls[u< -half?0:u>half?2:1];
  if(zone.casework){
    const [at,w,t]=zone.casework;
    if(Math.abs(u-zone.centre)<w+.21&&Math.abs(v-at)<t+.21)return null;
  }
  return exhibits.blocked(u,v,.13,base)?null:base;
}
export const galleryWalkable=(x,z,jamb,h=0)=>galleryAdvance(x,z,h,x,z,jamb)!==null;

const via=[];
for(const i of collections.keys()){
  const y=i*R;
  via.push([0,-1.75,y],[0,-9.54,y],[0,centre+radius,y]);
  for(const d of [-1,1]){
    const [front,back]=doorways(d);
    for(const z of [front.z,back.z,-9.455])via.push([3.806*d,z,y]);
    for(const z of [front.z,back.z])via.push([(wing-3.762)*d,z,y]);
  }
  if(i===2)break;
  for(let k=1;k<14;k++){
    const a=tau*k/14;
    via.push([radius*Math.sin(a),centre+radius*Math.cos(a),y+rampHeight(a)]);
  }
}
const features=[pottery,power,rail,whale,minerals,reef].map(zone=>{
  const [,,,z,pitch]=zone.casework;
  return ['看'+zone.name,zone.centre,z,0,pitch,zone.level*R];
});
export function museumWalk(plan=exhibits){
  const stops=[],observations=new Map(plan.observations);
  function extra(stop,note){
    stops.push(stop);
    observations.set(stop[0],note);
  }
  plan.mounted.forEach(({id},i)=>{
    stops.push(plan.stops[i]);
    if(id==='puppet'){
      extra(['側看影偶',...puppetSide],'從側面找出燈、影偶、幕的先後順序。');
      extra(['看雕塑背面',1.152,-9.426,2.817,.156],'換到背面，再沿著同一條亮邊看。');
      extra(features[0],pottery.hint);
    }
  });
  extra(features[1],'從活塞順著連桿看過去，找到大飛輪的轉軸。');
  extra(features[2],rail.hint);
  extra(features[3],'從寬大的下顎往後看，肋骨在哪裡結束？');
  extra(features[4],minerals.hint);
  extra(features[5],reef.hint);
  extra(['回到出口',-1.212,-4.467,-2.873,.082],'直走回門口，或留在展廳自由觀察。');
  return museumFloor.route({id:'museum',near:p=>p.room==='museum',
    via:[...via,...plan.via],stops,observations,clearance:.105});
}
export function galleryDevice(p){
  const at=museumFloor.locate(p),action=exhibits.at(at);
  if(action?.[0]==='city-museum-ribbon'&&!inSight(at,frames.get('plinth').position,-.015))return null;
  return action;
}
const views=[
  [[0,-1.62,0],.621,0],
  [frames.get('puppet').views[0],.424,0],
  [puppetSide,.683,0],
  [frames.get('rollers').views[0],.721,R],
  ...features.map(([,x,z,yaw,,h],i)=>[[x,z,yaw],[.832,.772,.916,1.026,.871,.903][i],h])
];
export function galleryLens(place,aspect){
  const visitor=museumFloor.locate(place);
  let lens=Math.max(72,...museumRuns.map(run=>run.lens(visitor,aspect)));
  for(const [[u,v,angle],span,h] of views){
    if(Math.abs((visitor.elevation||0)-h)>.001)continue;
    const d=Math.hypot(visitor.x-u,visitor.z-v);
    if(d>=1.42)continue;
    const weight=Math.min(1,(1.42-d)/.9)*Math.max(0,(Math.cos(visitor.yaw-angle)-.315)/.685);
    const full=360*Math.atan(span/aspect)/Math.PI;
    lens=Math.max(lens,72+(Math.min(span>.75?127:116,full)-72)*weight);
  }
  return lens;
}
