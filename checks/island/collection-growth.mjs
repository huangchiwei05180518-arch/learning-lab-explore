// Run normally, with --append, or with --empty. Change the catalogue before
// any plan is imported. No entry count is part of the building or guide.
import assert from 'node:assert/strict';
import {Vector3,Raycaster} from '../../vendor/three.module.js';
import {collection} from '../../city/architecture/exhibition-data.js';
import {exhibitionRun} from '../../city/architecture/exhibition-plan.js';
const extra=(host,floor)=>({
  host,floor,title:'晶體折面',note:'觀察前後兩側。',id:'shape-'+floor,
  size:[3.596,1.811+floor*.217,2.419],form:'crystal',colours:[0x61abc4,0xc6572b,0x855c77]
});
if(process.argv.includes('--empty'))collection.length=0;
if(process.argv.includes('--append')){
  for(const host of ['physics','art-gallery','museum']){
    for(const floor of host==='art-gallery'?[1]:[1,2,3])collection.push(extra(host,floor));
  }
}
const {labFloor,labRuns}=await import('../../city/architecture/quantum-layout.js');
const {artFloor,artRun}=await import('../../city/architecture/art-layout.js');
const {museumFloor,museumRuns}=await import('../../city/architecture/museum-layout.js');
const {pathTo}=await import('../../city/architecture/visits.js');
const {room}=await import('../../city/architecture/campus-room.js');
const {roomWalkable,roomAdvance}=await import('../../city/places.js');
const {batchMeshes}=await import('../../city/world.js');
const {sceneBytes,disposeBlock,limits}=await import('../../city/architecture/resources.js');
const report=[];
for(const [site,runs] of [[museumFloor,museumRuns],[artFloor,[artRun]],[labFloor,labRuns]]){
  const host=site.id,program=await room(host),parts=[];
  for(const _ of program.build(parts)){}
  const model=batchMeshes(parts);
  model.updateMatrixWorld(true);
  const solids=[],lamps=[];
  model.traverse(m=>{
    if(!m.isMesh||!m.visible)return;
    if(m.userData.architecture==='light')lamps.push(m);
    if(!m.material.transparent&&!m.userData.active)solids.push(m);
  });
  const bytes=sceneBytes(model).total;
  assert.ok(bytes<=limits.resident);
  const advance=(...p)=>roomAdvance(host,...p);
  for(const run of runs){
    const {x,y,half,gate,height,front,back,items,floor}=run;
    const visitor=(z,u=x)=>({x:site.world(u,z)[0],z:site.world(u,z)[1],room:host,elevation:y});
    const free=(u,v)=>roomWalkable(host,...site.world(u,v),y);
    const test={host,floor,count:items.length,x,y,front,back,length:front-back,bytes,
      thickness:[],feet:0,rays:0,lamps:0,labels:0,paths:0};
    report.push(test);
    function hit(u,h,v,a,b,c,to,mesh=solids){
      const [wx,wz]=site.world(u,v);
      const ray=new Raycaster(new Vector3(wx,y+h,wz),new Vector3(a,b,c),0,to);
      ray.layers.enableAll();
      test.rays++;
      return ray.intersectObjects(mesh,false)[0]?.distance;
    }
    const records=collection.filter(e=>e.host===host&&e.floor===floor);
    assert.deepEqual(items.map(i=>i.record),records);
    // An append of a different depth and its undo must keep every old
    // object, sign, lamp count, view and waypoint in its original place.
    const trial={...extra(host,floor),id:'test-append',size:[3.812,2.618,2.115]};
    const extended=exhibitionRun(run,[...collection,trial]);
    assert.equal(extended.items.at(-1).near,back);
    assert.deepEqual(extended.items.slice(0,-1),items);
    assert.deepEqual(extended.stops.slice(0,-2),run.stops.slice(0,-1));
    assert.equal(extended.x,x);
    assert.equal(extended.front,front);
    assert.ok(extended.back<back);
    assert.ok(extended.walkable(x,back,y));
    assert.ok(!extended.walkable(x,extended.back,y));
    assert.deepEqual(exhibitionRun(run,[...records,trial].slice(0,-1)).items,items);
    const zero=exhibitionRun(run,[]);
    assert.equal(zero.front,zero.back);
    assert.ok(!zero.active);
    assert.deepEqual(zero.tours(site),[]);
    assert.deepEqual(zero.via,[]);
    assert.throws(()=>exhibitionRun(run,[trial,trial]));
    assert.throws(()=>exhibitionRun(run,[{...trial,size:[9,1,1]}]));
    assert.equal(free(x,front),!!items.length);
    if(!items.length){
      assert.equal(back,front);
      assert.ok(hit(x,1.72,front+.6,0,0,-1,1.21)>0);
      continue;
    }
    const tour=program.walks.find(w=>w.near(visitor(front-.613)));
    assert.equal(tour.id,host+'-collection-'+floor);
    assert.equal(tour.stops.length,items.length+1);
    assert.ok(site.footprint[2]<=back);
    for(const d of [-1,1]){
      assert.ok(!free(x+d*(gate+.27),front));
      assert.ok(hit(x+d*(gate+.32),1.73,front+.71,0,0,-1,1.42)>0);
      for(const h of [.57,1.76,2.35])assert.equal(hit(x+d*(gate-.36),h,front+.651,0,0,-1,1.301),undefined);
    }
    let start=visitor(front-.613);
    for(const [i,item] of items.entries()){
      const {record,near,z,view,labelY,labelZ,lights}=item;
      const [w,d]=record.size;
      assert.equal(near,i?items[i-1].back:front);
      assert.ok(Math.abs(z-d/2-item.back-1.567)<.0001);
      assert.ok(!free(x,z));
      assert.ok(free(x,view));
      assert.ok(free(x,near));
      assert.equal(run.zone(x,z,y).id,record.id);
      const stop=tour.stops[i];
      assert.equal(stop[0],(i+1)+' · '+record.title);
      assert.equal(tour.observations.get(stop[0]),record.note);
      assert.ok(pathTo(start,tour,stop,advance)?.length);
      test.paths++;
      start=visitor(view);
      // Centre lines of both mounted faces and their labelled approach.
      for(const sign of [-1,1]){
        const distance=hit(x,labelY,labelZ+.5*sign,0,0,-sign,.61);
        assert.ok(Math.abs(distance-.429)<.003,host+' sign '+distance);
        test.labels++;
      }
      test.thickness.push({id:record.id,near,back:item.back,z,view,labelY,labelZ,lights});
      for(const sign of [-1,1]){
        const lane=x+sign*(half-.788);
        // A continuous lane exists on each side, including the former wall.
        const steps=Math.ceil((near-item.back)/.068);
        for(let j=1;j<steps;j++){
          const v=near-(near-item.back)*j/steps;
          if(v>=front-.429||v<back+.401)continue;
          assert.ok(free(lane,v),[host,floor,lane,v]);
          test.feet++;
          if(j%7)continue;
          const down=hit(lane,.246,v,0,-1,0,.25);
          const up=hit(lane,height-.65,v,0,1,0,.72);
          const side=hit(lane,1.537,v,sign,0,0,.884);
          assert.ok(Math.abs(down-.152)<.013);
          assert.ok(Math.abs(up-.576)<.013);
          assert.ok(side>.451&&side<.81);
        }
        assert.equal(hit(lane,1.68,near-.121,0,0,-1,near-item.back-.25),undefined);
        if(i)assert.equal(hit(lane,1.68,near+.45,0,0,-1,.9),undefined);
        assert.ok(!free(x+sign*(half-.1),z));
        assert.ok(!free(x+sign*(w/2+.073),z));
        for(let j=0;j<lights;j++){
          const v=near-(near-item.back)*(j+.5)/lights;
          const h=hit(x+sign*(half-1.216),height-.561,v,0,1,0,.509,lamps);
          assert.ok(Math.abs(h-.3295)<.005,host+' light '+h);
          test.lamps++;
        }
      }
    }
    assert.equal(back,items.at(-1).back);
    assert.ok(!free(x,back));
    assert.ok(!free(x,back-.65));
    for(const sign of [-1,1]){
      const lane=x+sign*(half-.788);
      const final=visitor(back+.72,lane);
      assert.ok(free(lane,back+.72));
      assert.ok(!free(lane,back+.18));
      assert.ok(hit(lane,1.741,back+.71,0,0,-1,.87)>.281);
      assert.ok(pathTo(final,tour,tour.stops.at(-1),advance)?.length);
      test.paths++;
      for(let j=0;j<=40;j++){
        const u=x+sign*(half-.788)*j/40;
        assert.ok(free(u,back+.78));
        test.feet++;
      }
    }
    for(const stop of [...tour.stops].reverse()){
      assert.ok(pathTo(start,tour,stop,advance)?.length);
      start={x:stop[1],z:stop[2],elevation:stop[5],room:host};
      test.paths++;
    }
  }
  disposeBlock(model);
}
assert.equal(report.reduce((n,r)=>n+r.count,0),collection.length);
console.log(JSON.stringify(report,null,2));
