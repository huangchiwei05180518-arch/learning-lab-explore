// Original island ferry. It remains one rigid body throughout the flight.
// The landing pads, alignment marks, radiators and ladder are 3D parts,
// batched with the same vertex-colour writer as the space centre.
import * as T from '../../vendor/three.module.js';
import {studio} from '../architecture/studio.js';
import {disposeBlock,duringBuild} from '../architecture/resources.js';
import {smooth} from './lunar-course.js';
import {PAD_X,PAD_Z} from './lunar-ground.js';

const gold=0xe9a438,foil=0xf8c268,copper=0xab5929,bright=0xfaf4df,
  shell=0xdce6ec,alloy=0x899ba9,shadow=0x43536b,dark=0x122437,
  teal=0x42baa9,orange=0xed6325,blue=0x164a70;
const pi=Math.PI,half=pi/2;
const V=T.Vector3,Q=T.Quaternion;
function ferry(){
  const parts=[],s=studio(parts),{box,tube,oval,ring,group,soft}=s;
  const can=(color,y,h,r,end=r,sides=24)=>tube(color,[0,y,0],[0,y+h,0],r,end,sides);
  // Stepped octagonal equipment deck and the insulated underside.
  can(shadow,.44,.48,.54,.27);
  can(alloy,.43,.065,.578,.57);
  can(dark,.427,.012,.515);
  can(copper,.83,.26,1.26,1.84,8);
  can(gold,1.085,.91,1.847,1.66,8);
  can(shadow,1.974,.097,1.681,1.705,8);
  can(foil,2.056,.104,1.691,1.44,8);
  for(let i=0;i<8;i++)group(0,0,0,(i+.5)*pi/4,()=>{
    box(i%2?foil:gold,0,1.55,1.628,1.285,.831,.039,-.193);
    for(const x of [-.59,-.305,0,.305,.59])box(i%2?gold:copper,x,1.55,1.656,.021,.833,.018,-.19);
    for(const h of [-.284,.1,.29])box(foil,0,1.55+h,1.667-.19*h,1.22,.028,.022);
    if(i%2){
      box(copper,0,1.55,1.68,.63,.52,.055,-.178);
      box(dark,0,1.55,1.72,.556,.445,.055,-.178);
      for(let j=-2;j<=2;j++)box(alloy,0,1.55+j*.079,1.756-j*.015,.475,.03,.024);
    }
  });
  // Four independent feet with broad pads, angled braces and visible joints.
  for(let i=0;i<4;i++)group(0,0,0,pi/4+i*half,()=>{
    const link=(c,a,b,r)=>tube(c,a,b,r,r,9);
    const shoe=[0,.16,2.83];
    tube(foil,[0,.018,2.83],shoe,.384,.257,14);
    tube(copper,[0,.01,2.83],[0,.062,2.83],.393,.4,14);
    link(shadow,[0,1.92,1.49],shoe,.112);
    link(bright,[0,1.91,1.49],[0,.71,2.411],.083);
    link(gold,[0,.58,2.51],shoe,.125);
    for(const x of [-1,1]){
      link(foil,[x*.876,1.2,1.41],[0,.437,2.62],.052);
      link(alloy,[x*.865,1.14,1.43],[0,1.45,1.88],.044);
    }
    oval(orange,0,.435,2.62,.157,.155,.158);
    box(shadow,0,1.785,1.634,.36,.46,.184);
    box(bright,0,1.87,1.73,.295,.11,.02);
    // Corner pods carry the rendezvous markings.
    box(alloy,0,2.207,1.456,.46,.394,.428);
    box(teal,0,2.254,1.675,.35,.127,.03);
    for(const x of [-.12,.12])tube(dark,[x,2.18,1.64],[x,2.18,1.888],.062,.102);
  });
  // The pressure cabin, forward hatch and two wrapping portholes.
  can(alloy,2.15,.215,1.028,1.14);
  can(bright,2.36,1.076,1.207,1.245,16);
  can(shell,3.423,.698,1.261,.874,16);
  can(orange,3.294,.126,1.258,1.275,16);
  can(shadow,4.093,.093,.912,.86,16);
  can(shell,4.174,.238,.808,.549,16);
  can(dark,4.38,.17,.515);
  can(alloy,4.545,.073,.599);
  can(dark,4.613,.012,.442);
  ring(gold,0,4.632,0,.521,.04,half);
  soft(shadow,0,2.906,1.201,.962,1.25,.194,.148);
  soft(bright,0,2.897,1.315,.813,1.121,.101,.13);
  soft(dark,0,3.078,1.377,.543,.392,.032,.09);
  soft(blue,0,3.094,1.401,.44,.283,.026,.057);
  box(teal,0,2.646,1.38,.567,.064,.028);
  box(shadow,.238,2.523,1.387,.138,.047,.027);
  for(const e of [-1,1]){
    group(0,0,0,.768*e,()=>{
      soft(alloy,0,3.654,1.147,.868,.736,.115,.149,-.437);
      soft(dark,0,3.667,1.208,.784,.654,.087,.121,-.437);
      soft(blue,0,3.67,1.26,.691,.53,.052,.093,-.437);
      box(0x76c9e3,0,3.79,1.234,.608,.044,.03,-.437);
      box(orange,.247,2.995,1.153,.102,.415,.092);
    });
    group(0,0,0,1.524*e,()=>{
      box(shadow,0,2.901,1.218,.846,1.056,.426);
      box(shell,0,2.9,1.442,.788,.986,.04);
      for(let i=0;i<6;i++)box(alloy,0,2.597+.127*i,1.491,.696,.071,.026);
      tube(alloy,[0,3.44,1.313],[0,4.546,1.313],.031);
      oval(orange,0,4.584,1.313,.056,.104,.056);
    });
  }
  // Folded-cell wings. Keep their silhouette clear of the foot pads.
  for(const e of [-1,1]){
    tube(shadow,[e*1.19,2.76,-.62],[e*3.333,2.76,-.62],.057);
    box(alloy,e*2.556,2.852,-.65,1.981,1.092,.053,-.12);
    for(let i=0;i<6;i++)for(let j=-1;j<=1;j++){
      box(i%2?blue:0x163764,e*(1.765+i*.318),2.85+j*.346,-.604-j*.043,.299,.328,.025,-.12);
    }
  }
  // Dished radio aerial with feed and spider.
  tube(alloy,[-.563,3.958,-.462],[-1.178,4.89,-.439],.049);
  group(-1.157,4.855,-.439,-.48,()=>{
    tube(shell,[0,0,0],[0,.159,.305],.14,.553,21);
    tube(alloy,[0,.16,.306],[0,.172,.33],.557,.552,21);
    for(const x of [-.411,.411])tube(bright,[x,.151,.315],[0,.312,.69],.019);
    tube(gold,[0,.296,.627],[0,.366,.777],.06);
  });
  // Access platform and sloped ladder.
  box(alloy,0,2.236,1.664,.949,.067,.854);
  for(const e of [-1,1]){
    tube(bright,[e*.384,2.307,1.928],[e*.384,.293,2.573],.042);
    tube(bright,[e*.384,2.29,1.927],[e*.452,2.763,1.575],.031);
  }
  for(let j=0;j<9;j++)box(j===8?orange:bright,0,2.18-.222*j,1.981+.071*j,.79,.059,.12);
  s.finish();
  const group3d=new T.Group();group3d.add(...parts);
  return group3d;
}

export function lander(){
  const meter={peak:0,bytes:0};
  const rig=duringBuild(meter,ferry);
  const center=new V(0,2.45,0),offset=new V(),point=new V(),down=new V(),
    flight=new Q(),land=new Q(),turn=new T.Euler();
  const yaw=new Q().setFromAxisAngle(new V(0,1,0),.405);
  function position(v,automatic,frame,fov,aspect){
    const {t}=v;
    const take=smooth(1,6,t),arrive=smooth(52,65,t);
    const span=Math.tan(fov*pi/360);
    const d=Math.max(8.417/span,6.202/(aspect*span));
    const rise=smooth(48.5,53,t)*(1-smooth(56,59,t));
    const cx=(.14*Math.sin(.15*t)*(1-rise)-.384*rise)*span*aspect;
    const lower=Math.min(.237,.14/aspect)*(1-smooth(31,35,t));
    point.set(cx*d,(-.04-lower-1.46*(1-take))*d*span,-d);
    point.applyQuaternion(automatic);
    turn.set(-.17+.162*Math.sin(.18*t),.5+.74*Math.sin(t*.141),-.184+.185*Math.cos(.139*t),'YXZ');
    flight.copy(automatic).multiply(land.setFromEuler(turn));
    // The lunar tangent frame is world-space. Panning the camera never
    // repositions the vehicle, the terrain or the radio antenna.
    const eye=Math.min(3.05,v.height*1000);
    down.set(PAD_X,2.45-eye,PAD_Z).applyQuaternion(frame);
    land.copy(frame).multiply(yaw);
    rig.quaternion.copy(flight).slerp(land,arrive);
    offset.copy(center).applyQuaternion(rig.quaternion);
    rig.position.copy(point).lerp(down,arrive).sub(offset);
    rig.visible=t>.56;
  }
  return {rig,peak:meter.peak,position,dispose(){disposeBlock(rig);}};
}
