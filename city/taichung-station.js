import {paving,lawn} from './ground-finish.js';
// Original illustrative geometry of the 1917 main station. Not a survey or historic interior.
// Proportions are visual estimates from Taichung heritage photographs and documented materials.
const W=19,D=W*.31,x=-56.5,z=36.6,front=D/2;
export const oldTaichungStation=Object.freeze({
 id:'old-taichung-station',name:'舊臺中車站',kind:'urban',districtGroup:'臺灣地標',x,z,radius:21.8,
 entry:[x,58,0,.123],threshold:[x,z+front+.425],pickHeight:6,
 footprint:[x-W/2,x+W/2,z-D/2,z+D/2],fallbackPoster:'city/old-taichung-station.webp',
 summary:'1917 年舊臺中車站主體的外觀示意。找找中軸鐘塔、紅磚與白色橫帶，再沿簷廊看成排的拱窗。比例取自正面影像；不是測繪，不含後期增建或月台。可由中央紅磚拱門進入一樓教學候車大廳；室內為示意設計，不是史料復原。',
 observations:[]
});
export const stationApproach=Object.freeze([[-40.3,41],[-44.8,43.8],[x,43.8],[x,58]].map(Object.freeze));
const columns=[-8.62,-6.47,-4.33,-2.18,-1.10,1.10,2.18,4.33,6.47,8.62];
const porchZ=z+front+1.55;
const inside=(px,pz,[l,r,n,s],p=0)=>px>=l-p&&px<=r+p&&pz>=n-p&&pz<=s+p;
function segmentDistance(px,pz,[a,b],[c,d]){
 const dx=c-a,dz=d-b,t=Math.max(0,Math.min(1,((px-a)*dx+(pz-b)*dz)/(dx*dx+dz*dz)));
 return Math.hypot(px-a-t*dx,pz-b-t*dz);
}
// The room stays inside the original envelope. Wings remain non-public.
const roomHalf=2.76, roomBack=-front+.30, doorHalf=.82;
const localProps=[
 [1.71,2.60,-2.24,-1.33], // service counter
 [-2.63,-1.85,-2.24,-.62], // waiting bench
 [1.83,2.63,.25,1.62] // waiting bench
];
export function stationIndoorAt(px,pz){
 const lx=px-x,lz=pz-z;
 return Math.abs(lx)<=roomHalf-.11&&lz>=roomBack+.06&&lz<front-.20;
}
// null keeps pre-existing ground. The physical doorway and its collision share dimensions.
export function stationWalkDecision(px,pz){
 if(!inside(px,pz,[-68,-39.8,33,58.2]))return null;
 const lx=px-x,lz=pz-z;
 if(columns.some(dx=>Math.hypot(lx-dx,pz-porchZ)<.32))return false;
 if(inside(px,pz,oldTaichungStation.footprint,.16)||Math.abs(lx)<3.15&&lz>front-.10&&lz<front+.32){
  if(localProps.some(rect=>inside(lx,lz,rect,.13)))return false;
  if(lz>=front-.34)return Math.abs(lx)<=doorHalf-.13;
  return stationIndoorAt(px,pz);
 }
 return inside(px,pz,[-67.65,-45.35,z+front+.23,58.2])
   ||stationApproach.slice(1).some((end,i)=>segmentDistance(px,pz,stationApproach[i],end)<=1.62)
   ?true:null;
}

const brick=0x9d5545,brickLight=0xae6554,cream=0xf0e0b9,trim=0xd8c7a8,
 slate=0x47555b,towerPatina=0x52706e,dark=0x30474c,glass=0x3a5859;
function beam(b,c,x1,y1,x2,y2,z,thick=.085){
 b.box(c,(x1+x2)/2,(y1+y2)/2,z,Math.hypot(x2-x1,y2-y1),thick,thick,0,0,Math.atan2(y2-y1,x2-x1));
}
function ribbonRoof(b,w,d,y,rise,baseZ,c,thickness=.18){
 const s=Math.atan2(rise,d/2),l=Math.hypot(d/2,rise)+.13;
 for(const side of [-1,1])b.box(c,0,y+rise/2,baseZ+side*d/4,w,thickness,l,side*s);
 b.box(c,0,y+rise+.045,baseZ,w+.1,.16,.13);
}
function shallowArch(b,tri,c,cx,low,side,width,rise,z){
 b.box(c,cx,(low+side)/2,z,width,side-low,.074);
 const p=[];
 for(let j=0;j<=12;j++){
  const t=j/12;
  p.push([cx-width/2+t*width,side+rise*Math.sin(Math.PI*t),z+.037]);
 }
 const triangles=[];
 for(let j=1;j<p.length;j++){
  const left=[p[j-1][0],side,z+.037],right=[p[j][0],side,z+.037];
  triangles.push(left,p[j],p[j-1],left,right,p[j]);
 }
 tri(c,triangles.flat());
}

export function buildOldTaichungStation(b,tri){
 const eaves=.24*W,ridge=.36*W,central=.32*W,gable=.39*W,towerBottom=.387*W,
 clock=.42*W,towerEaves=.46*W,spire=.52*W;
 const face=front+.055,project=front+.2,bayDepth=.39,flange=.125;

 // Preserve both wings and the original centre silhouette, open one real room.
 const between=(c,l,r,y,h,cz,depth)=>{if(r>l)b.box(c,(l+r)/2,y,cz,r-l,h,depth);};
 const through=(c,width,y,h,cz,depth,hole)=>{between(c,-width/2,-hole,y,h,cz,depth);between(c,hole,width/2,y,h,cz,depth);};
 through(brick,W,eaves/2,eaves,0,D,roomHalf);
 b.box(brick,0,eaves/2,(-front+roomBack)/2,roomHalf*2,eaves,roomBack+front);
 through(brickLight,central,1.15,2.30,front-.06,.50,doorHalf);
 through(brick,roomHalf*2,1.15,2.30,front-.17,.34,doorHalf);
 b.box(brickLight,0,(eaves+2.30)/2,front-.004,central,eaves-2.30,bayDepth);
 b.box(brick,0,(eaves+2.30)/2,front-.12,roomHalf*2,eaves-2.30,.32);
 for(const [h,t] of [[.48,.22],[1.46,.13],[3.84,.12],[4.25,.16]]){
  // Lower white bands hug the outside wall, not the door or indoor walking lane.
  for(const side of [-1,1])b.box(trim,side*(W/2+.036),h,0,.068,t,D+.16);
  b.box(trim,0,h,-front-.04,W+.13,t,.083);
  through(trim,W+.13,h,t,face,.09,h<2.30?doorHalf:0);
  through(cream,central+.15,h,t,project,.116,h<2.30?doorHalf:0);
 }
 b.box(0xa28e72,0,.047,(roomBack+front)/2,roomHalf*2,.09,front-roomBack+.18);
 b.box(0x6c5746,0,3.33,(roomBack+front)/2,roomHalf*2,.14,front-roomBack+.04);
 // Teach counter queues and keeping a route clear; fixtures remain outside the middle aisle.
 for(const [l,r,n,s] of localProps){
  const counter=l===1.71, cx=(l+r)/2, cz=(n+s)/2;
  b.box(counter?dark:0x674536,cx,counter?.49:.31,cz,r-l-.04,counter?.84:.47,s-n-.04);
  b.box(counter?cream:0xb18a60,cx,counter?.94:.55,cz,r-l,.10,s-n);
 }
 b.box(0xd4ad72,0,.099,(roomBack+front-.4)/2,.07,.011,front-roomBack-.48);
 // Original vector-like mural: two waiting positions lead to a clearly separate service counter.
 b.box(dark,0,1.74,roomBack+.05,2.70,1.16,.10);
 b.box(cream,-.72,1.84,roomBack+.12,.30,.28,.035);
 b.box(cream,-.19,1.84,roomBack+.12,.30,.28,.035);
 b.box(cream,.41,1.84,roomBack+.12,.36,.07,.035);
 b.cone(cream,.68,1.84,roomBack+.12,.12,.18,.08,0,0,-Math.PI/2);
 b.box(0xd6a157,.98,1.80,roomBack+.12,.30,.36,.035);
 b.box(0xd6a157,-.15,1.40,roomBack+.12,1.56,.045,.025);
 for(const sz of [-1.14,1.40])b.box(0xf2dfaa,0,3.24,sz,2.0,.075,.30);
 ribbonRoof(b,W+.54,D+.56,eaves-.015,ridge-eaves,0,slate);
 for(const side of [-1,1]){
  const X=side*(W/2+.011);
  tri(brickLight,[X,eaves,-front, X,ridge,0, X,eaves,front]);
  tri(brickLight,[X,eaves,front,X,ridge,0,X,eaves,-front]);
 }

 // Central triangular face, three-light segmental arch and upper round ornament.
 const gZ=project+.04;
 tri(brickLight,[-central/2,eaves,gZ,0,gable,gZ,central/2,eaves,gZ]);
 for(const side of [-1,1])beam(b,cream,side*(central/2+.13),eaves-.035,0,gable+.12,gZ+.07,.16);
 b.rod(cream,0,gable-.63,gZ+.04,.24,.08,.24,Math.PI/2);
 b.rod(dark,0,gable-.63,gZ+.085,.159,.035,.159,Math.PI/2);
 shallowArch(b,tri,cream,0,4.22,5.84,3.92,.56,gZ+.066);
 shallowArch(b,tri,dark,0,4.28,5.76,3.58,.47,gZ+.15);
 for(const sx of [-1,1]){
  b.box(brick, sx*.60,5.20,gZ+.234,.135,1.80,.091);
  b.box(cream,sx*.615,4.26,gZ+.89,.38,.09,.24);
 }
 b.box(trim,0,4.155,gZ+.196,3.92,.14,.20);

 // The side wings each carry four shallow arches; front, back and sides are modeled, not pasted.
 for(const side of [-1,1])for(let i=0;i<4;i++){
  const X=side*(3.82+i*1.63);
  shallowArch(b,tri,cream,X,1.40,2.53,1.27,.24,face);
  shallowArch(b,tri,glass,X,1.49,2.49,1.07,.173,face+.08);
  b.box(trim,X,1.447,face+.15,1.32,.10,.17);
  b.box(trim,X,2.053,face+.142,1.05,.059,.07);
  b.box(trim,X,2.03,face+.14,.057,1.02,.066);
  b.box(brickLight,X,2.80,-front-.045,1.27,.10,.09);
  b.box(dark,X,2.10,-front-.064,1.06,1.21,.08);
 }
 for(const X of [-W/2-.055,W/2+.055])for(const Z of [-1.23,1.23]){
  b.box(trim,X,2.10,Z,.08,1.46,.97);
  b.box(glass,X+(X<0?-.058:.058),2.10,Z,.08,1.21,.79);
 }
 // Visible red-brick arch and white stone rim, with no polygon filling the doorway.
 b.box(cream,-.90,1.17,gZ+.10,.16,2.27,.18);
 b.box(cream,.90,1.17,gZ+.10,.16,2.27,.18);
 for(let j=0;j<16;j++){
  const u=-.98+j*(1.96/16),v=u+1.96/16;
  const arch=t=>2.285+.265*Math.sqrt(Math.max(0,1-(t/.985)**2));
  const q=gZ+.19;
  tri(cream,[u,arch(u),q,v,arch(v),q,v,arch(v)+.137,q,u,arch(u),q,v,arch(v)+.137,q,u,arch(u)+.137,q]);
 }
 // Continuous entrance canopy supported by symmetrical slim columns and paired centre posts.
 const cZ=front+1.03;
 b.box(cream,0,2.47,cZ,W+.42,.183,1.98);
 b.box(slate,0,2.60,cZ,W+.56,.135,2.12,.043);
 for(const cx of columns){
  b.box(trim,cx,.07,porchZ-z,.29,.14,.31);
  b.rod(trim,cx,1.245,porchZ-z,.105,2.35,.105);
  b.box(cream,cx,2.415,porchZ-z,.29,.13,.29);
 }
 b.box(trim,0,.06,cZ,W+.46,.115,2.08);
 b.box(cream,0,.023,cZ+1.0,W+.5,.045,.55);

 // Compact square clock lantern, dark patinated four-sided roof and finial.
 const tw=.07*W,tz=project-.76;
 b.box(brick,0,(towerBottom+towerEaves)/2,tz,tw-.04,towerEaves-towerBottom,tw-.06);
 b.box(trim,0,towerBottom+.07,tz,tw+.17,.17,tw+.17);
 b.box(cream,0,towerEaves-.061,tz,tw+.20,.14,tw+.20);
 for(const faceZ of [tz+tw/2,tz-tw/2]){
  b.rod(dark,0,clock,faceZ,.385,.10,.385,Math.PI/2);
  b.rod(cream,0,clock,faceZ+(faceZ>tz?.075:-.075),.314,.04,.314,Math.PI/2);
  const hand=faceZ+(faceZ>tz?.101:-.101);
  beam(b,dark,0,clock,0,clock+.21,hand,.028);
  beam(b,dark,0,clock,-.145,clock-.095,hand,.035);
 }
 const H=towerEaves+.035,apex=spire-.30,q=tw/2+.13;
 const corners=[[-q,H,tz-q],[q,H,tz-q],[q,H,tz+q],[-q,H,tz+q]];
 for(let i=0;i<4;i++)tri(towerPatina,[...corners[i],...corners[(i+1)%4],0,apex,tz]);
 b.rod(towerPatina,0,(apex+spire)/2,tz,.037,spire-apex,.037);
 b.ball(towerPatina,0,spire-.009,tz,.065,.075,.065);
}

export function buildStationGround(b,addSurface){
 b.box(lawn,x,-.10,46.65,24.2,.18,23.5);
 b.box(paving,x,.041,48.50,22.36,.055,16.35);
 for(let i=1;i<stationApproach.length-1;i++){
   const [ax,az]=stationApproach[i-1],[bx,bz]=stationApproach[i];
   const dx=bx-ax,dz=bz-az,L=Math.hypot(dx,dz),X=-dz*1.48/L,Z=dx*1.48/L,Y=.105;
   const a=[ax-X,Y,az-Z], c=[ax+X,Y,az+Z],d=[bx-X,Y,bz-Z],e=[bx+X,Y,bz+Z];
   addSurface([...a,...d,...c,...c,...d,...e],paving);
 }
 b.box(paving,x,.105,42.16,3.15,.025,3.38);
}
