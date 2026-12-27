// Test the real near and street meshes without a renderer. Walks and
// vehicle movements are additionally covered by shuttle.mjs and curb.py.
import assert from 'node:assert/strict';
import * as T from '../../vendor/three.module.js';
import {busLine as line} from '../../city/architecture/sites.js';
import {canopies,stops,dutyDesk} from '../../city/architecture/shuttle-plan.js';
import {stopRoof} from '../../city/architecture/shuttle-crowns.js';
import {dispatch,stopFurniture} from '../../city/architecture/shuttle-stop.js';
import {studio} from '../../city/architecture/studio.js';
import {shell} from '../../city/architecture/shell.js';
import {sceneBytes} from '../../city/architecture/resources.js';
import {eyeHeight,walkingHeight} from '../../city/terrain.js?v=city-seabed-2';

const point=([x,z])=>[x,walkingHeight(x,z)+eyeHeight,z];
const arrays={street:[],near:[]};
let rays=0,tops=0;
function shoot(list,at,target){
  const a=new T.Vector3(...at),d=new T.Vector3(...target).sub(a);
  const ray=new T.Raycaster(a,d.clone().normalize(),.0001,d.length());
  ray.layers.enableAll();rays++;
  return ray.intersectObjects(list,false);
}
function inspect(list){
  let margin=Infinity,height=-Infinity;
  for(const m of list){
    m.updateMatrixWorld();
    const g=m.geometry,idx=g.index,a=g.attributes.position;
    const read=i=>new T.Vector3().fromBufferAttribute(a,idx?idx.getX(i):i).applyMatrix4(m.matrixWorld);
    function check(p){
      if(p.y<2.25)return;
      const roof=line.roofAt(...line.world(p.x,p.z));
      assert.ok(roof-p.y>.028,'clearance '+[p.x,p.y,p.z,roof]);
      margin=Math.min(margin,roof-p.y);height=Math.max(height,p.y);tops++;
    }
    for(let i=0;i<(idx||a).count;i+=3){
      const a=read(i),b=read(i+1),c=read(i+2);
      check(a);check(b);check(c);check(a.add(b).add(c).divideScalar(3));
    }
  }
  return {margin,height};
}
for(const p of stops){
  const {id,i}=p;
  const [x,y,z,w,d]=canopies[i],side=i===2?-1:1;
  const [a,b]=[x+(i?.241:0)*side,z+(d/2+.067)*side];
  const h=y-.206;
  const metrics=[];
  for(const near of [false,true]){
    const list=[],s=near?studio(list,0,0,0,44):shell(list);
    if(near){
      stopFurniture(s,p);
      if(!i)dispatch(s);
    }else stopRoof(s,i,false);
    s.finish();
    arrays[near?'near':'street'].push(...list);
    const {margin,height}=inspect(list);
    metrics.push(height);
    const opaque=list.filter(m=>m.userData.architecture!=='glass'&&!m.userData.active);
    if(near){
      for(const fixture of [p.map,p.pole]){
        const camera=point(fixture.views[0]);
        if(fixture===p.map){
          for(let j=-4;j<=4;j++)for(let k=-3;k<=3;k++){
            const [cx,cy,cz]=p.map.mount();
            const target=[cx+j*.187,cy+1.356+k*.158,cz+side*.121];
            const hits=shoot(opaque,camera,target);
            assert(!hits.length,[id,'route panel',j,k,hits[0]?.point.toArray()]);
          }
        }
        const [label,...at]=fixture.ports[0];
        assert(!shoot(opaque,camera,at).length,label);
      }
      if(!i)for(const [label,...at] of dutyDesk.ports){
        const hits=shoot(opaque,point(dutyDesk.views[0]),at);
        assert(!hits.length||hits[0].point.distanceTo(new T.Vector3(...at))<.18,label);
      }
      // Read both ends and centre of every stop name from the approach.
      for(const k of [-1,0,1])for(const dx of [-1.091,0,1.091])for(const dy of [-.144,0,.144]){
        const hits=shoot(opaque,[x+k*1.313,1.897,z+side*(d/2+3.075)],[a+dx,h+dy,b+side*.002]);
        assert(!hits.length,[id,k,dx,dy,'face',hits[0]?.point.toArray()]);
      }
    }
    // An unobstructed 2.1-m head zone over the public edge and waiting
    // point. Fixed low equipment is at the back or outside this strip.
    for(let n=0;n<=28;n++){
      const u=x-w*.472+n*w*.944/28,v=z+side*(d/2-.08);
      const floor=walkingHeight(u,v);
      assert(!shoot(opaque,[u,floor+.102,v],[u,floor+2.1,v]).length,[id,'headroom',u,v]);
    }
    if(i!==1){
      const u=x+(i?-.592:.381),v=z+.209*side;
      const hits=shoot(list,[u,2.681,v],[u,5.1,v]);
      assert(hits.some(k=>k.object.userData.architecture==='glass'),[id,'translucent roof',near]);
    }
    console.log(id,near?'near':'street','height',height.toFixed(3),'margin',margin.toFixed(3));
  }
  assert(Math.abs(metrics[0]-metrics[1])<.025);
}
console.log('PASS',rays,'rays',tops,'height samples',sceneBytes(arrays.street).total,'street B',sceneBytes(arrays.near).total,'curb B');
