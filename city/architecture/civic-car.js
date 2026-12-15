import {vehicleRig} from './vehicle.js';
import {civicVehicle} from './civic-plan.js';

const blue=0x245286,ivory=0xedeedd,steel=0xa3b3af,ink=0x1e303e;
const half=Math.PI/2;
function wheel({tube,ring}){
  tube(0x242731,[-.105,0,0],[.105,0,0],.342,.342,16);
  for(const a of [-1,1]){
    tube(steel,[a*.104,0,0],[a*.117,0,0],.219,.217,12);
    ring(0x435362,a*.121,0,0,.139,.028,0,half);
    tube(ink,[a*.11,0,0],[a*.136,0,0],.071,.071);
  }
}
function body(s){
  const {tube,box,soft,oval,pane,group,sign,ring}=s;
  // A gently raked windscreen and side posts leave the driver's sightline open.
  soft(ink,0,.476,0,1.872,.309,4.167,.138);
  soft(blue,0,.723,0,1.945,.477,4.203,.189);
  soft(ivory,0,.931,0,1.975,.443,4.162,.141);
  soft(blue,0,1.096,1.599,1.892,.151,.929,.075,.064);
  soft(0x32434b,0,.546,2.026,1.872,.132,.304,.052);
  soft(ink,0,.785,2.104,.924,.277,.106,.081);
  for(let i=0;i<3;i++)box(steel,0,.715+i*.068,2.162,.83,.012,.017);
  sign('社區服務',0,.555,2.19,.671,.125,0,'#183654');
  for(const a of [-1,1]){
    soft(0xfff4cf,a*.721,.923,2.097,.416,.153,.091,.063);
    soft(0xe5b254,a*.892,.886,2.101,.081,.081,.094,.034);
    soft(0xe1523c,a*.74,.973,-2.072,.404,.185,.121,.037);
    tube(ink,[a*.87,1.143,1.21],[a*.728,1.777,.56],.055);
    tube(ink,[a*.894,1.115,-1.502],[a*.756,1.774,-1.002],.061);
    tube(ink,[a*.898,1.116,-.147],[a*.793,1.706,-.147],.045);
    group(a*1.002,0,0,a*half,()=>{
      box(blue,0,.721,.007,2.002,.297,.019);
      sign('警 察',-.288,.958,.016,.709,.229,0,'#e8ede5','#194067');
      for(const z of [-.931,.018]){
        soft(steel,z,1.079,.024,.198,.046,.051,.022);
      }
    });
    box(ink,a*.91,1.234,.993,.268,.064,.107);
    soft(blue,a*1.027,1.263,.987,.158,.133,.229,.061);
    // Backs, head restraints and two rows of cushions.
    for(const z of [-.774,.388]){
      soft(0x50657b,a*.364,.981,z,.615,.134,.563,.056);
      soft(0x304158,a*.364,1.156,z-.237,.619,.541,.11,.077,-.093);
      soft(0x304158,a*.364,1.501,z-.263,.329,.186,.112,.064);
    }
    pane(a*.81,1.431,-.207,1.996,.48,a*half);
  }
  pane(0,1.443,.893,1.562,.874,0,0x8eafc1,-.801);
  pane(0,1.44,-1.264,1.586,.811,Math.PI,0x87afbe,-.683);
  box(ink,0,1.121,.978,1.647,.166,.25);
  ring(ink,.383,1.245,.718,.202,.028,.412);
  tube(ink,[.383,1.165,.916],[.383,1.23,.725],.046);
  soft(ivory,0,1.773,-.218,1.607,.124,1.78,.061);
  soft(ink,0,1.846,-.014,1.19,.061,.264,.028);
  for(const a of [-1,1])soft(a<0?0x3c80ca:0xc72833,a*.283,1.917,-.01,.521,.106,.251,.045);
  oval(0xf1f4e8,0,1.918,-.01,.089,.052,.123);
}
export function civicCar(){
  const wheels=[];
  for(const a of [-1,1])for(const z of [-1.305,1.335]){
    wheels.push({x:a*.963,y:.35,z,radius:.342,steers:z>0,draw:wheel});
  }
  const rig=vehicleRig('community-service',.819,civicVehicle,body,wheels,[.368,1.533,.377],2.64);
  rig.beacon.position.set(0,1.904,-.026);
  rig.beacon.scale.set(.562,.76,1);
  rig.siren.position.set(0,.741,2.107);
  rig.mount('driver-door',1,1.065,.471);
  rig.mount('street-map',0,1.188,.99);
  rig.setPose({...civicVehicle,y:.094});
  return rig;
}
