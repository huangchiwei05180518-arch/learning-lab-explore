// Project the actual sign corners through the camera observed by police-turn.py.
// Browser frames are read only. No camera positions or FOV are forced here.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Vector3, Matrix4} from '../../vendor/three.module.js';
import {civic} from '../../city/architecture/sites.js';
import {civicLintel,civicNameplate,civicNumber,civicHallPlate} from '../../city/architecture/civic-plan.js';
import {build} from '../../city/architecture/civic.js';

const parts=[],points=new Set();
for(const _ of build(parts)){}
const key=(x,y,z)=>[x,y,z].map(v=>Math.round(v*1e4)).join(',');
for(const part of parts){
  const p=part.geometry?.attributes.position;
  if(p)for(let i=0;i<p.count;i++)points.add(key(p.getX(i),p.getY(i),p.getZ(i)));
}
function sign(title,x,y,z,w,h,side=false){
  const corners=[];
  for(const i of [-.5,.5])for(const j of [-.5,.5]){
    const a=x+(side?0:w*i),b=y+h*j,c=z+(side?w*i:0);
    assert.ok(points.has(key(a,b,c)),title+' missing model corner '+[a,b,c]);
    const [X,Z]=civic.world(a,c);
    corners.push(new Vector3(X,b,Z));
  }
  return {title,corners};
}
// Do not let the camera and nearby map reserve a different sign than the
// mesh. Each rectangle is mounted in the same local frame as the arch.
for (const [title,[dx,y,dz,w,h]] of [
  ['110',civicNumber],['警察局',civicNameplate],['市民資訊廳',civicHallPlate]
]) {
  sign(title,civic.hall[0]+dx,y,civic.origin[1]+dz,w,h);
}
const edge=([x,,,width],side)=>x+side*width/2;
assert.ok(edge(civicNumber,1)<edge(civicNameplate,-1));
assert.ok(Math.abs(edge(civicNumber,-1)-edge(civicLintel,-1))<1e-6);
assert.ok(Math.abs(edge(civicNameplate,1)-edge(civicLintel,1))<1e-6);
const diagram=sign('社區服務路線',-36.689,2.264,28.667,2.636,1.438);
const crossing=[
  sign('路口模型',-36.263,2.333,31.92,1.752,.384),
  sign('行人穿越道',-35.998,.92,33.074,1.12,.203),
  sign('路口棋盤',-36.866,.92,33.074,.569,.202)
];
const expected={
  'stop-05':crossing,'crossing-on':crossing,'stop-08':[diagram],'dispatch-on':[diagram],
  west:[sign('巡邏車棚',-42.425,1.699,30.187,1.084,.235,true)],
  'stop-13':[sign('社區服務車',-43.066,2.514,37.216,2.304,.346)]
};
function check(frames){
  for(const [tag,boards] of Object.entries({...expected,'car-return':expected['stop-13']})){
    const {width,height,left,top,covers,fov,projection,inverse}=frames[tag];
    const m=new Matrix4().fromArray(projection).multiply(new Matrix4().fromArray(inverse));
    for(const {title,corners} of boards){
      const a=corners.map(v=>v.clone().applyMatrix4(m));
      assert.ok(a.every(v=>Math.abs(v.z)<1),title);
      const xs=a.map(q=>(1+q.x)*width/2),ys=a.map(q=>(1-q.y)*height/2);
      const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
      const margin=Math.min(x0,width-x1,y0,height-y1);
      console.log(JSON.stringify({width,height,tag,title,fov,margin,x0,x1,y0,y1}));
      assert.ok(margin>3,title+' clipped');
      for(const {key,x,y,r,b} of covers){
        const overlap=Math.min(x1+left-x,r-x0-left,y1+top-y,b-y0-top);
        assert.ok(overlap<=0,title+' behind '+key+' by '+overlap);
      }
    }
  }
}
if(process.argv[2]==='--stdin')check(JSON.parse(readFileSync(0)));
else for(const path of process.argv.slice(2))check(JSON.parse(readFileSync(path)).readouts);
if(process.argv.length===2)console.log('PASS civic sign geometry. Supply police-turn.py walk.json to check framing.');
