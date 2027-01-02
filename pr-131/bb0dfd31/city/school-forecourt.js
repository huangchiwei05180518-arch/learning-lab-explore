// Fictional public frontage. Reference: Ministry of Culture description of a
// red-brick two-storey facade with a central gable and paired towers.
// All dimensions below are game-scene units, not building measurements.
export const schoolForecourt=Object.freeze({
  axis:-7, view:Object.freeze([-7,20.60]), front:Object.freeze([-7,24.85]),
  turn:Object.freeze([-18,20.02]), court:Object.freeze([-8.25,-5.75,20.13,26.55]),
  shell:Object.freeze([-10.24,-3.76,27.10,28.98]), top:3.27,
  targets:Object.freeze([Object.freeze([-9.31,2.72,27.11]),Object.freeze([-7,3.15,27.115]),Object.freeze([-4.69,2.72,27.11])])
});
const s=schoolForecourt,[left,right,north,south]=s.shell;
export const schoolColors=Object.freeze({
  brick:0x9f523e, tower:0xa75944, hood:0x824233, roof:0x61544d,
  stone:0xe3d4bb, frame:0xf3e1c5, dark:0x4c3c35, glass:0x594240,
  floor:0xc7b798, axis:0x7e5845, courtEnd:0xa78f70
});
const inRange=(v,a,b)=>v>=a&&v<=b;
// The public room is contained by the existing illustrative shell; the new
// front opening is on the same forecourt axis. These are game units only.
const hall=Object.freeze({door:.68,innerWidth:1.63,faceEnd:27.43,roomEnd:28.72,doorTop:1.92});
const center=s.axis;
const hardWalls=[
  [left,center-hall.innerWidth,north,south],
  [center+hall.innerWidth,right,north,south],
  [center-hall.innerWidth,center-hall.door+.045,north,hall.faceEnd],
  [center+hall.door-.045,center+hall.innerWidth,north,hall.faceEnd],
  [center-hall.innerWidth,center+hall.innerWidth,hall.roomEnd-.16,south],
];
const benches=[[-1.39,-1.06],[1.06,1.39]].map(([a,b])=>[center+a,center+b,27.68,28.23]);
const obstacles=[...hardWalls,...benches];
const inside=(x,z,[a,b,c,d])=>inRange(x,a,b)&&inRange(z,c,d);
export const schoolBlocked=(x,z)=>obstacles.some(rect=>inside(x,z,rect));
// Clip the movement segment, not just its endpoint, against the same walls.
function crosses(x0,z0,x1,z1,[l,r,n,f]){
  if(Math.max(x0,x1)<l||Math.min(x0,x1)>r||Math.max(z0,z1)<n||Math.min(z0,z1)>f)return false;
  let lo=0,hi=1;
  for(const [a,b,min,max] of [[x0,x1,l,r],[z0,z1,n,f]]){
    const d=b-a;
    if(!d){if(!inRange(a,min,max))return false;continue;}
    const t0=(min-a)/d,t1=(max-a)/d;
    lo=Math.max(lo,Math.min(t0,t1));hi=Math.min(hi,Math.max(t0,t1));
    if(lo>hi)return false;
  }
  return true;
}
export const schoolCrosses=(x0,z0,x1,z1)=>obstacles.some(rect=>crosses(x0,z0,x1,z1,rect));
export function schoolAt(x,z){
  if(z>hall.faceEnd&&z<hall.roomEnd&&Math.abs(x-center)<hall.innerWidth&&!schoolBlocked(x,z))return 'hall';
  if(inRange(x,center-.72,center+.72)&&inRange(z,26.55,hall.faceEnd)&&!schoolBlocked(x,z))return 'door';
  if(inRange(x,-8.10,-5.90)&&inRange(z,20.34,26.55))
    return z>23.80?'front':'observe';
  if(inRange(x,-19.05,-6.25)&&inRange(z,19.52,20.50))return 'approach';
  return '';
}
const notes=Object.freeze({
  approach:'校舍前庭：沿原橫道往東，找紅磚立面前的中線。紫箭頭仍通往市政街。',
  observe:'沿中線面向紅磚校舍：哪個構件只在中央，哪些左右成對？這是虛構外觀，沿中線原路回橫道。',
  front:'沿中線走過中央門，可以進公共前廳。參觀後由原門走回前庭。',
  door:'穿過中央門直走，看前廳牆上的立面圖。',
  hall:'校舍前廳：對照牆上圖樣，找出中間一座山牆和左右兩塔。轉身從原門回街。'
});
export const schoolNote=stage=>notes[stage]??'';
export const schoolFallback='校舍前庭圖文（不提供步行）：中央只有一座三角山牆，左右各一突出塔體。3D 版可經中央門走進虛構的公共前廳；這裡不是實際校舍或校內導覽。';

const quad=(out,a,b,c,d)=>out.push(...a,...b,...c,...b,...d,...c);
export function buildSchoolForecourt(b,surface){
  const c=schoolColors, x=s.axis;
  // The old east-west path ends at z21.25 and has top y=.145. New court
  // begins at that same edge, not on top of the path or its purple arrows.
  // At both outer sides the slab tapers to the existing grass surface.
  const yAt=z=>.146-(Math.max(0,Math.min(1,(z-21.25)/1.05)))*.134;
  const edgeXs=[-8.25,-8.04,-5.96,-5.75];
  const floor=[];
  for (const [a,d] of [[21.25,22.30],[22.30,26.36],[26.36,26.55]])for (let i=1;i<edgeXs.length;i++){
    const x0=edgeXs[i-1],x1=edgeXs[i];
    const y=(X,z)=>z===26.55?-.003:((X===edgeXs[0]||X===edgeXs.at(-1))&&z>21.25?-.003:yAt(z));
    quad(floor,[x0,y(x0,a),a],[x1,y(x1,a),a],[x0,y(x0,d),d],[x1,y(x1,d),d]);
  }
  surface(floor,c.floor);
  const axis=[],point=(u,z)=>[x+u,yAt(z)+.003,z];
  for(const [a,d] of [[20.43,21.25],[21.25,22.30],[22.30,26.28]])
    quad(axis,point(-.077,a),point(.077,a),point(-.077,d),point(.077,d));
  const entry=(u,z)=>[x+u,.15,z];
  axis.push(...entry(0,20.83),...entry(-.23,20.50),...entry(.23,20.50));
  surface(axis,c.axis);
  const end=[];
  quad(end,point(-.64,26.23),point(.64,26.23),point(-.64,26.30),point(.64,26.30));
  surface(end,c.courtEnd);

  const plank=(color,a,d,y0,y1,z0,z1)=>b.box(color,(a+d)/2,(y0+y1)/2,(z0+z1)/2,d-a,y1-y0,z1-z0);
  const {door,doorTop,innerWidth,faceEnd,roomEnd}=hall;
  // Foundation and shallow public display hall stay inside the old frontage.
  // Only the paving join extends from the old path to the actual empty opening.
  plank(c.floor,x-.72,x+.72,-.027,.009,26.43,27.30);
  plank(c.floor,x-innerWidth,x+innerWidth,-.034,.010,27.27,roomEnd);
  plank(c.stone,x-door,x+door,.008,.018,north-.045,north+.12);
  for(const [a,d] of [[left+.055,x-innerWidth],[x+innerWidth,right-.055]])
    plank(c.brick,a,d,-.005,2.30,27.34,south);
  plank(c.brick,x-innerWidth,x+innerWidth,-.005,2.30,roomEnd,south);
  plank(c.roof,left+.015,right-.015,2.29,2.37,27.27,28.96);
  for(const [a,d] of [[left+.03,x-door],[x+door,right-.03]]){
    plank(c.brick,a,d,.015,2.30,27.34,faceEnd);
    plank(c.stone,a,d,.06,.22,27.27,27.35);
    for(const y of [.95,1.37,2.17])plank(c.stone,a,d,y,y+.075,27.26,27.36);
  }
  for(const side of [-1,1]){
    const a=x+side*door, d=x+side*.88;
    plank(c.hood,Math.min(a,d),Math.max(a,d),.02,2.44,27.14,faceEnd);
    const [l,r,n,f]=benches[side>0?1:0];
    plank(c.dark,l,r,.07,.37,n+.08,f-.08);
    plank(c.hood,l,r,.37,.46,n,f);
  }
  plank(c.hood,x-.88,x+.88,doorTop,2.51,27.16,faceEnd);
  plank(c.stone,x-.88,x+.88,2.44,2.53,27.13,28.78);
  // A fixed teaching board repeats the silhouette outside: one centre peak,
  // two matching towers. No signage, menus, or imitation of a real floor plan.
  plank(c.dark,x-1.05,x+1.05,.93,1.94,28.624,28.693);
  plank(c.frame,x-1.00,x+1.00,.98,1.89,28.608,28.628);
  for(const side of [-1,1]){
    const tx=x+side*.63;
    plank(c.tower,tx-.18,tx+.18,1.19,1.54,28.590,28.618);
    plank(c.hood,tx-.20,tx+.20,1.51,1.56,28.579,28.599);
  }
  plank(c.brick,x-.31,x+.31,1.19,1.47,28.590,28.618);
  surface([x-.35,1.47,28.578,x+.35,1.47,28.578,x,1.76,28.578],c.hood);

  // Visual courses are deliberately subtle, not a photograph or texture.
  const joints=[];
  const seam=(a,d,y,z)=>quad(joints,[a,y,z],[d,y,z],[a,y+.012,z],[d,y+.012,z]);
  for(const a of [left+.07,x+.86]){
    const d=a<x?x-.86:right-.07;
    for(const y of [.32,.54,.76,1.14,1.62,1.86,2.045])seam(a,d,y,27.337);
  }
  surface(joints,c.hood);
  function arch(mid,base,w,h,z,color,rise=w/2){
    const r=w/2,y=base+h-rise, out=[];
    quad(out,[mid-r,base,z],[mid+r,base,z],[mid-r,y,z],[mid+r,y,z]);
    let q=[mid+r,y,z];
    for(let i=1;i<=12;i++){
      const a=Math.PI*i/12,p=[mid+Math.cos(a)*r,y+Math.sin(a)*rise,z];
      out.push(mid,y,z,...q,...p);q=p;
    }
    surface(out,color);
  }
  for(const u of [-1.48,1.48,-2.99,2.99])for(const [y,w,h] of [[.38,.43,.64],[1.50,.41,.56]]){
    arch(x+u,y,w,h,27.333,c.frame);
    arch(x+u,y+.03,w-.099,h-.09,27.329,c.glass);
  }
  for(const u of [-2.31,2.31]){
    const a=x+u-.46,d=x+u+.46;
    plank(c.tower,a,d,.02,2.82,27.115,28.28);
    plank(c.stone,a-.026,d+.026,2.55,2.62,27.113,28.32);
    plank(c.roof,a-.033,d+.033,2.81,2.92,27.105,28.34);
    for(const [base,w,h] of [[.37,.50,.77],[1.51,.45,.67]]){
      arch(x+u,base,w,h,27.11,c.frame);
      arch(x+u,base+.04,w-.12,h-.105,27.107,c.glass);
    }
    // Pilasters give each side block its own visible relief at a distance.
    for(const edge of [a,d])plank(c.hood,edge-.047,edge+.047,.22,2.51,27.104,27.145);
  }
  for(const side of [-1,1]){
    const a=x+side*door,d=x+side*(door+.12);
    plank(c.frame,Math.min(a,d),Math.max(a,d),.03,doorTop,27.105,27.187);
  }
  arch(x,doorTop,1.59,.53,27.128,c.frame,.26);
  arch(x,doorTop+.095,1.31,.37,27.122,c.hood,.23);
  arch(x,2.08,.39,.30,27.115,c.glass);
  // Triangular roof volume, one central gable; unlike the two flat-coped
  // side towers it presents a single evident central peak and no clock.
  const a=[x-.89,2.49,27.118],d=[x+.89,2.49,27.118],tip=[x,3.27,27.118];
  const A=[x-.89,2.49,28.65],D=[x+.89,2.49,28.65],Tip=[x,3.27,28.65];
  surface([...a,...d,...tip,...A,...D,...Tip],c.tower);
  const roof=[];
  quad(roof,a,tip,A,Tip);quad(roof,tip,d,Tip,D);
  surface(roof,c.roof);
  const edge=[];
  const ll=[x-.72,2.53,27.112],rr=[x+.72,2.53,27.112],tt=[x,3.16,27.112];
  quad(edge,[...a.slice(0,2),27.112],[...tip.slice(0,2),27.112],ll,tt);
  quad(edge,[...tip.slice(0,2),27.112],[...d.slice(0,2),27.112],tt,rr);
  surface(edge,c.frame);
}
