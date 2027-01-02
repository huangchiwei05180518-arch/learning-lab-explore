// Check the new physical details against captured eyes, including the segment
// between consecutive paints. No synthetic camera or game movement is used.
import assert from 'node:assert/strict';
import {existsSync,readFileSync,readdirSync} from 'node:fs';
import * as T from '../../../vendor/three.module.js';
import {blocks} from '../../../city/architecture/blocks.js';
import {studio} from '../../../city/architecture/studio.js';
import {doorTravel} from '../../../city/architecture/civic-landmarks/hospital-threshold.js';
import {hospitalPlan} from '../../../city/architecture/civic-landmarks/hospital-plan.js';
import {canWalk} from '../../../city/places.js';
import {pierIn,pierPlane,pierFloor} from '../../../city/passenger-pier.js';
import {serviceObstacle} from '../../../city/passenger-service.js';
import {sceneBytes,disposeBlock} from '../../../city/architecture/resources.js';

const [area,dir,...widths]=process.argv.slice(2);
const {site}=blocks.find(b=>b.id===area);
const [draw]=Object.values(await import('../../../city/architecture/civic-landmarks/'+area+'.js'));
const pieces=[],s=studio(pieces);
draw(s);s.finish();
const model=site.place(new T.Group().add(...pieces));
model.updateMatrixWorld(true);
const triangles=[];
const probe=new T.Vector3(),nearest=new T.Vector3();
for(const mesh of pieces){
  const g=mesh.geometry,p=g.attributes.position;
  assert.ok(!mesh.material.map&&!mesh.userData.channel);
  if(mesh.userData.architecture==='light'||mesh.userData.gate)continue;
  const vertex=i=>new T.Vector3().fromBufferAttribute(p,g.index?g.index.getX(i):i).applyMatrix4(mesh.matrixWorld);
  for(let j=0;j<(g.index?.count??p.count);j+=3){
    const a=vertex(j),b=vertex(j+1),c=vertex(j+2);
    assert.ok([a,b,c].every(v=>v.toArray().every(Number.isFinite)));
    const tri=new T.Triangle(a,b,c);
    if(tri.getArea()<1e-10)continue;
    const box=new T.Box3().setFromPoints([a,b,c]);
    triangles.push({tri,box});
  }
}
console.log(area,triangles.length,'nondegenerate triangles',sceneBytes(model).total,'B including GPU');
assert.ok(triangles.length);
// Inspect low parts on the ground and, for the pier only, relative to
// the sloping deck. A person on the beach may not enter from its sides.
function lowSurface({x,y,z}){
  if(area==='port'){
    const [u,v]=site.local(x,z);
    if(u>=pierPlane.foot){
      const offset=Math.abs(v-pierPlane.z);
      const depth=offset<=pierPlane.half+.07?pierFloor(u):0;
      if(y<depth-.12||y>depth+2.08)return false;
      assert.ok(!pierIn(x,z)&&offset>pierPlane.walkHalf+.02,'on deck '+[u,y,v]);
      if(offset>pierPlane.half+.07||u<pierPlane.foot+.19)
        assert.ok(!canWalk(x,z),'on shore '+[u,y,v]);
      return true;
    }
    if(y<.21||y>2.08)return false;
    assert.ok(serviceObstacle(x,z),'unblocked shore '+[u,y,v]);
    return true;
  }
  if(y<.21||y>2.08)return false;
  assert.ok(!canWalk(x,z),'unblocked solid '+[x,y,z]);
  return true;
}
let samples=0;
for(const {tri:{a,b,c}} of triangles){
  for(const [from,to] of [[a,b],[b,c],[c,a]]){
    const steps=Math.max(1,Math.ceil(from.distanceTo(to)/.025));
    for(let i=0;i<=steps;i++)if(lowSurface(probe.lerpVectors(from,to,i/steps)))samples++;
  }
}
console.log(samples,'low solid samples inside collision');
if(area==='clinic'){
  for(let x=1.68;x<4.57;x+=.01)
    for(const side of [-1,1])assert.ok(canWalk(...site.world(side*x,1.19)), 'sill '+x);
  for(let z=.92;z<=4.74;z+=.01)
    for(const x of [-1.22,0,1.22])assert.ok(canWalk(...site.world(x,z)),'door '+x+','+z);
  console.log('Door jambs and transfer bays clear');
}
const read=f=>JSON.parse(readFileSync(f,'utf8'));
const ground=({x,z})=>assert.ok(canWalk(x,z)||pierIn(x,z),'outside walkable space '+x+','+z);
for(const w of widths.length?widths:[1280,320,390]){
  const base=dir+'/'+w;
  const names=readdirSync(base).filter(f=>new RegExp('^'+area+'-[0-9]{2}$').test(f));
  assert.ok(names.length);
  const checkedRear={inner:0,outer:0};
  let count=0,best=Infinity,where;
  for(const name of names){
    const {samples}=read(base+'/'+name+'/path.json');
    let from;
    for(const {x,y,z} of samples){
      const eye=new T.Vector3(x,y,z);
      from??=eye;
      const n=Math.max(1,Math.ceil(eye.distanceTo(from)/.025));
      for(let i=1;i<=n;i++){
        probe.lerpVectors(from,eye,i/n);
        ground(probe);
        if(area==='clinic'){
          const [x,z]=site.local(probe.x,probe.z);
          const rear=hospitalPlan.gardenDoor;
          if(rear){
            for(const gate of ['inner','outer']){
              const dz=Math.abs(z-rear[gate]);
              if(dz>.204||Math.abs(x)>rear.gap+.04)continue;
              const open=doorTravel(x*hospitalPlan.entry/rear.gap,hospitalPlan.outer+rear.outer-z,gate,true);
              const gap=Math.max(0,rear.gap*.998*open-Math.abs(x));
              assert.ok(Math.hypot(gap,Math.max(0,dz-.08))>.10,'rear '+gate+' door '+x+','+z);
              checkedRear[gate]++;
            }
          }
          for(const gate of ['inner','outer']){
            const dz=Math.abs(z-hospitalPlan[gate]);
            if(dz>.204)continue;
            const open=doorTravel(x,z,gate,true);
            const gap= Math.max(0,hospitalPlan.entry*.998*open-Math.abs(x));
            assert.ok(Math.hypot(gap,Math.max(0,dz-.08))>.10,gate+' door '+x+','+z);
          }
        }
        for(const {tri,box} of triangles){
          if(box.distanceToPoint(probe)>=best)continue;
          tri.closestPointToPoint(probe,nearest);
          const d=nearest.distanceTo(probe);
          if(d<best){best=d;where=name;}
        }
        count++;
      }
      from=eye;
    }
  }
  assert.ok(best>.1 && Number.isFinite(best),where+' clearance '+best);
  console.log(w,names.length,'stops',count,'sweep samples, nearest added solid',best.toFixed(4),where);
  if(area==='clinic'&&hospitalPlan.gardenDoor){
    assert.ok(checkedRear.inner>25&&checkedRear.outer>25);
    console.log(w,'rear-door intervals',checkedRear.inner,checkedRear.outer);
  }
  const extraPaths={library:['read','deck'],air:['boundary'],port:['boundary']};
  for(const tag of extraPaths[area]||[]){
    const folder=dir+'/'+tag+'/'+w;
    if(!existsSync(folder+'/walk.json'))continue;
    const extra=read(folder+'/walk.json');
    assert.ok(extra.passed&&!extra.smoothnessWarnings?.length);
    let checked=0;
    for(const leg of extra.motion){
      const {begin,samples}=read(folder+'/'+leg.tag+'/path.json');
      let from=begin;
      for(const to of samples){
        const n=Math.max(1,Math.ceil(Math.hypot(to.x-from.x,to.z-from.z)/.025));
        for(let j=1;j<=n;j++){
          probe.set(from.x+(to.x-from.x)*j/n,to.y,from.z+(to.z-from.z)*j/n);
          ground(probe);
          for(const {tri,box}of triangles){
            if(box.distanceToPoint(probe)>.1)continue;
            tri.closestPointToPoint(probe,nearest);
            assert.ok(nearest.distanceTo(probe)>.1,leg.tag+' '+probe.toArray());
          }
          checked++;
        }
        from=to;
      }
    }
    console.log(w,tag,checked,'additional positions clear');
  }
  if(existsSync(base+'/walk.json')){
    const trip=read(base+'/walk.json');
    if(trip.mapStops){
      assert.ok(trip.passed);
      const legs=trip.motion.filter(leg=>leg.tag.includes('-to-'));
      assert.equal(legs.length,8);
      const bounds=new T.Box3().setFromObject(model);
      let checked=0;
      for(const {tag} of legs){
        const {begin,samples,end}=read(base+'/'+tag+'/path.json');
        const start={...begin,y:samples[0].y};
        let from=start;
        for(const to of [...samples,{...end,y:samples.at(-1).y}]){
          const n=Math.max(1,Math.ceil(Math.hypot(to.x-from.x,to.z-from.z,to.y-from.y)/.025));
          for(let i=0;i<=n;i++){
            probe.set(from.x+(to.x-from.x)*i/n,from.y+(to.y-from.y)*i/n,from.z+(to.z-from.z)*i/n);
            ground(probe);
            if(bounds.distanceToPoint(probe)<=.1){
              for(const {tri,box} of triangles){
                if(box.distanceToPoint(probe)>.1)continue;
                tri.closestPointToPoint(probe,nearest);
                assert.ok(nearest.distanceTo(probe)>.1,tag+' '+probe.toArray());
              }
            }
            if(i)checked++;
          }
          from=to;
        }
      }
      console.log(w,legs.length,'street legs',checked,'intervals clear on walkable surfaces');
    }
  }
  const road=dir+'/road/'+w;
  if(existsSync(road+'/walk.json')){
    const trip=read(road+'/walk.json');
    if(!trip.passed)continue;
    let points=0;
    for(const leg of trip.motion){
      const {begin,samples}=read(road+'/'+leg.tag+'/path.json');
      let from=begin;
      for(const to of samples){
        const n=Math.max(1,Math.ceil(Math.hypot(to.x-from.x,to.z-from.z)/.025));
        for(let i=1;i<=n;i++){
          ground({x:from.x+(to.x-from.x)*i/n,z:from.z+(to.z-from.z)*i/n});
          points++;
        }
        from=to;
      }
    }
    assert.equal(trip.motion.length,2);
    console.log(w,points,'cross-district samples on walkable surfaces');
  }
}
disposeBlock(model);
