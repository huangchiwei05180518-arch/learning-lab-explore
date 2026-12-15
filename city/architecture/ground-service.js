import {vehicles} from '../airport-landside.js?v=city-airport-landside-1';
import {vehicleRig} from './vehicle.js';
import {luggage,skin} from './transport-studio.js';

const teal=0x167770,ivory=0xfff7df,ink=0x243748,steel=0x80939b,glass=0x8cb6c3,
  lamp=0xffecd0,amber=0xf1ac3f,tyre=0x242b32;
const half=Math.PI/2;
function axles(xs,zs,r,w){
  return zs.flatMap(z=>xs.map(x=>({x,y:r,z,radius:r,steers:z>0,
    draw({tube}){
      tube(tyre,[-w,r*.006,0],[w,r*.006,0],r,r,14);
      tube(steel,[-w-.009,0,0],[w+.009,0,0],r*.641,r*.641,12);
      tube(ink,[-w-.019,0,0],[w+.019,0,0],r*.387,r*.387,9);
    }
  })));
}

function hatchback(s){
  const {soft,box,tube,ring,pane}=s;
  const profiles=[[-1.717,.601,.749],[-1.499,.804,.927],[-.71,.88,.948],
    [.501,.881,.904],[1.344,.806,.825],[1.737,.653,.73]];
  skin(s,profiles.map(([z,w,h])=>[
    [w*.847,.219,z],[w,.376,z],[w,.652,z],[w*.90,h,z],[-w*.90,h,z],
    [-w,.652,z],[-w,.376,z],[-w*.847,.219,z]
  ]),(i,j)=>j===7?ink:j===0||j===6?0x184855:teal);
  for(const a of [-1,1]){
    tube(teal,[a*.736,.821,.932],[a*.582,1.37,.13],.049);
    tube(teal,[a*.716,.875,-1.423],[a*.571,1.399,-.963],.081);
    tube(ink,[a*.734,.85,-.713],[a*.603,1.39,-.674],.037);
    pane(a*.681,1.137,-.381,1.729,.463,a*half,glass,-.172);
    soft(lamp,a*.45,.675,1.724,.372,.098,.09,.049);
    soft(0xe45435,a*.435,.688,-1.728,.257,.113,.046,.047);
    box(ink,a*.855,.828,.283,.027,.038,.172);
    soft(teal,a*.849,.977,.438,.173,.101,.2,.047);
    soft(ink,a*.321,1.038,-.557,.464,.588,.12,.051,-.142);
    soft(ink,a*.328,1.318,-.626,.329,.173,.122,.053);
  }
  pane(0,1.118,.583,1.285,.917,0,glass,-.95);
  pane(0,1.173,-1.201,1.211,.676,Math.PI,glass,-.723);
  soft(ivory,0,1.411,-.413,1.343,.124,1.303,.061);
  soft(ink,0,.443,1.749,.976,.154,.053,.036);
  ring(ink,.349,1.011,.292,.13,.016,.381);
  box(ivory,0,.512,-1.742,.43,.153,.015);
  box(steel,0,.29,-1.587,1.262,.078,.371);
}

export function parkedCar(){
  const rig=vehicleRig('display-car',1,vehicles.car,hatchback,
    axles([-.798,.798],[-1.064,1.048],.283,.089),[.331,1.214,-.156],2.112);
  rig.mount('driver-door',.847,.804,.259);
  rig.mount('rear-hatch',0,.917,-1.517);
  return rig;
}

function twoWheeler({tube,soft,box,oval}){
  soft(teal,0,.529,-.342,.416,.467,.861,.139);
  soft(ink,0,.788,-.309,.451,.167,.887,.077);
  soft(ink,0,.312,.205,.488,.09,.698,.038);
  soft(teal,0,.636,.516,.446,.671,.161,.076,-.233);
  tube(steel,[0,.558,.544],[0,1.082,.406],.051);
  for(const a of [-1,1]){
    tube(ink,[a*.087,.26,.689],[a*.087,.796,.47],.032);
    tube(steel,[a*.138,.504,-.214],[a*.099,.272,-.704],.041);
    tube(ink,[a*.248,1.067,.354],[a*.426,1.061,.319],.037);
    tube(steel,[a*.232,1.058,.37],[a*.319,1.292,.43],.011);
    oval(ink,a*.317,1.30,.43,.093,.069,.027);
  }
  tube(steel,[-.251,1.061,.354],[.251,1.061,.354],.031);
  tube(teal,[0,1.057,.401],[0,1.057,.569],.193);
  tube(lamp,[0,1.057,.568],[0,1.057,.582],.146);
  box(0xea5f37,0,.667,-.786,.187,.066,.031);
  tube(steel,[.201,.256,-.16],[.193,.219,-.889],.071);
}
export function scooter(){
  const rig=vehicleRig('display-scooter',1,vehicles.scooter,twoWheeler,
    axles([0],[-.704,.689],.254,.061),[0,1.527,-.083],1.393);
  rig.mount('bars',0,1.061,.354);
  return rig;
}

function tractor(s){
  const {box,tube,ring,soft,pane,sign,part}=s;
  soft(ink,0,.336,0,1.136,.313,2.425,.063);
  soft(amber,0,.606,-.957,1.13,.469,.547,.061);
  soft(amber,0,.638,.792,1.141,.589,.848,.042);
  for(const a of [-1,1]){
    for(const z of [-.677,.471])tube(steel,[a*.522,.513,z],[a*.522,1.896,z],.028);
    box(amber,a*.514,.605,-.119,.113,.284,1.243);
    soft(lamp,.377*a,.842,1.226,.235,.083,.043,.026);
    sign('行李',a*.594,.7,.793,.615,.21,a*half,'#bf6824');
    for(let i=-2;i<=2;i++)box(ink,a*.574,.447,.81+i*.105,.02,.106,.042);
  }
  soft(ink,0,.694,-.224,.561,.151,.517,.067);
  soft(ink,0,.927,-.486,.536,.592,.144,.062);
  tube(steel,[0,.514,.271],[0,1.045,.115],.043);
  ring(ink,0,1.075,.065,.182,.022,1.083);
  pane(0,1.381,.457,1.032,.967,0,glass);
  soft(ivory,0,1.949,-.068,1.174,.104,1.405,.045);
  tube(amber,[0,2.004,0],[0,2.148,0],.077);
  tube(steel,[0,.301,-1.202],[0,.301,-1.406],.033);
  for(const active of [false,true])part({channel:'tug',active},()=>{
    if(active){
      tube(mint,[0,.24,-1.384],[0,.472,-1.384],.033);
      tube(0x4fb086,[0,2.151,0],[0,2.174,0],.096);
    }
    sign(active?'已連接':'待連接',-.603,.594,-.866,.729,.248,-half,active?'#176859':'#9e4b1e');
  });
}
const mint=0x5ad1ac;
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
    s.tube(ink,[0,.287,.414],[0,.301,.603],.026);
    s.ring(steel,0,.301,.603,.063,.019,half);
  },axles([-.403,.403],[-.243,.243],.114,.034),[0,1.1,0],.486);
  rig.mount('drawbar',0,.301,.603);
  return rig;
}
