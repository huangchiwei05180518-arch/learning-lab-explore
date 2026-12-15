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

function cartBody(s){
  const {soft,box,ring,tube,sign,pane,part}=s;
  soft(ink,0,.261,0,.802,.149,1.977,.074);
  soft(green,0,.483,-.581,.981,.282,.842,.081);
  soft(orange,0,.593,.756,.956,.436,.493,.119);
  soft(ink,0,.669,-.016,.547,.111,.406,.052);
  soft(ink,0,.881,-.183,.539,.431,.134,.053,-.118);
  tube(steel,[0,.429,.48],[0,.92,.35],.031);
  ring(ink,0,.911,.324,.148,.017,1.027);
  for(const a of [-1,1]){
    for(const z of [-.261,.699])tube(green,[a*.427,.446,z],[a*.427,1.763,z-.105],.023);
    soft(orange,a*.43,.444,.204,.091,.23,1.431,.035);
    for(const active of [false,true])part({channel:'cartLight',active},()=>{
      soft(active?0xffffd1:steel,a*.31,.672,.995,.23,.087,.041,.037);
    });
  }
  soft(cream,0,1.734,.141,1.031,.092,1.169,.043);
  pane(0,1.235,.628,.821,.889,0,0xa5c7cc,-.081);
  sign('田間搬運',0,.449,1.009,.602,.154,0,pine);
  crate(s,0,.657,-.689);
  for(let i=-1;i<=1;i++)for(const a of [-1,1])tomato(s,.216*i,.82,-.685+.106*a,.092);
}
export function farmCart(){
  const rig=vehicleRig('farm-carrier',1,cartPose,cartBody,
    axles([-.414,.414],[-.658,.672],.196,.067),[0,1.462,-.023],1.33);
  rig.mount('harvest-load',0,.812,-.694);
  rig.mount('charge',-.494,.53,-.522);
  rig.beacon.position.set(0,1.792,.398);
  rig.beacon.scale.setScalar(.39);
  rig.siren.position.set(0,.421,.98);
  return rig;
}
