import {exhibitRig,skin} from './transport-studio.js';
import {stationSite} from './sites.js';
import {islandPlatforms} from '../station-line.js';

const teal=0x087674,ink=0x1d3742,ivory=0xf8f5e8,yellow=0xffc141,
  dark=0x314558,steel=0x93a7a7,glass=0x85c2d1,half=Math.PI/2;

// One low-floor, double-ended observation car. The sole set of sliding
// leaves faces the platform, including on the return trip.
export function islandCoach(crest){
  const pose={x:islandPlatforms[0].z,z:stationSite.track,yaw:0};
  const rig=exhibitRig('island-coach',pose,0,s=>{
    const {box,soft,pane,group,tube,part,sign}=s;
    box(0x8e9fa1,0,.091,0,8.12,.097,2.286);
    box(0xddd6bd,0,.147,0,7.99,.009,.962);
    soft(ivory,0,2.714,0,2.359,.233,8.125,.102,0,half);
    for(const side of [-1,1]){
      box(teal,0,2.507,side*1.118,8.133,.223,.088);
      box(0xffde9b,0,2.593,side*.612,7.743,.028,.124);
      tube(steel,[-3.76,2.228,side*.623],[3.76,2.228,side*.623],.024);
      for(const x of [-3.318,-1.126,1.126,3.318]){
        tube(steel,[x,.15,side*.645],[x,2.249,side*.645],.027);
        tube(yellow,[x,.832,side*.645],[x,1.617,side*.645],.033);
      }
      for(const x of [-2.662,-1.848,1.848,2.662]){
        tube(dark,[x,2.25,side*.635],[x,2.092,side*.635],.018);
        s.ring(yellow,x,2.008,side*.635,.078,.016,0,half);
      }
      const z=side*1.128;
      for(const end of [-1,1]){
        const u=end*2.417;
        box(ivory,u,.592,z,3.281,.989,.102);
        box(teal,u,.318,z,3.28,.313,.121);
        box(yellow,u,.537,z,3.28,.061,.119);
        box(ink,u,1.043,z,3.278,.098,.13);
        box(ink,u,2.231,z,3.279,.346,.131);
        for(let i=0;i<3;i++){
          const a=(.821+1.591*i)*end;
          box(ink,a,1.582,z,.104,1.156,.114);
          if(i===2)continue;
          pane(a+.794*end,1.573,z,1.528,1.007,0,glass);
        }
        for(let i=0;i<3;i++){
          const x=end*(1.511+i*.696);
          soft(i===1?0x208387:0x23606f,x,.554,side*.869,.663,.135,.415,.061);
          soft(i===1?0x208387:0x23606f,x,.823,side*1.021,.665,.493,.108,.076,.104*side);
          box(dark,x,.351,side*.84,.163,.36,.216);
        }
      }
    }
    // Full window on the side facing the trees. Open platform side.
    box(ivory,0,.576,-1.128,1.601,.995,.108);
    box(teal,0,.318,-1.128,1.605,.318,.124);
    box(ink,0,2.234,-1.128,1.601,.345,.131);
    pane(0,1.562,-1.128,1.56,1.059,0,glass);
    box(yellow,0,.153,.996,1.61,.012,.258);
    for(const side of [-1,1])part({isleDoor:side},()=>{
      const x=.384*side;
      box(teal,x,.609,1.208,.765,1.019,.076);
      box(ink,x,2.19,1.208,.765,.249,.074);
      for(const a of [-1,1])box(teal,x+.333*a,1.58,1.208,.104,1.018,.072);
      pane(x,1.582,1.208,.567,.969,0,glass);
      box(yellow,x,.879,1.208,.767,.078,.084);
    });
    // End frames narrow in plan. A real opening at eye level lets riders
    // see the tracks through the windscreen; the motor housing sits below.
    for(const side of [-1,1])group(4.031*side,0,0,side*half,()=>{
      const frames=[[0,1.173],[.469,1.104],[.911,.823],[1.039,.647]];
      for(const [floor,roof] of [[.161,1.08],[2.134,2.708]]){
        const profile=frames.map(([z,w])=>[[-w,floor,z],[w,floor,z],[w-.089,roof,z],[-w+.089,roof,z]]);
        skin(s,profile,(_,i)=>floor>2?(i===2?ivory:ink):i===2?dark:teal);
      }
      for(let i=0;i<frames.length-1;i++){
        const [a,w]=frames[i],[b,v]=frames[i+1];
        for(const d of [-1,1]){
          const yaw=d*Math.atan2(b-a,w-v);
          pane((w+v-.112)*.5*d,1.602,(a+b)*.5,Math.hypot(w-v,b-a),1.069,yaw,glass);
          tube(ink,[(v-.07)*d,1.045,b],[(v-.047)*d,2.178,b],.045);
        }
      }
      pane(0,1.61,1.041,1.202,1.112,0,glass);
      box(dark,0,.857,.931,1.373,.412,.219);
      for(const d of [-1,1]){
        tube(ivory,[d*.517,.869,1.022],[d*.517,.869,1.086],.104);
        tube(yellow,[d*.517,.869,1.061],[d*.517,.869,1.091],.067);
      }
      crest(s,0,.67,1.07,.531);
    });
    for(const {id,name} of islandPlatforms)part({isleDestination:id},()=>{
      sign('往 '+name,0,2.497,1.187,2.084,.329,0,'#113341','#ffc747');
      for(const side of [-1,1])sign(name,side*3.922,2.33,0,1.464,.311,-side*half,'#113341','#ffc747');
    });
    for(const u of [-3.61,-2.97,2.97,3.61]){
      tube(dark,[u,.158,-.764],[u,.158,.764],.163);
      for(const side of [-1,1])tube(steel,[u,.158,.758*side],[u,.158,.816*side],.174);
    }
  });
  const {root,mount}=rig;
  rig.passenger=mount('passenger-eye',0,1.705,0);
  rig.door=mount('boarding',0,.15,1.207);
  for(const end of [-1,1])mount('cab-'+end,4.124*end,1.684,0).rotation.y=-end*half;
  rig.sync=ride=>{
    rig.setPose({x:ride.z,z:stationSite.track,yaw:0});
    for(const mesh of root.children){
      const {isleDoor,isleDestination}=mesh.userData;
      if(isleDoor)mesh.position.x=.753*isleDoor*ride.open;
      if(isleDestination)mesh.visible=isleDestination===ride.destination;
    }
    root.updateMatrixWorld(true);
  };
  return root;
}
