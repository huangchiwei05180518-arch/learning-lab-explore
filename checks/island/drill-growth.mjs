// Exercise the actual local and street models, including the path
// under the bridge. Only the catalogue is substituted for long and empty runs.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {Vector3,Raycaster} from '../../vendor/three.module.js';
const deep=process.argv.includes('--deep'),empty=process.argv.includes('--empty');
let changes=0;
if(deep||empty)registerHooks({load(url,context,next){
  const result=next(url,context);
  if(!url.endsWith('/fire-collection.js'))return result;
  changes++;
  const modify=empty?'fireWorks.length=0;':`
    const sample=fireWorks[0];
    for(let j=0;j<15;j++)fireWorks.push({...sample,id:'extra-'+j,name:'展品'+j,size:[1.98+j%5*.326,1.187,1.587]});`;
  return {...result,source:String(result.source)+'\n{'+modify+'}'};
}});
const {fire:site}=await import('../../city/architecture/sites.js');
const {fireWorks}=await import('../../city/architecture/fire-collection.js');
const {exhibitHall}=await import('../../city/architecture/teaching-wing.js');
const {firehouse}=await import('../../city/architecture/firehouse.js');
const {civicRoomAt}=await import('../../city/civic-rooms.js');
const {fireFloorValid,fireLevelAt,onDrillDeck}=await import('../../city/architecture/fire-plan.js');
const {blocks}=await import('../../city/architecture/blocks.js');
const {builder}=await import('../../city/district-world.js');
const {batchMeshes}=await import('../../city/world.js');
const {canWalk}=await import('../../city/places.js');
const {sportsAdvance}=await import('../../city/sports-integration.mjs');
const {districtAt}=await import('../../city/districts.js');
const {arrivalNote}=await import('../../city/architecture/guide-notes.js');
const {pathTo,indoorFloor,walks}=await import('../../city/architecture/visits.js');
assert.equal(changes,deep||empty?1:0);
const e=site.gallery,tour=walks.find(w=>w.id==='fire-station');
let rays=0,steps=0;
const meshes=[],farParts=[];
for(const _ of firehouse(meshes)){}
blocks.find(b=>b.site===site).preview(builder(farParts));
function material(list){
  const m=batchMeshes(list);m.updateMatrixWorld(true);
  return m.children.filter(t=>t.isMesh&&!t.userData.active);
}
const all=material(meshes),preview=material(farParts);
const solid=all.filter(t=>!t.material.transparent),glass=all.filter(m=>m.userData.architecture==='glass');
const lamps=all.filter(m=>m.userData.architecture==='light');
const h=3.78,base=h-.1155;
function hit(list,x,y,z,a,b,c,range){
  const ray=new Raycaster(new Vector3(-x,y+base,-z),new Vector3(-a,b,-c),.002,range);
  ray.layers.enableAll();rays++;
  return ray.intersectObjects(list,false)[0]?.distance;
}
function step(x,z){
  assert.ok(fireFloorValid(-x,-z,h),'cannot stand on upper deck '+[x,z]);
  assert.equal(indoorFloor(-x,-z,h,-x,-z),h);
  assert.ok(site.within(-x,-z)||onDrillDeck(-x,-z,h),'re-enter upper floor');
  steps++;
}
if(empty){
  assert.ok(!e);
  assert.equal(fireFloorValid(-33.51,29.22,h),false);
  assert.ok(hit(glass,33.51,1.692,-29.681,0,0,1,.82)<.5);
  assert.equal(tour.stops.length,20);
}else{
  const {side,x,lip,half,landing,front,items,end,back}=e;
  assert.equal(items.length,fireWorks.length);
  const next=exhibitHall([...fireWorks,{...fireWorks[0],id:'one-more'}],x,front,side);
  assert.deepEqual(next.items.slice(0,-1),items);assert.equal(next.items.at(-1).at,end);
  // A collection can grow to include an existing name. The previously
  // installed item, its observation and the ground-floor action must survive.
  const {drillRoute}=await import('../../city/architecture/drill-plan.js');
  const title='看'+fireWorks[0].name;
  const trial=drillRoute({gallery:{...e,...next},route:s=>s},{
    stops:[[title],['走上訓練塔']],via:[],observations:new Map([[title,'主展']])
  });
  assert.equal(new Set(trial.stops.map(([label])=>label)).size,trial.stops.length);
  const matches=trial.stops.filter(([label])=>label.startsWith(title));
  assert.deepEqual(matches.map(([label])=>arrivalNote(label,trial)),['主展',fireWorks[0].note,fireWorks[0].note]);
  assert.ok(matches.slice(1).every(point=>point[5]===h));
  for(const u of [-.351,0,.351])for(const y of [.394,1.76,2.267]){
    assert.equal(hit(solid,x+u,y,-landing-.391,0,0,1,2.686),undefined,'bridge blocked');
  }
  for(let z=-landing-.52;z<end-.143;z+=.054)for(const u of [-.326,0,.331])step(x+u,z);
  // The sign faces must be visible through the narrow bridge opening,
  // including both end letters. Sample just short of the ink layer.
  const enter=tour.stops.find(([name])=>name==='從訓練塔進防災展廊');
  // Resume on the bridge or at a case, on the rear wall, and beneath
  // the wing. The ground-floor tour and a guided visit keep their step.
  for(const item of [enter,...tour.stops.filter(s=>s[0]===e.finalLabel||s[0]==='找街屋出口'||items.some(t=>s[0]==='看'+t.work.name))]){
    const [,px,pz,yaw,,elevation]=item;
    const standing={x:px,z:pz,yaw,elevation};
    assert.equal(tour.freeStep(standing,0),tour.stops.indexOf(item)+1);
    assert.equal(tour.freeStep(standing,5),5);
    assert.equal(tour.freeStep(standing,5,false),tour.stops.indexOf(item)+1);
    assert.equal(tour.freeStep({...standing,elevation:0},0),0);
    assert.equal(tour.stops[tour.freeStep({...standing,yaw:Math.PI},0)][0],'走過小橋回訓練塔');
  }
  const [bw,bh]=e.bridgeBoard;
  for(const [from,cy,cz] of [[-enter[2],e.title[1],e.title[2]], [front-.381,2.676,-landing+.005]]){
    const eye=1.76+h-base;
    for(const u of [-.43,0,.43])for(const v of [-.39,0,.39]){
      const ray=new Vector3(u*bw,cy+v*bh-eye,cz-from);
      const distance=ray.length();
      assert.equal(hit(solid,x,eye,from,...ray.normalize().toArray(),distance-.012),undefined,'blocked bridge board '+[from,u,v]);
    }
  }
  // Neither representation can seal the bridge with a pane of glass.
  for(const group of [all,preview]){
    const eye=1.76+h-base;
    assert.equal(hit(group,x,eye,-landing-.39,0,0,1,landing+front+.922),undefined,'blocked deck');
  }
  // The old eave overlaps the bridge between its end vertices.
  for(const z of [27.5,28.5,28.58,28.68,landing]){
    const [u,v]=site.world(-x,z);
    assert.ok(site.roofAt(u,v)>h+3,'cannot clear bridge at '+[u,v]);
    assert.ok(onDrillDeck(u,v,h)&&!onDrillDeck(u,v,0));
    assert.equal(civicRoomAt(u,v,h),tour.id);
  }
  // Two uses of the same x,z. The farm approach and the upper deck
  // cannot compete for a ground-floor save or a detailed model.
  for(const z of [20,25,27.36]){
    const [u,v]=site.world(-31.326,z);
    assert.ok(!site.within(u,v)&&canWalk(u,v));
    assert.equal(civicRoomAt(u,v),'');
    assert.notEqual(districtAt(u,v,0)?.id,tour.id);
    assert.ok(site.distance({x:u,z:v,elevation:0})>1);
    if(z>=-end+.2){
      const [cx,cz]=site.world(-x,z);
      assert.ok(onDrillDeck(cx,cz,h)&&fireFloorValid(-x,z,h));
      assert.equal(civicRoomAt(cx,cz,h),tour.id);
      assert.equal(site.distance({x:cx,z:cz,elevation:h}),0);
    }
  }
  // The old line at (−32.454, 1) now hits the west clinic's visitor seat.
  // Keep the crossing, skirt that wing, then join both farm-side lanes and
  // walk beneath the classroom. The seat and walls must still block the old cut.
  assert.equal(districtAt(-32.454,1,0)?.id,'hospital');
  assert.ok(!canWalk(-32.454,1));
  for(const u of [41.91,42.45])for(let z=-8.35;z<14.81;z+=.063){
    assert.ok(canWalk(-u,z),'west public path blocked '+[u,z]);steps++;
  }
  for(let z=9.2;z<28.727;z+=.073)for(const u of [31.326,32.454]){
    assert.ok(canWalk(-u,z),'farm footpath blocked '+[u,z]);steps++;
  }
  for(const z of [-8.35,14.8])for(let x=-42.45;x< -16.4;x+=.027){
    assert.ok(canWalk(x,z),'public crossing blocked '+[x,z]);steps++;
  }
  const desk=e.lesson;
  step(-desk.view[0],-desk.view[1]);
  assert.equal(fireLevelAt(...desk.view.slice(0,2),h),desk.room);
  assert.equal(fireFloorValid(-desk.x,-desk.z,h),false);
  assert.ok(canWalk(-desk.x,-desk.z),'classroom table must not block street below');
  assert.ok(hit(solid,x,.9,desk.z,-1,0,0,2.35)>1.39,'walkable aisle to street exhibit');
  let at=front+lip;
  for(const item of items){
    const {work,z,view,lights,plate}=item;
    assert.equal(item.at,at);assert.ok(item.end>item.at);
    assert.equal(districtAt(-x,-z,h).id,'fire-station');
    assert.equal(fireLevelAt(-x,-z,h),e.flags);
    assert.equal(site.distance({x:-x,z:-z}),0);
    assert.ok(site.roofAt(-x,-z)>h+3.94);
    assert.ok(tour.stops.some(([name,a,b,,,y])=>name==='看'+work.name&&Math.hypot(a+view[0],b+view[1])<1e-6&&y===h));
    step(...view);
    assert.equal(fireFloorValid(-item.x,-z,h),false);
    for(const a of [-1,1]){
      assert.equal(fireFloorValid(-x-a*half,-z,h),false);
      assert.ok(hit(solid,x+a*(half-.231),.417,z,a,0,0,.4)<.218);
    }
    assert.ok(hit(solid,x,1.763,z,0,-1,0,1.73)>1.53);
    assert.ok(hit(solid,x-side*1.357,1.943,z,0,1,0,2.411)>1.314);
    assert.ok(hit(glass,x+.061,1.74,z,0,1,0,2.45)>2.133);
    assert.ok(hit(glass,x,1.66,z,-side,0,0,2.395)>2.149);
    // Tall models have a suspended front label, viewed from the actual
    // stopping point. Confirm that the nearest hit is the placard.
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
  assert.ok(!fireFloorValid(-x,-end-.028,h));
  assert.ok(hit(glass,x+.216,1.783,end-.555,0,0,1,.74)>.53);
  // Aim through the centre of the end cap, including the ridge trim.
  for(const [list,crest] of [[solid,3.955+.136/2],[preview,3.817+.271/2]]){
    const top=6-hit(list,x,6,back-.052,0,-1,0,3.577);
    assert.ok(Math.abs(top-crest)<.001,'rear cap height '+top);
    assert.equal(hit(list,x,6,back+.338,0,-1,0,3.577),undefined);
  }
  if(deep)assert.ok(back>25);
  console.log(e.flags,items.length,'works',+(back-front).toFixed(3),'metres, rear',-back.toFixed(4));
}
const [x,z]=site.pose(site.entrances[tour.id]),pos={x,z,elevation:0};
function advance(x,z,y,u,v){
  const g=sportsAdvance(x,z,y,u,v);
  if(g!==undefined)return g;
  const next=indoorFloor(x,z,y,u,v);
  return next===0&&!canWalk(u,v)?null:next;
}
for(const stop of tour.stops){
  assert.ok(tour.near(pos));
  assert.ok(arrivalNote(stop[0],tour));
  const route=pathTo(pos,tour,stop,advance);
  assert.ok(route.length,'inaccessible '+stop[0]);
  for(const [u,v,goal=0] of route){
    const {x,z}=pos,n=Math.ceil(Math.hypot(x-u,z-v)/.023);
    for(let k=1;k<=n;k++){
      const px=x+(u-x)*k/n,pz=z+(v-z)*k/n;
      const value=advance(pos.x,pos.z,pos.elevation,px,pz);
      assert.notEqual(value,null,'blocked '+[px,pz,pos.elevation]);
      assert.ok(Math.abs(value-pos.elevation)<.181);
      Object.assign(pos,{x:px,z:pz,elevation:value});steps++;
    }
    assert.ok(Math.abs(pos.elevation-goal)<.001);
  }
}
console.log('PASS drill',rays,'rays',steps,'walk positions',tour.stops.length,'stops');
