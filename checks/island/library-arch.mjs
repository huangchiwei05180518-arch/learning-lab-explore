// Doorway, wooden soffit and the moving blades at the reading seats.
import assert from 'node:assert/strict';
import {Vector3,Raycaster} from '../../vendor/three.module.js';
import {library as site} from '../../city/architecture/sites.js';
import {blocks} from '../../city/architecture/blocks.js';
import {builder} from '../../city/district-world.js';
import {batchMeshes} from '../../city/world.js';
import {disposeBlock} from '../../city/architecture/resources.js';
import {canWalk} from '../../city/places.js';

const block=blocks.find(b=>b.site===site),[door]=site.entrances.library;
const cast=(x,y,z,u,v,w,d,parts)=>new Raycaster(
  new Vector3(x,y,z),new Vector3(u,v,w),.001,d).intersectObjects(parts,false)[0]?.distance;
for(const near of [false,true]){
  const list=[];
  if(near){
    for(const _ of (await block.load()).build(list)){}
  }else block.preview(builder(list));
  const model=batchMeshes(list,block.tile);
  model.updateMatrixWorld(true);
  const solid=model.children.filter(m=>m.isMesh&&!m.material.transparent&&!m.userData.active&&m.userData.channel!=='libraryShade');
  let crown=0,doorway=0;
  for(let i=-18;i<=18;i++){
    const x=door+i*.04;
    for(const y of [.82,1.71,2.05]){
      assert.equal(cast(x,y,-1.79,0,0,1,2.297,solid),undefined);
      doorway++;
    }
    assert.ok(canWalk(...site.world(x,.08)));
    const h=cast(x,3.4,-1.434,0,1,0,.92,solid);
    if(h&&h>.17&&h<.853)crown++;
  }
  assert.ok(crown>=25,crown);
  console.log(near?'near':'far',doorway,'doorway rays',crown,'wood soffit rays');
  if(near){
    const glass=model.children.filter(m=>m.userData.architecture==='glass');
    const stats=[];
    for(const active of [false,true]){
      const shades=model.children.filter(m=>m.userData.channel==='libraryShade'&&m.userData.active===active);
      assert.equal(shades.length,1);
      const attr=shades[0].geometry.attributes.position;
      let outside=0;
      for(let i=0;i<attr.count;i++)if(attr.getZ(i)<0)outside=Math.min(outside,attr.getZ(i));
      // Front of the equipment bank vs inner surface of the ivory sill.
      assert.ok(outside>-.519&&outside<-.3,outside);
      let window=0,sight=0;
      const panel=[...solid,...shades];
      for(let i=0;i<480;i++){
        const x=2.958+(i+.5)*2.456/480;
        if(!cast(x,1.688,.36,0,0,-1,.97,glass))continue;
        window++;
        assert.ok(!canWalk(...site.world(x,.095)));
        if(!cast(x,1.688,.36,0,0,-1,1.179,panel))sight++;
      }
      console.log(active?'turned':'initial',outside,'outer edge',window,'glass rays',sight,'clear rays');
      assert.ok(window>400&&sight>0);
      stats.push(sight);
    }
    assert.ok(stats[0]>stats[1]*2&&stats[0]>178);
  }
  disposeBlock(model);
}
