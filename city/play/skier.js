import * as T from '../../vendor/three.module.js';
import {figures} from './figure.js';
import {clamp,ease} from './downhill.js';
import {paint} from './approach-coast.js';

const ink=0x102940,navy=0x19456a,white=0xfffaea,teal=0x11bcae,red=0xf14324,amber=0xffad20;
const add=([x,y,z],u,v,w)=>[x+u,y+v,z+w];
const sides=[-1,1];
function draw(p,s){
  const {oval,tube}=p;
  const sphere=(c,at,r)=>oval(c,...at,r,r,r);
  const wedge=s.brake?ease((s.total-s.brake.along)*1.25+.15):0;
  const speed=ease(s.v/3),tuck=s.low?speed:0;
  const edge=s.edge,lean=.43*edge,load=Math.abs(edge);
  const heave=.016*speed*Math.sin(s.d*2.93);
  const hip=[.21*edge,.932-.097*speed-.08*load-.114*tuck+heave,.103+.063*speed];
  const tilt=.16+.22*speed+.52*tuck-.16*wedge;
  const up=t=>[hip[0]+t*Math.cos(tilt)*Math.sin(lean),
    hip[1]+t*Math.cos(tilt)*Math.cos(lean),hip[2]-t*Math.sin(tilt)];
  const coat=up(.262),shoulders=up(.44),head=add(up(.625),0,.026,-.029);
  oval(ink,...hip,.209,.154,.173);
  oval(red,...coat,.258,.36,.176,-tilt,0,-lean);
  oval(amber,...up(.355),.275,.14,.181,-tilt,0,-lean);
  oval(red,...up(.428),.268,.132,.164,-tilt,0,-lean);
  oval(ink,...up(.507),.158,.112,.142,-tilt,0,-lean);
  oval(white,...head,.157,.181,.172,-tilt*.4);
  oval(navy,...add(head,0,-.008,-.006),.168,.088,.181);
  oval(teal,...add(head,0,-.012,-.117),.151,.081,.089);
  oval(amber,...add(head,0,.057,0),.044,.133,.168,-.25);
  for(const a of sides){
    const ankle=[a*(.209+wedge*.122),.158,-a*.107*edge];
    const thigh=add(hip,a*.11,0,0);
    // Two equal links. Keep the feet on the boards through the turn.
    const half=thigh.map((q,i)=>(q-ankle[i])/2);
    const span=Math.hypot(...half);
    const dot=half[2]/span;
    const bend=Math.sqrt(Math.max(0,.451**2-span**2)/(1-dot*dot));
    const knee=ankle.map((q,i)=>q+half[i]+bend*(half[i]/span*dot-(i===2?1:0)));
    tube(ink,thigh,knee,.103);sphere(ink,knee,.104);
    tube(navy,knee,ankle,.086);
    const shoulder=add(shoulders,.209*a,-.209*a*lean,0);
    const elbow=add(shoulder,a*(.138-.09*tuck),-.24+.05*tuck,.03-.107*tuck);
    const glove=add(elbow,.038*a,-.04-.052*speed,-.242);
    tube(red,shoulder,elbow,.089);sphere(red,shoulder,.089);
    sphere(red,elbow,.089);tube(amber,elbow,glove,.076);
    sphere(ink,glove,.082);
    const spread=.24+.28*tuck;
    const tip=add(glove,a*.126,.055-glove[1],Math.sqrt(Math.max(.09,1.38-(glove[1]-.055)**2))+spread*.24);
    tube(ink,add(glove,-a*.011,.112,-.05),tip,.014);
    tube(white,glove,glove.map((v,i)=>v+.38*(tip[i]-v)),.016);
    oval(ink,...add(tip,0,.044,-.041),.059,.013,.059,-.58);
    const side=a*wedge*.285;
    oval(white,...ankle,.097,.138,.164,.08,side);
    oval(ink,...add(ankle,0,-.031,-.072),.095,.078,.177,0,side);
    const front=[ankle[0]-Math.sin(side)*.792,.059,ankle[2]-Math.cos(side)*.792];
    oval(navy,ankle[0],.049,ankle[2],.083,.034,.927,0,side);
    oval(teal,ankle[0],.078,ankle[2],.074,.016,.819,0,side);
    oval(amber,...front,.083,.026,.155,.29,side);
  }
}

function grooves(root,p){
  // One pair of ribbons, updated as each new length of snow is crossed.
  const g=new T.BufferGeometry(),step=.12,capacity=Math.ceil((p.length+10)/step);
  const attr=new T.BufferAttribute(new Float32Array(capacity*4*3),3).setUsage(T.DynamicDrawUsage);
  const index=[];
  for(let i=4;i<capacity*4;i+=4)for(const j of [i,i+2])index.push(j-4,j-3,j,j,j-3,j+1);
  g.setIndex(index);g.setAttribute('position',attr);
  // The CPU renderer consumes the full index. Keep unused indices
  // degenerate rather than joining the last visible quad to the origin.
  g.index.array.fill(0);g.index.setUsage(T.DynamicDrawUsage);
  const mesh=new T.Mesh(g,new T.MeshBasicMaterial({color:0x9abed4,side:T.DoubleSide}));
  mesh.frustumCulled=false;
  root.add(mesh);
  let last=-1;
  return s=>{
    const next=Math.min(capacity-1,Math.floor(s.d/step));
    if(next===last)return;
    if(next<last){g.index.array.fill(0,next*12);last=-1;}
    for(let i=last+1;i<=next;i++){
      const d=i*step,y=p.height(d)+.02;
      const x=s.x+(d-s.d)*Math.tan(s.yaw);
      const w=s.brake?.325:.208;
      for(let j=0;j<4;j++)attr.setXYZ(i*4+j,x+(j<2?-w:w)+(j%2-.5)*.054,y,-d);
    }
    for(let n=Math.max(0,last*12);n<next*12;n++)g.index.array[n]=index[n];
    g.index.needsUpdate=true;
    g.setDrawRange(0,next*12);attr.needsUpdate=true;last=next;
  };
}
function drift(parent,s){
  const jet=paint(parent);
  for(let j=0;j<14;j++){
    const a=j*Math.PI*2/14;
    jet.quad(jet.v(0,0,0,0x507497),jet.v(.5*Math.cos(a),0,.87*Math.sin(a),0xadcbdb),
      jet.v(.5*Math.cos(a+.449),0,.87*Math.sin(a+.449),0xadcbdb));
  }
  const shade=jet.done();
  shade.position.set(.095,.027,.16);
  const snow=new T.IcosahedronGeometry(1,0),frost=new T.MeshBasicMaterial({color:0xffffff});
  const spray=Array.from({length:22},()=>{
    const m=new T.Mesh(snow,frost);
    parent.add(m);
    return m;
  });
  return ()=>{
    const force=clamp(Math.abs(s.edge)+Number(!!s.brake))*ease(s.v/3);
    spray.forEach((m,i)=>{
      const phase=(i*.618+s.time*2.54)%1,a=i%2?1:-1;
      m.visible=force>.06;
      m.scale.setScalar(.026*force*(2-phase));
      m.position.set(a*(.21+phase*(.265+i*.019)),.04+force*(1.41+i*.079)*phase*(1-phase),.28+phase*(.92+i*.036));
    });
  };
}
export function skier(root,p,s,gpu,night){
  const frame=new T.Group(),model=figures(gpu,pen=>draw(pen,s));
  root.add(frame);frame.add(model.root);
  if(night&&gpu){
    // The skier's equipment has its own material. Keep reflective cloth
    // legible after dark without adding lights to the island.
    const fabrics=new Set(model.root.children.map(m=>m.material));
    for(const coat of fabrics)coat.color.multiplyScalar(1.84);
  }
  const wind=drift(frame,s),trail=grooves(root,p);
  return {extra:model.extra,release:model.release,update(){
    frame.position.set(s.x,p.height(s.d)+.01,-s.d);
    frame.rotation.set(-p.angle(s.d),-s.yaw,0,'XYZ');
    model.frame();wind();trail(s);
  }};
}
