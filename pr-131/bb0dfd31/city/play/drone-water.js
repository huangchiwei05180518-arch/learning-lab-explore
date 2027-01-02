import {paint} from './approach-coast.js';
import {fittings,tau} from './quadcopter.js';

const teal=0x005060,convex=0x0b8594,warm=0xff7725,sand=0xffcf58,white=0xffffee;
const disk=(m,x,y,z,r,c,n=44)=>m.ring(x,y,z,0,r,c,n);
function padAndTargets(dst,site){
  const m=fittings(dst),{drum,rect,ring,shaft,v,quad}=m;
  const {home:{x,z},plane:y,water}=site;
  // Two targets have coplanar printed faces. Never animate these heights.
  drum(0,y-.045,0,.46,.42,0x103c4b,.6,32);
  drum(0,y-.004,0,.6,.14,white,.555,40);
  disk(m,0,y,0,.555,warm);
  ring(0,y+.001,0,.20,.25,white);
  ring(0,y+.002,0,.46,.49,teal);
  disk(m,0,y+.002,0,.153,teal,30);
  for(let i=0;i<8;i++){
    const t=tau*i/8;
    ring(0,y+.002,0,i%2?.397:.293,.453,white,4,t-.093,.186);
    ring(0,y+.003,0,.502,.553,i%2===0?white:teal,3,t-.076,.152);
  }
  for(const c of [0,1])rect(0,y+.005,0,c?.04:.221,c?.221:.04,white);
  const b=site.other;
  for(let j=0;j<3;j++){
    const t=tau*j/3,tip=r=>[b.x+Math.sin(t)*r,b.z-Math.cos(t)*r];
    const [a,d]=tip(.295);
    drum(a,y-.018,d,.102,.403,teal,.093,10);
    const slope=(i,r,h,c)=>v(b.x+Math.sin(i*tau/3)*r,y+h,b.z-Math.cos(i*tau/3)*r,c);
    quad(slope(j,.434,-.23,teal),slope(j+1,.434,-.23,teal),slope(j+1,.434,0,white),slope(j,.434,0,white));
    if(j===0)for(const [r,h,c]of [[.434,0,white],[.37,.002,0x164684],[.228,.003,sand]])
      quad(slope(0,r,h,c),slope(1,r,h,c),slope(2,r,h,c));
  }
  // Textured floating pontoon and non-slip H, no cloned pier or collision.
  drum(x,y-.071,z,1.55,.475,teal,1.53,12);
  drum(x,y-.153,z,1.556,.067,warm,1.56,12);
  drum(x,y-.028,z,1.54,.054,0x98a398,1.55,12);
  for(let i=-8;i<=8;i++){
    const offset=i*.167;
    rect(x,y-.024,z+offset,2*Math.sqrt(1.49**2-offset**2),.161,i%2?0xb57548:0xd4915c);
  }
  drum(x,y-.007,z,1.22,.047,teal,1.19,48);
  disk(m,x,y-.006,z,1.19,0x164451);
  ring(x,y-.003,z,.88,.961,sand);
  ring(x,y-.002,z,.817,.833,white);
  for(let j=0;j<48;j++){
    const t=j*tau/48;
    ring(x,y-.001,z,j%4?1.086:1.02,1.14,j%4?0x80abb2:sand,1,t-.019,.038);
  }
  rect(x,y,z,.604,.176,white);
  for(const side of [-1,1])rect(x+side*.288,y,z,.168,.876,white);
  for(let i=0;i<12;i++){
    const t=i*tau/12,dx=x+Math.sin(t)*1.435,dz=z+Math.cos(t)*1.435;
    drum(dx,y+.042,dz,.084,.138,0x213746,.067,9);
    drum(dx,y+.063,dz,.054,.028,i%3?white:sand,.05,9);
    if(i%3===0)shaft([dx,y-.24,dz],[dx+.19*Math.sin(t),water+.02,dz+.19*Math.cos(t)],.087,0x142e3b);
  }
  m.done();
}
function sea(dst,p,coastline,night,rand){
  // Follow the island's own shoreline all the way to the northern edge.
  // No rectangle or secondary horizon appears around the flight envelope.
  const water=fittings(dst),{quad,v}=water;
  let previous=[];
  const rows=80,cols=35;
  for(let j=0;j<=rows;j++){
    const z=j<17?-87+j*3.3:j<65?j-49:16+(j-65)*1.9;
    const shore=coastline(p.z+z)-p.x;
    const next=[];
    for(let i=0;i<=cols;i++){
      const x=shore+(i<=24?i*(i<3?.55:1)+(i<3?0:(rand()-.5)*.51):24+(i-24)*5);
      const off=i===0?0:(rand()-.5)*.55;
      const deep=x-shore;
      const depth=deep+1.3*Math.sin(x*.76+z*.51)+.73*Math.cos(z*2+x);
      const c=night?(depth<4?0x237279:depth<11?0x17536c:0x113553):
        depth<1?0x9de4cc:depth<3.2?0x55cec6:depth<6?0x20b7bd:depth<9?0x1599ad:
          depth<12?0x1286a4:depth<16?0x117b9e:depth<27?0x186b91:0x175784;
      next.push(v(x,p.water+.015+rand()*.009,z+off,c));
      if(j&&i)quad(previous[i-1],previous[i],next[i],next[i-1]);
    }
    previous=next;
  }
  water.done();
  const r=fittings(dst,{transparent:true,opacity:.64,depthWrite:false});
  const y=p.water+.035;
  for(let i=0;i<845;i++){
    const z=rand()*41-28,shore=coastline(p.z+z)-p.x;
    const x=shore+.12+rand()*26;
    const d=rand(),w=.035+(z< -6?.72:.36)*d*d;
    const c=night?0x548da1:d>.91?0x99ebdc:d>.69?0x69c7cc:0x42acbb;
    r.rect(x,y,z,w,.009+.029*d,c);
    if(d>.87)r.rect(x-w*.55,y,z+.058,.082,.015,white);
    if(i<180){
      const t=rand()*tau;
      r.ring(shore+.28+rand()*.65,y,z,1,1.054,night?0x88c6c9:0xc9f8e0,5,t,1.31,.45);
    }
  }
  const ripples=r.done();
  const reef=fittings(dst,{transparent:true,opacity:night?.34:.45,depthWrite:false});
  for(let i=0;i<11;i++){
    const a=rand()*14-7,b=rand()*16-9;
    for(let j=0;j<17;j++){
      const x=a+rand()*2,z=b+(rand()-.5)*1.27;
      reef.ring(x,y-.005,z,0,.09+rand()*.46,j%4?0x0e6577:0x1c737b,7,rand()*tau,tau,.58);
    }
  }
  reef.done();
  const wash=fittings(dst,{transparent:true,opacity:.7,depthWrite:false});
  for(const [obj,radius]of [[p.home,1.58],[p.subject,.56],[p.other,.41]]){
    for(let i=0;i<16;i++){
      const d=radius+.54*rand();
      wash.ring(obj.x,y+.012,obj.z,d,d+.015+.046*rand(),i%3?0xadf0db:white,7,rand()*tau,.33+rand()*.8);
    }
  }
  wash.done();
  return ripples;
}

function sails(dst,night,p){
  const m=fittings(dst),{v,quad,shaft}=m;
  const y=p.water;
  for(const [x,z,sz]of [[9,-18,.96],[16,-22,.76],[4,-29,.56],[21,-4,1.18]]){
    const a=(dx,h,dz,c)=>v(x+sz*dx,y+sz*h,z+sz*dz,c);
    const c=night?0xaac0ca:white;
    m.lozenge(x,y+.28,z,sz*3.64,sz*.59,sz*1.29,teal);
    m.lozenge(x,y+.51,z,sz*3.68,sz*.23,sz*1.34,c);
    shaft([x,y+.47,z],[x,y+5.86*sz,z],.043,0x88b7b7);
    quad(a(-.1,5.53,0,c),a(-.13,1,0,c),a(-1.73,1.09,.37,c));
    quad(a(.13,4.61,0,warm),a(.11,.91,0,sand),a(1.45,1.08,-.36,c));
    quad(a(-.51,4,.12,warm),a(-.13,4,.05,warm),a(-.13,3.72,.05,sand),a(-.616,3.7,.14,sand));
    m.ring(x,y+.056,z,1.87,1.93,0x64c0c9,26,.165,5.75,.53);
  }
  m.done();
}
export function waterCourse(dst,p,coastline,night){
  let seed=73621;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const ripples=sea(dst,p,coastline,night,rand);
  sails(dst,night,p);padAndTargets(dst,p);
  const sky=paint(dst,{fog:false,transparent:true,depthWrite:false});
  let last;
  for(const [angle,hue]of (night?[[-.28,0x436282],[0,0x536786],[.18,0x274b74],[.59,0x18345c],[1.6,0x152b50]]:
    [[-.28,0x8dced4],[0,0xffe1b3],[.18,0xa5ddec],[.59,0x57adde],[1.6,0x256eac]])){
    const row=[];
    for(let i=0;i<=28;i++){
      const t=tau*i/28,r=102*Math.cos(angle);
      row.push(sky.v(r*Math.sin(t),102*Math.sin(angle),r*Math.cos(t),hue));
      if(i&&last)sky.quad(last[i-1],last[i],row[i],row[i-1]);
    }
    last=row;
  }
  const dome=sky.done();
  dome.renderOrder=-8;
  return {dome,ripples};
}
