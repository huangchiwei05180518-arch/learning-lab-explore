import {waferSteps,waferWork} from './wafer-line-model.mjs?v=city-wafer-line-1-probe-compact-1';
// All geometry, footprints, and positions are in stylized city units.
const footprints=[
  [-10.74,46.20,-9.55,46.20,1],
  [-10.74,47.48,-9.55,47.48,1],
  [-8.00,48.66,-8.00,47.45,0],
  [-10.74,48.77,-9.55,48.77,1],
  [-10.74,50.02,-9.55,50.02,1],
  [-5.27,50.02,-6.48,50.02,-1],
  [-5.27,48.72,-6.48,48.72,-1],
  [-5.27,47.39,-6.48,47.39,-1]
];
const colors=[0x527f9e,0x8777ae,0x477f9a,0xb1764d,0x418e80,0x9f844b,0x557e77,0x5a7094];
export const waferStations=Object.freeze(footprints.map(([x,z,ax,az,side],i)=>Object.freeze({
  ...waferSteps[i],i:i+1,x,z,ax,az,side,color:colors[i],bounds:Object.freeze([x-.57,x+.57,z-.49,z+.49])
})));
export const waferStationById=new Map(waferStations.map(row=>[row.id,row]));
export function waferStationAt(x,z){
  return waferStations.find(row=>Math.hypot(x-row.ax,z-row.az)<=.55)?.id||'';
}
export function waferEquipmentBlocked(x,z){
  return waferStations.some(({bounds:[l,r,n,s]})=>x>=l-.08&&x<=r+.08&&z>=n-.08&&z<=s+.08);
}
const P={light:0xeaf0eb,navy:0x263e4a,grey:0xa4b5b3,ice:0xa3dcd2,blue:0x5a98b7,violet:0x9b77c5,copper:0xba824d,mercury:0xaec7c6,wafer:0x7dadb7,ink:0x324b57,gold:0xe3ba6e,green:0x79c989};
const digit=[[1,2],[0,1,6,4,3],[0,1,2,3,6],[5,6,1,2],[0,5,6,2,3],[0,5,4,3,2,6],[0,1,2],[0,1,2,3,4,5,6]];
const segments=[[0,.078,.080,0],[.046,.04,0,.062],[.046,-.04,0,.062],[0,-.078,.080,0],[-.046,-.04,0,.062],[-.046,.04,0,.062],[0,0,.080,0]];
function stationBadge(b,s,{floor=false}={}){
  const {ax,az,x,z,side,i,color}=s;
  if(floor){
    b.box(color,ax,.032,az,.42,.014,.37);
    for(const k of digit[i-1]){
      const [u,v,h,w]=segments[k];
      b.box(P.light,ax+2*u,.044,az-2*v,Math.max(.04,2*h),.012,Math.max(.047,2*w));
    }
    return;
  }
  // Keep the station badge small and off-axis so it cannot hide the hardware.
  const y=side?1.34:1.62, zz=z+.34, xx=x+.35;
  if(side)b.box(color,x+side*.572,y,zz,.028,.168,.192);
  else b.box(color,xx,y,z-.496,.192,.168,.028);
  for(const k of digit[i-1]){
    const [u,v,h,w]=segments[k].map(a=>a*.69);
    if(side)b.box(P.light,x+side*.590,y+v,zz-u*side,.013,Math.max(.016,w),Math.max(.017,h));
    else b.box(P.light,xx-u,y+v,z-.516,Math.max(.017,h),Math.max(.016,w),.014);
  }
}
function buildingMachine(b,s){
  const {x,z,side,color,id}=s,d=side||1, rear=x-d*.30;
  const bx=(c,dx,y,dz,w,h,l,...r)=>b.box(c,x+dx,y,z+dz,w,h,l,...r);
  const rd=(c,dx,y,dz,w,h,l,...r)=>b.rod(c,x+dx,y,z+dz,w,h,l,...r);
  bx(P.navy,0,.44,0,1.12,.87,.96);
  bx(color,0,.69,0,1.13,.34,.965);
  bx(P.light,0,.923,0,1.14,.105,.98);
  if(id==='load'){
    // Cassette slots and an articulated pick arm, open toward the visitor.
    bx(P.ink,-d*.30,1.23,0,.36,.49,.77);
    for(let i=0;i<4;i++)bx(P.mercury,-d*.13,1.076+i*.08,0,.20,.025,.65);
    rd(P.navy,-d*.13,1.02,-.32,.075,.133,.075);
    bx(P.gold,-d*.01,1.18,-.26,.37,.066,.07,0,0,d*.32);
    rd(P.navy,d*.16,1.16,-.26,.055,.068,.055);
    bx(P.gold,d*.24,1.075,-.16,.23,.037,.035,0,-d*.45,0);
  }else if(id==='coat'){
    rd(P.grey,-d*.24,1.20,-.16,.21,.44,.22);
    rd(P.ice,-d*.24,1.45,-.16,.19,.071,.20);
    rd(P.violet,0,1.014,.18,.25,.05,.25);
    bx(P.navy,-d*.25,1.25,.29,.14,.50,.11);
    bx(P.copper,-d*.12,1.51,.26,.34,.07,.105);
    rd(P.copper,d*.012,1.45,.26,.045,.11,.045);
  }else if(id==='expose'){
    for(const d of [-1,1])bx(P.grey,d*.37,1.57,.285,.15,1.27,.125);
    bx(P.ink,0,2.13,.22,.99,.18,.37);
    rd(P.ice,0,1.80,.01,.125,.48,.125);
    bx(P.violet,0,1.39,-.12,.56,.052,.43);
    for(const k of [-1,0,1])bx(P.gold,k*.126,1.420,-.13,.051,.014,.27);
  }else if(id==='etch'){
    // Three chambers, not one chemistry step: develop, etch, strip.
    for(const [i,c] of [P.violet,P.copper,P.ice].entries()){
      const dz=(i-1)*.285;
      bx(P.ink,-d*.18,1.20,dz,.44,.37,.259);
      bx(c,d*.039,1.245,dz,.017,.16,.176);
      bx(P.grey,-d*.18,1.411,dz,.389,.049,.226);
    }
  }else if(id==='inspect'){
    // Overhead optical head and a nearby instrument face.
    bx(P.ink,-d*.32,1.48,-.16,.14,1.01,.16);
    bx(P.blue,-d*.11,1.90,-.16,.57,.12,.17);
    rd(P.mercury,d*.11,1.79,-.14,.13,.28,.13);
    rd(P.ice,d*.11,1.625,-.14,.098,.039,.098);
    bx(P.ink,-d*.26,1.22,.29,.22,.44,.25);
    bx(P.ice,-d*.14,1.30,.29,.025,.16,.17);
    // A second head on the same inspection stand is the electrical probe card.
    bx(P.navy,-d*.25,1.625,.17,.13,.33,.122);
    bx(P.gold,0,1.49,.17,.58,.055,.14);
    bx(P.ink,d*.26,1.45,.14,.18,.088,.28);
    for(const k of [-.08,0,.08])rd(P.gold,d*.26,1.381,.14+k,.012,.105,.012);
  }else if(id==='dice'){
    bx(P.grey,-d*.29,1.36,0,.14,.78,.83);
    bx(P.blue,-d*.02,1.72,0,.68,.14,.22);
    rd(P.mercury,d*.12,1.46,.04,.18,.038,.18,0,0,Math.PI/2);
    for(const v of [-.10,0,.10])bx(P.ink,d*.096+v,.987,.10,.024,.017,.59);
  }else if(id==='pack'){
    bx(P.grey,-d*.33,1.40,-.18,.17,.82,.15);
    bx(P.blue,-d*.13,1.72,-.18,.59,.12,.20);
    bx(P.copper,d*.065,1.585,-.18,.154,.19,.142);
    bx(P.gold,d*.13,1.115,.27,.25,.071,.28);
    bx(P.mercury,-d*.21,1.108,.23,.225,.043,.20);
  }else{
    bx(P.ink,-d*.29,1.57,-.02,.16,.76,.73);
    bx(P.blue,-d*.197,1.59,-.02,.024,.53,.60);
    for(const [i,y] of [1.78,1.68,1.64,1.48,1.55].entries())bx(P.green,-d*.181,y,-.27+i*.107,.015,.033,.104);
    for(const dz of [-.17,.17])bx(P.copper,d*.13,1.035,dz,.33,.075,.05);
  }
  stationBadge(b,s);
  stationBadge(b,s,{floor:true});
}
export function buildWaferStationEquipment(b,id){
  const station=waferStationById.get(id);
  if(station)buildingMachine(b,station);
}
export function buildWaferEquipment(b){
  for(const row of waferStations)buildingMachine(b,row);
}
export function buildWaferWorkpiece(b,token){
  const s=waferStationById.get(token?.station),work=waferWork[token?.phase];
  if(!s||!work)return;
  const x=s.x+(s.side||0)*.283,z=s.z-(s.side?0:.272),y=1.026;
  const quality=['reject','electrical-reject'].includes(token.phase)?P.copper:token.phase==='qualified'?P.green:P.gold;
  b.box(quality,x,.993,z,.53,.042,.60);
  if(['die','package','qualified'].includes(token.phase)){
    if(token.phase!=='die'){
      b.box(P.ink,x,y+.059,z,.433,.107,.49);
      for(let i=-2;i<=2;i++)for(const j of [-1,1])b.box(P.gold,x+i*.077,y+.04,z+j*.252,.043,.033,.09);
    }
    b.box(work.shade,x,y+.107,z,.223,.056,.241);
    if(token.phase!=='die')b.box(P.mercury,x,y+.163,z,.32,.073,.35);
    return;
  }
  b.rod(P.ink,x,y,z,.270,.055,.270);
  b.rod(work.shade,x,y+.047,z,.258,.056,.258);
  if(token.phase==='coated'||token.phase==='exposed')b.rod(P.violet,x,y+.089,z,.258,.031,.258);
  if(['exposed','etched','optical-pass','probed','electrical-reject','reject'].includes(token.phase)){
    const shift=token.offset*.0085;
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
      const die=token.dies?.[(j+1)*3+i+1];
      b.box(die?(die.passed?P.green:P.copper):(i===0&&j===0?quality:P.ice),x+.115*i+shift,y+.111,z+j*.110,.075,.036,.071);
      if(die&&die.coord===token.selected)b.box(P.light,x+.115*i+shift,y+.134,z+j*.110,.040,.011,.039);
    }
    if(s.id==='inspect'&&token.dies?.length){
      // After the verified probe action, show the lowered contacts touching pads.
      b.box(P.gold,x,1.355,z,.19,.048,.144);
      for(const k of [-.066,0,.066])b.rod(P.gold,x+k,1.258,z,.010,.171,.010);
    }
  }
}
