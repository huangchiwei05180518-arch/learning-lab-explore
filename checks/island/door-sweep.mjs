// Inspect the actual triangles at eye level, separate from the feet and
// the planner's wall rectangles. Only consider the current floor/door.
import assert from 'node:assert/strict';
import * as T from '../../vendor/three.module.js';
import {walks,pathTo,indoorFloor} from '../../city/architecture/visits.js';
import {blocks} from '../../city/architecture/blocks.js';
import {districtById} from '../../city/districts.js';
import {sportsAdvance} from '../../city/sports-integration.mjs?v=city-bia-visible-4';
import {eyeHeight,walkingHeight} from '../../city/terrain.js?v=city-seabed-2';
import {batchMeshes} from '../../city/world.js';
import {stairEyeLevel} from '../../city/mall-stairs.js';
import {mall} from '../../city/architecture/sites.js';
import {canWalk} from '../../city/places.js';

function advance(x,z,y,tx,tz){
  const g=sportsAdvance(x,z,y,tx,tz);
  if(g!==undefined)return g;
  const h=indoorFloor(x,z,y,tx,tz);
  return h===0&&!canWalk(tx,tz)?null:h;
}
function round(v){return typeof v==='number'?Number(v.toFixed(3)):v;}
function index(model){
  const grid=new Map();
  model.updateMatrixWorld();
  model.traverse(m=>{
    if(!m.isMesh||m.userData.architecture==='light')return;
    const g=m.geometry,attrs=g.attributes;
    const pos=attrs.position,key=m.userData;
    const vertex=i=>new T.Vector3().fromBufferAttribute(pos,g.index?g.index.getX(i):i).applyMatrix4(m.matrixWorld);
    for(let i=0;i<(g.index?.count??pos.count);i+=3){
      const t=new T.Triangle(vertex(i),vertex(i+1),vertex(i+2));
      const {min,max}=new T.Box3().setFromPoints([t.a,t.b,t.c]);
      if(max.y<.9)continue;
      const row={t,min,max,key};
      for(let x=Math.floor(min.x-.6);x<=Math.floor(max.x+.6);x++)
        for(let z=Math.floor(min.z-.6);z<=Math.floor(max.z+.6);z++){
          const id=x*2048+z;
          if(!grid.has(id))grid.set(id,[]);
          grid.get(id).push(row);
        }
    }
  });
  const eye=new T.Vector3(),hit=new T.Vector3();
  return ({x,z,elevation:h})=>{
    const y=walkingHeight(x,z)+stairEyeLevel(...mall.local(x,z),h)+eyeHeight;
    let best=.6,near;
    for(const {t,min,max,key} of grid.get(Math.floor(x)*2048+Math.floor(z))||[]){
      if(x<min.x-best||x>max.x+best||z<min.z-best||z>max.z+best)continue;
      if(key.channel&&key.active!==(key.channel==='upperLift'&&h>1.275))continue;
      // The tour crosses a turnstile on a swiped card. Its own flaps are open,
      // the neighbouring lanes stay shut.
      if(key.lock&&x>=key.area[0]&&x<=key.area[1]&&z>=key.area[2]&&z<=key.area[3])continue;
      const a=key.motion==='cab'?y-h:y;
      if(a<min.y-best||a>max.y+best)continue;
      eye.set(x,a,z);
      t.closestPointToPoint(eye,hit);
      const d=eye.distanceTo(hit);
      if(d>=best)continue;
      best=d;near={point:[x,a,z].map(round),wall:[...min.toArray(),...max.toArray()].map(round),
        part:[key.architecture,key.channel,key.motion,key.shop].filter(Boolean)};
    }
    return {d:best,...near};
  };
}
for(const id of ['mall','gym']){
  const block=blocks.find(b=>b.id===id),mod=await block.load(),list=[];
  for(const _ of (mod.build||mod)(list)){}
  if(mod.interior){
    const room=await mod.interior.load();
    for(let i=list.length-1;i>=0;i--)if(list[i].userData.fromStreet)list.splice(i,1);
    for(const _ of room.build(list)){}
  }
  const scene=block.site.place(batchMeshes(list,block.tile));
  const dist=index(scene);
  let current;
  const routeList=id==='mall'?['shopping-centre','mall-balcony','cinema']:['sports'];
  for(const place of routeList){
    const walk=(id==='mall'?walks:mod.walks).find(w=>w.id===place);
    if(!current){
      const [x,z]=walk.start??districtById.get(place).entry;
      current={x,z,elevation:0};
    }
    for(const [n,stop] of walk.stops.entries()){
      if(place==='shopping-centre'&&n===4)break;
      if(place==='cinema'&&n<4)continue;
      const path=pathTo(current,walk,stop,advance);
      assert(path.length,stop[0]);
      let worst=dist(current),visited=0;
      function probe(){
        const sample=dist(current);
        if(sample.d<worst.d)worst=sample;
        visited++;
      }
      for(const [x1,z1] of path){
        const {x:x0,z:z0}=current;
        const count=Math.max(1,Math.ceil(Math.hypot(x1-x0,z1-z0)/.055));
        for(let i=1;i<=count;i++){
          const x=x0+(x1-x0)*i/count,z=z0+(z1-z0)*i/count;
          const h=advance(current.x,current.z,current.elevation,x,z);
          assert.notEqual(h,null,[place,stop[0],x,z].join(' '));
          current={x,z,elevation:h};
          probe();
        }
      }
      if(place==='shopping-centre'&&n===3)for(let i=1;i<=36;i++){
        current.elevation=2.55*(i/36);probe();
      }
      const step=place+' '+(n+1)+' '+stop[0];
      // Conservative sphere for the corner of the near plane, across
      // 320 portrait and the 844 × 390 landscape camera.
      assert(worst.d>.19,step+' eye close to solid '+JSON.stringify(worst));
      console.log('PASS',step,visited,'samples, eye clearance >=',Math.floor(worst.d*1000)/1000);
    }
  }
}
