// Exercise a temporary wall mount without adding any exhibit to the catalogue.
import assert from 'node:assert/strict';
import {Vector3,Raycaster} from '../../vendor/three.module.js';
import {school,library} from '../../city/architecture/sites.js';
import {schoolPlan,libraryPlan,campusBlocked} from '../../city/architecture/learning-plan.js';
import {campusWing} from '../../city/architecture/campus-wing.js';
import {fitInterior} from '../../city/architecture/interior-plan.js';
import {blocks} from '../../city/architecture/blocks.js';
import {batchMeshes} from '../../city/world.js';
import {disposeBlock,sceneBytes,limits} from '../../city/architecture/resources.js';

for(const [site,plan,name,channels] of [
  [school,schoolPlan,'class-wall',['question','classWeigh','airFlow']],
  [library,libraryPlan,'returns-wall',['bookQuery','scanLoan','sortBooks','bookReturn']]
]){
  const block=blocks.find(b=>b.site===site),module=await block.load();
  const address=site.id, parts=[];
  for(const _ of module.build(parts)){}
  const shell=batchMeshes(parts,block.tile);
  assert.ok(!shell.children.some(m=>channels.includes(m.userData.channel)&&m.userData.channel!=='airFlow'));
  // A cutaway is useful only if the viewer can actually see the devices.
  // Aim down at a sitting desk and the self-service reader, clear of beams.
  const [u0,v0]=site===school?[-4.63,2.87]:[-.82,.86];
  shell.updateMatrixWorld(true);
  const ray=new Raycaster(new Vector3(u0,8,v0),new Vector3(0,-1,0),0,5.3);
  const hits=ray.intersectObjects(shell.children.filter(x=>x.isMesh),false);
  assert.ok(hits.length&&hits.every(h=>h.object.userData.roofPanel),address+' cutaway');
  const contents=await module.interior.load();
  const additions=[];
  for(const _ of contents.build(additions)){}
  const detailed=batchMeshes(additions);
  for(const key of channels)assert.ok(detailed.children.some(m=>m.userData.channel===key),key);
  const total=sceneBytes(shell).total+sceneBytes(detailed).total;
  assert.ok(total<limits.resident);
  disposeBlock(shell);disposeBlock(detailed);
  assert.equal(plan.byId.size,2);
  assert.equal(plan.mounted.length,0);
  const route=module.walks[0];
  for(const [,x,z] of route.stops.slice(0,-1)){
    const pos={x,z,elevation:0};
    assert.ok(module.interior.contains(pos));
    assert.ok(module.interior.area(pos));
  }
  const free=plan.byId.get(name);
  let called=0;
  const fixture={
    action:['probe','test'],body:[-.19,.19,-.09,.09],view:[0,1.2,0,0],reach:[-.33,.33,.25,1.64],
    caption:'probe',note:'probe note',ports:{probe:[0,1.14,.09]},
    async load(){
      called++;
      return s=>s.box(0x255760,0,1.1,0,.38,.36,.18);
    }
  };
  const trial=fitInterior(plan.zones,{[name]:fixture},{lookAt:true});
  assert.equal(called,0);
  assert.equal(trial.mounted.length,1);
  assert.equal(trial.observations.get('probe'),'probe note');
  const [a,base,b,angle]=free.pose;
  const [key,px,py,pz]=trial.ports[0];
  assert.equal(key,'probe');
  assert.ok(Math.hypot(px-a-.09*Math.sin(angle),py-base-1.14,pz-b-.09*Math.cos(angle))<1e-6);
  assert.equal(trial.byId.get(name).zone,free.zone);
  const [u,,v]=free.pose;
  assert.ok(trial.blocked(u,v));
  assert.equal(plan.blocked(u,v),false);
  const [,x,z,yaw,pitch]=trial.stops[0];
  const p={x,z,yaw,pitch,elevation:0};
  assert.ok(!campusBlocked(...site.world(x,z))&&!trial.blocked(x,z),'approach '+name);
  assert.equal(trial.at(p)?.[0],'probe');
  assert.ok(!trial.at({...p,yaw:yaw+Math.PI}));
  assert.ok(!plan.at(p));
  const withProbe=campusWing(site,trial,'probe','./'+address+'-interior.js',module.fixtureAt);
  const room=await withProbe.load();
  assert.equal(called,1);
  const [wx,wz,heading]=site.pose([x,z,yaw]);
  const world={x:wx,z:wz,yaw:heading,pitch,elevation:0};
  assert.equal(room.fixtureAt(world)?.[0],'probe');
  assert.notEqual(module.fixtureAt(world)?.[0],'probe');
  const full=[];
  for(const _ of room.build(full)){}
  assert.ok(full.length>additions.length);
  disposeBlock(batchMeshes(full));
  assert.equal(plan.mounted.length,0);
  assert.equal(route.stops.length,6);
  console.log(address,plan.zones.length,'zones, 2 vacant mounts, trial',name,'OK');
}
