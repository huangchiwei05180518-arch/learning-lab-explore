// A local dry-section model behind the fictional market. No water simulation,
// private entrances, new road, or change to the old walking domain.
import {marketSite} from './architecture/sites.js';
export const rainCourt=Object.freeze({
  plot:Object.freeze([11.64,14.34,30.25,32.82]),
  basin:Object.freeze([13.52,14.10,30.62,31.52]),
  pathX:12.85, visitZ:30.85, inlet:Object.freeze([13.52,31.00]),
  openFrom:30.905,openTo:31.095,bedY:-.108,pavingY:.002,oldWalkZ:31.800,
  section:Object.freeze({x:14.07,z:30.50,y:1.265,yaw:-1.25})
});
const c=rainCourt, [l,r,n,s]=c.plot,[bl,br,bn,bs]=c.basin;
const bounds=Object.freeze([
  Object.freeze([l,r,n,n+.13]), // north curb, no pass-through
  Object.freeze([l,l+.14,n,32.26]),
  Object.freeze([r-.12,r,n,32.70]),
  Object.freeze([13.97,14.17,30.26,30.74]) // little observation placard
]);
const inBox=(x,z,[a,b,f,g])=>x>=a&&x<=b&&z>=f&&z<=g;
const blocked=(x,z)=>inBox(x,z,c.basin)||bounds.some(b=>inBox(x,z,b));
export const courtBlocked=(x,z)=>blocked(...marketSite.local(x,z));
// Foot updates outside the plot are untouched. Sweep only this small boundary
// so a slow render frame cannot step through the 0.13u north lip.
export function courtCrosses(x0,z0,x1,z1){
  if(marketSite.shifted){
    [x0,z0]=marketSite.local(x0,z0);
    [x1,z1]=marketSite.local(x1,z1);
  }
  if(Math.max(x0,x1)<l||Math.min(x0,x1)>r||Math.max(z0,z1)<n||Math.min(z0,z1)>s)return false;
  const nSteps=Math.ceil(Math.hypot(x1-x0,z1-z0)/.035);
  for(let i=1;i<=nSteps;i++){
    const t=i/nSteps;
    if(blocked(x0+(x1-x0)*t,z0+(z1-z0)*t))return true;
  }
  return false;
}
export function courtAt(x,z){
  if(marketSite.shifted)[x,z]=marketSite.local(x,z);
  // The location follows the paving right up to the planting bed. Keep
  // the separate observation point far enough back to look into the inlet.
  if(x<12.46||x>=bl)return '';
  if(z>=30.40&&z<=31.55)return 'observe';
  if(z>31.55&&z<32.70)return 'approach';
  return '';
}
const notes=Object.freeze({
  approach:'向右轉看剖面牌；也可朝下拖曳看槽口。',
  observe:'下雨時，水會從哪個開口流進植栽槽？剖面示意，未模擬流量或防洪。沿原路回市場。'
});
export const courtNote=stage=>notes[stage]??'';
export const courtFallback='市場後小院圖文觀察（不提供步行）：想像雨水從較高步道經西側缺口流向較低槽底；這是剖面示意，未模擬流量或防洪。';
export const courtColors=Object.freeze({
  paving:0xbfb6a2, curb:0xa48e74, soil:0x675b44, notch:0x8e9291, green:0x5c7956, sprout:0x849263, plaque:0x395451, print:0xecedd4
});
const q=(out,a,b,c,d)=>out.push(...a,...b,...c,...b,...d,...c);
export function buildRainCourt(b,surface){
  const {paving,curb,soil,notch,green,sprout,plaque,print}=courtColors;
  const fill=[],rim=c.pavingY;
  // Only the missing near-surface strip. Existing market paving stays where it was.
  const slab=(x0,x1,z0,z1,y0=rim,y1=rim)=>q(fill,[x0,y0,z0],[x1,y0,z0],[x0,y1,z1],[x1,y1,z1]);
  slab(l,bl,n,c.oldWalkZ);slab(br,r,n,c.oldWalkZ);
  slab(bl,br,n,bn);slab(bl,br,bs,c.oldWalkZ);
  slab(l,r,c.oldWalkZ,31.89,rim,-.005);
  surface(fill,paving);
  for(const [a,d,f,g] of bounds.slice(0,3))b.box(curb,(a+d)/2,.038,(f+g)/2,d-a,.076,g-f);
  const lo=c.openFrom,hi=c.openTo;
  const cut=[],y=c.bedY;
  // One visible inlet on the west side. Its narrow notch is water access, not walking access.
  q(cut,[bl,y,bn],[br,y,bn],[bl,y,bs],[br,y,bs]);surface(cut,soil);
  const slope=[];
  q(slope,[bl-.12,rim+.003,lo],[bl+.255,y,lo],[bl-.12,rim+.003,hi],[bl+.255,y,hi]);
  surface(slope,notch);
  const walls=[];
  q(walls,[bl,y,bn],[bl,rim,bn],[br,y,bn],[br,rim,bn]);
  q(walls,[bl,y,bs],[br,y,bs],[bl,rim,bs],[br,rim,bs]);
  q(walls,[br,y,bn],[br,y,bs],[br,rim,bn],[br,rim,bs]);
  for(const [f,g] of [[bn,lo],[hi,bs]])q(walls,[bl,y,f],[bl,y,g],[bl,rim,f],[bl,rim,g]);
  surface(walls,curb);
  for(const [f,g] of [[bn,lo],[hi,bs]])b.box(curb,bl+.027,.044,(f+g)/2,.054,.088,g-f);
  for(const z of [bn+.025,bs-.025])b.box(curb,(bl+br)/2,.044,z,br-bl,.088,.05);
  b.box(curb,br-.026,.044,(bn+bs)/2,.052,.088,bs-bn);
  for(const [i,[x,z,h]] of [[13.84,30.76,.23],[13.98,30.89,.20],[13.86,31.20,.25],[13.98,31.37,.20]].entries()){
    b.rod(green,x,y+h/2,z,.015,h,.015);
    for(const side of [-1,1])b.ball(i%2?sprout:green,x+side*.044,y+h*.66,z,.081,.037,.053);
  }
  // Small waist-high section plaque: it represents the same single notch
  // and depression, visible on a keyboard turn without camera takeover.
  const {x:px,z:pz,y:py,yaw}=c.section, sin=Math.sin(yaw),cos=Math.cos(yaw);
  b.box(plaque,px,(py-.12)/2,pz,.07,py-.12,.07);
  b.box(plaque,px,py,pz,.47,.286,.044,0,yaw,0);
  const face=(u,v)=>[px+cos*u+sin*.025,py+v,pz-sin*u+cos*.025];
  const draw=[],accent=[];
  function stroke(out,u,v,w,h){q(out,face(u,v),face(u+w,v),face(u,v+h),face(u+w,v+h));}
  stroke(draw,-.191,.030,.107,.022); // raised walkway
  // An unbroken angled step depicts the one curb opening and the lower bed.
  q(draw,face(-.086,.030),face(-.067,.046),face(.007,-.047),face(.025,-.037));
  stroke(draw,.012,-.059,.166,.022);
  for(const u of [.064,.100,.136])stroke(accent,u,-.037,.011,.056);
  stroke(draw,.133,.083,.043,.014);stroke(draw,.166,.049,.013,.036);
  stroke(draw,.144,.043,.033,.013);stroke(draw,.136,.018,.014,.027);stroke(draw,.136,-.008,.013,.012);
  surface(draw,print);surface(accent,sprout);
}
