import {roomAsset} from './interior-plan.js';
// Interior dimensions are in their own frame. Only the entry vestibule
// belongs to a site on the plaza. The streaming layer owns the entire room.
import {measure,model} from '../shadow/model.mjs';

const ink=0x22363d,brass=0xe2b775;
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
const physics=roomAsset('./quantum-interior.js');
const art=roomAsset('./art-interior.js');
export function room(id){
  if(id==='museum')return museum().then(m=>m.create({stage,puppets,project}));
  if(id==='art-gallery')return art().then(m=>m.create({stage,puppets,project,heron}));
  if(id==='physics')return physics().then(m=>m.create());
  throw new Error('Unknown plaza interior '+id);
}
