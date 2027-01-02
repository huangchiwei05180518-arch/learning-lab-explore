import assert from 'node:assert/strict';
import {Box3,Vector3,Group,Raycaster} from '../../vendor/three.module.js';
import {skyDeck as site,gateClockHeight,gateClockRadius} from '../../city/architecture/sites.js';
import {shutters,gateClock,carrierFrame} from '../../city/architecture/sky-housing.js';
import {build,walks,fixtureAt} from '../../city/architecture/sky-studio.js';
import {telescope,deckDecision,ring,posts,axis,orrery,meter} from '../../city/architecture/sky-plan.js';
import {studio} from '../../city/architecture/studio.js';
import {canWalk} from '../../city/places.js';
import {blocks} from '../../city/architecture/blocks.js';
import {builder} from '../../city/district-world.js';
import {sceneBytes} from '../../city/architecture/resources.js';

let tests=0,floor=0,checks=0;
const [x,z]=site.instrument;
const probe=(list,start,end)=>{
  const a=new Vector3(...start),d=new Vector3(...end).sub(a);
  const ray=new Raycaster(a,d.clone().normalize(),.0001,d.length());
  ray.layers.enableAll();tests++;
  return ray.intersectObjects(list,false);
};
const world=(d,h=0,k=0)=>{
  const [p,y,u]=axis(d,h,k);
  return [x+u,y,z-p];
};
function housing(near){
  const list=[],s=studio(list);
  shutters(s,site,near);carrierFrame(s,site,near);gateClock(s,site,near);s.finish();
  new Group().add(...list).updateMatrixWorld(true);
  return list;
}
function clearance(list){
  let spare=Infinity;
  for(const m of list){
    if(!m.isMesh)continue;
    const g=m.geometry,a=g.attributes.position;
    function check(p){
      // The curved western awning hangs below the shutter track.
      if(p.y<2.10)return;
      const h=site.roofAt(...site.world(p.x,p.z));
      assert.ok(h>p.y,'flight '+[p.x,p.y,p.z,h]);
      spare=Math.min(spare,h-p.y);checks++;
    }
    const point=i=>new Vector3().fromBufferAttribute(a,g.index?g.index.getX(i):i).applyMatrix4(m.matrixWorld);
    for(let j=0;j<(g.index||a).count;j+=3){
      const p=point(j),q=point(j+1),r=point(j+2);
      check(p);check(q);check(r);check(p.add(q).add(r).divideScalar(3));
    }
  }
  return spare;
}
// The two mainline signs have a higher mounting point than the old
// entry post. Probe the front and back of the dial above the canopy.
const entry=site.westSigns[0],dial=gateClockHeight(entry);
assert.ok(dial-gateClockRadius>entry.y+entry.height/2+.08);
for(const near of [false,true]){
  const list=housing(near);
  for(const side of [-1,1]){
    const at=(dx,dz=0)=>[entry.x+dx,dial,entry.z+dz];
    assert.ok(probe(list,at(side*.3),at(0)).length);
    assert.ok(probe(list,at(side*.3,.4),at(0,.4)).length);
  }
  // The open strip under both boards is clear of the supports.
  for(const post of site.westSigns){
    for(const a of [-1,1]){
      const z=post.z+a*post.width*.32;
      assert.equal(probe(list,[post.x-.3,1.95,z],[post.x+.3,1.95,z]).length,0);
    }
  }
  const bounds=new Box3().setFromObject(list[0].parent,true);
  assert.ok(bounds.min.x>=-site.radius&&bounds.max.x<site.radius);
  assert.ok(bounds.max.y>4.74);
  // Verify the entire barrel and a clear column of sky, not just the axis.
  let barrel=0;
  for(let i=0;i<=10;i++)for(let j=0;j<32;j++){
    const r=.35*i/10,t=Math.PI*j/16,a=r*Math.cos(t),b=r*Math.sin(t);
    const hit=probe(list,world(-1.45,a,b),world(7.46,a,b));
    if(hit.length)barrel++;
  }
  assert.equal(barrel,0,'barrel or optical path intersects shutter '+barrel);
  for(let i=-4;i<=4;i++)for(let j=-8;j<=8;j++){
    const u=x+.101*i,v=z+.119*j;
    assert.equal(probe(list,[u,2.912,v],[u,6,v]).length,0);
  }
  for(let i=-5;i<=5;i++)for(const a of [-1,1]){
    const h=3.448+.136*i;
    assert.ok(probe(list,[x,h,z+.118],[x+1.89*a,h,z+.118]).length,'missing cheek');
  }
  for(const a of [-1,1]){
    const phi=.372+(Math.PI-.744)*2/22;
    const u=ring*Math.cos(phi),v=ring*Math.sin(phi)*a;
    assert.equal(deckDecision(...site.world(u,v)),false);
    assert.ok(probe(list,[u,3.178,v],[u,.131,v]).length);
  }
  for(let i=0;i<36;i++){
    const t=2*Math.PI*i/36;
    const u=x+1.206*Math.cos(t),v=z+1.206*Math.sin(t);
    assert.ok(probe(list,[u,2.806,v],[u,2.148,v]).length,'track '+i);
  }
  // Eye-height routes under the track, across the central sight and
  // through the two ends of the open terrace.
  for(let i=-22;i<=22;i++)for(let j=-22;j<=22;j++){
    const u=.192*i,v=.192*j;
    if(Math.hypot(u,v)>4.36||!canWalk(...site.world(u,v)))continue;
    assert.equal(probe(list,[u,.17,v],[u,2.139,v]).length,0,'clearance '+[u,v]);floor++;
  }
  for(const s of walks[0].stops){
    const [u,v]=site.local(s[1],s[2]);
    assert.ok(canWalk(s[1],s[2]),s[0]);
    assert.equal(probe(list,[u,.19,v],[u,2.155,v]).length,0);
  }
  for(const [sx,sz,target] of [[2.276,-2.909,world(1.59)],[1.925,2.201,world(-1.41)],[3.896,-.33,world(.13)]]){
    assert.equal(probe(list,[sx,1.757,sz],target).length,0,'sight line '+[sx,sz]);
  }
  for(const a of [-1,1]){
    for(let i=-3;i<=3;i++){
      assert.equal(probe(list,[0,1.76,a*1.32],[i*.041,4.614,-a*5.387]).length,0);
    }
  }
  const margin=clearance(list);
  console.log(near?'near':'street',sceneBytes(list).total,'B; crown',bounds.max.y.toFixed(4),'m, roof margin',margin.toFixed(4));
}
const all=[];
for(const _ of build(all)){}
new Group().add(...all).updateMatrixWorld(true);
// When tracing the axis, the east shutter is a removable teaching
// section. All dashes and both endpoint labels must clear the other half.
assert.ok(all.some(m=>m.userData.revealFor===telescope.id));
const section=all.filter(m=>m.userData.roofPanel&&!m.userData.revealFor);
const fromSide=[3.896,1.757,-.33];
for(let i=0;i<10;i++)for(const d of [0,.115,.231]){
  const aim=world(-1.42+i*.326+d,.027,.565);
  assert.equal(probe(section,fromSide,aim).length,0,'masked axis segment '+i);
}
const visible=all.filter(m=>!m.userData.revealFor&&!m.userData.active&&!m.material?.transparent);
for(const [cx,height] of [[-.35,1.417],[.499,2.608]]){
  for(const dx of [-.203,0,.203])for(const dh of [-.09,0,.09]){
    const [a,b]=telescope.world(cx+dx,.52);
    assert.equal(probe(visible,fromSide,[a,height+dh,b]).length,0,'hidden axis label '+[cx,dx,dh]);
  }
}
const street=[];
blocks.find(b=>b.id===site.id).preview(builder(street));
new Group().add(...street).updateMatrixWorld(true);
const streetSpare=clearance(street);
assert.ok(streetSpare>=.049);
for(const [u,v] of [[-.61,-3.08],[-.358,-2.08],[-4.303,-2.071],[-1.349,-4.491]]){
  assert.ok(canWalk(...site.world(u,v)));
  assert.ok(site.roofAt(...site.world(u,v))>=3.493,'awning gap '+[u,v]);
}
assert.equal(site.roofAt(...site.world(-4.021,0)),0);
for(const sign of [-1,1]){
  assert.equal(canWalk(...site.world(meter.x,meter.z+sign*meter.width*.45)),false);
  assert.equal(canWalk(...site.world(meter.x,sign*.65)),true);
}
assert.ok(site.roofAt(...site.world(meter.x,meter.z))>meter.y+meter.height/2);
const spare=clearance(all);
assert.ok(spare>=.049);
for(const [i,key] of ['skyLight','studyNorth','studySouth','skyAxis','skyAxis','studySky','studySky'].entries()){
  const [,x,z,yaw,pitch]=walks[0].stops[i];
  assert.equal(fixtureAt({x,z,yaw,pitch})?.[0],key);
}
for(const p of [telescope.position,orrery.position,...posts])assert.ok(!canWalk(...site.world(...p)));
console.log('PASS',tests,'rays',floor,'walkable samples',checks,'roof samples, minimum headroom over roof',spare.toFixed(4));
