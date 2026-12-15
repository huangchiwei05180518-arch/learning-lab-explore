// Fictional island air terminal. A curved, timber-lined roof and transparent
// public waiting hall share one street entry and the original two-colour route.
import {airfield} from './sites.js';
import {landsidePlan as plan,airSeats,airPoles,airCounter,airBoard,airBelt,vehicles,section} from '../airport-landside.js?v=city-airport-landside-1';
import {drawAviationWalk} from '../aviation-walk.js?v=city-aviation-walk-2';
import {paving,lawn} from '../ground-finish.js';
import {attendant} from './people.js';
import {floor,hangingLight} from './finishes.js';
import {luggage} from './transport-studio.js';

const half=Math.PI/2,pi=Math.PI;
const timber=0xc3915f,cream=0xfaf2dd,teal=0x16796f,jade=0x42aa99,
  ink=0x213952,steel=0x426074,glass=0x6093a2,grey=0x788c92,copper=0xbc7851,
  amber=0xe79d33,brass=0xffcb70,white=0xfff9df;
const dark='#173852',green='#115e5b',gold='#ffdc7a';
const cx=plan.cx;
const zDoor=plan.doorZ;

function foldedRoof(s){
  const {box,tube,face}=s;
  // The curved soffit is visible from inside as well as from the kerb.
  const arc=(x,z,y=0)=>[cx+x,4.767-.0292*x*x+(z-65)*.018+y,z];
  for(let i=0;i<16;i++){
    const a=(i-8)*.66,b=a+.66;
    const n=61.783+.038*a*a,m=61.783+.038*b*b,f=70.386;
    face(i%2?cream:0xe9ecdf,arc(a,n),arc(a,f),arc(b,f),arc(b,m));
    face(i%2?0xb4855b:0xc39165,arc(a,n,-.192),arc(b,m,-.192),arc(b,f,-.192),arc(a,f,-.192));
    box(teal,cx+a+.33,arc(a+.33,f)[1]-.092,f,.688,.231,.134,0,0,-.0584*(a+.33));
    face(teal,arc(a,n),arc(b,m),arc(b,m,-.227),arc(a,n,-.227));
    tube(teal,arc(a,n,-.192),arc(b,m,-.192),.055,.055,7);
    tube(0xc5d5cf,arc(a,n,.023),arc(a,f,.023),.026,.026,6);
    tube(timber,arc(a,n,-.204),arc(a,f,-.204),.047,.047,6);
    for(const z of [63.277,66.457,69.466]){
      tube(cream,arc(a,z,-.241),arc(b,z,-.241),.083,.083,8);
    }
  }
  for(const a of [-1,1]){
    box(teal,cx+a*5.265,3.857,66.593,.095,.241,7.621);
    for(const z of [63.449,a>0?65.283:66.5,69.23]){
      const x=cx+a*4.203;
      tube(cream,[x,0,z],[x,3.021,z],.121,.086);
      tube(cream,[x,2.491,z],[x-a*1.326,4.228,z],.072);
      tube(cream,[x,2.225,z],[x+a*.719,3.713,z],.078);
    }
    for(let j=-1;j<=1;j++){
      const x=cx+a*(2.704+j*.282);
      box(steel,x,4.661-(x-cx)**2*.029,67.175,.253,.127,4.02,0,0,-.058*(x-cx));
    }
  }
  for(const x of [cx-1.72,cx+1.72])for(const z of [64.258,67.353]){
    hangingLight(s,x,4.471,z,.518);
  }
}
function approach({tube,box,soft,sign}){
  for(const [index,[x,z]] of airPoles.entries()){
    tube(steel,[x,.03,z],[x,3.431,z],.079,.043,8);
    tube(steel,[x,3.338,z],[x+.415,3.613,z],.039);
    soft(ink,x+.428,3.6,z,.583,.088,.269,.044);
    box(white,x+.421,3.547,z,.48,.018,.219);
    if(index===1){
      sign('←  展示客艙',x,2.309,z-.073,1.762,.349,pi,dark);
      sign('航廈  →',x,1.876,z-.073,1.586,.346,pi,green);
    }else if(index===2){
      sign('民航機展示',x+.472,2.69,z-.07,1.797,.336,pi,dark);
    }
  }
  // A clear curb opening between the parked car and the original footpath.
  for(const v of [vehicles.car,vehicles.scooter]){
    for(const a of [-1,1])box(white,v.x+a*(v.width*.5+.113),.061,v.z,.064,.021,v.length+.203);
    box(white,v.x,.061,v.z+v.length*.5+.096,v.width+.276,.022,.074);
    box(0xf0b445,v.x,.109,v.z+v.length*.337,v.width*.828,.114,.141);
  }
  for(let i=0;i<6;i++){
    box(cream,-28.935+i*.565,.073,57.074,.299,.021,1.193);
  }
}
export function concourse(s){
  const {box,sign,soft,pane,tube}=s;
  const [l,r,n,f]=airfield.footprint;
  box(lawn,(l+r)/2,-.095,(n+f)/2,r-l,.218,f-n);
  box(paving,-31,.031,61.936,2.622,.041,13.144);
  box(paving,-35.867,.042,61.91,12.461,.042,1.948);
  box(0x686f74,-26.227,.027,69.263,14.332,.042,13.879);
  box(0x697175,-39.807,.028,58.675,4.714,.039,4.513);
  box(paving,-35.424,.035,58.675,4.052,.043,4.513);
  for(let i=0;i<7;i++)box(cream,-37.982,.062,57.066+.531*i,.895,.022,.222);
  box(paving,section.position[0],.033,59.419,6.826,.043,6.016);
  drawAviationWalk(s);
  for(let j=0;j<11;j++){
    box(0xe2e0c9,-31.976,.056,63.227+j*1.177,.058,.012,.665);
    box(amber,-19.235,.057,63.127+j*1.121,.063,.012,.723);
  }
  box(amber,vehicles.plane.x,.058,70.225,.06,.014,11.481);
  box(amber,vehicles.plane.x,.059,65.062,3.482,.014,.042);
  approach(s);
  box(cream,cx,.033,66.302,9.176,.122,6.829);
  box(ink,cx,3.088,zDoor,8.723,.334,.147);
  for(const a of [-1,1]){
    const u=cx+a*2.594;
    pane(u,1.756,zDoor,3.519,3.159,0,0x72a6ac);
    box(steel,u,.186,zDoor,3.458,.211,.165);
    box(grey,u,1.127,zDoor,3.459,.061,.092);
    for(const dx of [.871,1.694,2.521,3.31,4.19]){
      const x=cx+a*dx;
      box(steel,x,1.621,zDoor,.068,3.192,.125);
    }
    // Both side windows open to the actual apron. No backdrop image.
    const x=cx+a*4.252;
    pane(x,2.014,66.302,6.331,3.612,half,0x72a6ab);
    box(cream,x,.341,66.302,.205,.609,6.348);
    // A picture window faces the display aircraft. Keep mullions and
    // crossbars out of the seated sight line through the centre bay.
    for(const y of a>0?[.711,2.994,3.731]:[.711,1.519,2.896,3.731]){
      box(steel,x,y,66.302,.134,.079,6.342);
    }
    for(const k of a>0?[0,1,2,5.6,6]:[0,1,2,3,4,5,6]){
      box(steel,x,2.012,63.189+k*1.047,.136,3.537,.075);
    }
    tube(teal,[cx+a*.956,.101,zDoor-.162],[cx+a*.956,2.884,zDoor-.162],.083);
    box(cream,cx+a*.956,2.772,zDoor-.161,.244,.061,.274);
    box(teal,cx+a*1.234,.222,zDoor-.128,.415,.243,.264);
  }
  box(cream,cx,2.056,69.526,8.524,3.967,.186);
  for(let i=0;i<24;i++)box(timber,cx+(i-11.5)*.332,3.341,69.409,.23,1.22,.082);
  for(let i=-4;i<=4;i++){
    const y=3.836-.026*i*i;
    pane(cx+i*.927,y,63.216,.912,(y-3.143)*2,pi);
    box(steel,cx+i*.927,y,63.186,.052,(y-3.141)*2,.083);
  }
  soft(teal,cx,3.136,62.637,6.871,.863,.297,.16);
  sign('航空交通區',cx,3.157,62.479,3.986,.674,pi,green);
  sign('公共等候室',cx,2.517,63.024,1.819,.322,pi,dark);
  sign('出口   ↑',cx,2.626,63.313,1.488,.318,0,green);
  for(const d of [-1,1]){
    box(brass,cx+d*2.619,3.108,62.484,.612,.046,.032);
    box(white,cx+d*2.653,3.214,62.484,.471,.036,.03);
  }
  foldedRoof(s);
}

export function waitingRoom(s){
  const {group,tube,soft,box,sign,part}=s;
  const [l,r,n,f]=airfield.envelope;
  floor(s,'slate hall',[l-.192,r+.202,n-.145,f],.096,'#cbcfc7','#a4b0ae',
    [...airSeats.map(([x,z])=>[x,z,1.46,.827]),[airCounter.position[0],68,1.815,.867],
      [airBelt.position[0],68,1.762,.941]],.817);
  // The original two bays and opposing guide strips keep a clear aisle.
  for(const [x,z] of airSeats){
    group(x,.095,z,0,()=>{
      for(const side of [-1,1]){
        tube(steel,[side*.716,0,.294],[side*.716,.488,.115],.033);
        tube(steel,[side*.716,0,-.248],[side*.716,.488,-.007],.033);
        tube(ink,[side*.716,.063,.279],[side*.716,.063,-.249],.036);
      }
      tube(steel,[-.946,.391,0],[.946,.391,0],.041);
      for(const a of [-1,0,1]){
        const u=a*.635;
        soft(teal,u,.476,0,.596,.137,.553,.056);
        soft(a?teal:0x40857f,u,.773,-.261,.59,.528,.12,.053,-.157);
        box(0x61a69d,u,.971,-.168,.529,.033,.028,-.166);
      }
      for(let j=0;j<4;j++){
        const u=(j-1.5)*.635;
        tube(grey,[u,.474,-.122],[u,.694,-.096],.023);
        soft(ink,u,.712,-.043,.064,.07,.406,.023);
      }
    });
    const a=x<cx?-1:1;
    sign('公共等候區',cx+a*4.165,2.533,z,1.89,.327,-a*half,dark);
  }
  for(const side of [-1,1]){
    const x=cx+side*.24;
    const color=side<0?teal:0xc57a29;
    box(color,x,.106,64.83,.078,.017,3.18);
    for(const a of [-1,1])box(color,x+.061*a,.112,64.293,.058,.018,.213,0,side*a*.623);
  }
  group(...airBoard.mount(),()=>{
    soft(ink,0,2.069,0,2.352,1.647,.134,.084);
    sign('航班看板',0,2.614,.071,1.79,.372,0,dark,gold);
    sign('班次        座位        狀態',0,2.266,.071,2.02,.168,0,'#305470');
    for(const active of [false,true])part({channel:'airBoard',active},()=>{
      sign(active?'IS 17     3A     ✓ 等候':'IS 17     3A      等候',0,1.961,.074,2.097,.241,0,active?'#187268':dark);
      if(active)box(0xffce74,-1.104,1.958,.075,.05,.251,.013);
    });
    sign('IS 32     5C      報到',0,1.596,.074,2.096,.233,0,dark,'#a0cad5');
    box(amber,0,1.329,.078,2.175,.031,.016);
    sign('示範班次',0,1.101,.036,.924,.201,0,green);
  });
}

export function serviceDesk(s){
  const {group,box,soft,sign,tube,part}=s;
  s.detail(()=>group(...airCounter.mount(),()=>{
    soft(teal,0,.529,.088,2.406,1.016,.566,.111);
    box(cream,0,1.049,.099,2.442,.083,.651);
    box(ink,0,.103,.101,2.271,.154,.624);
    for(let i=0;i<14;i++)box(timber,-1.029+i*.061,.621,.377,.029,.793,.03);
    sign('報到服務台',.414,.677,.389,1.167,.278,0,green);
    sign('01   報到',0,2.584,-.309,1.785,.484,0,green);
    for(const x of [-.726,.726])tube(steel,[x,2.676,-.349],[x,3.986,-.349],.013);
    attendant(s,-.492,.009,-.434,.241,{coat:0x264777,hair:0x2f2320,bun:true,
      headset:true,hands:[[-.186,1.176,.375],[.244,1.112,.418]]});
    soft(ink,-.953,1.402,.089,.511,.307,.048,.026,-.174);
    tube(ink,[-.958,1.096,.119],[-.952,1.432,.084],.04);
    box(steel,-.94,1.114,.149,.384,.034,.269);
    soft(cream,.423,1.208,.154,.516,.234,.329,.054);
    box(ink,.42,1.231,.329,.418,.057,.019);
    for(const active of [false,true])part({channel:'airDesk',active},()=>{
      sign(active?'IS 17   3A':'示範票',.418,1.487,.29,.894,.248,0,active?'#fcf0cf':dark,active?'#163953':gold);
      if(active){
        box(white,.421,1.14,.382,.387,.21,.027);
        sign('3A',.397,1.159,.401,.23,.147,0,'#faf3dc','#124654');
      }
    });
    tube(grey,[.428,1.151,.113],[.428,1.574,.113],.022);
    luggage(s,1.012,0,.036,0x456684,.339);
  }));
  group(...airBelt.mount(),()=>{
    soft(steel,0,.341,0,2.418,.601,.732,.075);
    box(ink,0,.667,0,2.443,.078,.817);
    for(let j=-8;j<=8;j++){
      const x=j*.139;
      tube(j<1?0xbfc8c5:0x748f95,[x,.69,-.366],[x,.69,.363],.059,.059,7);
    }
    for(const a of [-1,1])box(teal,0,.677,a*.392,2.44,.081,.049);
    for(const dx of [-.449,.598])for(const a of [-1,1]){
      box(amber,dx,.235+a*.052,.37,.228,.042,.019,0,0,-a*.471);
    }
    sign('行李秤',-.639,.443,.376,.751,.193,0,dark);
    sign('輸送帶',.642,.443,.376,.799,.193,0,dark);
    sign('02   託運',0,2.584,-.309,1.785,.484,0,green);
    for(const x of [-.726,.726])tube(steel,[x,2.676,-.349],[x,3.986,-.349],.013);
    tube(grey,[-.584,.702,-.364],[-.584,1.548,-.364],.036);
    soft(ink,-.583,1.619,-.315,1.069,.456,.159,.058);
    for(const active of [false,true])part({channel:'airBelt',active},()=>{
      const x=active?.867:-.62;
      luggage(s,x,.748,.056,0xc35037);
      sign(active?'0 kg':'8 kg',-.586,1.613,-.226,.901,.277,0,'#142d36','#b2f3c9');
      sign(active?'IS 17  已送出':'行李標籤',.567,1.755,-.339,1.097,.242,0,active?green:dark);
      if(active)sign('IS 17',x,1.058,.216,.351,.109,0,'#f6eeb9','#224336');
    });
    tube(grey,[.57,.693,-.371],[.57,1.791,-.371],.023);
  });
}
