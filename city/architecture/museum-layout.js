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
export const museumFloor=defineSite({id:'museum',origin:[0,0],position:[8,0],
  footprint:[-3*half,3*half,-10.45,.18]});
const zones=[
  {id:'sculpture',name:'雕塑展廳',centre:0,wall:0xe7d7ba,accent:0x965025,ink:'#863a1c',
    bays:[['plinth',0,0,-6,0],['north-wall',0,0,-10.12,0]]},
  {id:'shadow',name:'光影廳',centre:wing,wall:0x714656,accent:0x832849,ink:'#63203d',
    bays:[['puppet',wing,0,-.752,0],['wing-panel',wing+4.85,0,-2.713,-Math.PI/2]]},
  {id:'industry',name:'製糖工藝廳',centre:-wing,wall:0xc6d1bf,accent:0x1a665c,ink:'#165850',
    bays:[['rollers',-wing,0,-6.268,0],['mill-wall',-wing-4.85,0,-3.195,Math.PI/2]]}
];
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
    caption:'去光影廳',note:'燈與幕的位置固定，改變影偶離燈的距離試試。',
    load:()=>gallery().then(m=>m.theatre)
  },
  rollers:{
    action:['qiaotou-sugar-press','試壓一束甘蔗','復原'],body:[-2.526,2.526,-1.191,1.191],
    view:[-.018,4.765,0,-.105],reach:[-3.48,3.48,.657,5.031],
    caption:'去製糖廳',note:'甘蔗從左邊進入，找找滾輪下方和右側的出口。',
    ports:{feed:[-1.371,1.31,0],out:[.307,.644,.185]},
    load:()=>Promise.all([gallery(),rig()]).then(([m,kit])=>(s,frame)=>m.sugarPress(s,frame,kit))
  }
};
for(const zone of zones){
  const x=zone.centre;
  zone.via=[[x,-1.7],[x,-3.31]];
  for(const side of [-1,1]){
    const [front,back]=doorways(x||side);
    for(const z of [-1.45,front.z,-5.42,back.z,...(x>0?[]:[-9.36])])
      zone.via.push([x+side*3.623,z]);
  }
}
export const exhibits=fitInterior(zones,devices);
const frames=new Map(exhibits.mounted.map(({id,frame})=>[id,frame]));
const puppetSide=frames.get('puppet').pose([-3.714,-5.523,-1.433,.039]);
export function galleryAt(x,z){
  const [u]=museumFloor.local(x,z);
  return zones.find(r=>Math.abs(r.centre-u)<=half);
}
export function galleryWalkable(x,z,jamb){
  const [u,v]=museumFloor.local(x,z),d=Math.abs(u);
  const [l,r,n]=museumFloor.footprint;
  if(u<l+.512||u>r-.512||v<n+.402||v>.12||(v>-.44&&d>jamb))return false;
  if(d>half&&v>-.753)return false;
  // Bases project slightly farther than the jambs. Keep each side of the
  // shared opening clear, including a diagonal approach at the corners.
  if(Math.abs(d-half)<.534&&columnStations(u).some(z=>Math.abs(z-v)<.324))return false;
  if(Math.abs(d-half)<.392&&!doorways(u).some(p=>Math.abs(v-p.z)<p.half-.226))return false;
  if(u>half&&v< -8.99)return false; // drapes and projection screen
  return !exhibits.blocked(u,v,.13);
}

// The front openings lead into the wings. Coming back by the second
// opening gives the visitor a view of the reverse of the same object.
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
    }
  });
  extra(['回到出口',-1.212,-4.467,-2.873,.082],'直走回門口，或留在展廳自由觀察。');
  return museumFloor.route({id:'museum',near:p=>p.room==='museum',
    via:plan.via,stops,observations,clearance:.105});
}
export function galleryDevice(p){
  const at=museumFloor.locate(p),action=exhibits.at(at);
  if(action?.[0]==='city-museum-ribbon'&&!inSight(at,frames.get('plinth').position,-.015))return null;
  return action;
}

const views=[
  [[0,-1.62,0],.621],
  [frames.get('puppet').views[0],.424],
  [puppetSide,.683],
  [frames.get('rollers').views[0],.721]
];
export function galleryLens(place,aspect){
  const visitor=museumFloor.locate(place);
  let lens=72;
  for(const [[u,v,angle],span] of views){
    const d=Math.hypot(visitor.x-u,visitor.z-v);
    if(d>=1.42)continue;
    const weight=Math.min(1,(1.42-d)/.9)*Math.max(0,(Math.cos(visitor.yaw-angle)-.31)/.69);
    const full=2*Math.atan(span/aspect)*180/Math.PI;
    lens=Math.max(lens,72+(Math.min(116,full)-72)*weight);
  }
  return lens;
}
