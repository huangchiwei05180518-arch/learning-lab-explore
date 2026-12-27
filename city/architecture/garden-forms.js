// One roof per address, sampled at two resolutions. Use the same open end
// for the street view and the walk from the shutters to the rain court.
import {shell} from './shell.js';
import {marketSite,clinic} from './sites.js';
import {marketVault} from '../neighborhood-market.js?v=city-neighborhood-market-1';

const half=Math.PI/2,pi=Math.PI;
const brass=0xffbd55,ivory=0xffedcb,bronze=0x9f5632,green=0x175951,
  slate=0x284855,white=0xfcf7ea,sea=0x1f8581;
const count=20;
const [cx]=marketSite.origin;
const front=marketSite.plot[3];
const {start,end}=marketVault;
const spring=2.047,lining=.331;
export function arch(step,z,depth=0){
  const a=pi*step/count-half;
  // A broad shoulder and a deep pale cut edge surround the glazed ends.
  // The beam bears on the original pair of side screens.
  const sx=Math.sin(a),sy=Math.max(0,Math.cos(a));
  return [cx+(1.524-depth*.816)*Math.sign(sx)*Math.abs(sx)**.832,
    spring+(2.373-depth)*sy**.852,z];
}
const granite=[0x848d93,0x9da4a5,0x929ba0,0xabb2b2,0x8b979d];
const pearl=0xe6e0ce,iron=0x254450;
export function bazaarRoof(s,near){
  const by=near?1:2,length=end-start;
  for(let i=0;i<count;i+=by){
    const j=i+by,a=(z,d)=>arch(i,z,d),b=(z,d)=>arch(j,z,d);
    const row=i<10?i:count-j,sky=row>=8;
    if(sky){
      s.glassFace(0x93cddb,a(start),a(end),b(end),b(start));
      if(near)s.tube(iron,a(start),a(end),.021,.021,5);
    }else{
      // Shift the stone pattern between courses. Clerestory
      // openings have jambs and a clear pane with a visible inner reveal.
      const span=near?8:2;
      for(let k=0;k<span;k++){
        const z=start+length*k/span,q=start+length*(k+1)/span;
        const paint=granite[(row+3*k)%5];
        if(near&&(row===1||row===7)&&k%3!==0){
          const left=z+.065,right=q-.065;
          for(const [u,v] of [[z,left],[right,q]]){
            s.face(paint,a(u),a(v),b(v),b(u));
            s.face(iron,b(u,lining),b(v,lining),a(v,lining),a(u,lining));
          }
          for(const [u,v] of [[left,right],[right,left]]){
            const edge=u===left?a:b;
            const p=edge(u),r=edge(v);
            s.face(iron,p,r,edge(v,lining),edge(u,lining));
            const f=u===left?a:b,g=u===left?b:a;
            s.face(slate,f(u),f(u,lining),g(u,lining),g(u));
          }
          s.glassFace(0x81d8de,b(left,.08),b(right,.08),a(right,.08),a(left,.08));
          s.tube(iron,a(left,.043),b(left,.043),.019,.019,4);
          s.tube(iron,a(right,.043),b(right,.043),.019,.019,4);
        }else{
          s.face(paint,a(z),a(q),b(q),b(z));
          const tone=row===0?0x225063:row<4?0x1e6875:row<7?0x13638a:0x458ba0;
          s.face(tone,b(z,lining),b(q,lining),a(q,lining),a(z,lining));
        }
      }
      if(near)s.tube(0x586979,a(start),a(end),.01,.01,4);
    }
    for(const z of [start,end]){
      const rim=(c,u,v)=>{
        const l=a(z,u),r=b(z,u),m=b(z,v),n=a(z,v);
        if(z===end)s.face(c,l,r,m,n);
        else s.face(c,n,m,r,l);
      };
      rim(iron,lining,lining-.044);
      rim(row%3?pearl:0xc7c6ba,lining-.044,.049);
      rim(granite[row%5],.049,0);
      if(near){
        const t=z+(z===end?.009:-.009);
        s.tube(0x76838a,a(t,.037),a(t,lining-.036),.006,.006,4);
        s.tube(brass,a(t,lining-.047),b(t,lining-.047),.012,.012,5);
        s.lit(()=>s.tube(0xffbf53,a(t,lining-.043),b(t,lining-.043),.012,.012,5));
      }
    }
    if(!near)continue;
    // Narrow ties pass between the two murals, not across them.
    for(const z of [start+.082,(start+end)*.5,end-.086]){
      s.tube(iron,a(z,lining+.013),b(z,lining+.013),.029,.029,5);
      if(sky)s.tube(iron,a(z),b(z),.022,.022,5);
    }
  }
  for(const i of [8,12]){
    s.face(iron,arch(i,start),arch(i,end),arch(i,end,lining),arch(i,start,lining));
    s.face(slate,arch(i,start,lining),arch(i,end,lining),arch(i,end),arch(i,start));
    s.tube(pearl,arch(i,start),arch(i,end),.03,.03,6);
  }
  for(const d of [-1,1]){
    const x=cx+1.375*d;
    s.box(iron,x,spring,(start+end)*.5,.302,.123,length);
    s.box(pearl,x,spring+.004,(start+end)*.5,.316,.046,length+.009);
  }
  // Stone courses lap onto the outside of the existing slatted walls.
  for(const {d,x} of marketVault.sides){
    const u=d<0?11.361:14.381;
    s.box(iron,u,.506,(start+end)/2,.043,.986,length-.14);
    for(let k=0;k<(near?7:1);k++){
      const w=(length-.14)/(near?7:1),z=start+.07+(k+.5)*w;
      s.box(granite[(k+2)%5],u+d*.023,.501,z,.04,.741,w-.017);
    }
    s.box(pearl,u+d*.011,.957,(start+end)/2,.116,.099,length-.128);
    for(const z of marketVault.ends){
      s.box(iron,x,1.011,z,.232,2.044,.154);
      s.box(pearl,x,1.015,z,.132,1.948,.169);
      s.box(granite[3],x,.254,z,marketVault.width,.479,marketVault.depth);
    }
  }
  // Taut cable net and glazing on each side. The wayfinding band and
  // underside of the arch remain above the open walking route.
  for(const z of [start+.111,end-.106]){
    const y=2.854;
    const top=i=>arch(i,z,lining+.015);
    const edge=i=>[top(i)[0],y,z];
    for(let j=2;j<18;j++){
      s.glassFace(0x6bc5d9,edge(j),edge(j+1),top(j+1),top(j));
      if(near)s.tube(slate,edge(j),top(j),.009,.009,5);
    }
    s.tube(iron,edge(2),edge(18),.035,.035,6);
    if(near){
      s.tube(slate,edge(18),top(18),.009,.009,5);
      for(const j of [3,4,5,7]){
        s.tube(slate,top(j),top(count-j),.009,.009,5);
        for(let m=j+1;m<count-j;m++)
          s.box(pearl,top(m)[0],top(j)[1],z,.033,.035,.034);
      }
    }
  }
}
export function marketSilhouette(b){
  b.batch((list,x,y,z)=>{
    const s=shell(list,x,y,z);
    bazaarRoof(s,false);
    for(const [px,pz] of marketSite.posts)s.box(green,px,1.036,pz,.145,2.07,.153);
    s.box(brass,cx,2.898,front-.02,2.53,.074,.14);
    for(const d of [-1,1])s.box(bronze,cx+d*.957,2.663,front,.04,.55,.081);
    for(const [l,r,n,f] of marketSite.stalls){
      const centre=(l+r)/2,depth=(n+f)/2;
      s.box(0x805231,centre,.458,depth,r-l,.922,f-n);
      const dir=centre<cx?1:-1;
      for(let i=0;i<7;i++){
        const paint=i%2?ivory:dir>0?0x257259:0xe3772f;
        s.box(paint,centre+dir*.089,2.321,n+.142+i*.296,.937,.06,.297,0,0,-dir*.211);
        s.box(paint,centre+dir*.553,2.151,n+.142+i*.296,.046,.172,.297);
      }
      s.box(0xe5ad55,centre,.921,depth,r-l+.044,.121,f-n+.042);
      for(const gap of [-.652,0,.652])
        s.box(dir>0?0x649941:0xf79729,centre,.99,depth+gap,.417,.191,.456);
    }
    s.finish();
  });
}

// Ward terraces step towards the pond, with the reception skylight
// unobstructed between the wings. Folded shade fins face the low sun.
function wardTerraces(s,near){
  const {box}=s;
  for(const d of [-1,1]){
    const x=d*3.953,levels=d===1?3:2;
    for(let j=0;j<levels;j++){
      const n=-6.417,f=.925-.804*j-(d>0?.063:.5),m=(n+f)/2,l=f-n,y=4.172+j*1.965;
      box(white,x,y,m,2.806,.184,l+.672);
      box(green,x,y+.129,m,2.737,.077,l+.587);
      box(0x336575,x,y+.979,m-.205,2.192,1.663,l-.713);
      box(white,x,y+1.796,m-.134,2.319,.208,l-.368);
      const court=x-d*1.153,edge=x+d*1.147;
      const count=near?9:4;
      for(const a of [edge,court]){
        for(let k=0;k<count;k++){
          const v=n+.282+k*(l-.742)/count;
          box((j+k)%3?0x6db4be:0x92c9c6,a,y+1.028,v,.085,1.181,(l-.897)/count);
          if(near){
            box(white,a+d*.033,y+1.053,v-.251,.249,1.354,.071,0,d*.507);
            box(slate,a,y+.947,v,.122,.058,(l-.742)/count);
          }
        }
        box(white,a,y+.416,m,.171,.322,l-.217);
      }
      for(const a of [-1,1]){
        const z=a===1?f-.534:n+.154;
        box(0x84bfbd,x,y+1.024,z,2.092,1.411,.084);
        for(let k=-2;k<=2;k++)box(white,x+k*.533,y+1.016,z+a*.045,.078,1.44,.152);
        box(sea,x,y+.472,z+a*.481,2.622,.214,.398);
        box(white,x,y+.422,z+a*.707,2.726,.257,.121);
        box(slate,x,y+.771,z+a*.749,2.712,.039,.052);
        for(let k=0;k<(near?7:3);k++)
          leaves(s,x-1.047+k*(near?.349:1.047),y+.536,z+a*.567,k+j*4,.404+.134*((k+j)%2),near);
        for(const v of [-1.269,1.269])box(white,x+v,y+1.01,z+a*.608,.139,1.99,.133);
      }
      for(const z of [n+.872,m,f-.96]){
        box(white,edge+d*.155,y+1.008,z,.13,1.992,.149);
        box(0x2b8867,edge+d*.165,y+.448,z+.264,.242,.535,.526);
        if(near){
          leaves(s,edge+d*.188,y+.718,z+.351,2+j,.344,true);
          for(let k=0;k<3;k++)
            box(0x8dbd56,edge+d*.259,y+.166-k*.082,z+.106+k*.116,.069,.462,.096);
        }
      }
      if(j===levels-1){
        box(white,x,y+1.982,m,2.769,.182,l+.669);
        box(sea,x,y+2.112,m,2.646,.113,l+.524);
        for(let k=0;k<4;k++)box(0x436379,x,y+2.183,n+.51+k*(l-.233)/4,1.846,.036,(l-.251)/4-.081);
      }
    }
  }
}
// Daylight enters the ground-floor hall through a ridge
// following the line of the queue, and the double eaves shade real windows.
const centre=-2.78,wing=5.322;
const rimA=-6.685,rimB=1.194;
const valley=-.104;
function leafHeight(t){return 4.674+.945*t-.186*t*t;}
export function clinicCanopy(s,near){
  const {face,box,tube,glassFace}=s;
  const step=near?1:2;
  wardTerraces(s,near);
  for(const dir of [-1,1]){
    // Two planted roofs above waiting and reception. The light monitor
    // between them opens into the same unpartitioned reception hall.
    const x=3.602*dir;
    box(white,x,4.006,centre,3.442,.176,7.872);
    box(sea,x,3.894,centre,3.433,.088,7.876);
    box(0x4b8359,x,4.11,centre,3.328,.056,7.714);
    box(white,dir*wing,4.124,centre,.105,.334,7.898);
    for(const z of [rimA,rimB])box(white,x,4.116,z,3.461,.367,.096);
    const u=dir*1.882;
    const tip=(j,t=0)=>4.674+(leafHeight(j/8)-4.674)*(dir===1?1:.743)+t;
    const eave=(j,z,t=0)=>[valley+dir*j*.317,tip(j,t),z];
    const a=-6.675,b=1.392;
    for(let j=0;j<8;j+=step){
      const k=j+step;
      const ribbon=(z,t)=>dir>0?[eave(j,z,t),eave(k,z,t)]:[eave(k,z,t),eave(j,z,t)];
      const [l,r]=ribbon(a,0),[m,n]=ribbon(b,0);
      const [ll,rr]=ribbon(a,-.139),[mm,nn]=ribbon(b,-.139);
      face(j<2?sea:j<6?0x2a9086:0x49b0a0,l,m,n,r);
      face(0xf2cd90,rr,nn,mm,ll);
      face(white,mm,nn,n,m);
      face(white,rr,ll,l,r);
      if(near){
        tube(0x56b1a4,l,m,.018,.018,5);
        for(let i=0;i<5;i++){
          const z=-6.178+i*1.771;
          tube(bronze,eave(j,z,-.165),eave(k,z,-.165),.054,.054,6);
        }
        s.lit(()=>tube(0xffca81,mm,nn,.027,.027,6));
      }
    }
    box(white,eave(8,0)[0],tip(8,-.069),(b+a)/2,.092,.21,b-a+.066);
    const h=tip(6,-.166),base=4.046;
    s.pane(u,(h+base)/2,centre,7.7,h-base,half,0x89deea);
    box(slate,u,base,centre,.091,.112,7.927);
    for(const z of [rimA,rimB]){
      const end=z===rimB;
      const points=[[0,3.922,z],[u,3.922,z],[u,h+.066,z],[0,4.54,z]];
      glassFace(0x81c9e3,...points);
      box(white,u,(base+h)*.5,z,.105,h-base+.084,.109);
      if(near){
        for(const t of [.333,.667]){
          const len=.552+(h-4.509)*t;
          box(sea,t*u,3.958+len/2,z,.041,len,.089);
        }
        tube(slate,[0,4.46,z],[u,h,z],.042);
        if(end)box(white,0,4.187,z,.116,.558,.092);
      }
    }
    for(let i=0;i<(near?7:3);i++)box(white,u,(h+base)*.5,-5.783+i*(near?1.003:3.009),.072,h-base,.091);
  }
  // A continuous deep shade over the ambulance drop-off. Its two
  // projecting ends leave a sight line from the street to the clerestory.
  for(const d of [-1,1]){
    for(let i=0;i<8;i+=step){
      const lift=t=>3.347+.47*Math.sin(half*t/8)**2;
      const project=t=>2.104+.281*t/8;
      const edge=(j,y,rear=false)=>[d*.669*j,lift(j)+y,rear?.799:project(j)];
      const slab=(z,t)=>d===1?[edge(i,t,z),edge(i+step,t,z)]:[edge(i+step,t,z),edge(i,t,z)];
      const [l,r]=slab(false,0),[m,n]=slab(true,0);
      const [ll,rr]=slab(false,-.193),[mm,nn]=slab(true,-.193);
      face(sea,l,r,n,m);
      face(0xf5c384,rr,ll,mm,nn);
      face(white,ll,rr,r,l);
      face(white,nn,mm,m,n);
      const led=[edge(i,-.194),edge(i+step,-.194)];
      if(near){
        tube(sea,...led,.045,.045,5);
        s.lit(()=>tube(0x5ffde3,...led,.039,.039,5));
        for(let j=0;j<3;j++){
          const a=i+j/3;
          tube(0x984f2d,edge(a,-.223),edge(a,-.223,true),.043,.043,5);
        }
      }
    }
    box(white,d*5.312,3.72,1.592,.087,.202,1.593);
    for(const y of [4.315,3.943]){
      const edge=y>4?1.538:1.959;
      box(green,d*3.7,y,edge-.364,3.224,.169,.746);
      box(white,d*3.7,y+.051,edge,3.31,.235,.116);
    }
    // Medical cross made from the ends of the two drop-off screens.
    // No separate exterior sign geometry is needed to see it.
    const x=d*4.639;
    for(const [w,h] of [[.328,1.078],[1.078,.328]]){
      box(0x0a6769,x,3.162,2.394,w+.136,h+.127,.135);
      box(white,x,3.162,2.479,w,h,.067);
      if(near)s.lit(()=>box(0x82fff6,x,3.162,2.518,w-.071,h-.071,.032));
    }
    box(slate,x,2.995,2.016,.126,.102,.756);
    box(slate,x,3.433,2.034,.126,.102,.724);
  }
}

// Small filled leaves. The upper half faces daylight, and the folded
// reverse is visible through the actual windows from the waiting seats.
function leaves(s,x,y,z,seed,h,near){
  const palette=[0x115e50,0x338350,0x5f9e53,0x8ab748,0x9acb65];
  const sides=near?7:4;
  for(let i=0;i<sides;i++){
    const angle=seed*.879+i*2.39996,a=Math.cos(angle),b=Math.sin(angle);
    const scale=h*(.742+.23*Math.cos(i*7+seed));
    const w=scale*.293,l=scale*.51;
    const bottom=[x,y,z],top=[x+a*scale,y+scale*(.84+.43*Math.sin(3*seed+i)),z+b*scale];
    const left=[x+a*l-b*w,y+scale*.654,z+b*l+a*w];
    const right=[x+a*l+b*w,y+scale*.571,z+b*l-a*w];
    const c=Math.abs(i+seed)%palette.length;
    s.face(palette[c],bottom,left,top,right);
    s.face(palette[c%3],bottom,right,top,left);
  }
}
export function hangingGarden(s,near){
  const {box,tube}=s;
  for(const d of [-1,1]){
    // Plants sit above the glazing, leaving the sightline over the sill
    // clear from the chairs to the lane and the other side of the hall.
    for(let j=0;j<2;j++){
      for(let i=0;i<(near?13:7);i++){
        const x=2.174+i*(near?.239:.478);
        leaves(s,x*d,4.044+.371*j,j?1.343:1.786,4*j+i+d,.382+.129*((i+j)%3),near);
      }
    }
    for(const z of [-6.38,-5.51,-4.57,-3.664,-2.73,-1.82,-.886,0,.71]){
      const j=Math.round((z+6.5)*4);
      const x=d*(near?4.834:4.684);
      leaves(s,x,4.168,z,j,.386+.052*(j%3),near);
      if(near)leaves(s,d*2.422,4.143,z,j+3,.431,true);
    }
    for(let i=0;i<4;i++){
      const x=d*(2.074+.904*i);
      leaves(s,x,4.141,-6.202,i,.462,near);
    }
    if(!near)continue;
    // A screen above the drop-off shades the high side windows. No
    // columns in the ambulance apron or on the walk to reception.
    for(let i=0;i<8;i++){
      const z=-5.8+i*.888;
      box(sea,d*5.288,3.302,z,.219,.918,.059);
      box(0xf1d992,d*5.273,2.979,z,.184,.127,.04);
    }
    for(const y of [2.976,3.284])box(white,d*5.264,y,-2.741,.201,.053,7.307);
    for(let j=0;j<7;j++){
      const x=d*(2.131+j*.487);
      const h=.233+.185*(j%3);
      const a=[x,4.132,1.871],b=[x+d*.07,4.132-h,2.023];
      tube(green,a,b,.017,.017,4);
      leaves(s,b[0],b[1],b[2],j,.169,true);
    }
  }
}
export function clinicSilhouette(b){
  b.batch((list,x,y,z)=>{
    const s=shell(list,x,y,z);
    clinicCanopy(s,false);
    const [l,r,n,f]=clinic.enclosure;
    for(const d of [-1,1]){
      const a=clinic.door[d<0?0:1],t=d<0?l:r;
      const span=Math.abs(t-a);
      const mid=(t+a)/2;
      for(const h of [.358,3.579]){
        s.box(0xe3efe7,mid,h,f,span,.732,.182);
        s.box(0xe3efe7,t,h,(n+f)/2,.221,.738,f-n+.22);
      }
      s.pane(mid,1.992,f,span,2.553,0,0x67b8ae);
      s.pane(t,1.992,(n+f)/2,f-n,2.553,half,0x67b8ae);
      for(const h of [.673,1.285,3.244])s.box(sea,mid,h,f+.088,span,.077,.104);
      // The waiting and check-in counters remain readable silhouettes.
      s.box(green,mid,.61,-1.576,2.231,.911,.721);
      s.box(white,mid,1.127,-1.575,2.296,.084,.763);
      s.box(slate,mid,2.25,-1.93,1.832,.406,.145);
      s.box(green,a,1.548,f+.106,.129,3.096,.235);
      s.box(0xe9efe0,t,2.863,(n+f)/2,.401,.198,f-n+.142);
      s.box(white,d*4.636,1.598,1.94,.211,3.124,.198);
      for(let i=0;i<5;i++)s.box(slate,a+span*i*d/4,1.898,f+.098,.054,3.23,.075);
      for(let i=0;i<6;i++)s.box(white,t,1.892,n+.504+i*1.242,.228,3.832,.084);
    }
    const g=clinic.gallery;
    const gap=g?g.gap:0;
    for(const d of [-1,1]){
      const x=d*(5.178+gap)/2,w=5.178-gap;
      for(const h of [.358,3.579])s.box(white,x,h,n,w,.739,.196);
      s.pane(x,1.992,n,w,2.563,0,0x53a8a2);
      for(let i=-1;i<=1;i++)s.box(slate,x+i*w*.49,1.992,n,.063,2.562,.091);
    }
    if(g){
      const {front,back,posts,beds,rear}=g;
      s.box(white,0,3.135,n,2*gap,1.475,.185);
      s.box(white,0,3.436,-(rear+front)/2,3.076,.168,front-rear);
      for(const [x,z] of posts)s.box(sea,-x,1.663,-z,.18,3.271,.182);
      for(const [a,b,c,d] of beds){
        s.box(sea,-(a+b)/2,.317,-(c+d)/2,b-a,.619,d-c);
        for(let k=0;k<6;k++)s.box(green,-(a+b)/2,.922,-c-.721-k*1.082,1.324,1.789,.797);
      }
      s.box(white,0,1.663,-(front+back)/2,g.half*2,3.297,back-front);
      s.box(sea,0,3.626,-(front+back)/2,g.half*2+.239,.667,back-front+.08);
      s.box(green,0,1.276,-front+.054,g.gate*2,2.552,.128);
      s.pane(0,1.77,-back-.051,g.half*2-.184,1.775,pi,0x6dc4ae);
    }
    for(const a of [-1,1])s.box(0x23635b,a*1.141,1.918,-5.529,.223,3.747,1.734);
    s.box(white,0,.051,1.189,10.694,.137,2.477);
    for(const d of [-1,1])s.box(slate,d*1.365,3.411,2.138,.06,.71,.369);
    s.box(white,0,2.958,2.158,3.614,.068,.114);
    hangingGarden(s,false);
    s.finish();
  });
}
