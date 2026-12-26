// Node 22.15+. Only the catalogue can change, even during the long-run test.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {Vector3,Raycaster} from '../../vendor/three.module.js';

const deep=process.argv.includes('--deep');
const edits=[];
if(deep)registerHooks({load(url,context,next){
  const m=next(url,context);
  if(!url.endsWith('/camp-collection.js'))return m;
  edits.push(url);
  return {...m,source:String(m.source)+`
    for(const room of ['camp-history','camp-public']){
      const first=campCollection.find(w=>w.room===room);
      for(let i=0;i<12;i++)campCollection.push({...first,id:room+i,title:first.title+i,size:[1.5+.31*(i%5),1.07,1.15]});
    }`};
}});
const {campCollection}=await import('../../city/architecture/camp-collection.js');
const {campRooms:rooms,planCamp,campGuide,campIndoorAt,campWalkDecision,campDistance,campRoof,campEntry,campOrigin:oz}=
  await import('../../city/camp-exhibition.js?v=city-camp-indoors-1');
const {districtAt,districtById}=await import('../../city/districts.js');
const {canWalk}=await import('../../city/places.js');
const {walkingHeight}=await import('../../city/terrain.js');
const {arrivalNote}=await import('../../city/architecture/guide-notes.js');
const {districtMeshes}=await import('../../city/district-world.js');
const {batchMeshes}=await import('../../city/world.js');
assert.equal(edits.length,deep?1:0);
assert.deepEqual(planCamp([]),[]);
assert.throws(()=>planCamp([campCollection[0],campCollection[0]]));
assert.equal(rooms.length,new Set(campCollection.map(w=>w.room)).size);
const site=districtById.get('camp-visitor');
assert.deepEqual(site.entry,campEntry);
const {sceneBytes}=await import('../../city/architecture/resources.js');
const scene=batchMeshes(districtMeshes(site));
scene.updateMatrixWorld(true);
const parts=scene.children.filter(m=>m.isMesh);
const pick=kind=>parts.filter(m=>m.userData.architecture===kind);
const solid=pick('shell'),glass=pick('glass'),lamps=pick('light');
let rays=0,steps=0;
function ray(set,x,y,z,u,v,w,d){
  rays++;
  const ray=new Raycaster(new Vector3(x,y,z),new Vector3(u,v,w),.001,d);
  ray.layers.enableAll();
  return ray.intersectObjects(set,false)[0]?.distance;
}
const guide=campGuide(rooms);
for(const [label,x,z] of guide.stops){
  assert.ok(canWalk(x,z),label);
  assert.ok(arrivalNote(label,guide),label);
  assert.ok(guide.near({x,z,elevation:0}),label);
}
for(const r of rooms){
  const first=r.items[0].work;
  const only=planCamp([first]);
  assert.equal(only.length,1);
  assert.deepEqual(only[0].items[0],r.items[0]);
  for(const w of [1.62,2.73,4.81]){
    const more=planCamp([...campCollection,{...first,id:'added',title:'臨時展件',size:[w,1.45,1.51]}]);
    const next=more.find(h=>h.id===r.id);
    assert.deepEqual(more.filter(h=>h.id!==r.id),rooms.filter(h=>h.id!==r.id));
    assert.deepEqual(next.entrance,r.entrance);
    assert.deepEqual(next.items.slice(0,-1),r.items);
    assert.equal(next.items.at(-1).at,r.end);
    assert.ok(Math.abs(next.back-r.back-w-.72)<1e-8);
  }
  const o=r.x;
  let at=r.front+r.lip;
  for(const item of r.items){
    assert.equal(item.at,at);
    const p=oz+item.z;
    assert.equal(campIndoorAt(o,p),r.id);
    assert.equal(districtAt(o,p).id,site.id);
    assert.equal(campDistance(o,p),0);
    assert.ok(campRoof(o,p)>4.63);
    assert.equal(canWalk(o+item.x,p),false);
    assert.ok(guide.stops.some(([s,...v])=>s==='看'+item.work.title&&v.every((val,k)=>val===item.view[k])));
    for(const side of [-1,1]){
      assert.equal(canWalk(o+side*r.half,p),false);
      assert.ok(ray(glass,o,1.547,p,side,0,0,4)>3.42);
      assert.ok(ray(solid,o+side*3.501,.543,p,side,0,0,.36)<.21);
    }
    assert.ok(ray(solid,o,1.55,p,0,-1,0,1.55)>1.4);
    assert.ok(ray(solid,o+1.137,2,p,0,1,0,2.84)>1.95);
    assert.ok(ray(glass,o+.272,2,p,0,1,0,2.87)>2.34);
    assert.ok(ray(solid,o,item.label[1],p,r.side,0,0,3.51)>3.15);
    for(const light of item.lights){
      assert.ok(light>item.at&&light<item.end);
      assert.ok(ray(lamps,o+r.side*1.438,1.74,oz+light,0,1,0,2.9)>1.8);
    }
    if(at>r.front+r.lip)assert.ok(canWalk(o,oz+at+.1)); // former rear
    at=item.end;
  }
  assert.equal(at,r.end);
  assert.equal(at+r.lip,r.back);
  assert.equal(campWalkDecision(o,oz+r.end+.07),false);
  assert.ok(ray(glass,o+.43,1.718,oz+at-.85,0,0,1,1.2)>.84);
  assert.equal(ray(solid,o,1.76,oz+r.front-.45,0,0,1,1.6),undefined);
  for(let z=oz+r.front-.53;z<=oz+at-.16;z+=.073){
    for(const x of [o-.54,o-.206,o,o+.206,o+.54]){
      assert.ok(canWalk(x,z),[x,z].join(','));
      assert.ok(Math.abs(walkingHeight(x,z))<.001);
      steps++;
    }
  }
  if(deep)assert.ok(oz+r.end>100);
  console.log(r.name,r.items.length,'works, rear',+(oz+r.back).toFixed(3));
}
console.log('PASS',rays,'mesh rays',steps,'walkable coordinates',guide.stops.length,'stops');

// Distant pass is independent of the number of plinths and lamps. The same
// rear wall and roof extents must still be visible across the public street.
const tiny=batchMeshes(districtMeshes({...site,distant:true}),32);
tiny.updateMatrixWorld(true);
const budget=sceneBytes(tiny);
assert.ok(budget.total<96*1024,budget.total);
assert.equal(budget.textures,0);
for(const {x,front,back} of rooms){
  for(const z of [front+.07,back-.021])
    assert.ok(ray(tiny.children,x+.851,7,oz+z,0,-1,0,3.9)>2);
  assert.equal(ray(tiny.children,x+.851,7,oz+back+.141,0,-1,0,3.9),undefined);
}
console.log('PASS',budget.total,'B distant shell, geometry only',budget.triangles,'triangles');
