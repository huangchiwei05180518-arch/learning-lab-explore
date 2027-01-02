// Exercise the same street step, the wet wing's drawn surfaces and the
// explicit ladder action. No floor-plan data is duplicated by the renderer.
import assert from 'node:assert/strict';
import * as T from '../../vendor/three.module.js';
import {pool} from '../../packages/sports-hall/v2/activity.mjs';
import {gym} from '../../city/architecture/sites.js';
import {blocks} from '../../city/architecture/blocks.js';
import {disposeBlock} from '../../city/architecture/resources.js';
import {batchMeshes} from '../../city/world.js';
import {changing} from '../../city/architecture/arena-kit.js';
import {eyeHeight,walkingHeight} from '../../city/terrain.js';
import {streetStep} from '../../city/walk.js';
import {basin,returnSwimFrame,sportsAdvance,sportsAction,sportsFrom,sportsWater,swimLimits,waterPose} from '../../city/sports-integration.mjs';

for(const [name,a,b,expected] of [
  ['court wall',[20.4,11.3],[16.6,11.3],null],
  ['changing partition',[20.4,12.81],[20.4,15.07],null],
  ['shower stall',[29,26.4],[31.41,26.4],null],
  ['cut the corner',[18.63,19.36],[18.72,19.285],null],
  ['dry crossing of basin',[24.35,10.9],[24.35,-15.2],null],
  ['clear the jamb',[18.99,19.56],[18.85,19.81],0],
  ['changing door',[20.4,20.88],[16.6,20.88],0],
  ['pool door',[24.5,12.81],[24.5,15.07],0]
]){
  for(const f of [sportsAdvance,streetStep]){
    const p=gym.world(...a),q=gym.world(...b);
    for(const end of [p,q])assert.equal(f(...end,0,...end),0,name+' standalone endpoints');
    assert.equal(f(...p,0,...q),expected,name);
    assert.equal(f(...q,0,...p),expected,name+' reverse');
  }
}
// Someone resuming inside the new margin can back away, never burrow in.
const saved=gym.world(18.73,11.13);
assert.equal(streetStep(...saved,0,...gym.world(18.88,11.13)),0);
assert.equal(streetStep(...saved,0,...gym.world(18.71,11.13)),null);
assert.equal(streetStep(...saved,0,...gym.world(16,11.13)),null);
assert.equal(streetStep(...gym.world(24.35,basin.z2+2.2),0,...gym.world(24.35,basin.z2-.01)),null);
console.log('PASS wet wing: two-way sweeps, short diagonal, saved clearance and two open gates');

const edge=swimLimits,span=basin.x2-basin.x1;
const xyz=p=>[p.x,p.z,p.elevation];
for(let lane=0;lane<5;lane++)for(const fromSouth of [true,false]){
  const u=basin.x1+span*(lane+.5)/5,z=fromSouth?basin.z2+1.6:basin.z1-.7;
  const here=fromSouth?'south':'north',there=fromSouth?'north':'south';
  const bank=[...gym.world(u,z),0];
  assert.equal(sportsAction(...bank),here+'Entry');
  assert.equal(sportsWater(...bank,there+'Entry'),null);
  const start=sportsWater(...bank,here+'Entry');
  const y=start.elevation;
  assert.ok(y<0);
  const finish=fromSouth?edge.z1:edge.z2;
  const end=[...gym.world(u,finish),y];
  const midway=[...gym.world(u,(edge.z1+edge.z2)*.5),y];
  assert.equal(streetStep(...xyz(start),...midway),y);
  assert.equal(sportsWater(...midway,there+'Exit'),null);
  assert.equal(streetStep(...midway,...end),y);
  assert.equal(sportsFrom(...end).level,3);
  for(const distance of [.012,.31,4,25]){
    assert.equal(streetStep(...end,...gym.world(u,finish+(fromSouth?-1:1)*distance)),null);
  }
  assert.equal(streetStep(...end,...gym.world(edge.x1-.03,finish)),null);
  assert.equal(streetStep(...end,...gym.world(edge.x2+.03,finish)),null);
  assert.equal(sportsAction(...end),there+'Exit');
  assert.equal(sportsWater(...end,here+'Exit'),null);
  const ashore=sportsWater(...end,there+'Exit');
  assert.equal(ashore.elevation,0);
  assert.equal(sportsAction(...xyz(ashore)),there+'Entry');
  const old=gym.world(u,fromSouth?pool.z1+.012:pool.z2-.012);
  const restored=waterPose(...old,y);
  assert.ok(Math.abs(sportsFrom(...xyz(restored)).z-finish)<1e-6);
  assert.equal(waterPose(...old,y-2),null);
  assert.equal(waterPose(...bank.slice(0,2),y),null);
}
console.log('PASS five lanes: both directions, hold, refuse stale exits, resume and climb onto correct bank');

// Probe actual assembled meshes. A near-plane corner can rotate toward
// a wall even with a clear centre. Compare its full radius, not just near.
const list=[];
const site=await blocks.find(b=>b.site===gym).load();
for(const _ of site.build(list)){}
for(const m of list)if(m.userData.fromStreet)m.visible=false;
const inside=await site.interior.load();
for(const _ of inside.build(list)){}
const model=gym.place(batchMeshes(list,'gym'));
model.updateMatrixWorld(true);
const solid=model.children.filter(m=>m.visible&&m.isMesh&&!m.material.transparent&&!m.userData.active);
const corner=Math.max(...[[1280,900],[390,844],[320,568],[844,390],[800,360]].map(([w,h])=>{
  const [x,z]=gym.world(24.5,edge.z2);
  const p={x,z,yaw:gym.heading-Math.PI,pitch:-.12,elevation:-1.24*gym.scale};
  const frame=q=>returnSwimFrame(q,w/h,h,T.MathUtils.smoothstep);
  const adjust=frame(p);
  const camera=new T.PerspectiveCamera((w/h<1.1?72:64)+adjust.extra,w/h,.08,300);
  {
    const angle=p.pitch+adjust.tilt;
    const y=eyeHeight/gym.scale-1.24;
    const project=(level,distance)=>h*(1-Math.tan(Math.atan2(level-y,distance)-angle)/Math.tan(camera.fov*Math.PI/360))/2;
    assert.ok(project(changing.lintel.y+changing.lintel.height/2,13.605-edge.z2)>(w<h?110:36),'changing-room sign below HUD');
    assert.ok(project(-.1,basin.z2-.16-edge.z2)<h-Math.min(82,h*.15),'water in frame');
    assert.equal(frame({...p,pitch:-.91}),undefined,'free downward look');
    assert.equal(frame({...p,yaw:gym.heading}),undefined,'no adjustment facing away');
    assert.equal(frame({...p,elevation:0}),undefined,'unchanged on deck');
    const [midX,midZ]=gym.world(24.5,-5);
    assert.equal(frame({...p,x:midX,z:midZ}),undefined,'mid-pool view unchanged');
  }
  return new T.Vector3(1,1,-1).unproject(camera).length();
}));
let nearest=Infinity;
for(const [u,v,du,dv] of [
  [18.96,11.6,-1,0],[17.04,11.6,1,0],[20.3,13.05,0,1],
  [20.3,14.95,0,-1],[29.81,26.3,1,0],[30.77,26.3,-1,0],
  [18.96,13.05,-1,1]
]){
  const [x,z]=gym.world(u,v),[a,b]=gym.world(u+du,v+dv);
  const eye=new T.Vector3(x,eyeHeight+walkingHeight(x,z),z);
  const normal=new T.Vector3(a-x,0,b-z).normalize();
  const ray=new T.Raycaster(eye,normal,0,1.12);
  const front=ray.intersectObjects(solid,false)[0];
  assert.ok(front&&front.distance>corner,JSON.stringify({u,v,corner,distance:front?.distance}));
  nearest=Math.min(nearest,front.distance);
}
disposeBlock(model);
console.log('PASS seven sightlines: nearest wall',nearest.toFixed(3),'near-plane radius ≤',corner.toFixed(3));
