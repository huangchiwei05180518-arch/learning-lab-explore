// Use the scene's actual local sign rectangles and fixture mounts. Atlas
// pixel sizes are unrelated to how much of a label the visitor can read.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Matrix4,Vector3} from '../../vendor/three.module.js';
import {airfield,harbour} from '../../city/architecture/sites.js';
import {airPlan} from '../../city/architecture/air-zones.js';
import {claimBelt} from '../../city/architecture/air-fittings.js';
import {passageDesk,bridge} from '../../city/architecture/pier-deck.js';
import {ferryCounter,passageChart,helm} from '../../city/passenger-service.js?v=city-passenger-service-1';
import {studio} from '../../city/architecture/studio.js';

const frames={
  ferryTicket:[harbour,ferryCounter,['售票服務台','號碼機','A 12','A 12　候船']],
  ferryMap:[harbour,passageChart,['pier-true','pier-false']],
  rudder:[harbour,helm,['岸上模擬駕駛台','舵輪回正','向左轉舵']],
  airClaim:[airfield,airPlan.mounted.find(b=>b.id==='claim-1').frame,
    ['行李提領   01','抵達      IS 17','核對標籤','IS 17   已提領','取件']]
};
const boards=new Map(),rods=[];
const tools=studio([]);
function record(id,x,y,z,w,h,angle=0){
  if(!Object.values(frames).some(([, ,names])=>names.includes(id)))return;
  assert.equal(angle,0);
  assert.ok(!boards.has(id),id);
  boards.set(id,{x,y,z,w,h});
}
passageDesk({...tools,sign:record,art:record});
bridge({...tools,sign:record});
claimBelt({...tools,sign:record,tube:(color,p,q,r)=>{
  if(p[1]>2&&q[1]>3)rods.push({p,q,r});
}},frames.airClaim[1]);
for(const [, ,names] of Object.values(frames))for(const key of names)assert.ok(boards.has(key),key);
assert.equal(rods.length,2);
const title=boards.get('行李提領   01');
for(const {p,q,r} of rods){
  assert.ok(p[1]>title.y+title.h/2 && Math.max(p[2],q[2])+r<title.z,'rod crosses the reclaim sign');
}
function corners(frame,site,label){
  const {x,y,z,w,h}=boards.get(label),points=[];
  for(const i of [-.5,.5])for(const j of [-.5,.5]){
    const [X,Z]=site.world(...frame.world(x+i*w,z));
    points.push(new Vector3(X,(frame.mount()[1]+y+j*h)*(site.heightScale??1)+(site.datum??0),Z));
  }
  return points;
}
function inspect(row){
  const {camera,occluders}=row.readout;
  const {width,height,left,top,projection,inverse}=camera;
  const project=new Matrix4().multiplyMatrices(new Matrix4().fromArray(projection),new Matrix4().fromArray(inverse));
  const [site,frame,labels]=frames[row.control];
  const [x,z,yaw,pitch]=site.pose(frame.views[0]);
  const p=row.pose;
  assert.ok(Math.hypot(p.x-x,p.z-z,Math.atan2(Math.sin(p.yaw-yaw),Math.cos(p.yaw-yaw)),p.pitch-pitch)<.001,row.tag);
  const bounds=[];
  for(const id of labels){
    const points=corners(frame,site,id).map(v=>v.applyMatrix4(project));
    assert.ok(points.every(v=>Math.abs(v.z)<1),id);
    const xs=points.map(v=>(1+v.x)*width/2),ys=points.map(v=>(1-v.y)*height/2);
    const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
    const margin=Math.min(x0,y0,width-x1,height-y1);
    assert.ok(margin>=3,row.tag+' '+id+' outside the viewer by '+(-margin));
    for(const {key,x,y,r,b} of occluders){
      const overlap=Math.min(x1+left-x,r-x0-left,y1+top-y,b-y0-top);
      assert.ok(overlap<=0,[row.tag,id,key,overlap].join(' '));
    }
    bounds.push({id,x0,x1,y0,y1,margin});
  }
  return {tag:row.tag,control:row.control,width,height,fov:camera.fov,bounds};
}
for(const file of process.argv.slice(2)){
  const trial=JSON.parse(readFileSync(file));
  assert.ok(trial.passed&&!trial.software&&!trial.physical);
  const results=trial.steps.filter(row=>row.readout).map(inspect);
  const keys=results.map(record=>record.control);
  const want=[];
  if(trial.steps.some(s=>s.tag==='port-03'))want.push('ferryTicket','ferryTicket','ferryMap','ferryMap','rudder','rudder');
  if(trial.steps.some(s=>s.tag==='air-09'))want.push('airClaim','airClaim');
  assert.ok(want.length);
  assert.deepEqual(keys,want);
  for(const r of results)console.log(JSON.stringify(r));
}
