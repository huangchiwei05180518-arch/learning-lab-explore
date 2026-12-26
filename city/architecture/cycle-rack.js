import {Group} from '../../vendor/three.module.js';
import {studio} from './studio.js';
import {harbour} from './sites.js';
import {rack,wheel as circumference} from './cycle-plan.js';
import {shoreMarkHeight} from '../shore-route.js?v=city-shore-route-1';

// One bike. The wheel, steering fork, pedal and crank transforms on the
// actual parked model are also the moving parts when the visitor rides.
const ink=0x132b37,tyre=0x192736,silver=0xb8d1c7,pearl=0xfff6da,
  frame=0xf74c27,amber=0xffba4b,teal=0x127d79;
const pi=Math.PI;
export const crankX=-.092,crankY=.319,arm=.165,axle=.532,radius=circumference/(2*pi);
function part(parent,draw,x=0,y=0,z=0){
  const pieces=[],s=studio(pieces);
  draw(s);s.finish();
  const group=new Group();
  for(const mesh of pieces){mesh.userData.localGeometry=true;group.add(mesh);}
  group.position.set(x,y,z);
  parent.add(group);
  return group;
}
function wheel({ring,tube}){
  ring(tyre,0,0,0,radius-.027,.027);
  ring(amber,0,0,0,radius-.042,.014);
  ring(ink,0,0,0,radius-.059,.014);
  tube(ink,[0,0,-.065],[0,0,.065],.037);
  for(let i=0;i<12;i++){
    const a=i*pi/6;
    tube(silver,[0,0,i%2?.037:-.037],[.284*Math.cos(a),.284*Math.sin(a),0],.005,.005,5);
  }
  tube(pearl,[.137,0,0],[.216,0,0],.016);
}
function bicycle(){
  const body=new Group();
  body.name='pier-cycle';body.userData.architecture='vehicle';
  const hub=[crankX,crankY,0],saddle=[-.212,.949,0],head=[.37,.848,0];
  part(body,({tube,oval,box,ring})=>{
    tube(ink,hub,saddle,.023);tube(frame,hub,[-.186,.824,0],.035);
    tube(frame,[-.18,.797,0],head,.024);
    tube(frame,hub,[.415,.723,0],.042);
    tube(pearl,[.245,.588,0],[.368,.686,0],.044);
    tube(ink,[.421,.704,0],[.342,.949,0],.039);
    tube(amber,[.39,.816,0],[.402,.776,0],.041);
    for(const side of [-1,1]){
      const p=[-axle,radius,side*.066];
      tube(frame,p,[-.182,.787,side*.014],.017);
      tube(frame,p,[crankX,crankY,side*.053],.02);
      tube(ink,p,[-.59,.462,side*.044],.011);
    }
    // A bottle in the frame triangle and a small tail light.
    tube(teal,[-.058,.52,0],[-.098,.716,0],.044);
    tube(pearl,[-.098,.714,0],[-.102,.74,0],.031);
    oval(ink,-.21,.948,0,.153,.041,.077);
    oval(0x7b4230,-.259,.97,0,.115,.023,.092);
    box(0xed392b,-.309,.884,0,.041,.047,.111);
    tube(ink,[crankX,crankY,-.111],[crankX,crankY,.111],.027);
    ring(ink,crankX,crankY,.081,.067,.012);
    tube(ink,[-axle,radius,.073],[crankX,crankY,.073],.006);
  });
  const fork=part(body,({tube,oval})=>{
    for(const side of [-1,1]){
      tube(frame,[0,0,side*.067],[-.129,.404,side*.044],.024);
      tube(ink,[-.141,.66,0],[-.089,.667,side*.228],.019);
      tube(ink,[-.09,.667,side*.214],[-.162,.658,side*.298],.024);
      tube(silver,[-.099,.641,side*.214],[-.093,.6,side*.278],.009);
    }
    tube(ink,[-.134,.399,0],[-.177,.647,0],.022);
    tube(ink,[-.175,.644,0],[-.097,.662,0],.021);
    oval(silver,-.038,.625,0,.048,.05,.05);
    oval(pearl,-.005,.625,0,.024,.04,.04);
  },axle,radius);
  const front=part(fork,wheel),back=part(body,wheel,-axle,radius);
  const crank=part(body,({tube})=>{
    for(const k of [-1,1])tube(silver,[0,0,k*.096],[arm*k,0,k*.096],.015);
  },crankX,crankY);
  const pedals=[-1,1].map(k=>part(crank,({box})=>box(ink,0,0,0,.093,.034,.104),arm*k,0,k*.14));
  const cog=part(body,({tube})=>tube(silver,[0,0,0],[0,0,.023],.066),-axle,radius,.061);
  const chain=[1,-1].map(()=>part(body,({box})=>box(ink,0,0,0,1,.012,.011)));
  body.userData.drive=(distance,angle,steering,ratio)=>{
    front.rotation.z=back.rotation.z=-distance/radius;
    fork.rotation.y=-steering;
    crank.rotation.z=-angle;
    for(const p of pedals)p.rotation.z=angle;
    cog.scale.x=cog.scale.y=1/ratio;
    chain.forEach((piece,i)=>{
      const k=i?1:-1,ax=radius+k*.068/ratio,bx=crankY+k*.068,len=crankX+axle;
      piece.position.set((crankX-axle)/2,(ax+bx)/2,.079);
      piece.rotation.z=Math.atan2(bx-ax,len);
      piece.scale.x=Math.hypot(bx-ax,len);
    });
  };
  body.userData.park=()=>{
    body.position.set(rack.x,shoreMarkHeight(...harbour.world(rack.x,rack.z))+.037,rack.z);
    body.rotation.set(.052,pi-.49,0,'YXZ');
    body.userData.drive(0,0,0,1);body.updateMatrixWorld(true);
  };
  body.userData.park();
  return body;
}
export function cycleRack(list){
  const family=bicycle(),{x,y,z}=family.position;
  const s=studio(list);
  s.box(0x69837d,x,y-.054,z+.23,2.06,.098,1.27);
  for(const dz of [.26,.84]){
    const c=z+dz,h=y+.69;
    for(const dx of [-.44,.44]){
      s.tube(teal,[x+dx,y-.013,c],[x+dx,h,c],.035);
      s.tube(amber,[x+dx,h-.11,c],[x+dx,h-.036,c],.038);
    }
    s.tube(teal,[x-.44,h,c],[x+.44,h,c],.038);
  }
  s.finish();
  list.push(family);
}
