// Read the real walking positions, including the independent anonymous pass.
// Count actual lines of sight to the windscreen, destination light, two
// headlamps and tyres. A roof emblem facing away scores no front detail.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import * as T from '../../vendor/three.module.js';
import {blocks} from '../../city/architecture/blocks.js';
import {builder} from '../../city/district-world.js';
import {endBadge} from '../../city/architecture/shuttle-crowns.js';
import {canopies,stops} from '../../city/architecture/shuttle-plan.js';
import {eyeHeight,walkingHeight} from '../../city/terrain.js?v=city-seabed-2';
const group=blocks.find(b=>b.id==='shuttle'),parts=[];
group.preview(builder(parts));
const opaque=parts.filter(m=>!m.material.transparent);
for(const mesh of opaque)mesh.updateMatrixWorld(true);
const marks=[[0,.12,.0725],[0,.484,.0725],[-.38,-.325,.073],[.38,-.325,.073],[-.38,-.611,.064],[.38,-.611,.064]];
function measure(eye,projection,origin,normal,across,r){
  const vector=eye.clone().sub(origin);
  const front=vector.dot(normal)>.08;
  const width=front?Math.acos(T.MathUtils.clamp(vector.clone().addScaledVector(across,r).normalize()
    .dot(vector.clone().addScaledVector(across,-r).normalize()),-1,1))*180/Math.PI:0;
  let clear=0,onScreen=0,margin=Infinity;
  for(const [x,y,offset] of marks){
    const goal=origin.clone().addScaledVector(across,x*r).addScaledVector(normal,offset);
    goal.y+=y*r;
    const ray=new T.Raycaster(eye,goal.clone().sub(eye).normalize(),.001,eye.distanceTo(goal)+.005);
    ray.layers.enableAll();
    const hit=ray.intersectObjects(opaque,false)[0];
    if(front&&hit&&hit.point.distanceTo(goal)<.002){
      clear++;
      if(!projection)continue;
      const p=goal.clone().applyMatrix4(new T.Matrix4().fromArray(projection.camera.matrix));
      const [a,b,c,d]=projection.viewport;
      const u=a+(c-a)*(1+p.x)/2,v=b+(d-b)*(1-p.y)/2;
      const edges=projection.labels.map(([, [x0,y0,x1,y1]])=>Math.max(x0-u,u-x1,y0-v,v-y1));
      const gap=Math.min(...edges,u-a,c-u,v-b,d-v);
      if(gap>0&&Math.abs(p.z)<=1)onScreen++;
      margin=Math.min(margin,gap);
    }
  }
  return {width,clear,onScreen,margin};
}
function badges(i){
  const [x,y,z,w,d]=canopies[i],sign=i===2?-1:1;
  const dx=[1.604,-1.304,-1.218][i]*sign,items=[];
  for(const side of [-1,1]){
    items.push([new T.Vector3(x+dx,y-.149,z+side*(d/2-.011)),new T.Vector3(0,0,side),new T.Vector3(1,0,0),i===2?.279:.347]);
  }
  const [edge,drop,r,offset]=endBadge(i);
  for(const s of [-1,1]){
    items.push([new T.Vector3(x+s*edge,y+drop,z+offset),new T.Vector3(s,0,0),new T.Vector3(0,0,-s),r]);
  }
  return items;
}
const root=process.argv[2];
let projected=0,exposed=0,shots=0,all=0,any=0,rays=0;
console.log('visit,width,site,position,faces,visible_features,angular_width_deg,screen_features,screen_gap_css_px');
// Explicit directory names allow a second pass at the exact old coordinates
// as well as a fresh pair of walks. The default uses the new field visits.
const requested=process.argv.slice(3);
const runs=requested.length?requested:['after','blind'];
assert.equal(runs.length,2);
for(const run of runs)for(const w of [320,390,1280]){
  const data=JSON.parse(readFileSync(join(root,run,String(w),'walk.json')));
  assert(data.passed&&data.width===w);
  for(const {i,id} of stops)for(const which of ['approach','side']){
    const snap=data.steps.find(row=>row.tag==='shuttle-'+id+'-'+which);
    assert(snap.residency.some(([k,v])=>k==='shuttle'&&v==='far'));
    const {x,z}=snap.pose;
    const eye=new T.Vector3(x,walkingHeight(x,z)+eyeHeight,z);
    const results=badges(i).map(args=>measure(eye,snap.screen,...args));
    const best=results.sort((a,b)=>b.onScreen-a.onScreen||b.clear-a.clear||b.width-a.width)[0];
    assert(Number.isFinite(best.width));
    assert(best.clear===6&&best.width>3,[run,w,id,which,best]);
    if(snap.screen){
      const actual=new T.Vector3(...snap.screen.camera.eye);
      assert(eye.distanceTo(actual)<.01,[w,id,which,eye.toArray(),actual.toArray()]);
      projected++;
      if(best.onScreen===6)exposed++;
    }
    if(best.clear===6)all++;
    if(best.clear)any++;
    shots++;rays+=results.length*marks.length;
    console.log([run,w,id,which,results.length,best.clear,best.width.toFixed(3),snap.screen?best.onScreen:"",snap.screen?best.margin.toFixed(3):""].join(','));
  }
}
assert.equal(shots,36);
if(!requested.length)assert.equal(projected,shots,'Expected a live street camera record at every stop');
assert.equal(exposed,projected,'Label or screen boundary in front of a badge detail');
console.error('street views',shots,'at least one point',any,'all six',all,'rays',rays,'measured screens',projected,'six detail centres outside labels',exposed);
