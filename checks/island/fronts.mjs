// Node 22+. Use the generated meshes at both distances, including rolled
// doors, roof ridges and aerials. Coordinates are transformed like the walker.
import assert from 'node:assert/strict';
import {Raycaster,Vector3} from '../../vendor/three.module.js';
import {blocks} from '../../city/architecture/blocks.js';
import {builder} from '../../city/district-world.js';
import {batchMeshes} from '../../city/world.js';
import {disposeBlock,sceneBytes} from '../../city/architecture/resources.js';

import {canWalk} from '../../city/places.js';
import {fireLight,civicLight} from '../../city/architecture/sites.js';
import {eyeHeight} from '../../city/terrain.js';
import {createEquipment} from '../../city/architecture/equipment.js';

function windows(model,site){
  const equipment=createEquipment({elevation:0},null,()=>{});
  model.traverse(m=>equipment.register(m));equipment.apply();
  const meshes=[];
  model.traverseVisible(m=>{if(m.isMesh)meshes.push(m);});
  function glass(x,z,y,dir,range){
    const [u,v]=site.world(x,z);
    const ray=new Raycaster(new Vector3(u,y,v),dir,.001,range);
    const hits=ray.intersectObjects(meshes,false);
    return hits.length>0&&hits.every(h=>h.object.userData.architecture==='glass');
  }
  const [center,width,front]={fire:[-21.78,1.962,37.61],civic:[-36.11,1.907,37.22],mall:[-9.688,2.466,37.9]}[site.id];
  const outward=new Vector3(Math.sin(site.heading),0,Math.cos(site.heading));
  const clear=[];
  for(const f of [-.45,-.3,-.15,0,.15,.3,.45]){
    const u=center+f*width,v=front-.498;
    // The dispatch counter occupies the recess. Look across the end
    // of the counter from the public aisle, never from the furniture.
    const a=site.id==='fire'?-23.399:u,b=site.id==='fire'?36.91:v;
    const dir=site.id==='fire'?new Vector3(u-a,0,front-b).normalize()
      .applyAxisAngle(new Vector3(0,1,0),site.heading):outward;
    if(canWalk(...site.world(a,b))&&!canWalk(...site.world(u,front))&&
       glass(a,b,eyeHeight,dir,(Math.hypot(a-u,b-front)+.19)*site.scale))clear.push(u);
  }
  console.log(site.id,'window',clear.map(x=>+x.toFixed(3)));
  assert.ok(clear.length>=2,site.id+' needs a visible, blocked window at eye level');
  if(site.id!=='mall'){
    // A ray through each light from the service area must hit glazing
    // only. The map and the equipment behind the sill stay in place.
    const [l,b,z,r,t]=site.id==='fire'?fireLight:civicLight;
    const north=outward.clone().negate();
    for(const f of [.22,.73]){
      const x=l+(r-l)*f;
      assert.ok(glass(x,z+.442,(b+t)/2,north,.651),site.id+' service light blocked');
      assert.ok(!canWalk(...site.world(x,z+.1)),site.id+' service wall no longer blocks');
    }
  }
  if(site.well){
    const {x,z,tip}=site.well;
    let count=0;
    for(const [a,b] of [[.86,.43],[.7,-.35],[-1.15,-.41],[1.22,-.96]]){
      if(glass(x+a,z+b,eyeHeight,new Vector3(0,1,0),tip))count++;
    }
    console.log('open well',count);
    assert.ok(count>=3,'atrium ceiling blocks the glazed well');
  }
}
const pt=new Vector3();
for(const id of ['fire','civic','mall']){
  const b=blocks.find(b=>b.id===id),site=b.site;
  let distantTop;
  for(const high of [false,true]){
    const list=[];
    if(high){
      const area=await b.load();
      for(const _ of (area.build||area)(list)){}
      // The cinema upstairs is requested separately and shares this roof.
      if(id==='mall')for(const _ of (await area.interior.load()).build(list)){}
    }else b.preview(builder(list));
    const model=site.place(batchMeshes(list,b.tile));
    model.updateMatrixWorld(true);
    let top=0,count=0;
    const problems=new Map();
    model.traverse(o=>{
      if(!o.isMesh)return;
      const p=o.geometry.getAttribute('position');
      for(let i=0;i<p.count;i++){
        pt.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);
        if(pt.y<4.3)continue;
        top=Math.max(pt.y,top);
        count++;
        const bound=site.roofAt(pt.x,pt.z);
        if(bound>=pt.y+.04)continue;
        const r=problems.get(bound)||[0,Infinity,-Infinity,Infinity,-Infinity,0];
        r[0]++; r[1]=Math.min(r[1],pt.x);r[2]=Math.max(r[2],pt.x);
        r[3]=Math.min(r[3],pt.z);r[4]=Math.max(r[4],pt.z);r[5]=Math.max(r[5],pt.y);
        problems.set(bound,r);
      }
    });
    console.log(id,high?'near':'distant',top.toFixed(2),count,sceneBytes(model).total);
    for(const [limit,r] of problems)console.log('exceeds',limit,r.map(n=>+n.toFixed(3)));
    if(problems.size)process.exitCode=1;
    assert.ok(count>0);
    if(id==='mall'){
      assert.ok(Math.abs(site.well.tip-top)<.085,'mall lantern missing');
      if(!high)distantTop=top;
      else{
        assert.ok(Math.abs(top-distantTop)<.02,'dome height changed');
        // The atlas also stores paving and the live picture. They must
        // stay out of the group switched off by "收起建築標示".
        const surfaces=list.filter(m=>m.userData.surface);
        const floors=surfaces.filter(m=>!m.userData.film&&!m.userData.channel);
        assert.deepEqual(floors.map(m=>m.userData.shop??'arcade').sort(),
          ['arcade','cinema','clothing-shop','shopping-centre'],'floor lost with labels');
        // The second house has a separate screen. Its unpowered image is
        // always visible and must never count as a fifth floor.
        const screens=surfaces.filter(m=>m.userData.film).map(m=>m.userData);
        assert.deepEqual(screens.map(m=>m.film).sort(),[1,2]);
        assert.ok(screens.some(m=>m.film===1&&m.channel==='projector'&&m.active));
        assert.ok(screens.some(m=>m.film===2&&!m.channel));
      }
    }
    if(id==='civic'){
      const adjoining=blocks.find(b=>b.id==='fire').site;
      assert.equal(site.bounds(site.approach)[1],adjoining.bounds(adjoining.approach)[0]);
      assert.ok(top>site.lantern.antenna,'aerial visible above the room');
      if(!high)distantTop=top;
      else assert.ok(Math.abs(top-distantTop)<.02,'watch room moved at handover');
    }
    if(id==='fire'){
      assert.ok(top>site.tower.head+1,'the drying tower must be visible from both sides of the seam');
      if(!high)distantTop=top;
      else assert.ok(Math.abs(top-distantTop)<.02,'the skyline moved at handover');
      const {foot,top:end}=site.ladder;
      for(const t of [0,.5,1]){
        const [x,y,z]=foot.map((n,i)=>n+(end[i]-n)*t);
        assert.ok(site.roofAt(...site.world(x,z))>y+.91,'flight clearance below the practice ladder rail');
      }
    }
    if(high)windows(model,site);
    disposeBlock(model);
  }
}
