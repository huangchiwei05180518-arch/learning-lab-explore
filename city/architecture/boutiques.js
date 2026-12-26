import {studio} from './studio.js';
import {boutiques,fashionWing,northGate,rear,joint} from './annex-plan.js';

const linen=0xefe1c5,cream=0xfff3d3,green=0x26534a,clay=0xb75536,
  coal=0x1c2935,blue=0x215280,mint=0x62dcca,orange=0xf06a24,
  berry=0x773446,plum=0x3f2842,pink=0xeb9288,brass=0xe7ba73;
const sides=[-1,1],half=Math.PI/2;
function crease(s,c,x,y,z,u,v,w,t){
  s.box(c,(x+u)/2,(y+v)/2,(z+w)/2,Math.hypot(u-x,v-y,w-z),t,t,0,
    -Math.atan2(w-z,u-x),Math.atan2(v-y,Math.hypot(u-x,w-z)));
}
function gown(s,x,colour,trim){
  const {tube,box,face}=s;
  s.group(x,0,-1.047,0,()=>{
    tube(brass,[0,.217,0],[0,1.975,0],.019);
    tube(linen,[0,1.719,0],[0,1.898,0],.109,.072,12);
    tube(colour,[0,1.239,0],[0,1.729,0],.125,.263,10);
    for(const d of sides){
      box(trim,d*.088,1.693,.201,.064,.217,.039,0,0,-d*.855);
      box(colour,d*.241,1.609,0,.085,.313,.218,0,0,d*.186);
    }
    const p=(i,h,r)=>[r*Math.sin(i*Math.PI/8),h,.578*r*Math.cos(i*Math.PI/8)];
    for(let i=0;i<16;i++){
      const w=j=>j%2?.351:.482;
      const a=p(i,.321,w(i)),b=p(i+1,.321,w(i+1));
      face(i%2?colour:trim,a,b,p(i+1,1.269,.121),p(i,1.269,.121));
      face(brass,p(i,.292,w(i)),p(i+1,.292,w(i+1)),b,a);
    }
    tube(brass,[0,1.245,0],[0,1.31,0],.155,.151,12);
  });
}
function evening(s,w){
  const {box:b,sign}=s;
  b(plum,0,1.212,-1.539,w,2.239,.104);
  b(berry,0,.164,-1.251,w-.291,.126,.701);
  b(brass,0,.229,-1.254,w-.284,.029,.708);
  for(const [x,c,t] of [[-1.621,plum,berry],[0,berry,pink],[1.621,0x326067,0x479293]])gown(s,x,c,t);
  for(const d of sides){
    const u=d*(w/2+1.21)/2,dx=w/2-1.21;
    b(berry,u,.214,0,dx,.247,.117);
    s.pane(u,1.29,0,dx,1.908);
    for(const t of [1.21,w/2-.041])b(brass,d*t,1.308,0,.062,2.516,.106);
    for(let i=0;i<2;i++){
      const centre=.811+i*.95;
      for(const a of sides)for(const e of sides)
        crease(s,brass,u,centre+a*.471,.022,u+e*(dx/2-.024),centre,.022,.037);
    }
  }
  b(plum,0,3.942,-.031,w,3.479,.145);
  // Four planes around each raised centre pick up the light at different
  // angles. The lower pair of window diamonds stays transparent.
  for(let j=0;j<3;j++)for(let i=-2;i<=2;i++){
    const x=i*w/5,h=2.989+j*.973;
    const points=[[x-.521,h,.055],[x,h-.481,.055],[x+.521,h,.055],[x,h+.481,.055]];
    for(let k=0;k<4;k++){
      const a=points[k],b=points[(k+1)%4];
      s.face(k%2?0x703952:0x82465d,a,b,[x,h,(i+j)%2?.289:.165]);
      crease(s,brass,...a,...b,.022);
    }
  }
  b(plum,0,2.472,.07,2.448,.477,.18);
  sign('晚 裝   ・   禮 服',0,2.469,.167,2.157,.337,0,'#412841');
}
function outfit(s,x,c,t,active){
  const {box:b}=s;
  s.group(x,0,-1.198,0,()=>{
    b(coal,0,1.231,-.107,.049,1.661,.055);
    b(c,0,1.397,.011,.492,.734,.214);
    b(t,0,1.106,.124,.474,.063,.018);
    for(const a of sides){
      b(active?coal:t,a*.127,.669,.031,.211,.737,.237,0,0,a*.04);
      b(c,a*.313,active?1.415:1.598,.015,.144,active?.644:.26,.211,0,0,a*.196);
      b(t,a*.335,active?1.114:1.494,.026,.162,.064,.214,0,0,a*.196);
      b(t,a*.084,1.745,.13,.177,.081,.047,0,0,a*.691);
      if(active){
        b(t,a*.169,1.521,.133,.172,.053,.014,0,0,a*.451);
        b(linen,a*.133,.251,.075,.214,.117,.384);
        b(t,a*.133,.334,.01,.191,.093,.246);
      }
    }
    if(active)b(cream,0,1.411,.135,.025,.646,.024);
    else for(let k=0;k<5;k++)b(brass,0,1.198+.109*k,.134,.023,.023,.025);
  });
}
function casual(s,w,active){
  const {box:b,sign}=s;
  const c=active?blue:green,t=active?orange:linen;
  b(active?coal:0xd6a06d,0,1.319,-1.49,w,2.457,.123);
  b(c,0,.164,-1.274,w-.218,.146,.577);
  b(t,0,.236,-1.269,w-.221,.031,.58);
  b(brass,0,2.068,-1.272,w-.223,.052,.079);
  outfit(s,-.519,c,t,active);
  outfit(s,.519,active?orange:linen,active?mint:clay,active);
  for(const d of sides){
    const u=(.774+w/2)*.5*d,dx=w/2-.774;
    b(c,u,1.231,0,dx,2.279,.115);
    if(active){
      for(let j=0;j<7;j++)b(j%2?t:mint,u,.442+j*.264,.061,dx-.086,.092,.024,0,0,-.451);
    }else{
      for(const a of [-1,0,1])b(brass,u+.122*a,1.254,.068,.054,2.187,.054);
    }
  }
  b(active?coal:linen,0,4.034,-.036,w,3.724,.159);
  if(active){
    for(let i=0;i<6;i++)b(i<3?mint:t,(i-2.5)*.339,4.417,.077,.18,2.192,.094,0,0,-.283);
    b(c,0,2.459,.089,w,.535,.187);
  }else{
    for(let i=0;i<9;i++){
      const x=(i-4)*w/9;
      b(i%2?green:cream,x,2.839,.239,w/9,.123,.692,.294);
      b(i%2?green:cream,x,2.664,.564,w/9,.21,.045);
      b(0xbb7651,x,4.384,.108,.069,2.529,.142);
    }
    b(green,0,2.339,.089,w,.404,.191);
  }
  sign(active?'運 動   ・   球 衣':'日 常   ・   棉 麻',0,active?2.458:2.347,.199,w-.522,.326,0,active?'#204e77':'#215348');
}
export function fashion(list){
  const start=list.length;
  const s=studio(list,0,0,0,45),{box:b}=s;
  const [l,r]=fashionWing,[a,c]=northGate;
  b(linen,(l+r)/2,.044,(joint+rear)/2,r-l,.106,joint-rear);
  for(const x of [a+.165,c-.165]){
    b(green,x,.101,(joint+rear)/2,.084,.01,joint-rear);
    for(let i=0;i<12;i++)b(brass,x,.111,rear+.23+i*.452,.133,.012,.133,0,.785);
  }
  for(let i=0;i<7;i++)b(0xcead81,(a+c)/2,.097,rear+i*.799,2.17,.009,.017);
  for(const {style,x,z,w} of boutiques){
    s.group(x,0,z,style==='evening'?-half:half,()=>{
      b(0xebd1a6,0,2.387,-.757,w,.089,1.555);
      b(cream,0,2.332,-.867,w-.304,.037,.124);
      if(style==='evening')evening(s,w);
      else casual(s,w,style==='sport');
    });
  }
  s.finish();
  for(const mesh of list.slice(start))if(mesh.userData.architecture==='signs')mesh.userData.streetSign=true;
}
