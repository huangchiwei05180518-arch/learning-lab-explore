// Fictional two-stall learning stop. One paved branch, its original way back.
import {marketSite,mall,frontage,street} from './architecture/sites.js';
export const market=Object.freeze({cx:marketSite.origin[0],cz:marketSite.origin[1],
  entry:marketSite.entrances.market.slice(0,2),sign:marketSite.sign,plot:marketSite.plot,stalls:marketSite.stalls});
const inBox=(x,z,[a,b,c,d])=>x>=a&&x<=b&&z>=c&&z<=d;
const [px,,pz]=market.sign;
const post=[px+.02,px+.17,pz-.1,pz+.07];
// The gaps between furniture and posts lead up to the timber screens.
// Use the same continuous wall bounds for walking and the detailed model.
export const marketScreens=[11.413,14.328].map(x=>[x-.0365,x+.0365,32.639,37.369]);
// The arch stands outside the old timber posts. Use its widest course
// for both levels of detail and for the walking margin in plan space.
const start=market.plot[2]-.082,end=market.plot[3]+.115;
export const marketVault={start,end,width:.244,depth:.177,
  sides:[-1,1].map(d=>({d,x:market.cx+d*1.378})),ends:[start+.127,end-.135]};
const solids=[...market.stalls,...marketSite.stores,marketSite.baskets,marketSite.planter,...marketScreens];
const {width,depth}=marketVault;
for(const {x} of marketVault.sides)for(const z of marketVault.ends)
  solids.push([x-width/2,x+width/2,z-depth/2,z+depth/2]);
export function marketBlocked(x,z){
  if(marketSite.shifted)[x,z]=marketSite.local(x,z);
  return solids.some(([l,r,n,f])=>x>=l-.093&&x<=r+.093&&z>=n-.075&&z<=f+.075)
    ||marketSite.posts.some(([u,v])=>Math.abs(u-x)<.149&&Math.abs(v-z)<.149)
    ||inBox(x,z,post);
}
// Keep the back court separate while sharing the pavement limits with the district.
const [entryWest,entryEast,,entryFront]=marketSite.approach;
const [awning]=marketSite.local(...mall.world(...mall.entrances['clothing-shop']));
const approach=[awning-1.273,13.30,37.17,42.293];
const entryBand=[entryWest,entryEast,32.69,entryFront];
// The market and clothing shop share a district. A visitor can be inside the
// site but outside any particular stop, including behind the delivery cart.
export const isMarketLocation=state=>!!(state.marketSite||state.court||state.market==='hub'||state.market==='entry');
export function marketAt(x,z,elevation=0){
  if(elevation!==0)return '';
  if(frontage.within(x,z,street.passages.sky))return 'path';
  if(mall.within(x,z,mall.shopLanding))return 'approach';
  if(marketSite.shifted)[x,z]=marketSite.local(x,z);
  if(Math.abs(x-market.cx)<=.64&&z>=33.82&&z<=34.71)return 'hub';
  if(inBox(x,z,entryBand))return 'entry';
  return inBox(x,z,approach)?'approach':'';
}
const notes=Object.freeze({
  path:'沿雙線走，一頭通往觀月台，另一頭接市場正門和服飾店。',
  approach:'從橘白雨棚前往東，見「市場」六角牌後轉入小巷。',
  entry:'兩攤之間是六角地標。到那裡看哪一條線通回雨棚。',
  hub:'哪條線回橘白雨棚？找有箭頭的那條，走回原來的人行道。'
});
export const marketNote=stage=>notes[stage]??'';
export const marketFallback='鄰里市場：橘白雨棚前的人行道往東，見「市場」六角牌就轉入兩攤間。站在六角地標，哪一條線回雨棚？有箭頭的線通回原人行道，另外兩條到攤位。這裡是圖文指引，不能步行。';
const steel=0x293f3d, cream=0xffebbb, paving=0xb5ad93, exit=0x934420, stallLine=0x476258;
// Two fixed bitmap wordmark glyphs rendered as project geometry; Noto Sans CJK.
const glyphs=[
  [768,1792,768,131070,131070,768,768,65532,65532,49932,49932,49932,49932,49932,50044,49976,768,768],
  [24576,25596,25356,25596,127756,127756,25596,24576,28670,28670,30718,65534,261558,101302,1894,3822,1500,152]
];
const quad=(out,a,b,c,d)=>out.push(...a,...b,...c,...b,...d,...c);
function hex(out,cx,cy,r,project,inner=0){
  const at=(a,rad)=>project(cx+Math.cos(a)*rad,cy+Math.sin(a)*rad);
  for(let i=0;i<6;i++){
    const a=Math.PI/6+i*Math.PI/3,b=a+Math.PI/3;
    if(inner)quad(out,at(a,inner),at(a,r),at(b,inner),at(b,r));
    else out.push(...project(cx,cy),...at(a,r),...at(b,r));
  }
}
function belt(out,a,b,half,y){
  const [dx,dz]=[b[0]-a[0],b[1]-a[1]],l=Math.hypot(dx,dz),u=-dz/l*half,v=dx/l*half;
  const q=([x,z],s)=>[x+u*s,y,z+v*s];
  quad(out,q(a,-1),q(a,1),q(b,-1),q(b,1));
}
export function buildNeighborhoodMarket(b,surface,lettering=surface){
  const [xmin,xmax,zmin,zmax]=market.plot;
  b.box(paving,(xmin+xmax)/2,-.007,(zmin+zmax)/2,xmax-xmin,.018,zmax-zmin);
  // Produce, timber canopies, vendors and working scales stream as one market.
  const floor=(x,z)=>[x,.022,z], back=[], branches=[], hub=[];
  hex(hub,market.cx,market.cz,.39,floor,.32);
  for(const [a,c] of [[[12.47,34.12],[12.02,33.9]],[[13.23,34.12],[13.59,33.62]]])belt(branches,a,c,.036,.023);
  for(const z of [35.04,36.0,36.96]){
    belt(back,[12.85,z-.37],[12.85,z+.02],.045,.024);
    back.push(12.72,.024,z-.02,12.98,.024,z-.02,12.85,.024,z+.27);
  }
  surface(hub,steel);surface(branches,stallLine);surface(back,exit);
  // Mount the marker on the street face of the east pier. The old diagonal
  // board cut through its cladding. Keep the post, aisle and collision margin.
  const [sx,sy,sz]=market.sign,x0=sx+.095,z0=marketVault.ends[1]+depth/2+.037;
  const angle=.075,c=Math.cos(angle),s=Math.sin(angle);
  b.box(steel,x0,.50,sz-.015,.15,1,.17);
  b.box(steel,x0,sy-.174,z0,.412,1.232,.035,0,-angle,0);
  b.box(steel,x0,sy-.174,(sz+z0)/2,.093,.948,z0-sz-.02);
  const face=(x,y)=>[x0+c*x-s*.021,sy+y,z0+s*x+c*.021];
  // Keep the hexagonal trail cue on the post when place names are off.
  const marks=[],cue=[];
  hex(cue,0,.226,.158,face,.124);
  surface(cue,cream);
  glyphs.forEach((rows,i)=>rows.forEach((bits,j)=>{
    for(let k=0;k<18;k++){
      if(!(bits&(1<<(17-k))))continue;
      const start=k;
      while(k<17&&(bits&(1<<(16-k))))k++;
      const x=-.171+start*.019,y=.004-i*.393-j*.019;
      const right=x+(k-start+1)*.019;
      quad(marks,face(x,y),face(x,y-.019),face(right,y),face(right,y-.019));
    }
  }));
  lettering(marks,cream);
}
