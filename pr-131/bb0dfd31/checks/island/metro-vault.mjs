// Layer-by-layer coverage of the installed street canopy and B1 arch.
// Check both directions through the entrance, the stair and the boarding
// zone. Moving screens/coach are measured separately by metro-clearance.
import assert from 'node:assert/strict';
import {Raycaster,Vector3} from '../../vendor/three.module.js';
import {metroLine as line} from '../../city/architecture/sites.js';
import {metroStations} from '../../city/metro.js';
import {platforms,metroFoot} from '../../city/architecture/metro-plan.js';
import {concourse,gate,platformSigns,platformHeader,trackside} from '../../city/architecture/metro-stop.js';
import {studio} from '../../city/architecture/studio.js';
import {walks} from '../../city/architecture/metro-studio.js';
import {eyeHeight} from '../../city/terrain.js';

function layer(make){
  const list=[],s=studio(list);
  make(s);s.finish();
  for(const m of list)m.updateMatrixWorld(true);
  return list;
}
function project(list,[x,y,z],dy=1,height=4){
  return new Raycaster(new Vector3(x,y,z),new Vector3(0,dy,0),0,height).intersectObjects(list);
}
const tunnel=layer(trackside);
for(const i of [0,1]){
  const p=platforms[i],{stair:t,edge:[l,r],z}=p,at=metroStations[i];
  const open=layer(s=>gate(s,p,at)),down=layer(s=>concourse(s,p));
  const rods=[],boards=[];
  const sign=layer(s=>{
    const {tube,sign}=s;
    s.tube=(c,a,b,...args)=>{
      if(!p.campus&&b[1]>3.7&&a[0]<line.platformX)rods.push([a,b]);
      tube(c,a,b,...args);
    };
    s.sign=(title,...args)=>{
      if(!p.campus&&(title.includes(at.name)||title.includes('市政街'))&&Math.abs(Math.sin(args[5]))>.99)
        boards.push(args);
      sign(title,...args);
    };
    platformSigns(s,p,at,metroStations[1-i]);
  });
  if(!p.campus){
    assert.equal(rods.length,2,'M1 lightbox hangers');
    assert.equal(boards.length,2,'M1 lightbox faces');
    for(const [[x,bottom,v],[,top]] of rods){
      // The former lower trim stood at 2.2715 in this B1 frame.
      const box=project(sign,[x,2,v])[0].point.y;
      const join=project(sign,[x+.03,3,v],-1)[0].point.y;
      const roof=project(down,[x,3,v])[0].point.y;
      assert.ok(box>=2.2715&&box<bottom&&bottom<join&&join<roof&&top>=roof,'M1 box / hanger / vault');
    }
    for(const [x,y,v,w,h,yaw] of boards){
      const start=yaw<0?t.end:line.platformX;
      const eye=new Vector3(start,eyeHeight,z);
      assert.ok((start-x)*Math.sin(yaw)>0,'M1 text faces the wrong way');
      for(const a of [-.49,0,.49])for(const b of [-.49,0,.49]){
        const delta=new Vector3(x,y+a*h,v+b*w).sub(eye);
        const distance=delta.length();
        const ray=new Raycaster(eye,delta.normalize(),0,distance-.002);
        assert.equal(ray.intersectObjects([...sign,...down]).length,0,'M1 obstructed lettering');
      }
    }
  }
  // Each support must overlap the roof above the actual door header.
  // Check the installed meshes, including the seam with the old vault.
  const {x:rail,y:h}=platformHeader;
  for(const dir of [-1,1]){
    const v=z+dir*.908;
    const roof=project(tunnel,[rail,3.31,v])[0].point.y;
    const top=project(sign,[rail,4.12,v],-1)[0].point.y;
    assert.ok(top>=roof&&top-roof<.17,p.code+' unsupported door header');
    const join=new Raycaster(new Vector3(rail-.085,h+.22,v),new Vector3(1,0,0),0,.12);
    assert.ok(join.intersectObjects(sign).length,p.code+' missing support at header');
    assert.ok(!project(down,[20.13,3.106,v],1,.19).length,p.code+' detached hanger at old door line');
  }
  let steps=0,covered=0,daylight=0,arch=0,portal=0;
  // Both campus columns beside the return flight have physical bodies.
  // Probe their footprint separately, then measure the overhead lining
  // and door clearance in the aisle on either side of the posts.
  const column=(x,v)=>p.columns.some(([u,w])=>Math.abs(x-u)<=.19&&Math.abs(v-w)<=.19);
  for(const [x,v] of p.columns){
    assert.equal(metroFoot(...line.world(x,v)),false);
    const front=new Raycaster(new Vector3(x+.326,1.617,v),new Vector3(-1,0,0),0,.33);
    assert.ok(front.intersectObjects(down).length);
  }
  for(let j=0;j<104;j++){
    const d=t.top+(t.end-t.top)*(j+.397)/104;
    const feet=-line.datum*(1-(d-t.top)/(t.end-t.top));
    for(let k=-5;k<=5;k++){
      const [x,v]=t.point(d,k*(t.half-.231)/5);
      const hits=project(open,[x,8.4,v],-1,1.411);
      assert.ok(hits[0]&&hits[0].point.y<=3.43-line.datum,'canopy '+[x,v]);covered++;
      if(hits[0].object.material.transparent)daylight++;
      const clip=project(open,[x,feet+.22,v],1,1.844);
      assert.ok(!clip.length,'obstruction at '+[j,x,v,clip[0]?.point.y]);steps++;
    }
  }
  for(let x=l+.049;x<r-.031;x+=.17){
    for(let v=z-2.322;v<z+2.34;v+=.122){
      if(column(x,v))continue;
      const hit=project(down,[x,1.977,v])[0];
      assert.ok(hit&&hit.point.y<3.904&&hit.point.y>=2.135,'lining '+[x,v,hit?.point.y]);
      arch++;
    }
  }
  for(let u=15.12;u<19.828;u+=.09){
    for(let v=z-.943;v<z+.95;v+=.151){
      if(column(u,v))continue;
      assert.equal(project([...sign,...down],[u,.231,v],1,1.829).length,0);
      portal++;
    }
  }
  assert.ok(daylight>90);
  console.log('OK',p.code,covered,'canopy hits,',daylight,'glass,',steps,'stair volumes,',arch,'vault,',portal,'clear to doors');
}

// Look back towards the campus stairs from the actual return stop. The
// perpendicular name board can cut through the middle of the exit text
// even when the aisle below it is clear. Include the middle of each row.
const campus=platforms.find(p=>p.campus);
const route=walks.find(w=>w.id===campus.id);
const [,ex,ez,heading]=route.stops.at(-2);
const [u,v]=line.local(ex,ez);
const eye=new Vector3(u,eyeHeight,v);
let board;
const exitScene=layer(s=>{
  const print=s.sign;
  s.sign=(text,...args)=>{
    if(text.includes('校園出口'))board=args;
    print(text,...args);
  };
  concourse(s,campus);
  platformSigns(s,campus,metroStations.find(p=>p.id===campus.id),metroStations.find(p=>p.id!==campus.id));
});
assert.ok(board,'campus stair exit sign missing');
const [x,y,z,width,height,yaw]=board;
assert.ok(Math.cos(heading-line.heading-yaw)>.99,'exit faces the arriving passenger');
const covered=[];
for(const row of [-.47,0,.47])for(let i=-6;i<=6;i++){
  const offset=i*width*.08;
  const target=new Vector3(x+offset*Math.cos(yaw),y+height*row,z-offset*Math.sin(yaw));
  const ray=target.sub(eye),distance=ray.length();
  const [hit]=new Raycaster(eye,ray.normalize(),0,distance-.002).intersectObjects(exitScene);
  if(hit)covered.push([row,i,+hit.distance.toFixed(3)]);
}
assert.deepEqual(covered,[],'M2 stair exit occluded at [row,column,distance]');
console.log('OK M2 campus return, all 39 rays clear on the exit sign');
