// Reversible electric teaching shuttle. Both cabs belong to this one body.
// The axle centres, doors, boarding step, eyes and dispatch light move with it.
import {busLine as line} from './sites.js';
import {axles,vehicleRig} from './vehicle.js';
import {shuttleEnvelope,shuttlePose,shuttleStops} from '../shuttle.js?v=city-shuttle-1';
import {shell as windowKit} from './shell.js';
import {skin} from './transport-studio.js';

const dark=0x172e39,ink=0x112739,teal=0x008889,steel=0x9ab2b8,
  gold=0xf47f28,honey=0xffb52c,ivory=0xfff8e6,pale=0xdce8df,red=0xf03728;
const half=Math.PI/2;
const track=.847,hubRadius=.236;

function roundedFrame(y,x,z,q){
  const result=[];
  for(let n=0;n<4;n++){
    const a=n<2?1:-1,b=n===0||n===3?1:-1;
    for(let j=0;j<=3;j++){
      const t=(j/3+n)*half;
      result.push([a*(x-q)+q*Math.sin(t),y,b*(z-q)+q*Math.cos(t)]);
    }
  }
  return result;
}
function shell(s){
  const {box,soft,tube,part,pane}=s;
  // The two platforms share a low, uninterrupted floor and a rounded
  // roof cap. The grille sits flush with the roof between its edge rails.
  soft(dark,0,.239,0,1.224,2.539,.093,.176,half);
  soft(0x647781,0,.299,0,1.244,2.571,.028,.147,half);
  const roof=[
    [1.982,.646,1.236,.159],[2.088,.668,1.269,.171],
    [2.115,.687,1.29,.179],[2.166,.687,1.29,.179],
    [2.232,.665,1.266,.183],[2.295,.582,1.173,.201]
  ];
  skin(s,roof.map(row=>roundedFrame(...row)),i=>[ink,teal,honey,ivory,ivory][i]);
  soft(steel,0,2.301,0,.819,1.206,.026,.149,half);
  for(let i=-4;i<=4;i++)box(ink,0,2.317,i*.108,.667,.013,.055);
  for(const side of [-1,1]){
    const x=side*.597;
    box(ink,x,1.981,0,.084,.199,2.271);
    box(0x53d4d0,.671*side,2.044,0,.021,.041,2.238);
    box(0xfff1c2,side*.322,1.987,0,.103,.018,1.712);
    box(teal,side*.597,.276,0,.193,.066,1.012);
    box(honey,side*.625,.313,0,.155,.022,.934);
    for(let n=-2;n<=2;n++)box(ink,side*.642,.322,n*.161,.098,.004,.022);
    // Wheel arch radius leaves room for the steerable hubs at both ends.
    for(const sign of [-1,1]){
      const z=sign*track;
      box(ivory,x,.693,sign*.802,.071,.321,.67);
      box(teal,x,.594,sign*.802,.087,.11,.671);
      box(dark,x,.878,sign*.802,.083,.087,.673);
      box(ink,x,1.398,sign*.479,.071,1.011,.044);
      pane(x,1.411,sign*.804,.634,1.013,side*half,0x4faebb);
      for(let i=0;i<10;i++){
        const at=k=>[side*.605,hubRadius+.281*Math.sin(k*Math.PI/10),z+.283*Math.cos(k*Math.PI/10)];
        tube(ink,at(i),at(i+1),.034,.034,7);
      }
      for(const d of [-1,1]){
        box(ink,x,.412,z+d*.267,.058,.226,.087);
        box(steel,x,.409,z+d*.277,.069,.041,.061);
      }
      box(dark,x,1.137,sign*.459,.078,1.675,.042);
      tube(honey,[side*.528,.319,sign*.482],[side*.528,1.974,sign*.482],.022);
      // The shallow diagonal panel turns the window around the corner.
      box(ink,x,1.411,sign*1.119,.059,1.147,.047);
      s.glassFace(0x63bcc1,[x,.918,sign*1.118],[side*.528,.918,sign*1.238],
        [side*.528,1.896,sign*1.238],[x,1.896,sign*1.118]);
      for(const h of [.909,1.901])tube(ink,[x,h,sign*1.119],[side*.529,h,sign*1.235],.045);
      box(ivory,x,.76,sign*.813,.087,.115,.542);
      for(let j=-1;j<=1;j++){
        tube(teal,[side*.633,.754,sign*.813+j*.149],[side*.642,.754,sign*.813+j*.149],.035,.035,9);
      }
    }
    // Independent curb leaves. Each glass insert is a child of the same
    // moving frame as its door, so it leaves the sill clear when opened.
    for(const door of [-1,1])part({busLeaf:door,busSide:side},()=>{
      const a=.685*side,z=door*.226;
      box(ink,a,.55,z,.045,.433,.447);
      soft(teal,a+side*.016,.552,z,.406,.358,.022,.044,0,side*half);
      box(ink,a,1.865,z,.049,.133,.448);
      for(const edge of [-1,1])box(ink,a,1.14,z+edge*.21,.054,1.614,.027);
      box(gold,a,1.841,z,.052,.028,.438);
      box(honey,a,.759,z,.054,.053,.442);
      box(ivory,a,1.139,z,.033,.021,.398);
      box(honey,a-side*.022,.99,door*.056,.023,.36,.035);
      for(const u of [-1,1])box(ivory,a+side*.018,.548,z-u*.038,.011,.028,.158,u*door*.519);
    });
  }
}

function ends(s){
  const {soft,box,sign,pane,part,tube}=s;
  for(const side of [-1,1])s.group(0,0,0,side===1?0:Math.PI,()=>{
    // Each end has its own amber destination board. Lamps swap from a
    // horseshoe daytime light to a pair of red bars on a change of ends.
    soft(ink,0,.318,1.233,1.19,.227,.192,.092);
    soft(ivory,0,.596,1.214,1.246,.664,.21,.167);
    soft(teal,0,.363,1.284,1.08,.139,.1,.063);
    soft(dark,0,.732,1.307,1.158,.347,.06,.122);
    soft(steel,0,.515,1.323,.447,.143,.027,.033);
    sign('S  •  01',0,.516,1.339,.418,.121,0,'#fff7e2','#0c3248');
    box(ink,0,.937,1.238,1.092,.089,.103);
    pane(0,1.41,1.243,1.067,.976,0,0x49b7cd);
    soft(dark,0,1.98,1.207,1.164,.307,.147,.079);
    for(const i of [0,1,2])part({busDestination:i},()=>{
      sign('S  '+shuttleStops[i].name,0,1.982,1.285,1.026,.213,0,'#102c39','#ffde88');
    });
    for(const x of [-1,1]){
      box(ink,x*.536,1.416,1.238,.048,1.033,.071);
      tube(ivory,[x*.591,.82,1.192],[x*.591,2.089,1.192],.049);
      tube(ink,[x*.474,.657,1.343],[x*.291,.657,1.343],.011);
      for(const c of [-1,1])part({busHead:side*c},()=>{
        const color=c>0?0xfffee1:red;
        // The face follows the actual direction of travel in both lanes.
        soft(color,x*.382,.791,1.342,.236,.048,.014,.022);
        soft(color,x*.491,.72,1.342,.042,.156,.014,.016);
        if(c>0)soft(0x90ffff,x*.329,.663,1.342,.285,.028,.014,.012);
        else box(red,x*.337,.642,1.342,.21,.028,.014);
      });
      box(0xffae2c,x*.514,.478,1.313,.093,.038,.027);
    }
    for(let i=-3;i<=3;i++)box(i===0?honey:0x5adadb,i*.058,.74,1.34,.028,.028,.013,0,0,Math.PI/4);
    tube(dark,[-.404,1.028,1.276],[.27,1.082,1.276],.013);
    tube(dark,[.248,1.079,1.276],[.299,.96,1.276],.011);
  });
}

function cabin(s){
  const {group,soft,tube,box,ring,sign,part}=s;
  for(const side of [-1,1])group(0,0,0,side===1?0:Math.PI,()=>{
    // End benches free up the centre for boarding, with low rails beside
    // the seats and contrasting handholds at two heights.
    box(ink,0,.563,.903,.934,.442,.389);
    soft(0x163e50,0,.743,.898,1.127,.175,.454,.063);
    for(const i of [-1,1]){
      const x=i*.276;
      soft(i>0?teal:0x286086,x,.809,.856,.501,.139,.52,.064);
      soft(i>0?teal:0x286086,x,1.051,1.073,.498,.523,.124,.088,.092);
      soft(honey,x,1.29,1.101,.478,.071,.136,.027,.092);
      for(let j=-2;j<3;j++)box(0x83d8cd,x+j*.076,1.096,1.014,.012,.25,.009,.092);
      tube(steel,[i*.505,.755,.656],[i*.505,1.058,.656],.019);
      tube(honey,[i*.505,1.058,.656],[i*.505,1.058,1.063],.027);
    }
    // Below the lining of the roof at 1.98, so that it cuts no lettering.
    soft(ink,0,1.87,1.127,1.078,.236,.092,.037);
    for(const i of [0,1,2])part({busDestination:i},()=>{
      sign('往  '+shuttleStops[i].name,0,1.869,1.076,.883,.188,Math.PI,'#173742','#ffebad');
    });
    tube(honey,[.49,1.916,-1.062],[.49,1.916,1.062],.02);
    for(const z of [-.779,.779]){
      ring(honey,.49,1.832,z,.064,.012,0,half);
      box(ink,.49,1.91,z,.042,.072,.036);
    }
    box(pale,.612,1.209,.811,.025,.019,.575);
    box(ink,0,.32,.51,1.009,.011,.035);
    for(const i of [-1,0,1])box(i?honey:ivory,i*.146,.321,.511,.063,.013,.035);
  });
}

function fitWindows(root){
  for(const leaf of root.children){
    const {busSide, busLeaf}=leaf.userData;
    if(!busLeaf)continue;
    // Glazing has its own blended draw call. Keeping the pane below its
    // parent means neither release nor a change of stop can strand it.
    const parts=[],glass=windowKit(parts);
    glass.pane(busSide*.685,1.281,busLeaf*.226,.4,1.033,busSide*half,0x54c4d2);
    glass.finish();
    const [pane]=parts;
    pane.userData.localGeometry=true;
    leaf.add(pane);
  }
}

export function makeShuttle(){
  const start=shuttlePose(0,0);
  const home={x:start.u,y:start.y,z:start.v,yaw:start.body};
  const wheels=axles([-.536,.536],[-track,track],hubRadius,.071);
  for(const wheel of wheels){
    const tyre=wheel.draw;
    wheel.draw=s=>{
      tyre(s);
      const dir=Math.sign(wheel.x);
      s.box(pale,dir*.091,.034,0,.005,.102,.019);
      s.box(honey,dir*.091,-.044,0,.005,.062,.022);
      for(let i=0;i<6;i++){
        const a=i*Math.PI/3;
        s.tube(steel,[dir*.093,.061*Math.sin(a),.061*Math.cos(a)],[dir*.097,.061*Math.sin(a),.061*Math.cos(a)],.011,.011,6);
      }
    };
  }
  const rig=vehicleRig('teaching-shuttle',1,home,s=>{shell(s);ends(s);cabin(s);},
    wheels,[.288,1.478,.742],track*2);
  const {root,mount}=rig;
  fitWindows(root);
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
      const ratio=1-x*tan/track;
      knuckle.rotation.y=(steers?1:-1)*Math.atan(tan/ratio);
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
