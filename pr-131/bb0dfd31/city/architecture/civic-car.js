import {vehicleRig} from './vehicle.js';
import {civicVehicle,trackServiceTyres} from './civic-plan.js';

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
// An upright cargo bay, two seating rows and a short bonnet distinguish the
// district vehicle from the island cars. Nothing projects into the exit lane.
function body(s){
  const {tube,box,soft,oval,pane,group,sign,ring}=s;
  const navy=0x172e48,glass=0x284358,amber=0xffb742,bright=0x4a95c5,red=0xd43936;
  soft(ink,0,.424,0,1.962,.257,4.163,.094);
  soft(navy,0,.747,.014,2.017,.542,4.23,.111);
  soft(ivory,0,.996,-.012,2.022,.439,4.212,.132);
  soft(navy,0,1.164,1.553,1.927,.158,1.008,.061,.072);
  soft(blue,0,1.198,1.538,1.592,.116,.991,.055,.072);
  soft(ink,0,.458,2.094,2.013,.189,.17,.067);
  soft(ink,0,.453,-2.107,2.011,.178,.135,.066);
  soft(ink,0,.908,2.074,1.863,.451,.119,.066);
  soft(steel,0,.863,2.133,1.125,.398,.063,.059);
  soft(navy,0,.858,2.168,1.067,.341,.025,.054);
  for(let i=-2;i<=2;i++)box(0x4d6372,0,.858+.058*i,2.188,.972,.021,.018);
  for(const a of [-1,1]){
    // Square lamp surrounds and the paired front protectors.
    box(0xfdecc8,a*.731,1.036,2.144,.357,.077,.014);
    box(0xfdecc8,a*.884,.966,2.144,.054,.185,.014);
    soft(steel,a*.704,.904,2.143,.218,.131,.019,.048);
    soft(amber,a*.839,.745,2.117,.192,.084,.059,.026);
    box(ink,a*.48,.724,2.187,.077,.557,.043);
    box(ink,a*.419,.461,2.185,.241,.083,.059);
    box(a>0?red:bright,a*.224,.932,2.205,.276,.047,.014);
    for(const z of [-1.305,1.335]){
      const arc=t=>[a*1.014,.347+.412*Math.sin(t),z+.412*Math.cos(t)];
      for(let i=0;i<9;i++)tube(ink,arc(i*Math.PI/9),arc((i+1)*Math.PI/9),.057,.055,6);
    }
    // One running board below both rows. Keep the headrests behind the eye.
    box(ink,a*1.012,.424,.02,.184,.078,1.788);
    box(steel,a*1.101,.424,.02,.018,.034,1.593);
    for(const z of [-.624,.409]){
      soft(0x59687a,a*.376,1.013,z,.627,.107,.587,.043);
      soft(ink,a*.376,1.229,z-.302,.617,.446,.142,.061,-.094);
      soft(ink,a*.376,1.529,z-.333,.321,.182,.139,.047);
    }
    tube(ink,[a*.912,1.165,1.112],[a*.816,1.861,.651],.068);
    tube(navy,[a*.953,1.166,-2.025],[a*.846,1.874,-1.826],.102);
    for(const z of [-1.149,-.161]){
      tube(navy,[a*.944,1.196,z],[a*.847,1.874,z],.081);
      box(ink,a*1.017,.958,z,.024,.409,.022);
    }
    box(navy,a*.952,1.204,-.427,.113,.094,3.127);
    pane(a*.889,1.524,.271,.866,.583,a*half,0x6a94ac);
    pane(a*.889,1.518,-.673,.888,.583,a*half,0x82a9b7);
    box(glass,a*.883,1.517,-1.546,.089,.57,.683);
    box(steel,a*.939,1.496,-1.556,.017,.027,.624);
    group(a*1.017,0,0,a*half,()=>{
      // Two staggered courses of blue checks link the livery to the verandah.
      box(blue,0,.713,.007,1.949,.143,.017);
      for(let i=0;i<16;i++)box(i%2?bright:ivory,-.914+i*.122,.707+(i%2?.032:-.032),.022,.121,.064,.014);
      sign('警 察',-.371*a,.938,.022,.694,.237,0,'#f0eee0','#153d64');
      for(const z of [-.873,.072])soft(steel,-z*a,1.114,.024,.192,.048,.049,.017);
      for(let j=0;j<3;j++)box(j===1?amber:blue,a*(.473+.151*j),.953,.023,.085,.234,.021,0,0,-a*.312);
    });
    box(ink,a*.954,1.316,.879,.238,.047,.102);
    soft(navy,a*1.038,1.364,.868,.147,.153,.234,.049);
    box(steel,a*1.043,1.37,.747,.116,.089,.016);
    box(ink,a*.633,1.933,-.633,.081,.078,1.987);
    for(const z of [-1.42,.245])box(ink,a*.641,1.887,z,.128,.087,.173);
    soft(red,a*.876,1.122,-2.113,.163,.673,.116,.064);
    box(0xffdfa8,a*.879,1.104,-2.176,.115,.093,.011);
  }
  box(ink,0,.516,2.192,.894,.153,.025);
  sign('社區巡邏',0,.516,2.211,.854,.143,0,'#172e48');
  pane(0,1.533,.891,1.596,.804,0,0x87aebc,-.579);
  box(ink,0,1.211,.986,1.781,.149,.241);
  ring(ink,.383,1.253,.784,.174,.028,.408);
  tube(ink,[.383,1.193,.976],[.383,1.243,.793],.048);
  // The rear glazing has an actual cargo shelf and equipment cases behind it.
  box(ink,0,1.181,-1.528,1.848,.09,.915);
  for(const x of [-.512,.437]){
    soft(x<0?amber:bright,x,1.339,-1.494,.694,.222,.677,.034);
    box(ink,x,1.373,-1.847,.491,.044,.027);
  }
  pane(0,1.523,-1.976,1.67,.647,Math.PI,0x5686a2,-.177);
  box(navy,0,1.168,-2.094,1.601,.114,.076);
  box(blue,0,.826,-2.103,1.526,.21,.082);
  sign('警 察',0,.834,-2.152,.714,.172,Math.PI,'#194674');
  soft(navy,0,1.854,-.58,1.826,.117,2.582,.066);
  soft(ivory,0,1.917,-.571,1.746,.06,2.43,.028);
  box(ink,0,1.879,-1.938,1.819,.106,.227);
  box(red,0,1.881,-2.064,.683,.051,.044);
  soft(ink,0,1.988,-.014,1.468,.09,.296,.041);
  for(const a of [-1,1])soft(a<0?0x237ade:0xe33730,a*.373,2.085,-.01,.665,.119,.272,.054);
  oval(0xf1f4e8,0,2.086,-.01,.083,.063,.143);
  tube(ink,[-.254,1.959,-1.48],[-.254,2.329,-1.516],.029,.011,6);
}
export function civicCar(){
  const wheels=[];
  for(const a of [-1,1])for(const z of [-1.305,1.335]){
    wheels.push({x:a*.963,y:.35,z,radius:.342,steers:z>0,draw:wheel});
  }
  const rig=vehicleRig('community-service',.819,civicVehicle,body,wheels,[.368,1.533,.377],2.64);
  const steer=rig.steering;
  rig.steering=angle=>{
    steer(angle);
    trackServiceTyres(rig.hubs,rig.root.scale.x);
  };
  rig.steering(0);
  rig.beacon.position.set(0,2.075,-.019);
  rig.beacon.scale.set(.736,.81,1);
  rig.siren.position.set(0,.741,2.176);
  rig.mount('driver-door',1,1.065,.471);
  rig.mount('street-map',0,1.188,.99);
  rig.setPose({...civicVehicle,y:.094});
  return rig;
}
