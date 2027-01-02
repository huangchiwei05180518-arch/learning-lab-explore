// Render both versions of the terminal with and without the packing step.
// Every indexed corner must point to exactly the same attributes in order.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {duringBuild,sceneBytes} from '../../city/architecture/resources.js';
import {Group} from '../../vendor/three.module.js';
const terminal=await import('../../city/architecture/terminal.js');
let replaced=0;
const hook=registerHooks({resolve(spec,ctx,next){
  if(spec==='./terminal-batches.js'&&ctx.parentURL.endsWith('terminal.js?raw')){
    replaced++;
    const url=next(spec,ctx).url;
    const source=`export {terminalSheet} from '${url}';export function* terminalBatches(list,steps){yield* steps;}`;
    return {url:'data:text/javascript,'+encodeURIComponent(source),shortCircuit:true};
  }
  return next(spec,ctx);
}});
const original=await import('../../city/architecture/terminal.js?raw');
hook.deregister();
assert.equal(replaced,1);
function build(site){
  const marker=new Group(),list=[marker],meter={bytes:0,peak:0};
  const emitted=[],it=site.build(list);
  while(!duringBuild(meter,()=>it.next()).done)emitted.push(list.length-1);
  assert.equal(list.shift(),marker);
  assert.equal(meter.bytes,0);
  const parts=[];
  for(const obj of list)obj.traverse(s=>{if(s.isMesh)parts.push(s);});
  return {emitted,list,parts,meter,stats:sceneBytes(list),soft:sceneBytes(list,true)};
}
for(const [name,base,version] of [['airfield',original,terminal],
    ['interior',await original.interior.load(),await terminal.interior.load()]]){
  const a=build(base),b=build(version);
  assert.deepEqual(a.emitted,b.emitted);
  assert.equal(a.list.length,b.list.length);
  assert.equal(a.parts.length,b.parts.length);
  assert.equal(a.stats.triangles,b.stats.triangles);
  assert.equal(a.stats.materials,b.stats.materials);
  assert.equal(a.stats.textures,b.stats.textures);
  let corners=0,points=0,packed=0;
  for(let i=0;i<a.parts.length;i++){
    const p=a.parts[i],q=b.parts[i];
    assert.equal(p.userData.architecture,q.userData.architecture);
    assert.equal(p.layers.mask,q.layers.mask);
    assert.deepEqual(p.matrix.elements,q.matrix.elements);
    assert.equal(p.material.type,q.material.type);
    const before=p.geometry,after=q.geometry;
    assert.deepEqual(before.boundingSphere,after.boundingSphere);
    assert.deepEqual(Object.keys(before.attributes),Object.keys(after.attributes));
    const m=before.index.count;
    assert.equal(m,after.index.count);
    if(before.attributes.position.count!==after.attributes.position.count){
      packed++;
      assert.ok(after.attributes.position.count<before.attributes.position.count);
      points+=before.attributes.position.count-after.attributes.position.count;
      assert.ok(!before.attributes.uv&&!before.attributes.normal);
    }
    for(const [k,x] of Object.entries(before.attributes)){
      const y=after.attributes[k];
      assert.equal(x.array.constructor,y.array.constructor);
      assert.equal(x.normalized,y.normalized);
      assert.equal(x.itemSize,y.itemSize);
      for(let j=0;j<m;j++)for(let u=0;u<x.itemSize;u++){
        if(!Object.is(x.array[before.index.array[j]*x.itemSize+u],y.array[after.index.array[j]*y.itemSize+u]))
          assert.fail([name,i,k,j,u].join(' '));
      }
    }
    corners+=m;
  }
  assert.ok(packed>0&&b.stats.total<a.stats.total&&b.soft.total<a.soft.total);
  assert.equal(points*30,a.stats.total-b.stats.total);
  assert.ok(b.meter.peak+b.stats.cpu<=a.meter.peak+a.stats.cpu);
  console.log(JSON.stringify({name,corners,points,packed,triangles:a.stats.triangles,
      saved:a.stats.total-b.stats.total,software:a.soft.total-b.soft.total,
      scratch:[a.meter.peak,b.meter.peak],segments:a.emitted}));
}
