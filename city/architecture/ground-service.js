import {vehicles} from '../airport-landside.js?v=city-airport-landside-1';
import {vehicleRig,axles} from './vehicle.js';
import {luggage,skin} from './transport-studio.js';

const teal=0x10665c,ivory=0xfff3db,ink=0x1b3141,steel=0x849fa5,chrome=0xcad9dc,
  glass=0x8cb6c3,lamp=0xffefd0,amber=0xf1a537,red=0xd34122,mint=0x5ad1ac;
const half=Math.PI/2;

// Leading and trailing frames share the same chamfers. The shoulder
// seam follows every station rather than piercing the narrower ends.
function coach(s,sections,colours,offset=0){
  skin(s,sections.map(([z,w,y,h,k])=>[
    [offset+w-k,y,z],[offset+w,y+k,z],[offset+w,h-k,z],[offset+w-k,h,z],
    [offset-w+k,h,z],[offset-w,h-k,z],[offset-w,y+k,z],[offset-w+k,y,z]
  ]),(i,j)=>colours[j]??colours[0]);
}
function hatchback(s){
  const {box,tube,glassFace,ring}=s;
  const base=[[-1.714,.642,.298,.794,.081],[-1.594,.797,.263,.923,.089],
    [-1.335,.864,.217,.967,.085],[1.032,.861,.217,.933,.081],
    [1.452,.821,.232,.894,.071],[1.692,.724,.305,.804,.074]];
  coach(s,base,[teal,teal,teal,0x19786a,teal,teal,teal,ink]);
  coach(s,[[-1.357,.514,1.414,1.519,.043],[-1.217,.702,1.417,1.573,.053],
    [-.839,.771,1.42,1.602,.059],[.438,.769,1.419,1.598,.057],
    [.672,.693,1.419,1.548,.047],[.726,.583,1.416,1.513,.041]],[ivory]);
  for(const a of [-1,1]){
    // A short side window and the upright split quarterlight sit below
    // a white drip rail. The wing tips and bumper corners stand proud.
    const bar=(c,x,y,z,x2,y2,z2,r)=>tube(c,[a*x,y,z],[a*x2,y2,z2],r,r,6);
    bar(teal,.777,.914,1.012,.687,1.474,.598,.049);
    bar(teal,.799,.928,-1.487,.672,1.474,-1.247,.071);
    bar(ink,.798,.922,-.484,.721,1.442,-.462,.036);
    bar(steel,.793,.918,.641,.727,1.443,.471,.021);
    bar(chrome,.786,1.441,-1.137,.781,1.441,.516,.018);
    bar(chrome,.849,.933,-1.266,.835,.91,.873,.016);
    const belt=[[a*.791,.926,-1.461],[a*.781,.917,.978],
      [a*.685,1.453,.614],[a*.68,1.449,-1.263]];
    glassFace(glass,...a<0?belt:belt.reverse());
    box(ink,a*.864,.62,-.485,.011,.594,.019);
    box(chrome,a*.875,.805,-.329,.03,.035,.15);
    for(const y of [.464,.781])box(chrome,a*.865,y,.871,.039,.069,.086);
    bar(steel,.779,.928,.81,.903,1.042,.674,.018);
    tube(teal,[a*.888,1.056,.674],[a*.888,1.056,.63],.052,.072,9);
    // Radiused fender mouths are framed around the live axle centres.
    for(const z of [-1.064,1.048]){
      const at=q=>[a*.89,.235+.351*Math.sin(q),z+.373*Math.cos(q)];
      for(let i=0;i<7;i++){
        const A=at(i*Math.PI/7),B=at((i+1)*Math.PI/7);
        const outside=([x,y,t])=>[x,y+(y-.235)*.124,t+(t-z)*.12];
        const points=[A,outside(A),outside(B),B];
        s.face(ink,...a<0?points:points.reverse());
      }
    }
    tube(chrome,[a*.569,.714,1.572],[a*.569,.714,1.72],.172,.162,12);
    tube(lamp,[a*.569,.714,1.719],[a*.569,.714,1.746],.131,.123,12);
    tube(amber,[a*.586,.477,1.68],[a*.586,.477,1.738],.058,.048,8);
    box(red,a*.584,.673,-1.731,.14,.229,.046);
    box(amber,a*.584,.772,-1.758,.141,.066,.017);
    box(ivory,a*.584,.599,-1.758,.141,.043,.017);
    box(ink,a*.471,.348,1.766,.071,.184,.062);
    box(chrome,a*.486,.347,-1.757,.089,.198,.084);
    box(ink,a*.339,1.031,-.505,.509,.526,.103,-.186);
    box(ink,a*.339,1.321,-.565,.294,.163,.114);
    box(0x985332,a*.341,1.081,-.449,.409,.193,.051,-.185);
    box(chrome,a*.673,1.012,-1.314,.114,.093,.169,-.223);
  }
  glassFace(glass,[-.776,.91,1.023],[.776,.91,1.023],[.681,1.448,.602],[-.681,1.448,.602]);
  glassFace(glass,[.798,.917,-1.479],[-.798,.917,-1.479],[-.676,1.452,-1.243],[.676,1.452,-1.243]);
  box(chrome,0,.535,1.707,.87,.423,.051);
  box(ink,0,.535,1.733,.796,.362,.024);
  for(let j=-2;j<=2;j++)box(chrome,0,.535+j*.061,1.75,.782,.022,.022);
  for(const d of [-1,1])box(chrome,0,.335,d*1.724,1.569,.089,.081);
  box(ink,0,1.039,-1.119,1.242,.282,.133,-.251);
  box(0x985332,0,1.069,-1.053,1.141,.113,.027,-.251);
  box(ink,0,.978,.836,1.471,.129,.356);
  box(steel,0,1.014,.792,1.252,.022,.342);
  tube(steel,[.341,1.041,.537],[.341,.934,.828],.036,.046,6);
  ring(ink,.341,1.049,.537,.135,.018,.46);
  box(teal,0,.772,-1.728,.829,.379,.035);
  box(ivory,0,.679,-1.752,.433,.131,.017);
  box(chrome,0,.892,-1.758,.186,.037,.041);
}

export function parkedCar(){
  const rig=vehicleRig('display-car',1,vehicles.car,hatchback,
    // Allow the inner front tyre to clear the walking boundary at full lock.
    axles([-.78,.78],[-1.064,1.048],.283,.089),[.331,1.214,-.156],2.112);
  rig.mount('driver-door',.847,.804,.259);
  rig.mount('rear-hatch',0,.917,-1.517);
  return rig;
}

function twoWheeler(s){
  const {tube,box,face}=s;
  const paint=0xd85532,saddle=0x57362a;
  // Pressed cowl, step-through floor and swept leg shield.
  coach(s,[[-1.019,.067,.513,.61,.026],[-.874,.152,.368,.695,.051],
    [-.684,.232,.303,.756,.066],[-.358,.252,.32,.755,.084],
    [-.154,.211,.276,.692,.061],[-.039,.171,.222,.547,.061],
    [.053,.136,.235,.31,.021]],[paint]);
  coach(s,[[-.824,.117,.742,.808,.029],[-.699,.205,.735,.853,.048],
    [-.424,.203,.732,.832,.043],[-.129,.152,.694,.802,.044],
    [-.064,.081,.681,.764,.029]],[saddle]);
  box(paint,0,.243,.237,.439,.057,.619);
  box(ink,0,.287,.202,.427,.033,.484);
  const shell=[[.264,.408,.217],[.452,.568,.221],[.802,.481,.286],[.961,.367,.261]];
  for(const d of [-1,1]){
    for(let i=1;i<shell.length;i++){
      const [y,z,w]=shell[i-1],[v,t,r]=shell[i];
      const points=[[0,y,z+.062],[d*w,y,z-.034],[d*r,v,t-.034],[0,v,t+.062]];
      tube(chrome,points[1],points[2],.013,.013,5);
      if(d<0)points.reverse();
      face(paint,...points);face(ivory,...points.reverse());
    }
    for(const k of [1,2])box(chrome,d*.072*k,.307,.205,.017,.014,.429);
    for(let i=0;i<4;i++)box(ink,d*.248,.49+i*.044,-.514,.014,.017,.174);
    tube(ink,[d*.245,1.065,.334],[d*.431,1.053,.291],.034,.034,8);
    tube(steel,[d*.226,1.076,.348],[d*.308,1.293,.374],.012,.012,5);
    tube(chrome,[d*.321,1.282,.348],[d*.321,1.301,.398],.074,.067,10);
  }
  // One exposed side link under a curved front mudguard.
  const lip=(a,x)=>[x,.254+.318*Math.sin(a),.689+.351*Math.cos(a)];
  for(let i=0;i<8;i++){
    const u=.312+i*.319,v=u+.319;
    const edges=[lip(u,-.091),lip(u,.091),lip(v,.091),lip(v,-.091)];
    face(ivory,...edges);face(paint,...edges.reverse());
    for(const a of [-1,1]){
      const side=[lip(u,.091*a),lip(v,.091*a),lip(v,.114*a),lip(u,.114*a)];
      side[2][1]-=.058;side[3][1]-=.058;
      face(paint,...a>0?side.reverse():side);
    }
  }
  tube(steel,[0,.643,.566],[0,1.094,.371],.051,.042,8);
  tube(steel,[.113,.231,.725],[.113,.745,.497],.037,.034,7);
  tube(ink,[.116,.251,.703],[.116,.268,.541],.06,.044,7);
  tube(steel,[-.245,1.063,.327],[.245,1.063,.327],.034);
  tube(paint,[0,1.08,.295],[0,1.08,.481],.067,.135);
  tube(chrome,[0,1.08,.478],[0,1.08,.508],.137,.131);
  tube(lamp,[0,1.08,.505],[0,1.08,.526],.112,.089);
  tube(ivory,[0,.448,.629],[0,.812,.537],.022,.051,7);
  box(steel,0,.866,.485,.054,.089,.035,.617);
  tube(chrome,[-.173,.766,-.861],[.173,.766,-.861],.018,.018,6);
  for(const d of [-1,1])tube(chrome,[d*.173,.766,-.861],[d*.197,.655,-.724],.018,.018,6);
  box(red,0,.607,-1.012,.141,.079,.041);
  tube(steel,[.223,.243,-.323],[.205,.191,-.992],.049,.061,8);
  tube(ink,[-.11,.285,-.191],[-.11,.265,-.704],.066,.038,8);
}
export function scooter(){
  const rig=vehicleRig('display-scooter',1,vehicles.scooter,twoWheeler,
    axles([0],[-.704,.689],.254,.061),[0,1.527,-.083],1.393);
  rig.mount('bars',0,1.061,.354);
  return rig;
}

function tractor(s){
  const {box,tube,ring,glassFace,sign,part}=s;
  coach(s,[[-1.207,.522,.226,.489,.046],[-1.031,.573,.208,.514,.052],
    [1.077,.573,.208,.524,.052],[1.222,.517,.247,.511,.047]],[ink]);
  coach(s,[[-1.192,.537,.456,.771,.046],[-1.039,.562,.449,.821,.047],
    [-.651,.562,.444,.821,.042]],[amber]);
  coach(s,[[.331,.555,.438,.96,.047],[.691,.561,.43,.922,.051],
    [1.116,.567,.429,.86,.043],[1.221,.526,.46,.798,.041]],[amber]);
  for(const a of [-1,1]){
    box(ink,a*.568,.373,-.079,.121,.098,.733);
    for(const z of [-.689,.427]){
      const rear=z<0,t=rear?-.673:.274;
      tube(ink,[a*.536,.496,z],[a*.536,1.914,t],.042,.042,6);
      tube(amber,[a*.536,1.012,z-.05],[a*.536,1.431,(z+t)/2],.044,.044,6);
    }
    box(amber,a*.542,.544,-.509,.082,.186,.393);
    box(amber,a*.541,.553,.242,.081,.224,.268);
    box(steel,a*.567,.495,-.103,.097,.029,.344);
    box(ink,.381*a,.671,1.228,.234,.169,.037);
    box(lamp,.362*a,.679,1.25,.147,.093,.014);
    box(amber,.467*a,.679,1.25,.054,.093,.016);
    box(red,.412*a,.602,-1.204,.148,.069,.029);
    sign('行李',a*.594,.682,.793,.598,.206,a*half,'#b7500f');
    for(let i=-2;i<=2;i++)box(ink,a*.572,.495,.81+i*.102,.018,.093,.04);
    box(chrome,.515*a,1.538,.301,.019,.106,.092);
    box(ink,.591*a,1.537,.329,.053,.145,.061);
    box(steel,.564*a,1.545,.321,.073,.025,.027);
    for(const d of [-1,1])for(let i=0;i<3;i++)
      box(a<0?ivory:amber,a*(.101+i*.152),.385,d*1.236,.066,.118,.029,0,0,d*.466);
  }
  box(ink,0,.653,1.228,.426,.214,.029);
  for(let i=-1;i<=1;i++)box(steel,0,.652+i*.046,1.247,.388,.015,.012);
  box(ink,0,.578,-.25,.358,.201,.333);
  box(ink,0,.724,-.224,.511,.113,.453);
  box(ink,0,.991,-.483,.467,.547,.128,-.14);
  tube(steel,[0,.514,.271],[0,1.045,.115],.043);
  ring(ink,0,1.075,.065,.182,.022,1.083);
  // The wiper parks at the jamb. Keep the central driver ray clear.
  tube(ink,[-.192,1.891,.297],[-.349,1.422,.351],.012,.012,5);
  tube(ink,[-.262,1.695,.316],[-.427,1.188,.375],.015,.015,5);
  glassFace(glass,[-.528,.931,.385],[.528,.931,.385],[.528,1.906,.274],[-.528,1.906,.274]);
  box(ink,0,1.897,-.137,1.167,.067,1.195);
  box(ivory,0,1.961,-.128,1.191,.08,1.257);
  tube(ink,[0,2.001,-.432],[0,2.058,-.432],.099,.092);
  tube(amber,[0,2.05,-.432],[0,2.173,-.432],.078,.066);
  for(const y of [.238,.365])box(steel,0,y,-1.301,.218,.042,.246);
  for(const active of [false,true])part({channel:'tug',active},()=>{
    if(active){
      tube(mint,[0,.198,-1.386],[0,.471,-1.386],.034);
      tube(mint,[0,.459,-1.386],[0,.484,-1.386],.047);
      tube(mint,[0,2.172,-.432],[0,2.19,-.432],.066);
    }
    sign(active?'已連接':'待連接',-.59,.596,-.898,.603,.214,-half,active?'#176859':'#9e4b1e');
  });
}
export function tug(){
  const rig=vehicleRig('luggage-tractor',1,vehicles.tug,tractor,
    axles([-.516,.516],[-.811,.822],.242,.074),[0,1.454,-.215],1.633);
  rig.mount('coupler',0,.301,-1.386);
  return rig;
}
export function trolley(){
  const rig=vehicleRig('bag-trailer',1,vehicles.dolly,s=>{
    s.box(steel,0,.279,0,1.007,.084,.828);
    for(const a of [-1,1]){
      s.box(teal,0,.419,a*.383,.982,.197,.042);
      s.box(steel,a*.454,.416,0,.04,.2,.767);
      luggage(s,a*.209,.316,-.036,a<0?0xc35037:0xb49a5b);
    }
    for(const a of [-1,1]){
      s.box(ink,a*.482,.392,0,.038,.12,.774);
      for(let j=-1;j<=1;j++)s.box(amber,a*.507,.396,j*.243,.016,.082,.119);
      for(const d of [-1,1])s.box(steel,a*.451,.598,d*.378,.036,.511,.039);
      s.box(chrome,0,.842,a*.378,.939,.042,.038);
      s.tube(ink,[a*.318,.279,.354],[a*.033,.301,.554],.021,.022,6);
      s.box(red,a*.347,.327,-.414,.144,.065,.019);
    }
    s.ring(steel,0,.301,.603,.063,.019,half);
  },axles([-.403,.403],[-.243,.243],.114,.034),[0,1.1,0],.486);
  rig.mount('drawbar',0,.301,.603);
  return rig;
}
