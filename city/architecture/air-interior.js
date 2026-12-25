// Fictional island air terminal. A curved, timber-lined roof and transparent
// public waiting hall share one street entry and the original two-colour route.
import {airfield} from './sites.js';
import {landsidePlan as plan,airSeats,airCounter,airBoard,airBelt} from '../airport-landside.js?v=city-airport-landside-1';
import {studio} from './studio.js';
import {laneEdges,checkPlane} from './air-zones.js';
import {luggage} from './transport-studio.js';

const half=Math.PI/2,pi=Math.PI;
const timber=0xc3915f,cream=0xfaf2dd,teal=0x16796f,
  ink=0x213952,steel=0x426074,grey=0x788c92,
  amber=0xe79d33,white=0xfff9df;
const dark='#173852',green='#115e5b',gold='#ffdc7a';
const cx=plan.cx;

function waitingRoom(s,{cloudGarden,floor,hangingLight}){
  const {group,tube,soft,box,sign,part}=s;
  cloudGarden(s,hangingLight);
  const [l,r,n,f]=airfield.envelope;
  floor(s,'slate hall',[l-.192,r+.202,n-.145,f],.096,'#cbcfc7','#a4b0ae',
    [...airSeats.map(([x,z])=>[x,z,1.46,.827]),[airCounter.position[0],68,.867,1.815],
      [airBelt.position[0],68,.941,1.762]],.817);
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
    box(ink,cx+a*4.205,2.533,z,.072,.408,1.942);
    for(const v of [z-.697,z+.697])tube(steel,[cx+a*4.195,2.672,v],[cx+a*4.195,3.788,v],.019);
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
    box(steel,0,1.101,-.009,.983,.245,.068);
    tube(steel,[0,1.201,-.018],[0,1.302,-.018],.055);
    sign('示範班次',0,1.101,.036,.924,.201,0,green);
  });
}

function serviceDesk(s,{attendant}){
  const {group,box,soft,sign,tube,part}=s;
  s.detail(()=>group(...airCounter.mount(),()=>{
    soft(teal,0,.529,.088,2.406,1.016,.566,.111);
    box(cream,0,1.049,.099,2.442,.083,.651);
    box(ink,0,.103,.101,2.271,.154,.624);
    for(let i=0;i<14;i++)box(timber,-1.029+i*.061,.621,.377,.029,.793,.03);
    // Keep equipment captions above hands, luggage and the touch controls.
    box(ink,0,2.584,-.366,2.466,.516,.097);
    sign('01   報到服務台',0,2.584,-.309,2.398,.462,0,green);
    for(const y of [.755,.433])box(0xe3c78c,.456,y,.381,1.055,.034,.015);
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
    for(const x of [-.581,.581]){
      tube(grey,[x,2.09,-.344],[x,2.42,-.344],.017);
      sign(x<0?'行李秤':'輸送帶',x,2.079,-.309,.975,.216,0,dark);
    }
    box(ink,0,2.584,-.366,1.846,.537,.097);
    box(ink,0,2.079,-.364,2.209,.273,.091);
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

function departures(s){
  const {box,sign,soft,tube}=s;
  const gate=(laneEdges[0]+laneEdges[1])/2;
  // A clear pedestrian opening alongside the separate tray conveyor.
  for(const edge of laneEdges){
    soft(ink,edge,1.193,checkPlane,.174,2.164,.394,.061);
    box(0xcadbd5,edge,1.177,checkPlane-.207,.119,2.021,.023);
    box(amber,edge,.351,checkPlane-.219,.157,.093,.024);
    for(let k=0;k<7;k++)box(teal,edge,.737+.153*k,checkPlane-.226,.08,.086,.02);
  }
  soft(ink,gate,2.362,checkPlane,2.057,.353,.409,.058);
  sign('安檢門   ↑',gate,2.367,checkPlane-.218,1.371,.304,pi,dark);
  sign('回報到區',gate,2.365,checkPlane+.218,1.489,.291,0,dark);
  box(0x457a76,gate,.103,checkPlane,1.689,.012,.72);
  // The signs face visitors turning the corner, not just the front door.
  for(const [x,y,z,label,bg,yaw] of [
    [-37.289,2.165,71.289,'登機口   →',green,half],
    [-37.603,2.186,71.336,'←   出口',dark,-half],
    [-37.441,2.628,74.512,'抵達示範   ↑','#884b2b',half],
    [-37.421,2.628,74.512,'登機口   ↑',green,-half]
  ])sign(label,x,y,z,1.797,.414,yaw,bg);
  for(const z of [73.779,75.229])tube(ink,[-37.439,2.788,z],[-37.439,4.177,z],.018);
  for(const x of [-39.544,-35.973]){
    const paint=x<cx?0xdf8126:0x238c7d;
    const start=x<cx?68.923:68.471;
    const end=x<cx?70.563:74.966;
    box(paint,x,.106,(start+end)/2,.075,.016,end-start);
    for(const z of x<cx?[69.633]:[70.299,71.634,73.475]){
      for(const d of [-1,1])box(paint,x+d*.081,.115,z,.056,.014,.268,0,d*(x<cx?.721:-.721));
    }
  }
  for(const d of [-1,1]){
    const a=cx+d*1.314,b=cx+d*3.227;
    for(const x of [a,b]){
      box(ink,x,3.298,72.75,.096,.131,5.865);
      box(white,x,3.214,72.75,.054,.049,5.768);
      s.lit(()=>box(0xffdfa7,x,3.177,72.75,.034,.025,5.627));
      for(const z of [70.14,73.72,75.384])tube(ink,[x,3.323,z],[x,3.847,z],.017);
    }
    // The timber end wall frames the return turn without covering the apron.
    for(let j=0;j<15;j++)box(j%2?timber:0xb98154,cx+d*(.164+.28*j),1.912,75.698,.232,3.572,.083);
  }
  sign('抵達與提領   →',-36.184,2.463,75.616,2.171,.464,pi,'#8d4b25');
  sign('行李轉盤　01',-39.607,2.483,75.616,2.379,.441,pi,dark);
}

export function* arrange(list,drawDevices,parts){
  for(const draw of [waitingRoom,serviceDesk,departures,drawDevices]){
    const s=studio(list);
    draw(s,parts);s.finish();
    yield;
  }
}
