// The two existing stalls share a ventilated arcade. Beams span over the
// original pavement diagram so none of its arrows need to be moved.
import {marketSite} from './sites.js';
import {marketScreens} from '../neighborhood-market.js?v=city-neighborhood-market-1';
import {bazaarRoof} from './garden-forms.js';
import {harvest} from './market-inlay.js';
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
  actions:{bag:[-1.07,.73,.265,1.784]},views:[[-.138,1.527,-.096,-.068]],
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
  const {box,tube,sign,oval}=s;
  const mid=marketSite.origin[0];
  bazaarRoof(s,true);harvest(s);
  for(const [x,z] of marketSite.posts){
    box(forest,x,1.046,z,.119,2.092,.119);
    box(fern,x,.336,z,.164,.672,.166);
    box(brass,x,.698,z,.174,.059,.174);
    for(const y of [1.786,1.899,1.988])box(oak,x,y,z,.165,.06,.163);
    tube(fir,[x,1.846,z],[x+(x<mid?.217:-.217),2.813,z],.043);
    for(const a of [-1,1])if(z+a*.61>32.652&&z+a*.61<37.487)
      tube(forest,[x,1.59,z],[x,2.046,z+a*.521],.033);
  }
  // Floating baskets of light over the aisle, hung from the glazed ridge.
  for(const z of [33.062,34.631,35.836,36.863]){
    box(fir,mid,3.956,z,.979,.06,.062);
    hangingLight(s,mid,3.946,z,.916);
    for(let j=0;j<3;j++)tube(bamboo,[mid,2.777+j*.051,z],[mid,2.791+j*.051,z],.265-.037*j);
    s.lit(()=>{
      tube(0xffbd5e,[mid,2.766,z],[mid,2.796,z],.194);
      // The floor tile is at .013. Keep the light above it and below the
      // hexagon (.022) and orange arrows (.024) so their pigment stays legible.
      s.pool(0x5b4122,mid,.018,z,1.153,.794);
    });
  }
  // The lettering itself uses the same switchable layer as distant signs.
  // Two flanking lanterns point to the original hexagonal trail marker.
  const front=marketSite.plot[3];
  for(const d of [-1,1])box(vine,mid+d*.957,2.599,front-.03,.052,.643,.086);
  box(vine,mid,2.29,front-.038,2.38,.074,.083);
  box(brass,mid,2.908,front-.011,2.525,.071,.161);
  for(const a of [-1,1]){
    const x=mid+a*1.182;
    tube(iron,[x,2.857,front-.037],[x,3.157,front-.037],.032);
    for(let i=0;i<2;i++){
      const h=2.115+.084*i,z=36.597-i*.725;
      tube(iron,[x,2.618,z],[x,h,z],.018);
      oval(i?0xf09d26:0xcb4724,x,h,z,.139,.174,.139);
      for(const d of [-1,1])tube(brass,[x,h+d*.151,z],[x,h+d*.176,z],.072);
      oval(i?0x9ac84d:0x52b870,x-a*.073,h+.186,z,.105,.042,.069,0,0,a*.627);
      s.lit(()=>tube(0xff9a35,[x,h-.016,z],[x,h+.016,z],.138,.138,8));
    }
  }
  sign('服飾店   →',mid,2.545,front-.104,1.695,.351,Math.PI,'#22614c');
}

function courtGate(s){
  const {box,sign,tube}=s;
  const mid=marketSite.origin[0],z=marketSite.plot[2]+.008;
  // Suspend a two-sided timber lintel under the last arch. Leave the
  // ridge glazing, headroom and view of the market fork unobstructed.
  for(const d of [-1,1]){
    const x=mid+d*.712;
    tube(iron,[x,2.699,z],[x,2.86,z],.022);
    box(oak,mid+d*.884,2.522,z,.095,.456,.174);
    box(brass,mid+d*.749,2.522,z,.12,.12,.156,0,0,Math.PI/4);
  }
  box(forest,mid,2.522,z,1.76,.392,.142);
  for(const y of [2.316,2.728])box(bamboo,mid,y,z,1.94,.044,.18);
  sign('小院  ↑',mid,2.522,z+.077,1.21,.327,0,'#20564b');
  // The floating street name sits just above this face from the court.
  sign('回市場  ↑',mid,2.481,z-.077,1.136,.28,Math.PI,'#20564b');
}

export function marketHall(s){
  const {box,group,tube,sign}=s;
  floor(s,'bazaar',[11.421,14.326,32.746,37.467],.013,'#d2c1a1','#b09371',
    [[11.705,33.926,.762,1.462],[14.013,33.914,.782,1.369],[11.685,36.209,.662,1.083],
      [14.159,36.419,.637,1.029]],.496);
  roof(s);
  courtGate(s);
  for(const [l,r,n,f] of marketScreens){
    const x=(l+r)/2;
    group(x,.013,(n+f)/2,x<marketSite.origin[0]?half:-half,()=>{
      box(0x3d654e,0,.509,0,f-n,1.018,r-l);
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
    // Seen facing east, the court is to the left, towards decreasing z.
    for(const x of [-.354,.354])box(oak,x,1.044,0,.043,1.124,.058);
    box(forest,0,1.688,.033,.882,.279,.096);
    box(brass,0,1.549,.033,.931,.031,.117);
    sign('←  小院',0,1.688,.087,.774,.216,0,'#20564b');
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
