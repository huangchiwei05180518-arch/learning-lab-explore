// Reversible electric teaching shuttle. Both cabs belong to this one body.
// The axle centres, doors, boarding step, eyes and dispatch light move with it.
import {busLine as line} from './sites.js';
import {axles,vehicleRig} from './vehicle.js';
import {shuttleEnvelope,shuttlePose,shuttleStops} from '../shuttle.js?v=city-shuttle-1';
import {skin} from './transport-studio.js';

const dark=0x172e39,ink=0x15313d,teal=0x0c6068,steel=0x81989d,
  gold=0xe39a2c,honey=0xf6bc42,ivory=0xf5f0de,pale=0xdce8df,red=0xdb4332;
const half=Math.PI/2;

function shell(s){
  const {box,soft,tube,part,pane}=s;
  // Shallow radiused roof over a light liner and a recessed ventilation unit.
  soft(dark,0,.254,0,1.221,2.555,.108,.177,half);
  soft(0x596864,0,.301,0,1.239,2.503,.025,.184,half);
  const roof=[[2.105,.642,1.236],[2.179,.686,1.267],[2.253,.641,1.21],[2.291,.561,1.123]];
  skin(s,roof.map(([y,x,z])=>{
    const q=.114;
    return [[x-q,y,z],[x,y,z-q],[x,y,-z+q],[x-q,y,-z],
      [-x+q,y,-z],[-x,y,-z+q],[-x,y,z-q],[-x+q,y,z]];
  }),i=>i===0?teal:ivory);
  soft(teal,0,2.304,-.262,.926,1.149,.046,.108,half);
  for(let i=-3;i<=3;i++)box(steel,0,2.329,-.229+i*.116,.834,.003,.037);
  for(const side of [-1,1]){
    const x=side*.625;
    box(dark,x,2.031,0,.107,.169,2.342);
    box(honey,side*.673,2.084,0,.034,.038,2.247);
    box(0xfff5cb,side*.32,2.093,0,.108,.022,1.779);
    box(teal,side*.59,.287,0,.191,.077,.927);
    box(honey,side*.632,.317,0,.114,.019,.941);
    for(const z of [-.81,.81]){
      const sign=Math.sign(z);
      box(gold,x,.712,z,.073,.458,.703);
      box(teal,x,.544,z,.104,.091,.722);
      box(ink,x,.938,z,.086,.087,.771);
      pane(x,1.481,z,.706,1.006,side*half);
      tube(ink,[x,.861,sign*1.16],[x,2.113,sign*1.125],.064);
      for(let i=0;i<8;i++){
        const at=k=>[side*.632,.235+.274*Math.sin(k*Math.PI/8),z+.276*Math.cos(k*Math.PI/8)];
        tube(dark,at(i),at(i+1),.032,.032,7);
      }
      box(ink,x,1.156,sign*.457,.073,1.678,.042);
      tube(honey,[side*.515,.315,sign*.475],[side*.514,2.086,sign*.475],.023);
    }
    // Two leaves on each side. The side of the pavement depends on the stop.
    for(const door of [-1,1])part({busLeaf:door,busSide:side},()=>{
      const a=.676*side,z=door*.226;
      box(ink,a,.621,z,.051,.595,.446);
      soft(gold,a+side*.02,.599,z,.416,.432,.026,.045,0,side*half);
      box(ink,a,1.884,z,.051,.178,.444);
      box(honey,a-side*.016,1.008,z,.033,.039,.418);
      box(ivory,a+side*.024,1.004,z,.017,.026,.391);
      for(const edge of [-1,1])box(steel,a,1.142,z+edge*.209,.054,1.641,.022);
      box(honey,a,1.914,z,.073,.063,.443);
    });
  }
}

function ends(s){
  const {soft,box,sign,pane,part,tube}=s;
  for(const side of [-1,1])s.group(0,0,0,side===1?0:Math.PI,()=>{
    soft(ink,0,.338,1.245,1.213,.237,.19,.096);
    soft(gold,0,.655,1.192,1.251,.658,.247,.169);
    soft(dark,0,.656,1.311,1.138,.295,.054,.118);
    soft(teal,0,.929,1.225,1.227,.181,.215,.087);
    soft(dark,0,1.041,1.217,1.166,.091,.132,.022);
    pane(0,1.468,1.235,1.112,.859,0,0x8dabb3,-.082);
    box(dark,0,1.99,1.15,1.203,.294,.126);
    for(const i of [0,1,2])part({busDestination:i},()=>{
      sign('S  '+shuttleStops[i].name,0,1.988,1.219,1.023,.205,0,'#102c39','#ffde88');
    });
    for(const x of [-.471,.471]){
      tube(ink,[x*.74,.306,1.316],[x,.312,1.316],.035);
      for(const c of [-1,1])part({busHead:side*c},()=>{
        soft(c>0?0xfffacb:red,x,.692,1.339,.147,.089,.022,.03);
        box(c>0?0xffe3ab:red,x*.956,.572,1.34,.177,.027,.019);
      });
    }
    box(steel,0,.665,1.34,.528,.178,.014);
    sign('S  •  01',0,.671,1.351,.412,.12,0,'#f7f0d9','#133544');
    tube(ink,[-.434,1.096,1.288],[.27,1.146,1.288],.014);
    tube(ink,[-.225,1.128,1.29],[.241,1.044,1.29],.012);
  });
}

function cabin(s){
  const {group,soft,tube,box,ring,sign,part}=s;
  for(const side of [-1,1])group(0,0,0,side>0?0:Math.PI,()=>{
    box(dark,0,.957,1.069,1.089,.081,.223);
    soft(teal,.283,1.056,1.089,.393,.196,.086,.039,.098);
    sign('S  •  01',.282,1.059,1.039,.328,.121,Math.PI,'#0f3041','#a6ffcf');
    tube(ink,[.311,.931,1.083],[.311,1.149,.962],.036);
    ring(ink,.311,1.165,.951,.12,.018,-.717);
    tube(ink,[.186,1.165,.951],[.436,1.165,.951],.015);
    for(const x of [-.28,.28]){
      box(ink,x,.539,.77,.236,.47,.325);
      soft(x<0?teal:0x334e60,x,.788,.76,.451,.134,.393,.055);
      soft(x<0?teal:0x334e60,x,.921,x<0?.943:.564,.457,.597,.111,.088,x<0?-.08:.08);
      if(x<0)soft(honey,x,1.197,.963,.414,.068,.099,.028);
    }
    soft(ink,0,1.982,1.089,1.05,.291,.072,.049);
    for(const i of [0,1,2])part({busDestination:i},()=>{
      sign('往  '+shuttleStops[i].name,0,1.974,1.039,.891,.2,Math.PI,'#173742','#ffebad');
    });
    tube(honey,[.501,1.949,-1.032],[.501,1.949,1.032],.022);
    for(const z of [-.802,.802])ring(honey,.501,1.877,z,.068,.012,0,half);
    // Two strips cross the clear glazing without hiding the street at eye level.
    box(pale,.612,1.219,.81,.023,.019,.615);
  });
}

export function makeShuttle(){
  const start=shuttlePose(0,0);
  const home={x:start.u,y:start.y,z:start.v,yaw:start.body};
  const wheels=axles([-.521,.521],[-.805,.805],.225,.069);
  for(const wheel of wheels){
    const tyre=wheel.draw;
    wheel.draw=s=>{
      tyre(s);
      const dir=Math.sign(wheel.x);
      s.box(pale,dir*.091,.034,0,.005,.102,.019);
      s.box(honey,dir*.091,-.044,0,.005,.062,.022);
    };
  }
  const rig=vehicleRig('teaching-shuttle',1,home,s=>{shell(s);ends(s);cabin(s);},
    wheels,[.288,1.478,.742],1.61);
  const {root,mount}=rig;
  rig.beacon.scale.setScalar(.63);rig.beacon.position.set(0,2.112,1.081);
  rig.siren.position.set(0,.642,1.052);
  rig.reverse=mount('reverse-seat',-.288,1.478,-.742);
  rig.passenger=mount('passenger-eye',0,1.529,0);
  rig.envelope=shuttleEnvelope;
  for(const side of [-1,1])mount('side-door-'+side,.685*side,shuttleEnvelope.floor,0);
  mount('manifest',0,1.973,1.093);
  // Steering at the rear is opposed on a short two-way shuttle. The sign
  // of wheel travel reverses at the plaza while the body stays put.
  rig.sync=shuttle=>{
    const {pose,platform,open,destination}=shuttle;
    const direction=Math.cos(pose.yaw-line.heading-pose.body)<0?1:-1;
    const curb=platform===1?-1:1;
    rig.setPose({x:pose.u,z:pose.v,yaw:pose.body,y:pose.y});
    const tan=Math.tan(pose.steer)*(pose.leg===0?1:-1);
    for(const {knuckle,hub,radius,x,steers} of rig.hubs){
      const track=1-x*tan/.805;
      knuckle.rotation.y=(steers?1:-1)*Math.atan(tan/track);
      hub.rotation.x=pose.travel/radius;
    }
    for(const mesh of root.children){
      const {busLeaf,busSide,busDestination,busHead}=mesh.userData;
      if(busLeaf)mesh.position.z=busLeaf*(busSide===curb?.454*open:0);
      if(busDestination!==undefined)mesh.visible=busDestination===destination;
      if(busHead)mesh.visible=busHead===direction;
    }
  };
  return root;
}
