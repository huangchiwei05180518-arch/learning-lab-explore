import {paving} from './ground-finish.js';
import {cinemaStair,stairTreads} from './mall-stairs.js';
import {mallRoomWalls,mallPassageWalls,mallRooms,mallStreetDoorHalf,rearDoorLimits,mallProps,passage,rearDoorZ} from './mall-layout.js';
const cream=0xe7dbbd, sand=0xc6ad88, warm=0xf6e6ba, neutral=0x6a716d, dark=0x29383e;
function span(b,c,[l,r,n,s],height,base=0,x=0,z=0){
 b.box(c,(l+r)/2-x,base+height/2,(n+s)/2-z,r-l,height,s-n);
}
function roomProps(room,b){
 const {id}=room;
 if(id==='shopping-centre'){
   // Bench base and soft seat lie inside the reserved furniture footprints.
   b.box(0x427d75,-2.5,.27,-.58,1.5,.55,.8);
   b.box(0xefe2b8,-2.5,.58,-.58,1.54,.14,.82);
   b.box(0x427d75,-2.5,.78,-.91,1.5,.40,.13);
   // Small directory on the KayKit table mounted separately as indexed geometry.
   b.box(neutral,2.42,.61,.63,.43,.20,.12,0,.16,0);
 }else if(id!=='cinema'){
   for(const side of [-1,1]){
    const X=side*2.07;
    b.box(0xb29970,X,.13,.2,1.10,.25,2.32);
    for(const dz of [-.77,1.13])b.box(dark,X,.88,dz,.09,1.68,.085);
    b.box(dark,X,1.52,.18,.10,.08,2);
    for(let i=0;i<4;i++){
     const z=-.56+i*.47,c=[0x84445c,0xdb9253,0x59968b,0xeed5a0][(i+(side>0?1:0))%4];
     b.box(c,X,1.13,z,.47,.65,.09);
     b.box(c,X-.26,1.28,z,.16,.23,.09);
     b.box(c,X+.26,1.28,z,.16,.23,.09);
    }
   }
 }
}
function buildCinemaUpper(room,b){
 const {x,z,left,right,front,color}=room;
 const {left:slotL,right:slotR,bottom,top,level}=cinemaStair;
 const holeL=slotL-.13,holeR=slotR+.13,holeN=bottom-.14;
 const yC=level-.15;
 const floor=0x784b62, rail=0x44374b;
 // Four floor pieces form a real open stairwell. No invisible slab inside it.
 for(const rect of [[left,holeL,holeN,top],[holeR,right,holeN,top],
   [left,right,rearDoorZ,holeN],[left,right,top,front]])span(b,floor,rect,.15,yC,x,z);
 // Upper-only front/rear walls have no opening off the edge.
 span(b,cream,[left,right,front-.11,front+.11],2.83,level,x,z);
 span(b,cream,[left,right,rearDoorZ-.11,rearDoorZ+.11],2.83,level,x,z);
 // Open walking ramp is physically rendered as fifteen treads.
 for(const {near,far,y} of stairTreads)
   span(b,far===top?0xb68c75:0xa77963,[slotL,slotR,near,far],y,0,x,z);
 const gradient=Math.atan2(level,top-bottom);
 for(const edge of [slotL,slotR]){
  for(const i of [0,3,6,9,12,14]){
   const {near,far,y}=stairTreads[i];
   b.box(rail,edge-x,y+.46,(near+far)/2-z,.09,.92,.09);
  }
  b.box(rail,edge-x,.94+level/2,(bottom+top)/2-z,.10,.12,Math.hypot(top-bottom,level),-gradient);
 }
 for(const edge of [holeL,holeR]){
  for(const Z of [holeN+.10,(holeN+top)/2,top-.10])b.box(rail,edge-x,level+.49,Z-z,.10,.98,.10);
  b.box(rail,edge-x,level+.93,(holeN+top)/2-z,.10,.11,top-holeN);
 }
 b.box(rail,(holeL+holeR)/2-x,level+.93,holeN-z,holeR-holeL,.11,.10);
 for(const edge of [holeL,holeR])b.box(rail,edge-x,level+.49,holeN-z,.10,.98,.10);
 // Small screening room faces east; the clear aisle is west of the chairs.
 b.box(0x392b42,2.95,level+1.28,.18,.16,1.22,2.66);
 b.box(0xffeec9,2.86,level+1.28,.18,.055,1.04,2.5);
 for(let i=0;i<3;i++){
  const X=1,Z=-.80+i*1.04;
  b.box(0x583148,X,level+.23,Z,.63,.47,.62);
  b.box(0xb36374,X-.32,level+.67,Z,.18,.59,.64);
  b.box(0xb36374,X+.12,level+.50,Z,.47,.13,.65);
 }
 b.box(warm,.17,5.16,.55,2.2,.10,.20);
 b.box(warm,-2.23,3.08,-1.57,.30,.13,.35);
 b.box(color,0,3.99,front-z+.13,4.25,.55,.15);
}
export function buildMallRoom(room,b,ceiling){
 const {id,x,z,left,right,front,color}=room;
 if(id==='cinema')ceiling=5.34;
 span(b,id==='cinema'?0x774954:sand,[left,right,rearDoorZ,front],.085,-.035,x,z);
 span(b,cream,[left,right,rearDoorZ,front],.24,ceiling,x,z);
 for(const bounds of mallRoomWalls(room))span(b,cream,bounds,ceiling+.07,0,x,z);
 // A lower portal frame on the public hall side; a different trim color for each entrance.
 const [rearLeft,rearRight]=rearDoorLimits(room);
 for(const edge of [rearLeft-.12,rearRight+.12])
   b.box(color,edge-x,1.2,rearDoorZ-z,.18,2.4,.31);
 b.box(color,(rearLeft+rearRight)/2-x,2.52,rearDoorZ-z,rearRight-rearLeft+.26,.24,.32);
 b.box(warm,0,2.93,rearDoorZ-z+.85,1.38,.09,.27);
 b.box(warm,0,2.91,front-z-1.23,1.45,.09,.28);
 for(const side of [-1,1])
   b.box(color,side*(mallStreetDoorHalf+.10),1.12,front-z,.18,2.25,.20);
 b.box(0xe7d6a2,0,.065,(front+rearDoorZ)/2-z,1.55,.034,front-rearDoorZ);
 if(id==='cinema')buildCinemaUpper(room,b);else roomProps(room,b);
}
export function buildMallPassage(b){
 span(b,paving,passage,.095,-.038);
 span(b,0xc3b59b,passage,.25,3.08);
 for(const bounds of mallPassageWalls)span(b,cream,bounds,3.11);
 for(const room of mallRooms){
   const x=room.x;
   b.box(room.color,x,.078,rearDoorZ-.48,1.59,.035,.18);
   b.box(warm,x,2.98,31.32,1.67,.10,.33);
   // A colored tall jamb is legible while facing along the corridor.
   const [rearLeft,rearRight]=rearDoorLimits(room);
   for(const edge of [rearLeft-.055,rearRight+.055])
     b.box(room.color,edge,1.19,32.20,.12,2.38,.12);
 }
 b.box(0xf0dba2,-2.55,.072,31.35,26.2,.036,.115);
}
