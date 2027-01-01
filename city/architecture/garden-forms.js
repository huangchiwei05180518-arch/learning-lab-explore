// One roof per address, sampled at two resolutions. Use the same open end
// for the street view and the walk from the shutters to the rain court.
import {shell} from './shell.js';
// Keep older imports on the current hospital envelope, including its real doors.
export {hospitalStreet as clinicSilhouette} from './civic-landmarks/hospital-exterior.js';
import {marketSite} from './sites.js';
import {marketVault} from '../neighborhood-market.js?v=city-neighborhood-market-1';

const half=Math.PI/2,pi=Math.PI;
const brass=0xffbd55,ivory=0xffedcb,bronze=0x9f5632,green=0x175951,
  slate=0x284855;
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
