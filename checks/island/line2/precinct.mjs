// Compare physical positions of the ten star facets and two lenses.
// Use street camera matrices only as observations, never to drive the walk.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import * as T from '../../../vendor/three.module.js';
import {blocks} from '../../../city/architecture/blocks.js';
import {builder} from '../../../city/district-world.js';
import {civic} from '../../../city/architecture/sites.js';
import {build} from '../../../city/architecture/civic.js';
import {eyeHeight,walkingHeight} from '../../../city/terrain.js?v=city-seabed-2';
function solids(list){
  const opaque=[];
  for(const m of list){
    m.updateMatrixWorld(true);
    m.traverse(o=>{if(o.isMesh&&o.visible&&!o.userData.active&&!o.material.transparent)opaque.push(o);});
  }
  return opaque;
}
const far=[],near=[];
blocks.find(b=>b.id===civic.id).preview(builder(far));
for(const _ of build(near)){}
const fixtures={far:solids(far),near:solids(near)};
const [cx,cz]=civic.origin;
const vertex=i=>{
  const a=i*Math.PI/5,r=i%2?.296:.612;
  return new T.Vector3(cx-r*Math.sin(a),5.21+r*Math.cos(a),cz+4.34);
};
const points=[];
for(let i=0;i<10;i++)points.push(vertex(i).add(vertex(i+1)).add(new T.Vector3(cx,5.21,cz+4.491)).divideScalar(3));
for(const side of [-1,1])points.push(new T.Vector3(cx+side*2.768,2.9,cz+3.661));
function visible(level,eye,p){
  const ray=new T.Raycaster(eye,p.clone().sub(eye).normalize(),.002,eye.distanceTo(p)+.006);
  ray.layers.enableAll();
  const hit=ray.intersectObjects(fixtures[level],false)[0];
  return !!hit&&hit.point.distanceTo(p)<.002;
}
function uncovered(screen,p){
  const a=p.clone().applyMatrix4(new T.Matrix4().fromArray(screen.camera.matrix));
  const [x,y,x1,y1]=screen.viewport;
  const u=x+(x1-x)*(a.x+1)/2,v=y+(y1-y)*(1-a.y)/2;
  return Math.max(Math.abs(a.x),Math.abs(a.y),Math.abs(a.z))<1&&
    !screen.labels.some(([, [l,t,r,b]])=>u>=l&&u<=r&&v>=t&&v<=b);
}
for(const level of ['far','near']){
  const count=points.filter(p=>visible(level,new T.Vector3(p.x,p.y,cz+8),p)).length;
  assert.equal(count,points.length,level+' facade should preserve both lamps and all star facets');
  console.error(level,'front hits',count,'/',points.length);
}
const dir=process.argv[2];
console.log('pass,width,view,lod,distance_m,star_face_hits,lights,clear_faces,clear_lights');
for(const run of process.argv.slice(3))for(const w of [320,390,1280]){
  const data=JSON.parse(readFileSync(join(dir,run,String(w),'walk.json')));
  assert(data.passed&&data.width===w);
  for(const key of ['approach','side']){
    const s=data.steps.find(x=>x.tag==='police-station-'+key);
    const level=s.residency.find(([id])=>id===civic.id)[1];
    const {x,z}=s.pose;
    const eye=new T.Vector3(x,walkingHeight(x,z)+eyeHeight,z);
    assert(eye.distanceTo(new T.Vector3(...s.screen.camera.eye))<.01);
    const sight=points.map(p=>visible(level,eye,p));
    const clear=points.map((p,i)=>sight[i]&&uncovered(s.screen,p));
    const counts=a=>[a.slice(0,10).filter(Boolean).length,a.slice(10).filter(Boolean).length];
    const [faces,lamps]=counts(clear);
    // The back of a folded point can face away from one sidewalk.
    assert(faces>=8&&lamps===2,[run,w,key,faces,lamps]);
    console.log([run,w,key,level,s.metres,...counts(sight),...counts(clear)].join(','));
  }
}
