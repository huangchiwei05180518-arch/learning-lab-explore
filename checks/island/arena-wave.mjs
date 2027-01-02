// Check the new overhangs in the geometry sent to both street and hall.
// Independently sweep the spectator route and its two sets of cross aisles.
import assert from 'node:assert/strict';
import {Raycaster,Vector3} from '../../vendor/three.module.js';
import {gym,stationSite} from '../../city/architecture/sites.js';
import {blocks} from '../../city/architecture/blocks.js';
import {builder} from '../../city/district-world.js';
import {batchMeshes} from '../../city/world.js';
import {sceneBytes,disposeBlock} from '../../city/architecture/resources.js';
import {edgeAt,along} from '../../city/architecture/arena-forms.js';
import {sportsAdvance,sportsZone,stand as a,sportsSkyFloor} from '../../city/sports-integration.mjs';
import {court} from '../../packages/sports-hall/v2/layout.mjs';
import {roofAt} from '../../city/walk.js';

// Test the actual flight query at both edges where the rail roof used to
// hide the taller canopy, plus a control over just the rail shelter.
for(const [x,z] of [[-49.78,-2.02],[-49.87584,2.8283]]){
  const rail=stationSite.roofAt(x,z),wave=sportsSkyFloor(x,z);
  assert.ok(rail>0&&wave>rail);
  assert.equal(roofAt(x,z),wave);
}
assert.equal(roofAt(-46.8,-2.02),stationSite.roofAt(-46.8,-2.02));


const block=blocks.find(b=>b.site===gym);
const heights=[];
for(const near of [false,true]){
  const list=[];
  if(near){
    const room=await block.load();
    for(const _ of room.build(list)){}
  }else block.preview(builder(list));
  const group=batchMeshes(list,block.tile);
  group.updateMatrixWorld(true);
  const solids=group.children.filter(m=>m.isMesh&&m.visible&&!m.material.transparent&&!m.userData.active);
  let rays=0;
  function hit(x,y,z,dx,dy,dz){
    const v=new Vector3(dx,dy,dz);
    const ray=new Raycaster(new Vector3(x,y,z),v.clone().normalize(),0,v.length());
    ray.layers.enableAll();rays++;
    return ray.intersectObjects(solids,false)[0]?.point;
  }
  const rise=hit(.031,9,31.913,0,-6,0)?.y;
  assert.ok(rise>6.01&&rise<6.77,'raised central crown '+rise);
  const edge=[];
  for(const sign of [-1,1]){
    const y=hit(6.754*sign,9,30.579,0,-6,0)?.y;
    assert.ok(y>4.951&&y<rise-.466,'wave returns to the outer jamb '+y);
    edge.push(y);
    for(const pos of [2,4,6,8,10,12]){
      const x=sign*(edgeAt(pos+14)-edgeAt(14))+edgeAt(14)+.012;
      const taper=along(x);
      const end=sign>0?30.09+1.29*taper:gym.footprint[2]-.53-.96*taper;
      for(const drop of [.328,.696]){
        const p=hit(x,gym.ceiling(x,end)-drop,end+sign,0,0,-sign*1.388);
        assert.ok(p,'open edge '+[x,end,drop]);
        assert.ok(Math.abs(p.z-end)<.385);
      }
    }
  }
  for(let i=0;i<=24;i++)for(let j=0;j<=8;j++){
    const x=(i-12)*.217;
    assert.equal(hit(x,.282+j*.336,35.9,0,0,-6.872),undefined,'blocked pedestrian opening');
  }
  for(const x of [-2.789,-1.624,.034,1.624,2.789])for(const y of [3.537,4.197,4.872]){
    const dz=30.399-38.4;
    assert.equal(hit(0,1.61,38.4,x,y-1.61,dz),undefined,'fascia obscures name');
  }
  heights.push([rise,...edge]);
  console.log(near?'close':'far',rays,'rays',JSON.stringify({rise,edge,mesh:sceneBytes(group).total}));
  disposeBlock(group);
}
for(const [i,h] of heights[0].entries())assert.ok(Math.abs(heights[1][i]-h)<.129);

let feet=0;
for(const sign of [-1,1]){
  let pos=gym.world(-a.lane,a.turn),h=0;
  function walk(x,z,height){
    const to=gym.world(x,z),from=pos,n=Math.ceil(Math.hypot(to[0]-from[0],to[1]-from[1])/.079);
    for(let i=1;i<=n;i++){
      const next=to.map((v,k)=>from[k]+(v-from[k])*i/n);
      const y=sportsAdvance(...pos,h,...next);
      assert.ok(y>=0&&y<1.3&&Number.isFinite(y),'invalid landing '+next);
      assert.ok(Math.abs(y-h)<.145);
      pos=next;h=y;feet++;
    }
    assert.ok(Math.abs(h-height)<.0001);
  }
  walk(-a.lane,0,0);
  for(let i=0;i<a.rows;i++){
    const seat=-a.front-i*a.depth-(a.depth-a.seatDepth)*.5;
    const y=(i+1)*a.rise*gym.scale;
    walk(seat,0,y);walk(seat,sign*(a.end-.308),y);
    assert.match(sportsZone(...pos,h),new RegExp('第'+(i+1)+'排'));
    assert.equal(sportsAdvance(...pos,h,...gym.world(seat,sign*a.end)),null,'end rail');
    walk(seat,sign*4.2,y);
    assert.equal(sportsAdvance(...pos,h,...gym.world(seat-.37,sign*4.2)),null,'chair');
    walk(seat,0,y);
  }
  walk(-a.lane,0,0);
  assert.equal(sportsAdvance(...pos,0,...gym.world(-a.rail,0)),null,'sideline rail');
  walk(-a.lane,a.turn,0);
}
console.log('PASS',feet,'spectator steps on both sides, three rows, barriers and return');

// Check both nominal seated height and the walking camera against the
// actual indoor meshes, including chair backs, guardrail and block signs.
const list=[];
const room=await block.load();
for(const _ of room.build(list)){}
for(const m of list)if(m.userData.fromStreet)m.visible=false;
const interior=await room.interior.load();
for(const _ of interior.build(list)){}
const group=batchMeshes(list,block.tile);
group.updateMatrixWorld(true);
const solids=group.children.filter(m=>m.isMesh&&m.visible&&!m.material.transparent&&!m.userData.active);
let rays=0;
for(const side of [-1,1]){
  for(let i=0;i<a.rows;i++){
    const x=-a.front-i*a.depth-(a.depth-a.seatDepth)/2;
    for(const z of [1.85,4.02,5.89,7.43]){
      for(const eye of [1.24,1.76]){
        const from=new Vector3(x,(i+1)*a.rise+eye/gym.heightScale,z*side);
        for(const end of [[0,.201,0],[0,1.68,court.ring-.6],[0,1.68,.6-court.ring],[-6.62,.33,1.548],[6.62,.33,1.548]]){
          const v=new Vector3(...end).sub(from);
          const ray=new Raycaster(from,v.clone().normalize(),.025,v.length());
          ray.layers.enableAll();rays++;
          const hit=ray.intersectObjects(solids,false)[0];
          assert.ok(!hit,`blocked court view at ${[i+1,z,side,eye]} to ${end} by ${hit?.point.toArray()}`);
        }
      }
    }
  }
}
console.log('PASS',rays,'sightlines from both seating banks to the ball court');
disposeBlock(group);
