// Exercise the actual local and street models, including the public
// crossing. Only the catalogue is substituted for long and empty runs.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {Vector3,Raycaster} from '../../vendor/three.module.js';
const deep=process.argv.includes('--deep'),empty=process.argv.includes('--empty');
let changes=0;
if(deep||empty)registerHooks({load(url,context,next){
  const result=next(url,context);
  // A stress-only wing of 18 simultaneous exhibits cannot occupy the
  // plaza. Use a separate empty plot for this synthetic footprint. Do
  // not alter the real three-table route or the opposing torso stand.
  if(deep&&url.endsWith('/architecture/sites.js'))return {...result,
    source:String(result.source).replace('position:[-25,8],heading:0','position:[-180,-120],heading:0')};
  if(!url.endsWith('/health-collection.js'))return result;
  changes++;
  const modify=empty?'healthWorks.length=0;':`
    const sample=healthWorks[0];
    for(let j=0;j<15;j++)healthWorks.push({...sample,id:'extra-'+j,name:'展品'+j,size:[1.98+j%5*.326,1.187,1.587]});`;
  return {...result,source:String(result.source)+'\n{'+modify+'}'};
}});
const {clinic:site,gym}=await import('../../city/architecture/sites.js');
const {healthWorks}=await import('../../city/architecture/health-collection.js');
const {build:fitOut}=await import('../../city/architecture/civic-landmarks/hospital-inside.js');
const {build,walks:[tour]}=await import('../../city/architecture/clinic.js');
const {hospitalInteriorAt,hospitalAreaAt,clinicPoints}=await import('../../city/hospital-lobby.js');
const {blocks}=await import('../../city/architecture/blocks.js');
const {builder}=await import('../../city/district-world.js');
const {batchMeshes}=await import('../../city/world.js');
const {canWalk}=await import('../../city/places.js');
const {walkingHeight}=await import('../../city/terrain.js');
const {districtAt}=await import('../../city/districts.js');
const {arrivalNote}=await import('../../city/architecture/guide-notes.js');
const {pathTo,indoorFloor}=await import('../../city/architecture/visits.js');
assert.equal(changes,deep||empty?1:0);
const e=site.gallery;
{
  const {hospitalPlan}=await import('../../city/architecture/civic-landmarks/hospital-plan.js');
  const {inner,outer}=hospitalPlan;
  const at=z=>{const [x,v]=site.world(0,z);return {x,z:v,yaw:site.heading};};
  assert.equal(tour.freeStep(at(outer+.2),1),1);
  assert.equal(tour.freeStep(at(inner+.09),1),1);
  assert.equal(tour.freeStep(at(inner-.18),1),2);
  assert.equal(tour.freeStep(at(-.63),1,true),2);
  assert.equal(tour.freeStep(at(-.63),0,true),0);
  assert.equal(tour.freeStep(at(outer+.2),2,true),1);
  if(e)assert.equal(tour.freeStep(at(e.mid),2),tour.educationStep);
}
if(deep)assert.deepEqual(site.position,[-180,-120]);
if(e){
  const {hospitalPlan:plan}=await import('../../city/architecture/civic-landmarks/hospital-plan.js');
  const {gap,outer}=plan.gardenDoor;
  for(const u of [-gap+.16,0,gap-.16]){
    const north=site.world(u,outer);
    assert.equal(hospitalAreaAt(...north),'花園');
    assert.ok(!hospitalInteriorAt(...north));
    for(const z of [site.enclosure[2]+.1,site.enclosure[2]-.1,e.mid])
      assert.ok(hospitalInteriorAt(...site.world(u,z)),'interrupted public teaching hall');
  }
  assert.equal(hospitalAreaAt(...site.world(0,e.mid)),e.flags);
  assert.equal(hospitalAreaAt(...site.world(0,site.enclosure[2]+.1)),'衛教大廳');
  assert.equal(hospitalAreaAt(...site.world(0,-e.aisle)),'花園');
  // A duplicate name must never take another exhibit's note or the
  // original action. Use the public stop lookup on an extended gallery.
  const {clinicRoute}=await import('../../city/architecture/health-plan.js');
  const first=healthWorks[0],title='看'+first.name;
  const annex={items:[e.items[0],{...e.items[1],work:{...first,id:'repeat',note:'第二個觀察點'}}]};
  const trial=clinicRoute({gallery:{...e,...annex},route:s=>s},{
    stops:[[title],['離開'],['回望']],via:[],observations:new Map([[title,'主展']])
  });
  assert.equal(new Set(trial.stops.map(([name])=>name)).size,trial.stops.length);
  assert.deepEqual(trial.stops.filter(([name])=>name.startsWith(title)).map(([name])=>arrivalNote(name,trial)),
    ['主展',first.note,'第二個觀察點']);
}
let rays=0,steps=0;
const meshes=[],farParts=[],inside=[];
for(const _ of fitOut(inside)){}

for(const _ of build(meshes)){}
blocks.find(b=>b.site===site).preview(builder(farParts));
function material(list){
  const m=batchMeshes(list);
  m.updateMatrixWorld(true);
  return m.children.filter(t=>t.isMesh&&!t.userData.active);
}
const outdoor=material(meshes),fitted=material(inside);
const all=[...outdoor,...fitted],preview=material(farParts);
const solid=all.filter(t=>!t.material.transparent),glass=all.filter(m=>m.userData.architecture==='glass');
// Flight and rendering use the same local coordinates. Check the extents
// of both LODs plus the garden and rear orchard.
for(const [lod,pieces] of [['full',all],['distant',preview]]){
  const p=new Vector3();
  let count=0,worst=-Infinity,where;
  for(const mesh of pieces){
    const positions=mesh.geometry.attributes.position;
    for(let i=0;i<positions.count;i++){
      p.fromBufferAttribute(positions,i).applyMatrix4(mesh.matrixWorld);
      if(p.y<1.76)continue;
      const ceiling=site.roofAt(...site.world(p.x,p.z));
      if(p.y-ceiling>worst){worst=p.y-ceiling;where=[p.x,p.y,p.z,ceiling];}
      count++;
    }
  }
  console.log('ceiling',lod,count,'margin',-worst,'at',where.join(','));
  assert.ok(count>0&&worst<0,'unsafe roof on '+lod+': '+where);
}
// Geometry in the local frame of the hospital. Positive gallery Z is north.
function hit(list,x,y,z,a,b,c,range){
  const ray=new Raycaster(new Vector3(-x,y,-z),new Vector3(-a,b,-c),.002,range);
  ray.layers.enableAll();rays++;
  return ray.intersectObjects(list,false)[0]?.distance;
}
function step(x,z){
  steps++;
  assert.ok(canWalk(x,z),'blocked at '+[x,z]);
  assert.ok(Math.abs(walkingHeight(x,z))<.001);
}
const world=(x,z)=>site.world(-x,-z);
for(let x=-37.9;x< -16.4;x+=.027){
  for(const side of [-1.035,0,1.035])step(x,gym.position[1]+side);
}
for(const bench of clinicPoints)assert.equal(canWalk(...site.world(...bench.position)),false,bench.id);
if(empty){
  assert.ok(!e);
  assert.equal(canWalk(...world(0,6.442)),false);
  assert.ok(hit(solid,.176,1.523,5.777,0,0,1,1)<.882);
  assert.equal(hit(glass,.176,1.523,5.777,0,0,1,1),undefined);
  const {units}=await import('../../city/architecture/civic-landmarks/hospital-units.js');
  assert.equal(tour.stops.length,13+units.length);
  console.log('PASS no empty annex, original lessons and crossing open');
}else{
  const {rear,aisle,items,back}=e;
  // Sample the two arms above the centre stripe, near the tip. The green
  // lane leads north to the garden and the gold one back to reception.
  const arrowZ=e.room.bounds[3]-2*1.343;
  for(const d of [-1,1])for(const arm of [-1,1]){
    const x=d*.318+arm*.024;
    assert.ok(hit(solid,-x,.166,-(arrowZ+d*.076),0,-1,0,.036),'missing arrow tip '+[x,d]);
    assert.equal(hit(solid,-x,.166,-(arrowZ-d*.076),0,-1,0,.036),undefined,'reversed arrow '+[x,d]);
  }
  function readable([u,v],[a,y,b],alongWall){
    for(const dx of [-.467,0,.467])for(const dy of [-.13,0,.13]){
      const d=new Vector3(a-u+(alongWall?0:dx),y-1.76+dy,b-v+(alongWall?dx:0));
      const far=d.length()-.004;
      d.normalize();
      assert.equal(hit(solid,u,1.76,v,d.x,d.y,d.z,far),undefined,'obstructed sign '+[a,y,b]);
    }
  }
  assert.equal(items.length,healthWorks.length);
  assert.equal(tour.educationStep,tour.stops.findIndex(s=>s[0]==='看'+items[0].work.name));
  const {clinicPlan}=await import('../../city/architecture/health-plan.js');
  healthWorks.push({...healthWorks[0],id:'one-more'});
  const next=clinicPlan(site.enclosure[2],.2).gallery;
  healthWorks.pop();
  assert.deepEqual(next.items.slice(0,-1),items);
  assert.equal(next.back,e.back);
  assert.equal(next.aisle,e.aisle);
  const {hospitalPlan:plan}=await import('../../city/architecture/civic-landmarks/hospital-plan.js');
  const {positionDoors}=await import('../../city/architecture/civic-landmarks/hospital-threshold.js');
  const {outer,inner,mid,gap}=plan.gardenDoor;
  // The original glazed pavilion is no longer mounted. Both directions
  // must remain legible from the aisle and from the garden walk.
  for(const [z,dir] of [[inner,1],[outer,-1]]){
    const label=-(z+dir*.151);
    for(const u of [-.31,0,.31]){
      const start=-z-dir*2.128;
      readable([u,start],[0,2.719,label],false);
      const dist=hit(solid,u,2.719,start,0,0,dir,2.14);
      assert.ok(Math.abs(dist-Math.abs(start-label))<.003,'missing rear sign');
    }
  }
  console.log('Rear directions: both sign faces and 54 sightlines');
  const leaves=solid.filter(m=>m.userData.rear);
  assert.equal(leaves.length,4);
  function doors(x,z,ready=true){
    const [wx,wz]=world(-x,-z);
    positionDoors({children:leaves},site,{x:wx,z:wz},ready);
    for(const m of leaves)m.updateMatrixWorld(true);
    const folded=leaves.filter(m=>m.scale.x<1);
    assert.ok(folded.length<=2,'both doors opened');
    if(!ready)assert.ok(folded.every(m=>m.userData.gate==='outer'));
    for(const u of [-gap*.77,0,gap*.77])for(const h of [.341,1.72,2.117])
      assert.ok(hit(leaves,u,h,rear+.567,0,0,-1,3)<2.52,'view through lock');
  }
  for(let z=outer-1.5;z<inner+1.55;z+=.017){
    for(const x of [-.623,0,.623])for(const ready of [false,true])doors(x,z,ready);
  }
  for(const z of [inner,outer]){
    doors(0,z);
    for(const u of [-.661,0,.661])for(const h of [.341,1.72,2.117])
      assert.equal(hit(solid,u,h,-z-.23,0,0,1,.46),undefined);
  }
  console.log('Rear airlock sightlines and both door passages checked');
  // Check the two doorways, the planted edges and the full crossing box.
  for(const h of [.341,1.72,2.117]){
    for(const u of [-.661,0,.661])assert.equal(hit(solid,u,h,-site.enclosure[2]-.38,0,0,1,.96),undefined);
    for(const offset of [-1.03,0,1.03])
      assert.equal(hit(solid,-5.388,h,aisle+offset,1,0,0,10.776),undefined);
  }
  // The entire former freestanding entrance is now open air.
  for(const [a,b,c,d] of e.furniture)assert.equal(canWalk(...site.world((a+b)/2,(c+d)/2)),false);
  for(let z=rear-.25;z<back-.143;z+=.177){
    for(const u of [-.641,0,.446])step(...world(u,z));
  }
  assert.equal(hit(solid,0,1.705,aisle,0,0,1,back-aisle),undefined);
  const {fixtureAt}=await import('../../city/architecture/clinic.js');
  const [left,right,north,south]=e.room.bounds;
  for(const item of items){
    const {work,z,x,dir,view,plate:[a,h,b],bounds}=item;
    const [u,v]=site.world(...view);
    assert.equal(districtAt(u,v).id,'hospital');
    assert.ok(hospitalInteriorAt(u,v));
    assert.equal(site.distance({x:u,z:v}),0);
    assert.ok(site.roofAt(u,v)>3.955);
    assert.ok(tour.stops.some(([name,p,q])=>name==='看'+work.name&&Math.hypot(p-u,q-v)<1e-6));
    step(u,v);
    assert.equal(canWalk(...site.world(x,z)),false);
    assert.deepEqual(fixtureAt({x:u,z:v,yaw:view[2]}),[item.input,...item.control]);
    assert.ok(!fixtureAt({x:u,z:v,yaw:view[2]+Math.PI})?.includes(item.input));
    assert.ok(inside.some(m=>m.userData.channel===item.input&&m.userData.active));
    for(const side of [-1,1]){
      const zEye=side===dir?view[1]:z-dir*(work.size[1]/2+.533);
      step(...site.world(a,zEye));
      readable([-a,-zEye],[-a,h,-b-side*.052],false);
      // Both inks sit on separate faces with a solid spine between them.
      const board=hit(solid,-a,h,-zEye,0,0,side,3.35);
      assert.ok(Math.abs(board-Math.abs(b-zEye))<.078,'illegible '+work.id+' face '+side);
      assert.ok(!canWalk(...site.world(a,side>0?bounds[3]-.05:bounds[2]+.05)));
    }
  }
  // Check actual batched meshes. Reverse half way through the arc, then
  // complete both movements. The ball remains in its socket throughout.
  const {createEquipment}=await import('../../city/architecture/equipment.js');
  const demo=items.find(t=>t.work.model==='joint');
  const section=items.find(t=>t.work.model==='column');
  if(demo&&section){
    const [x,z]=site.world(...demo.view);
    let key=demo.input;
    const rig=createEquipment({x,z,elevation:0},null,()=>{},()=>[key]);
    for(const mesh of fitted)rig.register(mesh);
    const pin=fitted.find(m=>m.userData.input===demo.input&&m.userData.pivot);
    const slides=fitted.filter(m=>m.userData.input===section.input&&m.userData.path);
    assert.ok(pin&&slides.length>=2);
    const [px,py,swing]=pin.userData.pivot;
    const tick=(t,p)=>{
      rig.update(t);rig.apply();pin.updateMatrix();
      const anchor=new Vector3(px,py,demo.z);
      assert.ok(anchor.clone().applyMatrix4(pin.matrix).distanceTo(anchor)<1e-6);
      assert.ok(Math.abs(pin.rotation.z-p*swing)<1e-6);
    };
    rig.sync(true);rig.use();tick(pin.userData.duration/2,.5);
    rig.use();tick(0,.5);tick(pin.userData.duration,0);
    rig.use();tick(pin.userData.duration,1);
    key=section.input;
    rig.sync(true);rig.use();tick(1,1);
    for(const part of slides)assert.deepEqual(part.position.toArray(),part.userData.path.at(-1));
    rig.use();tick(1,1);
    for(const part of slides)assert.equal(part.position.length(),0);
    key=demo.input;rig.sync(true);rig.use();tick(1,0);
    for(const mesh of fitted)rig.unregister(mesh);
    assert.equal(rig.moving,false);
    console.log('PASS pinned arc, mid-course reversal and ordinary linear slides');
  }
  for(const side of [left,right]){
    assert.ok(!canWalk(...site.world(side,e.mid)));
    assert.ok(hit(solid,-side+Math.sign(side)*.24,1.74,-e.mid,-Math.sign(side),0,0,.42)<.267);
  }
  for(const z of [north,south]){
    assert.ok(!canWalk(...site.world(-1.653,z)));
    assert.ok(!canWalk(...site.world(1.653,z)));
  }
  assert.ok(hit(solid,0,1.71,-e.mid,0,-1,0,1.74)>1.48);
  assert.ok(hit(solid,0,1.71,-e.mid,0,1,0,2.44)>1.78);
  assert.ok(hit(preview,0,6,-e.mid,0,-1,0,3.97)>.6);
  // Neither near nor far LOD should rebuild the old annex.
  assert.equal(hit(preview,0,6,aisle,0,-1,0,4.127),undefined);
  if(deep)assert.ok(right>27&&back===26.799);
  console.log(e.flags,items.length,'works in hospital, both sign faces clear');
}
const [x,z]=site.pose(site.entrances.hospital),pos={x,z,elevation:0};
const advance=(x,z,h,u,v)=>canWalk(u,v)?indoorFloor(x,z,h,u,v):null;
for(const stop of tour.stops){
  assert.ok(tour.near(pos));
  assert.ok(arrivalNote(stop[0],tour));
  const route=pathTo(pos,tour,stop,advance);
  assert.ok(route.length,'inaccessible '+stop[0]);
  for(const [u,v] of route){
    const x=pos.x,z=pos.z,n=Math.ceil(Math.hypot(x-u,z-v)/.027);
    for(let k=1;k<=n;k++){
      const px=x+(u-x)*k/n,pz=z+(v-z)*k/n;
      step(px,pz);assert.ok(tour.near({x:px,z:pz,elevation:0}));
    }
    Object.assign(pos,{x:u,z:v});
  }
}
console.log('PASS clinic',rays,'rays',steps,'walk positions',tour.stops.length,'stops');
