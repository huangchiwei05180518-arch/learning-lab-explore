// The two existing stalls share a ventilated arcade. Beams span over the
// original pavement diagram so none of its arrows need to be moved.
import {marketSite} from './sites.js';
import {fixture} from './fixtures.js';
import {floor,hangingLight,planter} from './finishes.js';

const half=Math.PI/2;
const fir=0x20564b,forest=0x173e3a,fern=0x448866,brass=0xefbb66,
  oak=0x945733,vine=0x693a27,bamboo=0xdb995b,iron=0x344a49,paper=0xffecc4;

// Draw, aim, interact and attach a future order to the same lot used by
// the pedestrian solver. A positive quarter turn faces the centre aisle.
function kiosk(id,[l,r,n,f],side,y,options){
  return fixture(id,[(l+r)/2,y,(n+f)/2,side*half],
    [-(f-n)/2,(f-n)/2,-(r-l)/2,(r-l)/2],options);
}
export const rack=kiosk('baskets',marketSite.baskets,1,.015,{
  actions:{basket:[-.828,.912,.35,1.568]},views:[[.008,1.434,-.022,-.285]],
  ports:{order:[0,1.339,-.026]}
});
export const greensLot=kiosk('greens',marketSite.stalls[0],1,0,{
  actions:{bag:[-1.07,.73,.265,1.784]},views:[[-.328,1.508,-.077,-.068]],
  ports:{greens:[.096,.951,.125]}
});
export const fruitLot=kiosk('fruit',marketSite.stalls[1],-1,0,{
  actions:{weigh:[-.73,1.078,.312,1.761]},views:[[-.021,1.518,.015,-.078]],
  ports:{scale:[.074,1.126,.03]}
});
export const trolley=kiosk('trolley',marketSite.stores[1],-1,.021,{
  actions:{stock:[-.77,.442,.398,1.67]},views:[[.132,1.42,.097,-.484]],
  ports:{stock:[0,.751,.059]}
});
const boxCentre=([l,r,n,f])=>[(l+r)/2,(n+f)/2];

function roof(s){
  const {box,tube,sign,art,soft,oval}=s;
  const mid=marketSite.origin[0];
  for(const [x,z] of marketSite.posts){
    box(forest,x,1.336,z,.119,2.68,.119);
    box(fern,x,.336,z,.164,.672,.166);
    box(brass,x,.698,z,.174,.059,.174);
    for(const y of [2.119,2.272,2.464])box(oak,x,y,z,.165,.084,.163);
    tube(fir,[x,2.064,z],[x+(x<mid?.476:-.476),2.691,z],.043);
    for(const a of [-1,1])if(z+a*.61>32.584&&z+a*.61<37.61){
      tube(forest,[x,2.122,z],[x,2.59,z+a*.519],.033);
    }
  }
  // Six folded metal panels, timber purlins and an open clerestory.
  // The central aisle remains open at both ends.
  for(const a of [-1,1]){
    const x=mid+a*1.302;
    box(fir,x,2.556,35.01,.144,.277,4.955);
    box(0xa97746,x,2.515,35.011,.17,.044,4.971);
    for(let i=0;i<3;i++){
      const dx=(i+.5)*.511;
      box(i<2?0x3d7365:0x235145,mid+a*dx,3.227-dx*.354,35.03,.566,.081,5.087,0,0,-a*.341);
      box(oak,mid+a*dx,3.13-dx*.354,35.01,.057,.112,5.002,0,0,-a*.341);
    }
    for(const z of [32.755,33.935,35.224,36.329,37.283]){
      tube(vine,[x,2.611,z],[mid,3.142,z],.057);
      tube(oak,[x,2.619,z],[mid,2.62,z],.046);
      tube(oak,[x-a*.287,2.632,z],[mid+a*.68,2.849,z],.025);
      tube(iron,[x,2.666,z],[x,2.883,z],.025);
    }
    for(let j=0;j<6;j++){
      const dx=j*.242;
      box(fern,mid+a*dx,3.312-dx*.354,35.014,.028,.084,5.162,0,0,-a*.341);
    }
  }
  box(forest,mid,3.285,35.045,.14,.13,5.206);
  for(const z of [33.062,34.631,35.836,36.863]){
    hangingLight(s,mid,3.129,z,.322);
    for(let j=0;j<3;j++)tube(bamboo,[mid,2.638+j*.04,z],[mid,2.651+j*.04,z],.224-.041*j);
  }
  soft(vine,mid,2.664,37.351,3.015,.621,.124,.076);
  soft(brass,mid,2.669,37.422,2.941,.553,.042,.059);
  sign('鄰 里 市 場',mid,2.667,37.457,2.054,.506,0,'#164b3f','#fff0c8');
  for(const a of [-1,1]){
    const x=mid+a*1.215;
    art('market-hex',x,2.669,37.456,.384,.501,0,82,100,(c,w,h)=>{
      c.fillStyle='#164b3f';c.fillRect(-3,-3,w+6,h+6);c.strokeStyle='#f4cd7e';c.lineWidth=5;
      c.beginPath();
      for(let i=0;i<7;i++){
        const t=(i+.5)*Math.PI/3;
        c.lineTo(w/2+Math.cos(t)*32,h/2+Math.sin(t)*32);
      }
      c.stroke();
    },fir);
    for(let i=0;i<2;i++){
      const h=2.122+.092*i;
      tube(iron,[x,2.546,36.597-i*.725],[x,h,36.597-i*.725],.018);
      oval(i?0xeb9c47:0xb24d30,x,h,36.597-i*.725,.146,.174,.146);
      for(const d of [-1,1])tube(brass,[x,h+d*.151,36.597-i*.725],[x,h+d*.176,36.597-i*.725],.072);
    }
  }
  sign('服飾店   →',mid,2.365,37.25,1.695,.351,Math.PI,'#22614c');
}

export function marketHall(s){
  const {box,group,tube,sign}=s;
  floor(s,'bazaar',[11.421,14.326,32.746,37.467],.013,'#d2c1a1','#b09371',
    [[11.705,33.926,.762,1.462],[14.013,33.914,.782,1.369],[11.685,36.209,.662,1.083],
      [14.159,36.419,.637,1.029]],.496);
  roof(s);
  for(const a of [-1,1]){
    const x=a<0?11.413:14.328;
    group(x,.013,35.004,-a*half,()=>{
      box(0x3d654e,0,.509,0,4.73,1.018,.073);
      box(vine,0,.116,.043,4.739,.191,.046);
      box(bamboo,0,1.02,.031,4.689,.078,.078);
      for(let i=0;i<22;i++){
        const u=(i-10.5)*.21;
        box(i%2?oak:vine,u,1.797,0,.137,1.445,.066,0,.235);
        box(0x738267,u,.564,.056,.018,.746,.016);
      }
      for(let j=0;j<3;j++)box(0xba8051,0,1.199+.554*j,.031,4.687,.043,.041);
    });
  }
  for(const a of [-1,1]){
    const x=a<0?11.622:14.043;
    // Planters and a trellis form a backdrop for the demonstration court.
    planter(s,x,.015,32.032,.743);
    for(let j=0;j<5;j++)tube(fern,[x-.068,.391,32.277],[x-.083,.51+.111*j,32.15],.013);
  }
  const [px,pz]=boxCentre(marketSite.planter);
  group(px,.018,pz,-half,()=>{
    for(let i=0;i<3;i++){
      const u=(i-1)*.405;
      box(vine,u,.263,0,.391,.529,.302);
      for(let j=0;j<4;j++)box(oak,u,.126+j*.111,.171,.381,.093,.031);
      planter(s,u,.468,0,.693);
    }
    sign('小院  →',0,1.688,-.097,1.014,.286,0,'#305b43');
  });
}

function basket(s,x,y,z,up){
  const {tube,box,soft}=s;
  soft(0x2a725c,x,y,z,.395,.178,.274,.027);
  for(let i=0;i<6;i++)box(forest,x+(i-2.5)*.063,y,z+.139,.027,.095,.012);
  for(const h of [.081,-.068])soft(fern,x,y+h,z,.419,.029,.285,.012);
  for(const a of [-1,1]){
    const u=x+a*.167,k=up?.293:.105;
    const dz=up?0:.13;
    tube(brass,[u,y+.047,z],[u,y+k,z+dz],.012);
    tube(brass,[u,y+k,z+dz],[x,y+k,z+dz],.012);
  }
}
export function basketStand(s){
  const {box,soft,sign,part}=s;
  s.group(...rack.mount(),()=>{
    box(fir,0,.387,0,1.287,.771,.323);
    soft(oak,0,.809,.015,1.359,.085,.407,.026);
    for(let i=0;i<13;i++)box(bamboo,(i-6)*.096,.373,.181,.033,.683,.018);
    for(let j=0;j<3;j++)basket(s,-.321,.948+j*.079,.018,false);
    for(const active of [false,true])part({channel:'basket',active},()=>{
      basket(s,active?.304:-.321,active?.942:1.194,.018,active);
      sign(active?'提籃    已取出':'購物提籃',0,.562,.206,1.096,.268,0,'#265543');
    });
    sign('提籃借還',0,1.734,-.118,1.255,.324,0,'#2d614e');
  });
}

export function delivery(s,fruit){
  const {box,tube,sign,group,part}=s;
  group(...trolley.mount(),()=>{
    // A brake, handle, two delivery crates and a clip for the tally sheet.
    for(const a of [-1,1]){
      for(const b of [-1,1]){
        tube(iron,[a*.309,.108,b*.164-.029],[a*.309,.108,b*.164+.029],.097);
        tube(0x849b87,[a*.309,.108,b*.164-.036],[a*.309,.108,b*.164+.036],.041);
      }
      tube(iron,[.374,.145,a*.159],[.374,1.009,a*.159],.019);
    }
    tube(fir,[.374,1.009,-.189],[.374,1.009,.189],.026);
    box(fern,0,.233,0,.794,.077,.462);
    for(let j=0;j<2;j++){
      const y=.269+.276*j;
      for(let i=0;i<3;i++)box(bamboo,-.078,y+.047+.082*i,.178,.548,.06,.027);
      box(oak,-.078,y+.124,-.179,.553,.235,.042);
      for(const a of [-1,1])box(vine,-.074+a*.251,y+.133,0,.049,.252,.391);
      box(0x97602e,-.076,y+.151,0,.468,.183,.33);
    }
    for(let i=-1;i<=1;i++)for(const a of [-1,1])fruit(s,-.068+i*.15,.833,a*.084);
    sign('收貨點',0,1.445,-.158,.742,.233,0,'#88411c');
    for(const active of [false,true])part({channel:'stock',active},()=>{
      const bg=active?'#265948':'#854120';
      sign(active?'已點收  2 籃':'待點收',-.086,.314,.227,.596,.186,0,bg);
      for(let j=0;j<2;j++){
        box(paper,.119,.424+.263*j,.196,.107,.093,.012);
        if(active)for(const d of [-1,1])box(fir,.119+d*.018,.418+.263*j,.211,.055,.021,.013,0,0,d*.77);
      }
    });
  });
}
