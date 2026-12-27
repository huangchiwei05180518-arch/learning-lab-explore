// The cabin cross-section must not have a second opaque wall behind its
// transparent windows. Test seated and standing views through both skins.
import assert from 'node:assert/strict';
import * as T from '../../vendor/three.module.js';
import {studio} from '../../city/architecture/studio.js';
import {airfield} from '../../city/architecture/sites.js';
import {wingPoint,sweep} from '../../city/architecture/air-rim.js';
import {displayAircraft,cabin} from '../../city/architecture/aircraft.js';
import {section,sectionRows,vehicles} from '../../city/airport-landside.js';
import {eyeHeight} from '../../city/terrain.js';
import {canWalk} from '../../city/places.js';
import {disposeBlock,sceneBytes} from '../../city/architecture/resources.js';

const list=[],s=studio(list);
cabin(s);s.finish();
const sample=new T.Group().add(...list);
sample.updateMatrixWorld(true);
const solids=list.filter(m=>m.visible&&!m.userData.active&&!m.material.transparent);
const glass=list.filter(m=>m.material.transparent&&m.userData.architecture==='glass');
let rays=0,steps=0;
function cast(a,b,meshes){
  const dir=b.clone().sub(a),distance=dir.length();
  const ray=new T.Raycaster(a,dir.normalize(),.001,distance);
  ray.layers.enableAll();rays++;
  return ray.intersectObjects(meshes,false)[0]?.point;
}
const point=(u,y,v)=>{
  const [x,z]=section.world(u,v);
  return new T.Vector3(x,y,z);
};
const foot=(u,v)=>canWalk(...airfield.world(...section.world(u,v)));
for(const a of [-1,1]){
  for(const v of sectionRows){
    for(const y of [1.482,1.624,1.864]){
      for(const z of [v-.095,v,v+.095]){
        const u=point(a*1.994,y,z),end=point(a*2.682,y,z);
        assert.equal(cast(u,end,solids),undefined,'backed by a wall '+[a,y,z]);
        assert.ok(cast(u,end,glass),'missing pane '+[a,y,z]);
      }
    }
    for(const z of [v-.414,v+.414]){
      const u=point(a*2.008,1.6,z),end=point(a*2.682,1.6,z);
      assert.ok(cast(u,end,solids),'no skin between windows');
      assert.ok(cast(end,u,solids),'missing exterior skin');
    }
    for(const z of [v-.242,v,v+.233]){
      for(const x of [.253,.53,.631,.642,.93,1.457,2.141]){
        assert.equal(foot(x*a,z),x<=.635,'chair bay '+[a,x,z]);steps++;
      }
    }
  }
  for(let i=0;i<118;i++){
    const z=-2.915+i*.05;
    assert.ok(foot(a*.595,z),'aisle closed '+[a,z]);
    const u=point(a*.54,.18,z),q=point(a*.54,1.975,z);
    assert.equal(cast(u,q,solids),undefined,'blocked aisle '+[a,z]);steps++;
  }
}
for(const [u,v] of [[-.117,.813],[.523,.189]]){
  const p=point(u,eyeHeight,v);
  const ray=point(2.344,1.622,sectionRows[1]).sub(p);
  const q=p.clone().addScaledVector(ray,1.38);
  assert.ok(cast(p,q,glass));
  assert.equal(cast(p,q,solids),undefined,'window from aisle');
}
console.log('section',sceneBytes(sample).total,'B',rays,'rays',steps,'positions');
disposeBlock(sample);

const {root}=displayAircraft(),jet=[];
const {width,length}=vehicles.plane;
root.updateMatrixWorld(true);
root.traverse(o=>{if(o.isMesh&&!o.material.transparent&&o.name!=='contact')jet.push(o);});
const axis=(...v)=>root.localToWorld(new T.Vector3(...v));
const spans=[];
for(const a of [-1,1]){
  for(let i=1;i<sweep.length;i++){
    const [x,y,z]=wingPoint(a,i,.31);
    const q=cast(axis(x-a*.006,4.44,z),axis(x-a*.006,.433,z),jet);
    assert.ok(q,'missing wing '+[a,i,x,z]);
    const p=root.worldToLocal(q);
    assert.ok(p.y>=y-.051&&p.y<y+.048,'wing height '+[i,p.y,y]);
    assert.ok(Math.abs(x)<=width/2&&Math.abs(z)<=length/2);
    // Before the camera has fully risen, takeoff beside a tip still
    // needs the roof guard. Checking the fuselage centre misses this.
    const tip=axis(x,y,z);
    assert.ok(airfield.roofAt(...airfield.world(tip.x,tip.z))>tip.y,
      'unprotected wing station '+[a,i,tip.x,tip.z]);
    if(i===sweep.length-1)spans.push(p.y);
  }
  for(let i=0;i<24;i++){
    const t=i*Math.PI/12,x=a*1.708+.301*Math.cos(t),h=.764+.301*Math.sin(t);
    assert.ok(cast(axis(x,h,1.812),axis(x,h,.709),jet),'open engine');
  }
}
assert.ok(Math.abs(spans[0]-spans[1])<.005&&spans[0]>2.373);
const bounds=new T.Box3().setFromObject(root);
assert.ok(bounds.max.y<airfield.roofAt(...airfield.world(vehicles.plane.x,vehicles.plane.z)));
console.log('plane',sceneBytes(root).total,'B',spans,'PASS',rays,'total rays');
disposeBlock(root);
