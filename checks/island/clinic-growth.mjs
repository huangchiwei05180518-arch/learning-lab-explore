// Exercise the actual local and street models, including the public
// crossing. Only the catalogue is substituted for long and empty runs.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {Vector3,Raycaster} from '../../vendor/three.module.js';
const deep=process.argv.includes('--deep'),empty=process.argv.includes('--empty');
let changes=0;
if(deep||empty)registerHooks({load(url,context,next){
  const result=next(url,context);
  if(!url.endsWith('/health-collection.js'))return result;
  changes++;
  const modify=empty?'healthWorks.length=0;':`
    const sample=healthWorks[0];
    for(let j=0;j<15;j++)healthWorks.push({...sample,id:'extra-'+j,name:'展品'+j,size:[1.98+j%5*.326,1.187,1.587]});`;
  return {...result,source:String(result.source)+'\n{'+modify+'}'};
}});
const {clinic:site,gym}=await import('../../city/architecture/sites.js');
const {healthWorks}=await import('../../city/architecture/health-collection.js');
const {exhibitHall}=await import('../../city/architecture/teaching-wing.js');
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
if(e){
  // Stop halfway through each door, including near both jambs. The
  // welcome hint for the entrance on the street must not flash here.
  for(const [gap,z] of [[e.gap,(site.enclosure[2]-e.rear)/2],[e.gate,-e.front-.03]]){
    for(const x of [-gap+.16,0,gap-.16]){
      const p=site.world(x,z);
      assert.equal(hospitalAreaAt(...p),'花園');
      assert.ok(!hospitalInteriorAt(...p));
    }
    assert.equal(hospitalAreaAt(...site.world(gap+.2,z)),'');
  }
  assert.equal(hospitalAreaAt(...site.world(0,e.front)),'');
  assert.equal(hospitalAreaAt(...site.world(0,-e.front-.5)),e.flags);
  assert.equal(hospitalAreaAt(...site.world(0,site.enclosure[2]+.1)),'衛教大廳');
  // A duplicate name must never take another exhibit's note or the
  // original action. Use the public stop lookup on an extended gallery.
  const {clinicRoute}=await import('../../city/architecture/health-plan.js');
  const first=healthWorks[0],title='看'+first.name;
  const annex=exhibitHall([first,{...first,id:'repeat',note:'第二個觀察點'}],e.x,e.front,e.side);
  const trial=clinicRoute({gallery:{...e,...annex},route:s=>s},{
    stops:[[title],['離開'],['回望']],via:[],observations:new Map([[title,'主展']])
  });
  assert.equal(new Set(trial.stops.map(([name])=>name)).size,trial.stops.length);
  assert.deepEqual(trial.stops.filter(([name])=>name.startsWith(title)).map(([name])=>arrivalNote(name,trial)),
    ['主展',first.note,'第二個觀察點']);
}
let rays=0,steps=0;
const meshes=[],farParts=[];
for(const _ of build(meshes)){}
blocks.find(b=>b.site===site).preview(builder(farParts));
function material(list){
  const m=batchMeshes(list);
  m.updateMatrixWorld(true);
  return m.children.filter(t=>t.isMesh&&!t.userData.active);
}
const all=material(meshes),preview=material(farParts);
const solid=all.filter(t=>!t.material.transparent),glass=all.filter(m=>m.userData.architecture==='glass');
const lamps=all.filter(m=>m.userData.architecture==='light');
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
  const {side,x,lip,gate,half,rear,aisle,front,items,end,back}=e;
  function readable([u,v],[a,y,b],alongWall){
    for(const dx of [-.467,0,.467])for(const dy of [-.13,0,.13]){
      const d=new Vector3(a-u+(alongWall?0:dx),y-1.76+dy,b-v+(alongWall?dx:0));
      const far=d.length()-.004;
      d.normalize();
      assert.equal(hit(solid,u,1.76,v,d.x,d.y,d.z,far),undefined,'obstructed sign '+[a,y,b]);
    }
  }
  readable([x,e.aisle],e.title,false);
  assert.equal(items.length,healthWorks.length);
  const next=exhibitHall([...healthWorks,{...healthWorks[0],id:'one-more'}],x,front,side);
  assert.deepEqual(next.items.slice(0,-1),items);
  assert.equal(next.items.at(-1).at,end);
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
  for(const u of [-.661,0,.661])for(const h of [.341,1.72,2.117]){
    assert.equal(hit(solid,u,h,rear-.379,0,0,1,.861),undefined);
    assert.equal(hit(solid,u,h,front-.379,0,0,1,.913),undefined);
    for(const offset of [-1.03,0,1.03])
      assert.equal(hit(solid,-5.388,h,aisle+offset,1,0,0,10.776),undefined);
  }
  for(const [a,b,c,d] of e.furniture)assert.equal(canWalk(...world((a+b)/2,(c+d)/2)),false);
  assert.equal(canWalk(...world(gate+.09,front+.048)),false);
  for(let z=rear-.52;z<end-.143;z+=.061){
    for(const u of [-.641,0,.446])step(...world(u,z));
  }
  let at=front+lip;
  for(const item of items){
    const {work,z,view,lights,plate}=item;
    const [gx,gz]=world(x,z);
    assert.equal(item.at,at);assert.ok(item.end>item.at);
    assert.equal(districtAt(gx,gz).id,'hospital');
    assert.ok(hospitalInteriorAt(gx,gz));
    assert.equal(site.distance({x:gx,z:gz}),0);
    assert.ok(site.roofAt(gx,gz)>3.955);
    assert.ok(tour.stops.some(([name,a,b])=>name==='看'+work.name&&Math.hypot(a-world(...view)[0],b-world(...view)[1])<1e-6));
    step(...world(...view));
    assert.equal(canWalk(...world(item.x,z)),false);
    for(const a of [-1,1]){
      assert.equal(canWalk(...world(a*half,z)),false);
      assert.ok(hit(solid,a*(half-.231),.417,z,a,0,0,.4)<.218);
    }
    assert.ok(hit(solid,x,1.763,z,0,-1,0,1.73)>1.53);
    assert.ok(hit(solid,x-side*1.357,1.943,z,0,1,0,2.411)>1.314);
    assert.ok(hit(glass,x+.061,1.74,z,0,1,0,2.45)>2.133);
    assert.ok(hit(glass,x,1.66,z,-side,0,0,2.395)>2.149);
    // The front placard for a tall model is measured from the actual
    // visitor. Verify the distance to the label, not the case behind it.
    readable(view,plate,true);
    const from=item.high?view[0]:x;
    const board=hit(solid,from,plate[1],z,side,0,0,3.21);
    assert.ok(board>1.75&&Math.abs(board-Math.abs(plate[0]-from))<.086);
    for(const light of lights){
      assert.ok(light>item.at&&light<item.end);
      assert.ok(hit(lamps,x+side*.565,1.732,light,0,1,0,1.51)>1.227);
    }
    at=item.end;
  }
  assert.equal(at,end);assert.equal(end+lip,back);
  assert.equal(canWalk(...world(0,end+.024)),false);
  assert.ok(hit(glass,.216,1.783,end-.555,0,0,1,.74)>.53);
  assert.ok(hit(preview,x,6,back-.052,0,-1,0,3.577)>2);
  assert.equal(hit(preview,x,6,back+.338,0,-1,0,3.577),undefined);
  if(deep)assert.ok(back>70);
  console.log(e.flags,items.length,'works',+(back-front).toFixed(3),'metres, back',-back.toFixed(4));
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
