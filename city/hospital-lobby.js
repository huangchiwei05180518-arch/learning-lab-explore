import {paving} from './ground-finish.js';
// Original fictional public teaching lobby. Coordinates are game units, not hospital plans.
export const hospitalLobby=Object.freeze({
  x:-25,z:8, entry:[-25,11,0,0],
  left:-4.39,right:4.39,back:-4.70,front:.82,
  opening:1.4, wall:.28, height:2.63,
  route:'從街道沿青綠線穿過正門，進衛教大廳看人體展示。看完轉身，循地板上的金黃箭頭走原門回街道。',
  fallback:'這裡是衛教大廳的圖文備援，不提供 3D 步行。可直接操作原有人體模型。'
});
const {x,z,left,right,back,front,opening,wall,height}=hospitalLobby;
// Wall panels, desk/benches, and mannequin base use identical rendered and collision footprints.
const fixture=[
  {name:'rear',bounds:[left,right,back-wall/2,back+wall/2],y:height/2,h:height,c:0x7a9c9d},
  {name:'left',bounds:[left-wall/2,left+wall/2,back-wall/2,front+wall/2],y:height/2,h:height,c:0x9fc0b9},
  {name:'right',bounds:[right-wall/2,right+wall/2,back-wall/2,front+wall/2],y:height/2,h:height,c:0x9fc0b9},
  {name:'front-left',bounds:[left,-opening,front-wall/2,front+wall/2],y:height/2,h:height,c:0x789d9e},
  {name:'front-right',bounds:[opening,right,front-wall/2,front+wall/2],y:height/2,h:height,c:0x789d9e},
  {name:'reception',bounds:[-3.72,-2.39,-3.47,-2.63],y:.49,h:.98,c:0xdcd2b7},
  {name:'seat',bounds:[2.95,4.12,-2.95,-.56],y:.30,h:.60,c:0xc1a47d},
  {name:'model',bounds:[-.82,.82,-3.28,-2.18],y:.18,h:.36,c:0x547173}
];
export function hospitalBlocked(wx,wz){
  const dx=wx-x,dz=wz-z;
  return fixture.some(({bounds:[l,r,n,s]})=>dx>=l-.10&&dx<=r+.10&&dz>=n-.10&&dz<=s+.10);
}
export function hospitalInteriorAt(wx,wz){
  const dx=wx-x,dz=wz-z;
  return dx>left+wall/2&&dx<right-wall/2&&dz>back+wall/2&&dz<front;
}
export function buildHospitalLobby(b){
  b.box(paving,0,-.09,-.57,10.94,.18,9.14);
  b.box(0xdde1d1,0,-.035,-1.94,8.62,.08,5.40);
  b.box(0xf1f0e4,0,2.77,-1.79,9.20,.28,5.95);
  b.box(0x356b73,0,2.61,front+.26,9.12,.23,.35);
  for(const {bounds:[l,r,n,s],y,h,c} of fixture)b.box(c,(l+r)/2,y,(n+s)/2,r-l,h,s-n);
  // The lintel is above the 1.76u camera. There is no invisible door or floor step.
  b.box(0x356b73,0,2.46,front,2*opening,.33,.30);
  b.box(0x9a4e57,0,3.12,1.06,1.20,.21,.12);
  b.box(0x9a4e57,0,3.12,1.06,.21,.83,.12);
  for(const side of [-1,1]){
    // Window-like façade relief is no wider than the solid wall beneath it.
    b.box(0x365b62,side*2.85,1.40,front+.149,2.20,.99,.024);
    b.box(0xb2d6ce,side*2.85,1.40,front+.164,2.11,.89,.020);
    b.box(0xe2e8d8,side*2.85,1.40,front+.177,.065,.89,.015);
    b.box(0xe2e8d8,side*2.85,1.40,front+.177,2.12,.065,.015);
    b.box(0x6caaa0,side*(opening+.047),1.20,front+.149,.087,2.33,.04);
    const rx=side*.89;
    // The pre-existing exterior street paving reaches y=.145 here.
    b.box(0x538981,rx,.151,1.70,.10,.012,2.14);
    b.box(0x538981,rx,.023,-.64,.10,.016,2.34);
  }
  b.box(0xb6c4b0,0,2.616,-1.80,4.28,.030,.12);
  b.box(0xb6c4b0,0,2.616,-3.58,4.28,.030,.12);
  // Fixed amber arrow pair points down the z-axis (+z), back through the visible door.
  for(const dz of [-1.37,-.29,1.95]){
    const y=dz>front?.151:.023;
    b.box(0xa2773d,-.22,y,dz,.10,.018,.60,0,Math.PI/3,0);
    b.box(0xa2773d,.22,y,dz,.10,.018,.60,0,-Math.PI/3,0);
  }
  b.box(0x426d76,0,1.57,back+.156,2.00,.87,.028);
  b.box(0xdbe6d3,0,1.57,back+.173,.81,.092,.015);
  b.box(0xdbe6d3,0,1.57,back+.173,.092,.55,.015);
  b.box(0xc2b598,-3.055,.993,-3.05,1.33,.035,.87);
  b.box(0x967c60,4.06,.73,-1.755,.115,.29,2.34);
  for(const d of [-2.75,-1.78,-.80])b.box(0x977b5e,3.52,.617,d,.87,.033,.07);
  // A static organ model marks the same public teaching interaction as before.
  const displayZ=-2.78;
  b.ball(0xc6ad9f,0,1.91,displayZ,.16,.19,.15);
  b.ball(0xa89889,0,1.39,displayZ,.325,.41,.19);
  for(const side of [-1,1]){
    b.rod(0xa89889,side*.35,1.31,displayZ,.068,.56,.079,0,0,side*.24);
    b.rod(0xa89889,side*.11,.77,displayZ,.091,.76,.09);
  }
  b.ball(0xb85862,.07,1.46,displayZ+.195,.095,.11,.045);
}
