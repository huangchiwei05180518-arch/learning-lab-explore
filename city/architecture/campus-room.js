import {roomAsset} from './interior-plan.js';
// Interior dimensions are in their own frame. Only the entry vestibule
// belongs to a site on the plaza. The streaming layer owns the entire room.
import {doors} from '../places.js?v=island-streets-1';
import {measure,model} from '../shadow/model.mjs';
import {studio} from './studio.js';

const ink=0x22363d,brass=0xe2b775;
function enclosure(s,{hall,tint,ink:label,half}){
  const b=s.box,wall=0xb0c8c7,floor=0x80989a;
  b(floor,0,.036,-4.65,10.6,.116,11.7);
  b(0xe8e4d5,0,4.68,-4.65,10.6,.16,11.7);
  b(wall,0,2.33,-10.45,10.6,4.66,.18);
  for(const side of [-1,1]){
    b(wall,5.24*side,2.33,-5.03,.22,4.66,10.84);
    b(ink,5.08*side,.2,-5.05,.12,.22,10.7);
    b(ink,side*2.78,4.53,-5.14,.26,.12,10.47);
    b(0xfff5d2,side*2.78,4.44,-5.14,.18,.065,10.47);
    for(let i=0;i<5;i++){
      const z=-1.19-2*i;
      b(0x607b82,side*5.02,2.3,z,.18,4.51,.14);
      b(0xffedca,side*4.91,2.36,z,.057,2.4,.065);
    }
    const edge=half+.22;
    b(wall,side*(5.28+edge)/2,2.33,.18,5.28-edge,4.66,.25);
    b(tint,side*edge,1.64,.044,.19,3.28,.48);
    b(ink,side*edge,1.64,.724,.16,3.28,1.18);
    b(brass,side*(edge-.148),.102,-1.54,.052,.015,4.1);
  }
  b(wall,0,3.92,.18,4.21,1.44,.24);
  b(tint,0,3.24,.018,3.75,.47,.49);
  s.sign('出口  ·  中央廣場',0,3.246,-.235,3.48,.41,Math.PI,label);
  b(0xc3e7dc,0,1.6,1.15,3.92,3.25,.13);
  b(0xf8e5b9,0,.33,1.061,3.82,.54,.1);
  s.sign(hall.room,0,3.98,-10.31,3.8,.59,0,label);
}
function bench(s){
  const b=s.box;
  s.soft(0xd7d8ca,0,.75,-5.2,3.98,.2,1.85,.068);
  for(const dx of [-1.5,1.5])b(ink,dx,.4,-5.2,.24,.73,1.2);
  b(0x187775,-1.25,1.15,-5.2,.75,.42,.52);
  b(0x274c52,1.3,1.52,-5.2,.11,1.38,1.7);
  b(0x0e2330,1.235,1.52,-5.2,.022,1.24,1.56);
  b(ink,1.3,.86,-5.2,.25,.17,.44);
  b(ink,0,2.05,-10.26,5.65,2.45,.12);
  b(0x436361,0,2.05,-10.185,5.43,2.22,.02);
  for(let j=-3;j<=3;j++)b(j%2?0x328b83:0x92c0bd,j*.71,2.05,-10.165,.028,2.11,.026);
  for(const y of [1.14,2.97])b(brass,0,y,-10.14,5.3,.075,.05);
  // Labels on the vertical fascia never obscure the slits or imply paths.
  for(const [x,name] of [[-1.25,'電子源'],[0,'狹縫'],[1.3,'偵測屏']])s.sign(name,x,.754,-4.268,.76,.166);
}
// The puppet and the projected silhouette use the same outline. The light,
// puppet and screen centres lie on one line; convert existing grid units to
// scene units once. The teaching model remains the source of magnification.
const lamp=[-1.253,1.99,-4.72],screen=[.95,1.99,-8.47];
const unit=Math.hypot(screen[0]-lamp[0],screen[2]-lamp[2])/model.screenDistance;
function heron(s,shadow){
  const dark=shadow?0x342135:0x6d2333,wing=shadow?dark:0xd67a37;
  s.oval(dark,-.08,.018,0,.265,.119,.038,0,0,-.2);
  // Paper is visible from both aisles. Preserve the cut outline even
  // with the shared, front-face-only architectural material.
  function paper(c,a,b,d){
    s.face(c,a,b,d);
    const reverse=([x,y,z])=>[x,y,-z];
    s.face(c,reverse(a),reverse(d),reverse(b));
  }
  paper(wing,[-.38,.318,.042],[-.229,-.03,.042],[.086,.044,.042]);
  paper(dark,[-.455,.053,.008],[-.165,-.064,.008],[-.13,.101,.008]);
  s.tube(dark,[.089,.043,0],[.211,.414,0],.074,.038);
  s.oval(dark,.238,.433,0,.083,.067,.048);
  paper(wing,[.29,.456,.007],[.29,.398,.007],[.522,.42,.007]);
  for(const x of [-.13,.004]){
    s.tube(dark,[x,-.042,0],[x-.024,-.49,0],.017);
    s.box(dark,x+.013,-.485,0,.105,.03,.027);
  }
}
export function stage(s,figures=true,folds=6){
  s.box(0x482439,0,1.99,-8.69,5.03,3.54,.28);
  s.box(0xffe2aa,0,1.99,-8.534,4.76,3.22,.064);
  for(const side of [-1,1]){
    for(let i=0;i<folds;i++)s.tube(i%2?0x994159:0x732944,[side*(2.59+i*.39),.11,-8.59],[side*(2.59+i*.39),4.55,-8.59],.251);
    s.box(brass,0,1.99+1.66*side,-8.51,4.99,.08,.11);
  }
  s.soft(0x62404a,0,.339,-6.54,4.99,.49,4.21,.093);
  const [x,y,z]=lamp;
  s.tube(brass,[x,.6,z],[screen[0],.6,screen[2]],.044);
  for(let i=0;i<=model.screenDistance;i++){
    const t=i/model.screenDistance;
    s.oval(brass,x+(screen[0]-x)*t,.637,z+(screen[2]-z)*t,.089,.031,.088);
  }
  s.tube(ink,[x,.614,z],lamp,.074);
  s.tube(0xb76438,[x-.09,y,z+.155],lamp,.134,.233);
  s.oval(0xffefb4,x,y,z,.179,.179,.179);
  if(figures)puppets(s);
}
export function puppets(s){
  const y=lamp[1];
  for(const shadow of [true,false]){
    s.part({silhouette:shadow?'image':'puppet',localGeometry:true},()=>{
      heron(s,shadow);
      if(!shadow)s.tube(brass,[-.11,-.503,0],[-.11,(.61-y)/unit,0],.023);
    });
  }
}
export function project(group,distance=3,dx=0,dz=0){
  const {shadowHeight}=measure(distance);
  for(const mesh of group.children){
    const kind=mesh.userData.silhouette;
    if(!kind)continue;
    const image=kind==='image',t=image?1:distance/model.screenDistance;
    const scale=image?unit*shadowHeight:unit;
    mesh.position.set(dx+lamp[0]+t*(screen[0]-lamp[0]),lamp[1],dz+lamp[2]+t*(screen[2]-lamp[2]));
    if(dx&&!image)mesh.rotation.y=Math.atan2(lamp[0]-screen[0],lamp[2]-screen[2]);
    mesh.scale.set(scale,scale,image?.025:unit);
    mesh.updateMatrixWorld(true);
  }
}

const museum=roomAsset('./museum-interior.js');
const art=roomAsset('./art-interior.js');
export function room(id){
  if(id==='museum')return museum().then(m=>m.create({stage,puppets,project}));
  if(id==='art-gallery')return art().then(m=>m.create({stage,puppets,project,heron}));
  const door=doors.find(d=>d.id===id),x=door.hall.x;
  return {
    *build(list){
      const s=studio(list);
      s.group(x,0,0,0,()=>{
        enclosure(s,door);
        bench(s);
      });
      s.finish();
      yield;
    }
  };
}
