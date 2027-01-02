// Every planted tree against the space swept by the island coach and the
// shuttle. Trees and lines have different owners, so neither plan sees this.
import assert from 'node:assert/strict';
import {stationSite as rail,busLine} from '../../city/architecture/sites.js';
import {grove} from '../../city/architecture/z01-ground.js';
import {blocks} from '../../city/architecture/blocks.js';
import {railFrame,islandPlatforms} from '../../city/station-line.js';
import {shuttleLegs,shuttleLength,shuttlePose,shuttleEnvelope} from '../../city/shuttle.js?v=city-shuttle-1';
import {canWalk} from '../../city/places.js';

const trees=[...grove.map(([x,z,h],i)=>({id:'plaza '+i,x,z,h})),
  ...blocks.flatMap(b=>(b.site?.trees||[]).map(([u,v,h],i)=>{
    const [x,z]=b.site.world(u,v);
    return {id:b.id+' '+i,x,z,h:h*b.site.scale,site:b.site};
  }))];
// Half extents of the tested coach envelope in coach-clearance.mjs.
const coach=[5.123,1.251];
const gap=([x,z],angle,[length,width],t)=>{
  const c=Math.cos(angle),s=Math.sin(angle),dx=t.x-x,dz=t.z-z;
  return Math.hypot(Math.max(0,Math.abs(c*dx-s*dz)-length),Math.max(0,Math.abs(s*dx+c*dz)-width));
};
const poses=[],stops=islandPlatforms.map(p=>p.z),first=Math.min(...stops),last=Math.max(...stops);
for(let i=0;i<=1800;i++){
  const d=first+(last-first)*i/1800,[u,v,angle]=railFrame(d);
  poses.push({at:rail.world(u,v),angle:angle+rail.heading,box:coach,line:'coach',d});
}
// The bus heading is its own forward axis, a quarter turn from its length.
for(let i=0;i<shuttleLegs.length;i++)for(let k=0;k<=500;k++){
  const p=shuttlePose(i,shuttleLength(i)*k/500);
  poses.push({at:[p.x,p.z],angle:p.yaw+Math.PI/2,box:[shuttleEnvelope.halfLength,shuttleEnvelope.halfWidth],line:'bus '+i,d:k});
}
let nearest=Infinity;
for(const t of trees)for(const p of poses){
  // The far and near crowns both stay inside .334 of the height.
  const room=gap(p.at,p.angle,p.box,t),crown=p.line==='coach'?t.h*.334:0;
  assert.ok(room-crown>.3,t.id+' stands '+room.toFixed(2)+' m from the '+p.line+' at '+p.d.toFixed(1));
  if(p.line==='coach')nearest=Math.min(nearest,room-crown);
}
// The seat looks down the line. Keep the next fourteen metres of track open.
for(let i=0;i<=900;i++)for(const way of [-1,1]){
  const d=first+(last-first)*i/900,eye=rail.world(...railFrame(d));
  for(let a=2;a<=14;a+=.5){
    const at=d+way*a;
    if(at<first||at>last)break;
    const end=rail.world(...railFrame(at)),L=Math.hypot(end[0]-eye[0],end[1]-eye[1]);
    for(const t of trees){
      const k=Math.max(0,Math.min(1,((t.x-eye[0])*(end[0]-eye[0])+(t.z-eye[1])*(end[1]-eye[1]))/L/L));
      const off=Math.hypot(t.x-eye[0]-k*(end[0]-eye[0]),t.z-eye[1]-k*(end[1]-eye[1]));
      assert.ok(off>t.h*.06+.3,t.id+' hides the track at '+d.toFixed(1));
    }
  }
}
for(const t of trees)if(t.site){
  assert.equal(canWalk(t.x,t.z),false,t.id+' has no collision');
  // A whole crown inside the site's own margin keeps the flight roof over it.
  for(let a=0;a<6.28;a+=.3){
    const r=t.h*.32,x=t.x+r*Math.cos(a),z=t.z+r*Math.sin(a);
    assert.ok(t.site.roofAt(x,z)>=t.h,t.id+' crown open to flight');
  }
}
console.log('OK',trees.length,'trees,',poses.length,'vehicle poses, closest crown',nearest.toFixed(2)+' m from the coach');
