import assert from 'node:assert/strict';
import {Group,Raycaster,Vector3,Box3} from '../../vendor/three.module.js';
import {spaceCentre as site} from '../../city/architecture/sites.js';
import {transferFrame} from '../../city/architecture/transfer-bay.js';
import {walks,build,fixtureAt} from '../../city/architecture/spaceport.js';
import {opening,devices,portDecision} from '../../city/architecture/port-plan.js';
import {canWalk} from '../../city/places.js';
import {shell} from '../../city/architecture/shell.js';
import {sceneBytes} from '../../city/architecture/resources.js';

const [w,e,n,b]=site.hall;
let rays=0,samples=0,points=0;
function probe(list,start,end){
  const a=new Vector3(...start),d=new Vector3(...end).sub(a);
  const ray=new Raycaster(a,d.clone().normalize(),.0001,d.length());
  ray.layers.enableAll();rays++;
  return ray.intersectObjects(list,false);
}
function crown(list){
  let margin=Infinity;
  for(const m of list){
    if(!m.isMesh)continue;
    const g=m.geometry,a=g.attributes.position;
    const read=i=>new Vector3().fromBufferAttribute(a,g.index?g.index.getX(i):i).applyMatrix4(m.matrixWorld);
    function check(p){
      if(p.y<3.16||p.x>e+.613||p.x<w-.796||Math.abs(p.z)>5.59)return;
      const roof=site.roofAt(...site.world(p.x,p.z));
      assert.ok(roof-p.y>.036,'clearance '+[p.x,p.y,p.z,roof]);
      margin=Math.min(margin,roof-p.y);points++;
    }
    for(let i=0;i<(g.index||a).count;i+=3){
      const a=read(i),b=read(i+1),c=read(i+2);
      check(a);check(b);check(c);check(a.add(b).add(c).divideScalar(3));
    }
  }
  return margin;
}
function assemble(list){
  const parent=new Group().add(...list);parent.updateMatrixWorld(true);
  return new Box3().setFromObject(parent,true);
}
function aisle(list){
  for(let i=-12;i<=12;i++)for(let j=1;j<=12;j++){
    const h=.128+j*.186;
    assert.equal(probe(list,[w-.72,h,i*.091],[e+.722,h,i*.091]).length,0,'sight line '+[i,j]);
  }
  for(const u of [w,e])for(let k=-13;k<=13;k++){
    const z=k*.104;
    assert.equal(probe(list,[u-.902,1.573,z],[u+.9,1.573,z]).length,0);
  }
}
for(const near of [false,true]){
  const frame=[],s=shell(frame);transferFrame(s,site,near);s.finish();
  const box=assemble(frame);
  assert.ok(box.max.y>7.35&&box.max.y<7.55);
  aisle(frame);
  if(!near&&site.gallery)for(const offset of [-.31,0,.31]){
    const x=-site.gallery.x+offset;
    for(const y of [.47,1.7,2.27])
      assert.equal(probe(frame,[x,y,n+.8],[x,y,n-.8]).length,0,'outer gallery doorway');
  }
  const gap=crown(frame);
  assert.ok(Number.isFinite(gap));
  console.log(near?'near':'street',sceneBytes(frame).total,'B, clearance',gap.toFixed(4));
}
const list=[];
for(const _ of build(list)){}
assemble(list);
const gap=crown(list);
aisle(list);
const blocked=(u,v)=>!canWalk(...site.world(u,v));
for(let i=0;i<=153;i++)for(let j=-6;j<=6;j++){
  const x=w-2.4+(e-w+3.505)*i/153,z=j*.134;
  assert.ok(!blocked(x,z),'crossing '+[x,z]);
  assert.equal(probe(list,[x,.176,z],[x,2.32,z]).length,0,'overhead '+[x,z]);
  samples++;
}
for(const u of [w,e])for(const d of [-1,1]){
  const dir=u===w?-1:1;
  for(let i=0;i<=40;i++){
    const z=(opening+.129+(b-opening-.321)*i/40)*d;
    assert.ok(blocked(u,z));
    assert.equal(portDecision(...site.world(u+dir*.195,z)),false);
    assert.equal(probe(list,[u+dir*.303,.181,z],[u+dir*.303,2.207,z]).length,0,'projection '+[u,z]);
    samples++;
  }
  for(let bay=0;bay<4;bay++)for(let i=1;i<=5;i++)for(let j=1;j<=6;j++){
    const z=d*(2.197+(b-2.197)*(bay+i/6)/4),h=.645+j*.297;
    const at=probe(list,[u+dir*.649,h,z],[u-dir*.291,h,z]);
    assert.ok(at.length&&at.every(r=>r.object.material.transparent),'glazing '+[u,z,h]);
  }
}
for(const [i,key] of ['missionBoard','crewSeal','crewWindow','studyThrust','recovery','studyFlight','studyBoard'].entries()){
  const [,x,z,yaw,pitch]=walks[0].stops[i];
  assert.equal(fixtureAt({x,z,yaw,pitch})?.[0],key);
  assert.ok(canWalk(x,z));
}
for(const [d] of devices)assert.ok(blocked(...d.position));
assert.ok(blocked(...site.mast)&&blocked(...site.pad));
const panels=list.filter(m=>m.userData.roofPanel);
assert.ok(panels.length>=2);
for(let i=0;i<37;i++){
  const x=w+.17+(e-w-.34)*i/36;
  for(const z of [-4.77,-3.51,-2.077,-.427,.315,2.097,3.5,4.6]){
    const top=probe(panels,[x,7.669,z],[x,3.27,z]);
    assert.ok(top.length,'roof '+[x,z]);
  }
}
console.log('PASS',rays,'rays',samples,'floor samples',points,'roof samples, minimum margin',gap.toFixed(4));
