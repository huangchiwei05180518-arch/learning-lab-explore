// Public fictional teaching exhibit. The rounded modules and lamp are models,
// not facility equipment, site plans, operating controls, or scaled drawings.
export const powerPlan=Object.freeze({
  x:5.25,left:1.60,right:8.90,front:45.40,back:49.45,
  doorHalf:1.15,wall:.18,windowZ:48.12,approachFrom:43.95,approachHalf:1.49
});
const p=powerPlan,mid=(a,b)=>(a+b)/2;
export const powerHall=Object.freeze({
  id:'power-hall',name:'電力教學站',kind:'urban',districtGroup:'教學展館',x:p.x,z:mid(p.front,p.back),
  entry:[p.x,44.02,Math.PI,-.04],observations:[], fallbackPoster:'city/power-hall.svg',
  summary:'從市政街穿門進站，走到燈形標記前看電力展示，再走原門回街。這是虛構教學站，不是實際電力設施。'
});
export const powerAnchor=Object.freeze({id:'power-lab',x:p.x,z:47.45,radius:.78});
const within=(v,a,b)=>v>=a&&v<=b;
export function powerNearby(x,z){
  return (within(z,p.approachFrom,p.front)&&Math.abs(x-p.x)<=p.approachHalf)
    || (within(z,p.front,p.back)&&within(x,p.left,p.right));
}
export function powerInteriorAt(x,z){
  return within(z,p.front+.13,p.windowZ-.085)&&within(x,p.left+p.wall,p.right-p.wall);
}
export function powerStage(x,z){
  if(powerInteriorAt(x,z))return Math.hypot(x-powerAnchor.x,z-powerAnchor.z)<=powerAnchor.radius?'observation':'hall';
  return powerNearby(x,z)?'approach':'';
}
export function powerWalkDecision(x,z){
  if(z<p.approachFrom||z>p.back+.08||x<p.left-.08||x>p.right+.08)return null;
  const dx=Math.abs(x-p.x);
  if(z<p.front-.085)return dx<=p.approachHalf?true:null;
  if(z<=p.front+.13)return dx<p.doorHalf-.075;
  if(x<=p.left+p.wall+.06||x>=p.right-p.wall-.06)return false;
  return z<p.windowZ-.085; // the models are behind the closed display window
}
export function buildPowerHall(b,glass,glow){
  const slate=0x354653, tan=0xdbcaab, warm=0xf9dc80, dark=0x233240, gold=0xbf8b3c;
  const span=(c,l,r,y,h,z,d)=>b.box(c,mid(l,r),y,z,r-l,h,d), c=p.x, f=p.front, w=p.windowZ, lampX=c+.37;
  span(0xc4cdba,c-p.approachHalf,c+p.approachHalf,.013,.028,mid(p.approachFrom,f),f-p.approachFrom+.10);
  span(0xc1b8a9,p.left,p.right,.009,.026,mid(f,p.back),p.back-f);
  // A contrasting stripe is flush with the floor, not a curb or another action.
  b.box(gold,c-.62,.035,45.43,.115,.013,2.53);
  b.box(gold,c-.62,.036,46.79,.115,.013,.24);
  for(const [l,r] of [[p.left,c-p.doorHalf],[c+p.doorHalf,p.right]]){
    span(tan,l,r,1.45,2.90,f,p.wall);
    span(slate,l+.24,r-.24,1.62,1.18,f-.105,.048);
    glass(0x9cc0be,mid(l,r),1.62,f-.138,r-l-.62,.91,.04);
  }
  for(const x of [c-p.doorHalf-.052,c+p.doorHalf+.052])b.box(dark,x,1.20,f-.035,.107,2.40,.23);
  span(slate,p.left,p.right,2.70,.43,f-.08,.28);
  // Original lamp motif on the entrance sign: dot and stem, no institution marks.
  b.rod(0x282e38,c,2.72,f-.229,.38,.043,.38,Math.PI/2);
  glow(warm,c,2.77,f-.26,.147,.164,.055);
  b.box(warm,c,2.655,f-.283,.09,.043,.032);
  for(const x of [p.left+p.wall/2,p.right-p.wall/2])
    b.box(slate,x,1.45,mid(f,p.back),p.wall,2.90,p.back-f);
  span(dark,p.left,p.right,1.43,2.86,p.back-.08,.16);
  span(slate,p.left-.055,p.right+.055,2.99,.16,mid(f,p.back),p.back-f+.12);
  for(const z of [45.93,47.17,48.84])span(0xfbf2c9,p.left+.44,p.right-.44,2.83,.078,z,.23);
  b.box(0x824e31,c,.035,powerAnchor.z,2.12,.017,.62);
  b.rod(warm,c,.048,powerAnchor.z,.28,.018,.28);
  b.box(dark,c,.061,powerAnchor.z-.079,.16,.014,.045);
  // Closed gallery glazing keeps the public viewing route separate from the model.
  span(slate,p.left+.15,p.right-.15,.42,.82,w,.16);
  span(slate,p.left+.15,p.right-.15,2.56,.45,w,.16);
  for(const x of [p.left+.29,c-2.2,c+2.2,p.right-.29])b.box(slate,x,1.59,w,.11,1.52,.14);
  glass(0xc8dbbc,c,1.58,w,p.right-p.left-.54,1.49,.043);
  span(0x4e5053,p.left+.41,p.right-.41,.61,.60,48.92,.78);
  b.box(0xb67c40,c,.97,48.83,4.79,.047,.11);
  // Abstract source/transfer blocks and a warm lamp on a pedestal; no real layout.
  b.box(0xb6c8b7,c-1.81,1.34,48.79,.82,.68,.40);
  b.rod(0x476166,c-1.81,1.70,48.79,.59,.18,.51);
  for(const x of [c-1.09,c-.72,c-.35])b.rod(0x7c9d9b,x,1.37,48.79,.24,.69,.24);
  b.rod(0x727f6a,lampX,1.23,48.79,.47,.12,.40);
  b.rod(0xecd091,lampX,1.43,48.79,.125,.41,.125);
  b.cone(dark,lampX,1.87,48.79,.63,.31,.46);
  glow(warm,lampX,1.67,48.76,.44,.24,.33);
  b.rod(0xffcc63,lampX,1.765,48.76,.52,.042,.42);
}
