import {attendant} from './people.js';
import {vehicleRig,axles} from './vehicle.js';
import {nursery,dripper,rinsing,packing,cartPose} from './farm-plan.js';
import {tomato} from './greenhouse.js';

const half=Math.PI/2,wood=0x97603a,cane=0xdab377,cream=0xffefcc,mint=0xb3d1bc,
  steel=0x547080,ink=0x223740,green=0x236450,fern=0x50923b,orange=0xef9137,
  water=0x47b7c9,bark=0x4d3828;
const pine='#1c5746',rust='#844128';
function bench(s,unit,title,draw){
  const {box,group,soft,sign,tube}=s;
  const [l,r]=unit.footprint,w=r-l;
  group(...unit.mount(),()=>{
    for(const a of [-1,1]){
      const x=a*(w/2-.105);
      box(green,x,.513,.287,.092,.803,.086);
      box(green,x,1.176,-.211,.065,2.293,.066);
      box(cane,x,.334,.031,.07,.076,.583);
      tube(ink,[x,.839,.227],[x,.495,-.221],.022);
      box(wood,x,.056,.296,.119,.112,.111);
    }
    soft(wood,0,.828,.033,w-.036,.108,.704,.049);
    box(cane,0,.901,.026,w-.012,.059,.734);
    box(green,0,.579,.308,w-.113,.351,.059);
    for(let i=0;i<9;i++)box(wood,((i-4)/9)*(w-.102),.563,.342,.051,.312,.023);
    soft(green,0,2.144,-.187,w-.052,.339,.109,.058);
    sign(title,0,2.144,-.124,w-.132,.299,0,pine);
    draw();
  });
}
function seedling(s,x,y,z){
  const {tube,oval}=s;
  tube(0x965333,[x,y,z],[x,y+.124,z],.053,.081,8);
  tube(bark,[x,y+.117,z],[x,y+.128,z],.075);
  tube(fern,[x,y+.131,z],[x+.023,y+.362,z],.008,.006,6);
  for(const a of [-1,1]){
    oval(a<0?green:fern,x+.061*a,y+.259,z,.073,.027,.053,0,.081,a*.557);
    oval(a>0?fern:0x7dab42,x+.026+.034*a,y+.332,z,.046,.021,.031,0,0,a*.473);
  }
}
export function nurseryBench(s){
  const {soft,sign,tube,part}=s;
  bench(s,nursery,'01    育苗盤',()=>{
    attendant(s,-.637,0,-.227,.333,{coat:0x4d7f67,trim:cream,
      hands:[[-.139,1.114,.422],[.32,1.298,.376]]});
    for(const a of [-1,1])tube(a<0?cane:wood,[-.637,1.721+(a+1)*.019,-.211],
      [-.637,a<0?1.759:1.852,-.211],a<0?.287:.164,a<0?.282:.14,15);
    soft(green,.367,.968,.142,1.177,.086,.465,.033);
    for(let i=-2;i<=2;i++)for(let j=0;j<2;j++){
      if(i===0&&j===1)continue;
      seedling(s,.359+.216*i,1.012,.052+.202*j);
    }
    for(const active of [false,true])part({channel:'seedling',active},()=>{
      seedling(s,active?-.246:.359,active?1.296:1.012,active?.241:.254);
      sign(active?'移到手上':'整盤  10 株',.327,1.817,-.111,1.023,.211,0,pine);
    });
  });
}
export function irrigation(s){
  const {tube,box,ring,part,sign,soft}=s;
  bench(s,dripper,'02   滴灌',()=>{
    tube(0x33788e,[-.284,.928,.039],[-.284,1.697,.039],.242,.231,16);
    for(const y of [1.042,1.568,1.702])tube(mint,[-.284,y,.039],[-.284,y+.023,.039],.246,.246,16);
    tube(ink,[-.284,1.708,.037],[-.284,1.755,.037],.182);
    box(cream,-.279,1.326,.276,.067,.373,.033);
    for(let i=-2;i<=2;i++)box(green,-.28,1.323+.065*i,.295,.055,.01,.012);
    tube(ink,[-.092,1.105,.11],[.394,1.105,.11],.051);
    tube(ink,[.39,1.068,.111],[.39,.052,.111],.039);
    tube(steel,[.24,1.101,.129],[.24,1.367,.13],.029);
    tube(green,[.239,1.386,.11],[.239,1.386,.219],.151,.151,18);
    tube(cream,[.239,1.386,.219],[.239,1.386,.221],.123,.123,18);
    ring(orange,.281,1.104,.217,.122,.019);
    for(const active of [false,true])part({channel:'drip',active},()=>{
      const a=active?1:-1;
      tube(wood,[.239,1.386,.226],[.239+a*.072,1.452,.226],.01);
      box(orange,.281,1.104,.222,.222,.027,.026,0,0,active?half:0);
      soft(active?green:wood,0,.593,.362,.957,.269,.065,.055);
      sign(active?'滴灌中':'已關閉',0,.597,.4,.866,.222,0,active?pine:rust);
    });
  });
  // Keep the underfoot connection flush with the deck, without a barrier.
  const [u,v]=dripper.world(.39,.111);
  tube(ink,[u,.165,v],[u,.163,-2.877],.024,.024,8);
}

function crate(s,x,y,z,w=.733){
  const {box}=s;
  box(wood,x,y,z,w,.043,.445);
  for(const a of [-1,1]){
    for(const d of [-1,1])box(wood,x+a*(w/2-.025),y+.116,z+d*.191,.037,.231,.044);
    for(let j=0;j<2;j++){
      box(cane,x,y+.073+.104*j,z+.211*a,w,.075,.027);
      box(cane,x+(w*.5-.014)*a,y+.073+.104*j,z,.027,.075,.416);
    }
  }
}
export function washBench(s){
  const {tube,box,oval,part,sign,soft}=s;
  bench(s,rinsing,'03   清洗臺',()=>{
    soft(steel,-.192,1.02,.039,1.271,.174,.663,.077);
    oval(0xa9cfc3,-.188,1.108,.084,.53,.026,.23);
    tube(steel,[-.29,1.098,-.163],[-.29,1.679,-.163],.036);
    tube(steel,[-.29,1.669,-.178],[-.29,1.668,.128],.036);
    tube(steel,[-.29,1.678,.111],[-.29,1.587,.111],.038,.043);
    for(const a of [-1,0,1])tomato(s,-.226+.227*a,1.203,.119,.092);
    for(const active of [true,false])part({channel:'rinse',active},()=>{
      box(green,-.282,1.429,-.154,.31,.069,.057,0,0,active?.64:0);
      if(active){
        tube(water,[-.289,1.589,.111],[-.269,1.283,.121],.024,.017);
        for(let i=0;i<9;i++)oval(water,-.263+Math.sin(i)*.176,1.297+.082*Math.sin(i*3.7),.144+.114*Math.cos(i),.012,.022,.013);
      }
    });
    soft(green,.606,1.531,.025,.51,.891,.08,.049);
    sign('清洗',.606,1.813,.072,.442,.167,0,pine);
    tube(water,[.605,1.391,.092],[.605,1.591,.093],.084,.007);
    oval(water,.605,1.392,.092,.083,.068,.041);
    tomato(s,.611,1.241,.109,.086);
    sign('讀文章',.611,1.024,.144,.527,.149,0,rust);
  });
}

export function packBench(s){
  const {tube,soft,box,sign,part}=s;
  bench(s,packing,'04   分選裝箱',()=>{
    crate(s,.542,.966,.079,.849);
    for(const x of [.277,.539,.794])for(const z of [-.017,.178])tomato(s,x,1.081,z,.092);
    soft(steel,-.499,.987,.068,.913,.094,.522,.046);
    for(let j=-3;j<=3;j++)tube(mint,[-.492+j*.117,1.069,-.185],[-.492+j*.117,1.069,.317],.045);
    box(green,-.61,1.279,-.23,.047,.751,.047);
    soft(ink,-.61,1.527,-.185,.738,.331,.083,.061);
    for(const active of [false,true])part({channel:'pack',active},()=>{
      for(let i=-1;i<=1;i++)tomato(s,(active?.547:-.489)+i*.227,active?1.228:1.224,.064,.102);
      sign(active?'箱內 9 顆':'箱內 6 顆',-.608,1.526,-.139,.657,.214,0,active?pine:rust);
    });
  });
}

// Compact single-seat farm transport. Z points toward the headlamps.
// The cargo space, cab and wheel arches remain inside the parked footprint.
const rubber=0x18272c,lacquer=0xe96121,slate=0x354b53,trim=0x98a7a4,
  ember=0xb3351c,amber=0xffaf28,linen=0xffedc8;
function underframe(s){
  const {box,tube}=s;
  box(ink,0,.298,.014,.524,.119,1.919);
  box(steel,0,.349,.007,.676,.053,1.83);
  for(const z of [-.658,.672]){
    tube(rubber,[-.407,.194,z],[.407,.194,z],.049,.049,7);
    tube(steel,[-.095,.194,z],[.095,.194,z],.098,.098,7);
    for(const a of [-1,1]){
      tube(ink,[.128*a,.335,z-.092],[.348*a,.199,z],.026,.026,6);
      tube(trim,[.128*a,.335,z+.092],[.348*a,.199,z],.021,.021,6);
      tube(amber,[a*.289,.231,z],[a*.208,.477,z-.065],.026,.026,7);
    }
  }
  for(const a of [-1,1]){
    box(rubber,a*.411,.287,.04,.172,.049,.532);
    for(let i=-3;i<=3;i++)box(steel,a*.421,.319,.027+i*.068,.105,.012,.023);
    tube(ink,[a*.472,.263,-.262],[a*.472,.263,.332],.029,.029,7);
    box(lacquer,a*.295,.404,.026,.076,.081,.54);
    for(const z of [-.658,.672]){
      // Six flat facets trace a flared mudguard over each wheel.
      const p=(i,r)=>[z+r*Math.sin(i*.446),.195+r*Math.cos(i*.446)];
      for(let i=-3;i<3;i++){
        const [u,y]=p(i,.304),[v,h]=p(i+1,.304);
        const t=Math.atan2(y-h,v-u);
        box(slate,.407*a,(y+h)*.5,(u+v)*.5,.207,.043,Math.hypot(h-y,v-u)+.011,t);
        box(ink,.509*a,(y+h)*.5-.019,(u+v)*.5,.027,.059,Math.hypot(h-y,v-u)+.018,t);
      }
      box(rubber,.413*a,.211,z-.291,.181,.227,.022,.068);
    }
  }
}

function produceBed(s){
  const {soft,box,tube,sign}=s;
  box(rubber,0,.475,-.673,.724,.104,.661);
  box(green,0,.566,-.693,.957,.121,.662);
  box(slate,0,.624,-.672,.818,.023,.563);
  for(const a of [-1,1]){
    box(green,a*.444,.72,-.671,.066,.239,.68);
    box(ink,a*.448,.849,-.666,.076,.044,.697);
    for(const z of [-.451,-.576,-.701,-.826,-.946])
      box(0x3a8866,.486*a,.723,z,.016,.148,.049);
    box(green,0,.724,-.676+a*.309,.831,.225,.042);
    for(const v of [-1,1]){
      const z=-.678+.263*v;
      tube(steel,[a*.432,.851,z-.037],[a*.432,.884,z],.012,.012,5);
      tube(steel,[a*.432,.884,z],[a*.432,.851,z+.037],.012,.012,5);
    }
    box(steel,.311*a,.548,-1.019,.135,.068,.031);
    tube(steel,[a*.218,.365,-.386],[a*.218,.517,-.671],.039,.039,7);
    soft(ember,a*.342,.72,-1.015,.109,.093,.035,.022);
    box(amber,a*.342,.767,-1.032,.097,.031,.009);
    box(ink,a*.416,.802,-1.012,.045,.087,.042);
  }
  box(ink,0,.445,-.976,.943,.085,.113);
  sign('田間搬運',0,.721,-1.013,.507,.129,Math.PI,pine);
  crate(s,0,.657,-.689);
  for(let i=-1;i<=1;i++)for(const a of [-1,1])tomato(s,.216*i,.822,-.685+.106*a,.092);
}

function hood(s){
  const {box,soft,tube,sign,part}=s;
  soft(lacquer,0,.588,.658,.759,.314,.526,.067);
  box(orange,0,.746,.678,.721,.079,.451,.194);
  soft(ink,0,.578,.923,.667,.228,.082,.042);
  for(let j=-3;j<=3;j++)box(steel,.047*j,.578,.968,.024,.144,.017);
  box(lacquer,0,.704,.921,.651,.053,.057);
  for(const a of [-1,1]){
    box(lacquer,.347*a,.635,.721,.182,.169,.426,.194);
    box(ink,.432*a,.584,.648,.031,.119,.197);
    for(let i=0;i<3;i++)box(steel,.453*a,.583,.589+i*.057,.017,.083,.017,.127);
    tube(slate,[.232*a,.729,.873],[.189*a,.808,.478],.013,.013,6);
    soft(rubber,.309*a,.611,.944,.223,.125,.054,.024,0,a*.139);
    soft(amber,.417*a,.609,.934,.039,.086,.056,.014);
    // The only switched meshes still use the original farm control.
    for(const active of [false,true])part({channel:'cartLight',active},()=>{
      soft(active?0xffffd1:0xa1bec0,.299*a,.618,.977,.159,.074,.029,.018,0,a*.139);
      box(active?0xffe69a:steel,.299*a,.569,.982,.164,.011,.017);
    });
    tube(rubber,[a*.419,.337,.96],[a*.478,.43,.888],.032,.032,7);
    tube(ink,[a*.228,.331,.989],[a*.188,.507,.987],.024,.024,6);
    box(amber,.379*a,.351,.989,.078,.067,.045);
  }
  soft(slate,0,.353,.953,.892,.096,.141,.032);
  tube(ink,[-.188,.506,.987],[.188,.506,.987],.024,.024,6);
  box(ink,0,.441,1.011,.402,.109,.021);
  sign('田間搬運',0,.441,1.026,.381,.097,0,pine);
}

function carrierCab(s){
  const {box,tube,pane,soft,ring}=s;
  soft(ink,0,.516,-.043,.578,.284,.386,.061);
  soft(slate,0,.671,-.002,.537,.101,.39,.045);
  soft(rubber,0,.922,-.226,.528,.542,.086,.04,-.109);
  soft(slate,0,.948,-.171,.45,.411,.053,.024,-.109);
  soft(ink,0,1.231,-.249,.31,.138,.11,.063);
  for(let i=-1;i<2;i++)box(ink,.103*i,.954,-.139,.012,.328,.014,-.109);
  for(const a of [-1,1]){
    const x=.421*a;
    box(slate,x,.521,-.168,.091,.276,.214);
    tube(ink,[x,.389,-.274],[x,1.668,-.337],.03,.03,8);
    tube(ink,[x,.658,.676],[x,1.677,.488],.03,.03,8);
    tube(ink,[x,1.684,-.346],[x,1.684,.492],.038,.038,7);
    tube(steel,[x,1.189,-.305],[x,1.682,-.179],.022,.022,6);
    tube(ink,[x,.771,-.279],[x,.743,.084],.024,.024,7);
    tube(ink,[x,.743,.084],[x,.482,.146],.024,.024,7);
    box(lacquer,x,.839,-.236,.076,.109,.131);
    tube(ink,[x,1.535,.515],[x+a*.05,1.492,.492],.014,.014,6);
    soft(rubber,x+a*.05,1.422,.476,.079,.157,.054,.024,0,-a*.447);
    soft(trim,x+a*.04,1.421,.441,.066,.133,.011,.021,0,-a*.447);
    box(steel,x,.537,.446,.076,.214,.134);
    box(lacquer,x,.759,.469,.086,.178,.18);
    tube(rubber,[x,1.456,-.324],[x,1.655,-.221],.016,.016,6);
  }
  for(const y of [.912,1.188,1.471])box(steel,0,y,-.329,.811,.019,.018);
  soft(ink,0,.842,.457,.768,.154,.187,.052);
  soft(steel,0,.951,.436,.289,.102,.069,.022);
  box(rubber,0,.95,.398,.273,.083,.014);
  for(const x of [-.065,.065])tube(mint,[x,.946,.389],[x,.946,.382],.032,.032,8);
  tube(steel,[0,.688,.474],[0,.973,.227],.027,.026,7);
  ring(ink,0,.966,.23,.144,.018,.91);
  for(const a of [-1,1])tube(slate,[0,.971,.233],[a*.135,.958,.246],.012,.012,6);
  tube(ink,[0,.971,.233],[0,.882,.342],.012,.012,6);
  tube(ink,[-.291,.41,.201],[-.291,.809,.142],.019,.018,6);
  s.oval(amber,-.291,.824,.141,.032,.039,.037);
  const angle=-Math.atan(.188/1.019);
  pane(0,1.241,.569,.837,.868,0,0x84bed6,angle);
  box(ink,0,1.647,.493,.882,.069,.067);
  tube(ink,[-.306,.865,.663],[.148,1.041,.622],.009,.009,5);
  tube(rubber,[-.085,.981,.638],[.275,1.102,.614],.014,.014,6);
  soft(ink,0,1.708,.101,1.007,1.064,.057,.062,half);
  soft(linen,0,1.748,.101,1.029,1.082,.055,.085,half);
  for(const x of [-.289,0,.289])box(0xd8ca9f,x,1.779,.101,.035,.017,.916);
}

function cartBody(s){
  underframe(s);produceBed(s);hood(s);carrierCab(s);
}

function wheels(){
  // The front track is narrower so the steering tyres clear the body.
  const front=axles([-.331,.331],[.672],.189,.059);
  const rear=axles([-.407,.407],[-.658],.193,.074);
  return [...rear,...front].map(w=>{
    const {x,radius:r}=w,a=Math.sign(x),offset=w.steers ? .084:.098;
    return {...w,draw(s){
      // The tyre shares the axis of the steel hub as the tread rolls.
      const h=offset-.025;
      s.tube(rubber,[-h,0,0],[h,0,0],r,r,14);
      s.tube(steel,[-h-.009,0,0],[h+.009,0,0],r*.641,r*.641,12);
      s.tube(ink,[-h-.019,0,0],[h+.019,0,0],r*.387,r*.387,9);
      for(let k=0;k<14;k++){
        const t=k*Math.PI/7;
        s.box(ink,0,(r-.0068)*Math.cos(t),(r-.0068)*Math.sin(t),w.steers ? .116:.144,.010,.036,t);
        if(k%2)continue;
        const y=.093*Math.cos(t),z=.093*Math.sin(t);
        s.tube(linen,[(offset-.025)*a,y,z],[offset*a,y,z],.012,.012,5);
      }
      s.tube(lacquer,[(offset-.031)*a,0,0],[offset*a,0,0],.048,.049,8);
    }};
  });
}

export function farmCart(){
  const rig=vehicleRig('farm-carrier',1,cartPose,cartBody,
    wheels(),[0,1.462,-.023],1.33);
  rig.mount('harvest-load',0,.812,-.694);
  rig.mount('charge',-.494,.53,-.522);
  rig.beacon.position.set(0,1.792,.398);
  rig.beacon.scale.setScalar(.39);
  rig.siren.position.set(0,.421,.98);
  return rig;
}
