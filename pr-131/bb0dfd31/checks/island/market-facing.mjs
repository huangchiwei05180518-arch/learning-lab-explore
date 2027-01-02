// Geometry of the shipping signs, the arrow on the pavement and the post.
// The map and the browser suite check that visitors actually reach these eyes.
import assert from 'node:assert/strict';
import {Box3,PerspectiveCamera,Ray,Vector3} from '../../vendor/three.module.js';
import {build,walks,fixtureAt} from '../../city/architecture/market.js';
import {marketSite} from '../../city/architecture/sites.js';
import {rainCourt,buildRainCourt} from '../../city/rain-court.js';
import {eyeHeight} from '../../city/terrain.js';

const signs=[],parts=[];
for(const _ of build(parts)){}
const points=mesh=>{
  const p=mesh.geometry.attributes.position;
  return Array.from({length:p.count},(_,i)=>new Vector3().fromBufferAttribute(p,i));
};
const ink=parts.filter(m=>m.userData.channel==='inlet').flatMap(points);
const insert=ink.filter(p=>p.y>.6),arrow=ink.filter(p=>p.y<.1);
assert.equal(insert.length,4);
assert.ok(arrow.length>8);
const post=new Box3();
buildRainCourt({ball(){},rod(){},box(_,x,y,z,w,h,d){
  if(x===rainCourt.section.x&&z===rainCourt.section.z&&h>.7)
    post.setFromCenterAndSize(new Vector3(x,y,z),new Vector3(w,h,d));
}},()=>{});
assert.ok(!post.isEmpty());
const [frontX]=marketSite.origin;
for(const mesh of parts)if(mesh.geometry)for(const p of points(mesh)){
  if(Math.abs(p.z-(marketSite.plot[3]-.104))<.001&&Math.abs(p.x-frontX)<.9&&p.y>2.36&&p.y<2.73)
    signs.push(p);
}
assert.equal(signs.length,4);
for(const [w,h,fov] of [[1280,900,64],[390,844,98],[320,568,98]]){
  function eye(text){
    const [,x,z,yaw,pitch]=walks[0].stops.find(([t])=>text===t);
    const c=new PerspectiveCamera(fov,w/h,.08,300);
    const [u,v]=marketSite.local(x,z);
    c.position.set(u,eyeHeight,v);
    c.rotation.set(pitch,yaw-marketSite.heading,0,'YXZ');c.updateMatrixWorld();
    return c;
  }
  const read=eye('進市場後小院'),back=eye('找回程箭頭');
  const [x,z]=marketSite.world(read.position.x,read.position.z);
  assert.equal(fixtureAt({x,z,yaw:read.rotation.y+marketSite.heading,elevation:0})[0],'inlet');
  const face=new Box3().setFromPoints(insert).getCenter(new Vector3());
  for(const x of [0,.25,.5,.75,1]){
    const goal=insert[0].clone().lerp(insert[1],x);goal.y=face.y;
    const ray=new Ray(read.position,goal.clone().sub(read.position).normalize());
    const hit=ray.intersectBox(post,new Vector3());
    assert.ok(!hit||hit.distanceTo(read.position)>goal.distanceTo(read.position),'inlet lettering behind post');
  }
  for(const [name,items,camera,margin] of [['inlet',ink,read,96],['exit',signs,back,108]]){
    const uv=items.map(p=>p.clone().project(camera));
    const upper=Math.min(...uv.map(p=>(1-p.y)*h/2)),lower=Math.max(...uv.map(p=>(1-p.y)*h/2));
    assert.ok(uv.every(p=>Math.abs(p.x)<.95&&Math.abs(p.z)<1)&&upper>margin&&lower<h*.95,[name,w,upper,lower]);
    console.log('OK',w,name,Math.floor(upper),Math.ceil(lower));
  }
}
