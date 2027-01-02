// Run in a source or disposable work tree, including one with appended works.
// Only the catalogue differs between enlargement and removal.
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const local=p=>import(pathToFileURL(resolve(p)).href);
const arch=p=>local('city/architecture/'+p+'.js');
const {Group,Raycaster,Vector3,Box3}=await local('vendor/three.module.js');
const {spaceCentre:s}=await arch('sites');
const {walks,portDecision,devices}=await arch('port-plan');
const {spaceWorks}=await arch('space-collection');
const {portGallery}=await arch('space-wing-plan');
const {crewGallery,spaceSpecimen}=await arch('space-gallery');
const {gallerySilhouette}=await arch('space-wing-forms');
const {studio}=await arch('studio');
const {canWalk}=await local('city/places.js'),{districtAt}=await local('city/districts.js');
const {walkingHeight}=await local('city/terrain.js');
const {pathTo,indoorFloor,createVisit,interchange}=await arch('visits');
const [core,wing]=walks;
const g=s.gallery;
assert.deepEqual(portGallery(s.hall[2],[]),{});
assert.equal(core.stops.length,7);
const at=(x,z)=>s.world(x,z);
const [west,east,north]=s.hall;
for(const [d] of devices)assert.ok(!canWalk(...at(...d.position)));
if(!spaceWorks.length){
  assert.equal(g,undefined);
  assert.equal(walks.length,1);
  assert.equal(s.wingRoof,undefined);
  assert.equal(canWalk(...at(-2.382,north)),false);
  assert.equal(s.roofAt(...at(-2.382,north-3)),0);
  console.log('PASS empty catalogue, intact north wall, no gallery, guide or roof');process.exit(0);
}
const {x,front,end,back,items,gap,inside,lip}=g;
assert.equal(items.length,spaceWorks.length);
assert.equal(wing.stops.length,core.stops.length+spaceWorks.length+2);
assert.deepEqual(wing.stops.slice(0,7),core.stops);
assert.deepEqual(wing.lessonStops,core.lessonStops);
assert.equal(items[0].at,front+lip);
assert.equal(items.at(-1).end,end);
assert.equal(end+lip,back);
assert.equal(g.floor[2],-back);
// Each procedural model must fit the catalogue, including masts and trim.
for(const work of spaceWorks){
  if(work.parts)continue;
  const model=[],kit=studio(model);
  spaceSpecimen(kit,work);kit.finish();
  const group=new Group().add(...model);group.updateMatrixWorld(true);
  const bounds=new Box3().setFromObject(group,true);
  const [w,d,h]=work.size;
  assert.ok(bounds.min.x>=-w/2-.0001&&bounds.max.x<=w/2+.0001);
  assert.ok(bounds.min.z>=-d/2-.0001&&bounds.max.z<=d/2+.0001);
  assert.ok(bounds.min.y>=-.0001&&bounds.max.y<=h+.0001);
}
const a=[];
for(const _ of crewGallery(a,g)){}
const profile=[],k=studio(profile);gallerySilhouette(k,g);k.finish();
let rays=0,paving=0,paths=0,lamps=0,positions=0;
const check=(list,start,finish)=>{
  const from=new Vector3(...start),delta=new Vector3(...finish).sub(from);
  const ray=new Raycaster(from,delta.clone().normalize(),.0001,delta.length());
  ray.layers.enableAll();rays++;
  return ray.intersectObjects(list,false);
};
const eq=(x,y)=>assert.ok(Math.abs(x-y)<1e-4,[x,y]);
for(const list of [a,profile]){
  const all=new Group().add(...list);
  all.updateMatrixWorld(true);
  for(const dx of [-.31,0,.31])for(const y of [.47,1.7,2.27]){
    const u=-x+dx;
    assert.equal(check(list,[u,y,north+.33],[u,y,-front-.69]).length,0,'glazed link');
  }
  const bounds=new Box3().setFromObject(all,true);
  assert.ok(Math.abs(bounds.min.z+back)<.097&&bounds.max.y>3.892&&bounds.max.y<4.14,JSON.stringify(bounds));
  // The actual surface, view clearances and the outline used in flight all
  // track the last item even when the previous rear wall is mid-aisle.
  for(const m of list){
    const positionsAttr=m.geometry.attributes.position;
    const p=new Vector3();
    for(let j=0;j<positionsAttr.count;j++){
      p.fromBufferAttribute(positionsAttr,j).applyMatrix4(m.matrixWorld);
      if(p.y<2.237)continue;
      assert.ok(s.roofAt(...at(p.x,p.z))>p.y,[p.x,p.y,p.z]);positions++;
    }
  }
  for(let i=0;i<=101;i++){
    const z=-(front+.217+(end-front-.336)*i/101);
    const floor=check(list,[-x,.343,z],[-x,-.29,z]);
    assert.ok(floor.length&&floor[0].point.y>=.072);
    const cover=check(list,[-x-.572,4.86,z],[-x-.572,2.688,z]);
    assert.ok(cover.length&&cover[0].point.y>3.4,'roof '+z);
    for(const d of [-1,1])assert.ok(check(list,[-x+d*1.571,.329,z],[-x+d*2.562,.329,z]).length,'side wall');
  }
}
const insideWall=(u,v)=>!canWalk(...at(u,v));
for(let i=0;i<=249;i++){
  const z=-1.88+(1.88-end+.134)*i/249,u=-x;
  const [X,Z]=at(u,z);
  assert.ok(canWalk(X,Z),'aisle '+[u,z]);
  assert.equal(districtAt(X,Z).id,s.id);
  assert.ok(s.within(X,Z,s.hall)&&s.within(X,Z,s.approach),'bad indoor bounds');
  eq(s.distance({x:X,z:Z}),0);
  eq(walkingHeight(X,Z),0);
  if(z<=north-.012){
    const floor=check(a,[u,.216,z],[u,-.127,z]);
    assert.ok(floor.length&&floor[0].point.y>=.081,'missing floor '+z);
    assert.equal(check(a,[u,.173,z],[u,2.291,z]).length,0,'blocked overhead '+z);
    assert.ok(check(a,[u,4.32,z],[u,2.312,z]).length,'opening in roof '+z);
    if(z< -front-.234)for(const side of [-1,1])
      assert.ok(insideWall(u+side*inside,z),'missing collision '+z);
  }
  paving++;
}
for(const dx of [-.243,0,.243]){
  assert.ok(!insideWall(-x+dx,north));
  assert.ok(insideWall(-x+dx,-end));
  const hits=check(a,[-x+dx,1.63,-end+.87],[-x+dx,1.63,-back-.32]);
  assert.ok(hits.length&&hits.every(r=>r.object.material.transparent),'end glass');
  assert.ok(check(a,[-x+dx,2.819,-end+.78],[-x+dx,2.819,-back-.016]).length,'turn sign');
}
for(const d of [-1,1])assert.ok(insideWall(-x+d*gap,north));
assert.equal(s.roofAt(...at(-x,-back-.32)),0);
assert.equal(portDecision(...at(-x,-back-.648)),null);
const lights=a.filter(m=>m.userData.architecture==='light');
assert.equal(lights.length,items.length);
const advance=(x,z,y,tx,tz)=>{
  const h=indoorFloor(x,z,y,tx,tz);
  return h===0&&!canWalk(tx,tz)?null:h;
};
function walk(start,goal,route=wing){
  const p={x:start[0],z:start[1],yaw:0,pitch:0,mode:'walk',elevation:0};
  const points=pathTo(p,route,goal,advance);
  assert.ok(points.length,goal[0]);
  for(const [X,Z] of points){
    const n=Math.ceil(Math.hypot(X-p.x,Z-p.z)/.029),start={...p};
    for(let i=1;i<=n;i++){
      const x=start.x+(X-start.x)*i/n,z=start.z+(Z-start.z)*i/n;
      assert.ok(canWalk(x,z),'sweep '+[x,z]);
      Object.assign(p,{x,z});paths++;
    }
  }
  eq(p.x,goal[1]);eq(p.z,goal[2]);
}
let prev=front+lip,point=wing.start,existing=core.stops.length;
for(const [i,item] of items.entries()){
  assert.equal(item.at,prev);
  eq(item.end-item.at,Math.max(1.567,item.work.size[0])+.645);prev=item.end;
  assert.equal(item.work.id,spaceWorks[i].id);
  assert.ok(insideWall(-item.x,-item.z));
  assert.ok(check(a,[-x,2.649,-item.z],[-item.x-item.work.size[1]/2,2.649,-item.z]).length,'sign '+i);
  for(const v of item.lights){
    assert.ok(v>item.at&&v<item.end);
    assert.ok(check(lights,[-x-.565,3.37,-v],[-x-.565,2.898,-v]).length);
    lamps++;
  }
  const stop=wing.stops[existing+i];
  assert.equal(stop[0],'看'+item.work.name);
  assert.equal(wing.observations.get(stop[0]),item.work.note);
  walk(point,stop);
  point=stop.slice(1,3);
  for(const key of [0,1,2,3,4,5,6])walk(point,wing.stops[key]);
  const p={x:point[0],z:point[1],mode:'walk',elevation:0,yaw:stop[3],pitch:stop[4]};
  const link=interchange(p,'port',wing);
  assert.ok(link&&pathTo(p,link,link.stops[0],advance).length,'observatory link');
  assert.ok(wing.near(p)&&!core.near(p));
}
for(const stop of wing.stops.slice(-2)){walk(point,stop);point=stop.slice(1,3);}
assert.ok(core.near({x:point[0],z:point[1],elevation:0}));
const p={x:wing.start[0],z:wing.start[1],mode:'walk',elevation:0,yaw:0,pitch:0};
const nearest=p=>walks.find(w=>w.near(p));
const guide=createVisit(p,null,advance,nearest);
guide.sync();
for(const stop of wing.stops.slice(existing)){
  guide.start();
  assert.ok(guide.moving,stop[0]);
  for(let i=0;i<4200&&guide.moving;i++)guide.update(.016);
  assert.ok(!guide.moving);
  eq(stop[1],p.x);eq(stop[2],p.z);
  assert.equal(guide.feedback(),wing.observations.get(stop[0]));
}
console.log('PASS',items.length,'exhibits',lamps,'lamps',rays,'rays',paving,'aisle',paths,'path samples',positions,'roof samples');
