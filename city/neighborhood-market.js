// Fictional two-stall learning stop. One paved branch, its original way back.
export const market=Object.freeze({cx:12.85,cz:34.30,entry:[12.85,37.45],sign:[13.56,1.68,37.12],
  plot:[11.57,14.17,32.75,37.38],stalls:[[11.58,12.07,33.31,34.03],[13.59,14.15,32.95,33.81]]});
const inBox=(x,z,[a,b,c,d])=>x>=a&&x<=b&&z>=c&&z<=d;
const post=[13.58,13.73,37.02,37.19];
export const marketBlocked=(x,z)=>market.stalls.some(b=>inBox(x,z,b))||inBox(x,z,post);
export function marketAt(x,z){
  if(Math.abs(x-market.cx)<=.64&&z>=33.82&&z<=34.71)return 'hub';
  if(inBox(x,z,[11.45,14.28,32.72,37.50]))return 'entry';
  return inBox(x,z,[7.20,13.30,37.21,39.03])?'approach':'';
}
const notes=Object.freeze({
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
export function buildNeighborhoodMarket(b,surface){
  const [xmin,xmax,zmin,zmax]=market.plot;
  b.box(paving,(xmin+xmax)/2,-.007,(zmin+zmax)/2,xmax-xmin,.018,zmax-zmin);
  for(const [i,[a,c,f,g]] of market.stalls.entries()){
    const x=(a+c)/2,z=(f+g)/2,w=c-a,d=g-f;
    const canopy=i?0x7b7754:0x985443, tray=i?0x96572d:0x5d6938;
    for(const dz of [-1,1]){
      b.box(steel,x,.45,z+dz*(d*.44),w*.84,.90,.055);
      b.box(steel,x+w*.35,.97,z+dz*(d*.44),.045,1.94,.045);
    }
    b.box(cream,x,.80,z,w,.09,d);
    for(let j=0;j<4;j++)b.box(j%2?cream:canopy,x-w/2+(j+.5)*w/4,1.93,z,w/4,.06,d);
    b.box(canopy,x+(i?-1:1)*w*.43,1.81,z,.065,.19,d);
    for(const dz of [-.24,0,.24]){
      b.box(tray,x,.892,z+dz*d,w*.62,.12,d*.20);
      for(const dx of [-.12,.12])b.ball(i?0xe48f3c:0x9db75f,x+dx*w,.971,z+dz*d,.08,.10,.08);
    }
  }
  const floor=(x,z)=>[x,.022,z], back=[], branches=[], hub=[];
  hex(hub,market.cx,market.cz,.39,floor,.32);
  for(const [a,c] of [[[12.47,34.12],[12.02,33.9]],[[13.23,34.12],[13.59,33.62]]])belt(branches,a,c,.036,.023);
  for(const z of [35.04,36.0,36.96]){
    belt(back,[12.85,z-.37],[12.85,z+.02],.045,.024);
    back.push(12.72,.024,z-.02,12.98,.024,z-.02,12.85,.024,z+.27);
  }
  surface(hub,steel);surface(branches,stallLine);surface(back,exit);
  // Face the original sidewalk and the branch; not a freestanding obstacle on the aisle.
  const [sx,sy,sz]=market.sign, a=Math.SQRT1_2;
  b.box(steel,13.655,.50,37.105,.15,1,.17);
  b.box(steel,sx,sy,sz,1.38,.57,.083,0,-Math.PI/4,0);
  b.box(steel,sx+.04,1.22,sz-.017,.09,.46,.09);
  const face=(x,y)=>[sx+a*x-a*.049,sy+y,sz+a*x+a*.049];
  const marks=[];
  hex(marks,-.46,0,.158,face,.124);
  glyphs.forEach((rows,i)=>rows.forEach((bits,j)=>{
    for(let k=0;k<18;k++){
      if(!(bits&(1<<(17-k))))continue;
      const start=k;
      while(k<17&&(bits&(1<<(16-k))))k++;
      const x=-.24+i*.40+start*.019,y=.17-j*.019;
      quad(marks,face(x,y),face(x+(k-start+1)*.019,y),face(x,y-.019),face(x+(k-start+1)*.019,y-.019));
    }
  }));
  surface(marks,cream);
}
