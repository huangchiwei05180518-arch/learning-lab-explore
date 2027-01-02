import {studio} from './studio.js';
import {attendant} from './people.js';
import {gates,waitingPlants,canopyHeight} from '../island-station.js';
import {islandPlatforms} from '../station-line.js';
const white=0xf9f6e6,teal=0x09686a,
  ink=0x163741,metal=0x465a62,wood=0xa9613a,oak=0xd69559,gold=0xffbf38,glow=0xffecab;
const blue='#113846',warm='#fff5d4',yellow='#ffcb47',half=Math.PI/2;

const [hall,west,sports]=islandPlatforms;
export function counter(s,unit){
  const {box,soft,sign,part}=s;
  box(0x2d6465,0,1.461,-1.621,3.731,2.902,.11);
  sign('服務臺',0,2.442,-1.553,2.443,.67,0,blue);
  for(const x of [-1.82,1.82])box(oak,x,1.451,-.629,.117,2.875,2.079);
  box(ink,0,2.875,-.593,3.745,.093,2.114);
  s.lit(()=>box(0xffda8e,0,2.818,-.452,2.731,.04,.112));
  s.pool(0xbb854c,0,1.005,.047,1.96,.469);
  box(wood,0,.437,.119,3.627,.857,.581);
  for(let i=-14;i<=14;i++)box(oak,i*.122,.452,.417,.068,.818,.034);
  soft(white,0,.938,.13,3.79,.128,.692,.037);
  box(metal,-.654,1.206,.104,.085,.434,.094);
  soft(ink,-.654,1.371,.101,.671,.461,.086,.024);
  soft(metal,.811,1.144,.105,.439,.279,.387,.064);
  box(ink,.816,1.171,.309,.317,.053,.016);
  box(glow,.816,1.166,.374,.248,.011,.136);
  for(const [active,text] of [[false,'島內線'],[true,'大廳月台 ↑']])part({channel:unit.id,active},()=>{
    // On a narrow screen keep both states in the line of sight to the clerk.
    sign(text,.142,.59,.449,1.357,.392,0,active?'#116456':blue,yellow);
    if(active)box(gold,.947,1.298,.111,.099,.042,.094);
  });
  attendant(s,-.076,.006,-.536,-.165,{coat:teal,headset:true,hands:[[-.217,1.04,.539],[.35,1.065,.505]]});
}
export function printer(s,unit){
  const {box,soft,sign,part}=s;
  soft(ink,0,1.01,0,1.21,2.018,.75,.127);
  soft(white,0,1.053,.375,1.109,1.705,.055,.081);
  sign('售票',0,1.796,.416,.921,.257,0,blue);
  box(ink,0,1.367,.417,.923,.528,.046);
  soft(teal,0,.981,.418,.926,.146,.049,.037);
  box(gold,.239,.975,.448,.341,.087,.025);
  soft(ink,0,.674,.406,.825,.231,.077,.04);
  box(metal,0,.567,.477,.905,.045,.184);
  for(const target of [west,sports])part({printFor:target.id},()=>{
    sign(target.name,0,1.36,.447,.832,.381,0,blue,warm);
  });
  part({channel:unit.id,active:true},()=>{
    sign('請取票 ↓',0,1.36,.447,.832,.381,0,'#056854',yellow);
    box(white,0,.665,.587,.426,.023,.321,.15);
    box(0x148982,0,.682,.613,.445,.012,.042,.15);
    box(glow,0,.802,.448,.644,.023,.026);
  });
}
export function reader(s,gate){
  const {box,soft,sign,part}=s;
  soft(0x859ca0,0,.493,0,1.216,.961,.338,.083,0,half);
  soft(ink,0,1.026,0,1.252,.163,.355,.06,0,half);
  soft(white,0,1.121,.362,.258,.029,.297,.012);
  box(teal,0,1.141,.363,.191,.021,.208);
  for(let j=0;j<3;j++)box(glow,0,1.153,.31+j*.048,.04+j*.029,.012,.013);
  box(teal,0,.547,.621,.226,.653,.04);
  if(gate===gates[0]){
    for(const active of [false,true])part({channel:gate.id,active},()=>{
      box(active?0x40fb8c:gold,0,1.009,.637,.314,.09,.031);
      sign(active?'↑':'票',0,.726,.655,.192,.209,0,active?'#0b965a':blue);
      if(active){
        sign('通過 ↑',.529,1.41,.079,1.18,.38,0,'#076241');
        box(0x37b097,.757,.145,.041,.44,.018,1.853);
      }
    });
  }else box(0x40efab,0,1.009,.637,.314,.09,.031);
}

// The route diagram follows the platform order along the actual line.
// Readable from the seats. The gap below stays open to the windows.
export function routeBoard(s){
  const {box,soft,tube,sign,part,oval}=s;
  const face='#0c3443',pale='#e9f7e9',bright='#ffd577';
  const brass=0xc1854b;
  const sides=[-1,1];
  for(const d of sides){
    tube(oak,[d*2.016,3.59,0],[d*2.016,4.154,0],.042);
    box(brass,d*2.016,3.678,0,.218,.082,.186);
    box(wood,d*2.569,2.551,-.131,.216,2.433,.113);
  }
  soft(0x50351f,0,2.558,0,5.327,2.359,.155,.097);
  soft(oak,0,2.558,.078,5.248,2.329,.095,.091);
  soft(0x0c3443,0,2.568,.13,5.115,2.19,.046,.057);
  box(brass,0,3.043,.164,4.811,.019,.008);
  sign('島內線',-1.759,3.322,.172,1.217,.36,0,'#136961');
  sign('本 站',0,3.284,.172,.999,.319,0,face,bright);
  sign('乘車方向',1.656,3.306,.172,1.419,.325,0,face,pale);
  box(0x91b6b3,0,2.748,.171,3.394,.044,.012);
  const ordered=[west,hall,sports];
  for(const [i,station] of ordered.entries()){
    const x=(i-1)*1.694;
    oval(white,x,2.742,.181,.112,.112,.014);
    oval(station===hall?gold:ink,x,2.742,.196,.079,.079,.015);
    sign(station.name,x,2.333,.175,1.477,.346,0,face,station===hall?bright:pale);
  }
  for(const d of sides){
    const stop=d<0?west:sports;
    part({routeFor:stop.id},()=>{
      box(gold,d*.839,2.748,.205,1.443,.061,.022);
      for(const dir of sides)tube(gold,[d*1.253,2.748,.203],[d*1.012,2.748+dir*.148,.203],.034);
      oval(gold,d*1.694,2.748,.198,.129,.129,.022);
      oval(ink,d*1.694,2.748,.218,.082,.082,.015);
      sign('往'+stop.name,-1.366,1.843,.184,1.941,.344,0,'#f7c760',face);
    });
  }
  for(const [stage,label] of ['待取票','已取票','已驗票','已到站'].entries()){
    part({railStage:stage},()=>{
      sign(label,1.216,1.837,.181,1.618,.348,0,'#166e67',pale);
    });
  }
  for(let i=0;i<3;i++)part({railStep:i},()=>{
    box(0x9bf7b4,.334+i*.344,1.578,.172,.258,.037,.017);
  });
}
function finishHall(s){
  const {box,tube}=s;
  // Oak ribbons join the information wall to the waiting bay.
  for(const z of [-2.232,2.88]){
    box(ink,5.873,4.154,z,5.807,.062,.131);
    for(const x of [3.29,5.643,8.47])tube(metal,[x,4.172,z],[x,canopyHeight(x,z)-.112,z],.025);
  }
  for(let i=0;i<10;i++){
    const x=3.052+i*.601;
    box(oak,x,4.065,.251,.098,.127,5.618);
    if(!(i%3))box(glow,x,3.98,.375,.053,.026,4.855);
  }
  for(const [x,w] of [[-5.686,5.876],[5.869,5.826]]){
    for(const z of [.291,2.962])box(0xb3ad96,x,.123,z,w,.013,.052);
  }
  for(const x of [-7.75,-4.87,-3.48])s.ring(teal,x,.134,1.995,.296,.028,half);
  for(const x of [-.122,.122])box(gold,2.827+x,.127,1.375,.054,.011,3.33);
  for(const [x,z] of waitingPlants){
    s.tube(0x846347,[x,.121,z],[x,.577,z],.221,.271,9);
    for(let i=-2;i<=2;i++)s.oval(i%2?0x388269:0x679977,x+i*.061,.818+.091*(2-Math.abs(i)),z,.089,.328,.126,
      0,0,-i*.313);
  }
}
export function* build(list,draw){
  const positions=studio(list,0,0,0,52);
  draw(positions);
  for(const gate of gates.slice(1))positions.group(...gate.mount(),()=>reader(positions,gate));
  positions.finish();
  yield;
  const hall=studio(list,0,0,0,58);
  finishHall(hall);hall.finish();
}
export function present(group,{ticket,printing}){
  const stage=ticket.complete?3:ticket.checked?2:ticket.issued?1:0;
  for(const mesh of group.children){
    const {routeFor,printFor,railStage,railStep}=mesh.userData;
    if(routeFor)mesh.visible=routeFor===ticket.choice.id;
    if(printFor)mesh.visible=printFor===ticket.choice.id&&!printing;
    if(railStage!==undefined)mesh.visible=railStage===stage;
    if(railStep!==undefined)mesh.visible=railStep===0?ticket.issued:railStep===1?ticket.checked:ticket.complete;
  }
}
