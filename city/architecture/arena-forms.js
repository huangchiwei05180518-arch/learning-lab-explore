// One continuous roof over the gym, court and pool. The street mesh uses
// every other station on both axes of the same surface as the indoor frame.
import {gym,gymSign,gymSpan} from './sites.js';
import {shell} from './shell.js';

const pale=0xfff5dc,foam=0xebf1ee,deep=0x103c54,lagoon=0x157889,copper=0xd06831,
  sun=0xffbc56,cedar=0xbf7844;
export const bays=[gymSpan.rear+.441,-10.5,-3.5,3.5,10.5,17.5,23.534,29.12];
const {middle,rear}=gymSpan;
export const reach=gymSpan.reach,pieces=28,pitch=2*reach/pieces;
// Panel edges run from the dry wing to the pool, about the hall's own middle.
export const edgeAt=i=>middle-reach+i*pitch;
const level=gym.ceiling;
export const along=x=>1-((x-middle)/reach)**2;
const rim=(x,side)=>side>0?30.09+1.29*along(x):rear-.53-.96*along(x);
const point=(x,z,h=0)=>[x,level(x,z)+h,z];

// Separate the ivory edge and the shaded timber soffit with a recessed
// blue line. Carry the returns around the ends so flight sees no paper edge.
function lip(s,x,z,r,w,close){
  const p=h=>point(x,z,h),q=h=>point(r,w,h);
  s.face(foam,p(-.23),q(-.23),q(.28),p(.28));
  s.face(deep,p(-.46),q(-.46),q(-.23),p(-.23));
  if(close)s.face(sun,p(-.52),q(-.52),q(-.46),p(-.46));
}
// A rounded, re-entrant edge. Sweep its hollow section from one end of
// the span to the other. The two low wings turn in under the skylight
// surface, while the folded timber lining stops at the outer glazing.
function wave(s,x,z,r,w,side,close){
  const rail=(u,v)=>{
    const y=level(u,v),inner=side>0?29.96:rear-.33;
    const dip=.33+Math.min(1.49,(y-5.7)*.318)*(1-.42*Math.cos(.169*u+side));
    const row=(h,t)=>[u,y-h,v+(inner-v)*t];
    return [row(-.28,0),[u,y-.11,v+.145*side],row(.19+dip*.53,.11),
      row(.61+dip,.49),row(.71+dip,.65),row(.46,1)];
  };
  const a=rail(x,z),b=rail(r,w);
  for(const [i,c] of [foam,0x7dbac2,lagoon,deep,cedar].entries())
    s.face(c,a[i+1],b[i+1],b[i],a[i]);
  if(close){
    // The shadow line separates the silver outer skin from the wood.
    s.tube(pale,a[1],b[1],.069,.069,6);
    s.tube(0xefad5e,a[4],b[4],.063,.063,6);
    for(const f of [.25,.75]){
      const section=i=>a[i].map((v,k)=>v+f*(b[i][k]-v));
      // Narrow anodised strips follow the fold without adding three
      // more cylinder meshes to each panel of the wave.
      for(const [k,tint] of [[1,0x87cac9],[2,0x429da2],[4,0xe1ad6d]]){
        const v=section(k),u=section(k+1),edge=(p,d)=>[p[0]+d*.039*side,p[1]-.015,p[2]+side*.019];
        s.face(tint,edge(u,-1),edge(u,1),edge(v,1),edge(v,-1));
      }
    }
  }
  for(const edge of [a,b])if(Math.abs(edge[0][0]-middle)>reach-.001){
    const p=edge===a?[...edge].reverse():edge;
    for(let i=1;i<p.length-1;i++)s.face(deep,p[0],p[i],p[i+1]);
  }
}
export function canopy(s,close){
  const skip=close?1:2;
  const rows=close?bays:bays.filter((_,i)=>!i||i%2===1);
  const profile=x=>[rim(x,-1),...rows,rim(x,1)];
  for(let i=0;i<pieces;i+=skip){
    const l=edgeAt(i),r=edgeAt(i+skip),a=profile(l),b=profile(r);
    for(let k=1;k<a.length;k++){
      const p=h=>point(l,a[k-1],h),q=h=>point(l,a[k],h),
        u=h=>point(r,b[k-1],h),v=h=>point(r,b[k],h);
      const colour=[0x92b4be,0x8eb2bf,0xb1cace,0xc5d8d8,0xccdad8,0xc2d1d4,0xbfced2]
        [Math.min(i,pieces-i-skip)%7];
      const wood=i%4===3?0xbe7847:0xdba163;
      // Two lens-shaped roof lights thread between successive trusses.
      // The far profile samples the same ends, centre and curvature.
      const centre=a[k-1]===-10.5?-7:a[k]===17.5?14:null;
      const slit=centre!==null&&i>=4&&i+skip<=pieces-4;
      if(slit){
        const opening=(x,dir,h)=>point(x,centre+dir*1.97*Math.max(0,1-((x-middle)/(pitch*10))**2),h);
        const A=h=>opening(l,-1,h),B=h=>opening(l,1,h),
          C=h=>opening(r,-1,h),D=h=>opening(r,1,h);
        s.face(colour,p(.28),A(.28),C(.28),u(.28));
        s.face(colour,B(.28),q(.28),v(.28),D(.28));
        s.face(deep,A(-.46),C(-.46),C(.28),A(.28));
        s.face(deep,D(-.46),B(-.46),B(.28),D(.28));
        if(close){
          s.face(wood,p(-.46),u(-.46),C(-.46),A(-.46));
          s.face(wood,B(-.46),D(-.46),v(-.46),q(-.46));
          s.tube(lagoon,A(.29),C(.29),.109,.109,5);
          s.tube(lagoon,B(.29),D(.29),.109,.109,5);
          s.tube(0xabc7c6,p(.306),A(.306),.054,.054,4);
          s.tube(0xabc7c6,B(.306),q(.306),.054,.054,4);
          if(i>4)s.tube(0x57808a,A(.166),B(.166),.073,.073,5);
        }
        const pane=close?s.glassFace:s.face;
        const color=close?0x6dbece:lagoon;
        if(i===4)pane(color,A(.17),D(.17),C(.17));
        else if(i+skip===pieces-4)pane(color,A(.17),B(.17),D(.17));
        else pane(color,A(.17),B(.17),D(.17),C(.17));
      }else{
        s.face(colour,p(.28),q(.28),v(.28),u(.28));
        if(close||k===1||k===a.length-1)s.face(wood,p(-.46),u(-.46),v(-.46),q(-.46));
      }
      if(close){
        // Raised standing seam and the joinery visible above the entrance.
        if(!slit)s.tube(0xabc7c6,p(.306),q(.306),.054,.054,4);
        if(k===1||k===a.length-1)s.tube(0x96502e,p(-.505),q(-.505),.083,.083,5);
      }
      if(i===0)lip(s,l,a[k-1],l,a[k],close);
      if(i+skip===pieces)lip(s,r,b[k],r,b[k-1],close);
    }
    wave(s,l,a.at(-1),r,b.at(-1),1,close);
    wave(s,r,b[0],l,a[0],-1,close);
  }
}

// A smaller returning wave marks the pedestrian entrance below the main
// crest. Both frames meet at the original two jambs. The centre is clear.
export function portico(s,close){
  const {box,tube}=s;
  const width=7.721,parts=close?24:8;
  const section=x=>{
    const t=x/width,g=Math.cos(Math.PI*t),z=31.71+.791*g;
    const y=5.53+.607*g+.17*Math.sin(Math.PI*t);
    return [[x,5.419,29.36],[x,y+.431,z-.286],[x,y+.263,z],
      [x,y-.053,z],[x,y-.164,z-.302],[x,5.034,29.36]];
  };
  for(let j=0;j<parts;j++){
    const x=width*(j*2/parts-1),p=section(x),q=section(x+2*width/parts);
    for(const [i,color] of [lagoon,foam,pale,deep,j%3?0xcf8746:0xe2ad66].entries())
      s.face(color,p[i+1],q[i+1],q[i],p[i]);
    if(j===0||j===parts-1){
      const v=j===0?[...p].reverse():q;
      s.face(deep,v[0],v[1],v[2],v[3]);s.face(deep,v[0],v[3],v[4],v[5]);
    }
    if(close){
      tube(sun,p[4],q[4],.058,.058,6);
      tube(0x84462a,p[4],p[5],.051,.071,5);
      s.lit(()=>tube(0xffc874,p[4],q[4],.063,.063,6));
    }
  }
  box(deep,gymSign[0],gymSign[1],gymSign[2]-.171,5.851,1.526,.261);
  for(const sign of [-1,1]){
    // Hang the name from two ties behind the plate, clear of its face.
    box(deep,sign*2.513,5.219,30.188,.119,1.012,.121);
    const base=[3.51*sign,1.15,29.654];
    box(deep,3.567*sign,2.47,29.51,.518,4.954,.773);
    for(const x of [3.094,6.989]){
      const cap=section(x*sign)[4];
      tube(foam,base,cap,.237,.164,close?9:5);
      if(close)tube(lagoon,[3.47*sign,1,29.47],[cap[0],cap[1],cap[2]-.337],.181,.133,7);
    }
    if(close){
      box(copper,3.576*sign,.631,29.935,.291,1.252,.083);
      box(foam,3.576*sign,2.935,29.935,.193,3.317,.083);
    }
  }
}

// The spans are readable from across the district without lettering.
// The two folded ribbons meet at supports behind the exterior sill.
export function ribs(s,close){
  for(const dir of [-1,1]){
    const z=dir>0?29.605:rear-.09;
    // Bays either side of the door. No foot may land in front of it.
    const west=gym.footprint[0]/4,east=gym.footprint[1]/6;
    for(const [x,arm] of [[3*west,west],[west,west],[east,east],[3*east,east],[5*east,east]]){
      const foot=[x,.958,z];
      for(const side of [-1,1]){
        const r=x+side*(Math.abs(arm)-.13);
        const high=[r,level(r,z)-.43,z+dir*.207];
        s.tube(pale,foot,high,.294,.144,close?7:4);
        if(close){
          s.tube(lagoon,[x,1.02,z-dir*.193],[r,high[1],z],.236,.113,6);
          s.tube(0xf6ab53,[x,.966,z+dir*.013],[x,1.843,z+dir*.013],.337,.31,7);
        }
      }
    }
  }
}

export function gymProfile(builder){
  builder.batch((list,x,y,z)=>{
    const s=shell(list,x,y,z);
    canopy(s,false);
    for(const dir of [-1,1]){
      const edge=dir>0?29.4:rear+.103;
      for(let i=0;i<pieces;i+=2){
        const a=edgeAt(i),b=edgeAt(i+2),l=dir>0?a:b,r=dir>0?b:a;
        const base=dir>0&&a<3.3&&b>-3.3?4.92:0;
        s.face(i%4===0?0x276279:0x367987,[l,base,edge],[r,base,edge],point(r,edge,-.346),point(l,edge,-.346));
      }
      for(const side of [-1,1]){
        const gap=dir>0?3.3:0,end=middle+side*reach,h=(Math.abs(end)-gap)/2,m=side*(h+gap);
        s.box(copper,m,4.614,edge+dir*.104,h*2,.493,.171);
        s.box(cedar,m,.48,edge+dir*.066,h*2,.96,.158);
      }
      const end=middle+dir*reach;
      for(const [l,r] of [[rear+.103,2.8],[2.8,29.4]]){
        const a=dir>0?r:l,b=dir>0?l:r;
        s.face(0x215263,[end,0,a],[end,0,b],point(end,b,-.301),point(end,a,-.301));
      }
    }
    // Keep the threshold open during the swap. Only a first landing and
    // the dark return behind it are needed under the distant canopy.
    for(const side of [-1,1])s.box(deep,side*4.35,2.45,29.25,2.093,4.9,.32);
    s.box(0x1c5157,0,2.54,16.75,20.1,5.06,.25);
    s.box(0xe2c59a,0,.011,23.1,10.5,.044,12.74);
    ribs(s,false);portico(s,false);
    s.finish();
  });
}
