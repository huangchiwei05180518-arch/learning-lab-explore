// A moored island ferry. The bridge one can operate is the smaller
// landside model. This craft keeps separate helm and mooring transforms.
import {seaLevel} from '../terrain.js?v=city-seabed-2';
import {ferryPose} from '../passenger-service.js?v=city-passenger-service-1';
import {exhibitRig,skin} from './transport-studio.js';

const ink=0x142f45,blue=0x27768a,trim=0x319797,navy=0x214b66,ivory=0xf7f4de,deck=0xbe8658,
  window=0x234955,white=0xfffdf1,orange=0xe77534,gold=0xf6b854,steel=0x96aaa7,half=Math.PI/2;
const stations=[
  [-5.125,1.637,.09],[-4.432,1.949,.031],[-2.22,2.067,0],[.706,2.057,.027],
  [2.115,1.832,.116],[3.484,1.327,.237],[4.739,.531,.406],[5.281,.024,.477]
];
function hull(s){
  const parts=stations.map(([z,w,h])=>{
    const side=[
      [w*.651,-.505,z-.217*h],[w*.88,-.154,z-.967*h],
      [w*.968,.139+h*.15,z-.528*h],[w*.994,.86+h*.927,z-.073*h],
      [w,1.038+h,z],[w,1.144+h,z],[w*.996,1.189+h,z]
    ];
    return [[0,-.663,z-.724*h],...side,...[...side].reverse().map(([x,y,z])=>[-x,y,z])];
  });
  const colours=[0x813121,0xa54431,navy,blue,orange,ink,ivory,deck];
  skin(s,parts,(_,i)=>colours[Math.min(i,14-i)],false);
  // Cap the transom in matching horizontal bands, including the keel.
  for(const end of [0,parts.length-1]){
    const row=parts[end];
    for(let i=0;i<7;i++){
      const rim=[row[i],row[i+1],row[14-i]];
      if(i)rim.push(row[15-i]);
      s.face(colours[i],...(end?rim:rim.reverse()));
    }
  }
  s.sign('客船',0,.686,-5.159,1.241,.31,Math.PI,'#23495e');
  const {tube,ring,box,oval}=s;
  for(const a of [-1,1]){
    const edge=(j,rise)=>[a*stations[j][1]*.952,1.189+stations[j][2]+rise,stations[j][0]];
    for(let j=1;j<stations.length;j++){
      for(const h of [.207,.433])tube(h>.3?ivory:steel,edge(j-1,h),edge(j,h),h>.3?.032:.017,undefined,7);
      tube(ivory,edge(j,0),edge(j,.437),.023);
      const mid=rise=>edge(j,rise).map((v,k)=>(v+edge(j-1,rise)[k])*.5);
      tube(ivory,mid(0),mid(.437),.017);
    }
    for(const z of [-3.54,-2.329,-1.081,.16,1.132]){
      const x=(z<.74?2.045:1.991)*a;
      tube(ivory,[x-.078*a,.635,z],[x+.008*a,.635,z],.127);
      tube(ink,[x+.009*a,.635,z],[x+.021*a,.635,z],.095);
    }
    for(const [x,z] of [[2.033,-3.282],[2.117,-.805],[1.82,2.11]]){
      tube(steel,[a*(x-.129),1.582,z],[a*x,1.074,z+.057],.018);
      oval(0x19343d,x*a,.762,z,.126,.451,.156,.123,0,-a*.068);
    }
    for(const z of [-4.691,3.444]){
      tube(ink,[a*1.084,1.312,z],[a*1.084,1.575,z],.051);
      box(steel,a*1.084,1.589,z,.187,.041,.079);
    }
    ring(ink,1.037*a,1.124,-5.141,.217,.055);
  }
  for(const h of [.207,.433])tube(ivory,edgeAt(-1,h),edgeAt(1,h),.026);
  function edgeAt(a,h){return [a*1.558,1.279+h,-5.125];}
}

function salon(s){
  const {box,soft,tube,sign,ring}=s;
  box(ivory,0,1.913,-.759,3.095,1.373,6.198);
  for(const a of [-1,1]){
    box(trim,1.564*a,1.573,-.718,.068,.107,6.255);
    for(let j=0;j<8;j++){
      const z=-3.471+j*.721;
      if(j===2){
        soft(blue,1.569*a,1.915,z,.651,1.319,.064,.034,0,a*half);
        soft(ink,1.611*a,2.089,z,.469,.541,.034,.037,0,a*half);
        box(steel,1.623*a,1.879,z-.257,.063,.131,.035);
      }else{
        soft(window,1.565*a,2.096,z,.635,.554,.056,.052,0,a*half);
        box(0x427381,1.599*a,2.281,z,.013,.104,.548);
        box(0x173549,1.599*a,1.893,z,.013,.061,.547);
      }
    }
    ring(orange,1.783*a,1.941,-3.762,.266,.059,0,half);
    for(const k of [-1,1]){
      box(ivory,1.789*a,1.941,-3.762+k*.264,.131,.079,.137);
      box(ivory,1.789*a,1.941+k*.264,-3.762,.131,.137,.079);
    }
    sign('客船',a*1.616,1.619,.313,1.104,.299,a*half,'#19646a');
  }
  for(const side of [-1,1]){
    for(let i=-1;i<=1;i++)soft(window,.907*i,2.081,-.759+3.102*side,.797,.608,.056,.066);
  }
  soft(ink,0,2.581,-.765,3.392,.121,6.71,.057);
  soft(ivory,0,2.674,-.765,3.481,.136,6.854,.064);
  for(const a of [-1,1]){
    for(const z of [-3.875,-3.091,-2.302,-1.512,-.713,.086,1.005,1.963,2.451]){
      tube(white,[1.641*a,2.711,z],[1.641*a,3.101,z],.023);
    }
    for(const y of [2.921,3.101])tube(white,[1.64*a,y,-3.906],[1.64*a,y,2.461],.021);
  }
  for(const z of [-3.897,2.457])for(const y of [2.921,3.101])tube(white,[-1.64,y,z],[1.64,y,z],.02);
}
function wheelhouse(s){
  const {box,tube,soft,part}=s;
  const rows=[[2.711,1.136,-1.693,1.513],[3.238,1.241,-1.745,1.724],
    [3.323,1.255,-1.764,1.746],[3.921,1.32,-1.81,1.936],[4.019,1.32,-1.81,1.936]];
  const frame=([y,x,rear,bow])=>[
    [-x,y,rear],[-x,y,bow-.443],[.369-x,y,bow],[x-.369,y,bow],[x,y,bow-.443],[x,y,rear]
  ];
  const layers=rows.map(frame);
  // Vertical section taken about +Y.
  skin(s,layers,(j)=>[ivory,orange,window,white][j]);
  for(let i=0;i<6;i++){
    tube(ivory,layers[2][i],layers[3][i],.038);
    if([1,3].includes(i))continue;
    for(const t of [.314,.671]){
      const at=j=>layers[j][i].map((n,k)=>n*(1-t)+layers[j][(i+1)%6][k]*t);
      tube(ivory,at(2),at(3),.022);
    }
  }
  soft(blue,0,4.06,.072,2.946,.12,4.133,.057);
  soft(white,0,4.157,.072,3.017,.089,4.187,.043);
  tube(ink,[0,4.182,.476],[0,5.157,.476],.05,.029);
  tube(steel,[-.711,4.723,.476],[.711,4.723,.476],.039);
  tube(white,[0,5.141,.476],[0,5.266,.476],.056);
  tube(ivory,[0,4.181,-.694],[0,4.529,-.694],.117);
  tube(trim,[0,4.529,-.694],[0,4.667,-.694],.321);
  for(const a of [-1,1]){
    tube(orange,[a*.716,2.715,-2.649],[a*.716,3.765,-2.889],.319,.26,12);
    tube(ink,[a*.716,3.741,-2.882],[a*.716,3.878,-2.914],.266,.252,12);
    tube(ivory,[a*.716,3.324,-2.794],[a*.716,3.495,-2.831],.29,.274,12);
    box(ink,a*1.399,3.087,.917,.481,.086,.591);
    for(const active of [false,true])part({channel:'deckLight',active},()=>{
      const lamp=active?(a===1?0xff4733:0x23fc92):0x415964;
      tube(lamp,[a*1.52,3.128,.938],[a*1.52,3.39,.938],.112);
      tube(ink,[a*1.52,3.386,.938],[a*1.52,3.414,.938],.119);
      if(active){
        s.ring(lamp,a*1.647,3.262,.938,.22,.018,0,half);
        s.sign(a===1?'左舷':'右舷',a*1.684,2.963,.978,.858,.276,half*a,'#12434b');
      }
    });
  }
}

export function passengerFerry(){
  const rig=exhibitRig('passenger-ferry',ferryPose,seaLevel,s=>{
    hull(s);salon(s);wheelhouse(s);
  });
  rig.mount('helm',-.441,3.357,.862);
  rig.eye=rig.mount('eye',-.441,3.62,1.076);rig.eye.rotation.y=Math.PI;
  rig.mount('mooring',-1.084,1.589,-4.691);
  rig.mount('motor',0,-.306,-4.798);
  rig.mount('light',-1.52,3.262,.938);
  return rig;
}
