// Check the actual mixed roof, passages, shop thresholds and staircase.
// Ground and upper floors use the same entry points as a visitor walking.
import assert from 'node:assert/strict';
import {Vector3,Raycaster,DoubleSide,MeshBasicMaterial} from '../../vendor/three.module.js';
import {mall as build} from '../../city/architecture/mall.js';
import {mall} from '../../city/architecture/sites.js';
import {canWalk} from '../../city/places.js';
import {mallWalkElevation,cinemaStair,stairFloorAt} from '../../city/mall-stairs.js';
const list=[];
for(const _ of build(list)){}
const meshes=list.filter(m=>m.userData.architecture!=='light'&&!m.userData.active);
for(const m of meshes){
  m.material=new MeshBasicMaterial({side:DoubleSide});
  m.updateMatrixWorld();
}
let rays=0,steps=0;
function shoot(from,direction,limit=14){
  rays++;
  return new Raycaster(new Vector3(...from),new Vector3(...direction),.001,limit).intersectObjects(meshes,false);
}
const {x,z,foot,tip}=mall.crossing;
let daylight=0;
for(const u of [-5.2,-4.047,-2.481,-1.07,.873,1.506,x-.284,x+.251,4.703,5.601,7.122,8.577,9.347,10.648]){
  for(const dz of [-.722,-.337,.217,.511,.762]){
    const hits=shoot([u,1.7,z+dz],[0,1,0]);
    assert.ok(hits.length&&hits[0].point.y>foot-.14,'blocked daylight '+[u,dz,hits[0]?.point.y]);
    if(hits[0].object.userData.architecture==='glass')daylight++;
  }
}
assert.ok(daylight>=50&&mall.roofs.some(([l,r,n,f,y])=>l<x-1.91&&r>x+1.91&&n<z-1.91&&f>z+1.91&&y>tip));
for(let i=0;i<8;i++){
  const a=i*Math.PI/4;
  const [pane]=shoot([x+.768*Math.cos(a),1.74,z+.768*Math.sin(a)],[0,1,0]);
  assert.ok(pane?.point.y>8.9&&pane.object.userData.architecture==='glass','dome facet '+i);
}
function trace(ax,az,bx,bz,h=0){
  const count=Math.ceil(Math.hypot(bx-ax,bz-az)/.062);
  let u=ax,v=az;
  for(let i=1;i<=count;i++){
    const a=ax+(bx-ax)*i/count,b=az+(bz-az)*i/count;
    const next=mallWalkElevation(u,v,h,a,b);
    assert.ok(next!==null&&(next!==0||canWalk(...mall.world(a,b))),[u,v,h,a,b].join('/'));
    if(next!==h)assert.ok(Math.abs(next-h)<=.171);
    h=next;u=a;v=b;steps++;
    if(i%13===0){
      const [slab]=shoot([u,h+1.67,v],[0,-1,0],1.723);
      assert.ok(slab&&slab.point.y<=h+.18&&slab.point.y>=h-.057,'footing '+[u,v,h,slab?.point.y]);
    }
  }
  return h;
}
for(const d of [-.448,0,.448]){
  trace(-12,31+d,8,31+d);
  for(const door of [-12,-2,8.205])trace(door+d,31.1,door+d,37.13);
  const u=-4+d;
  assert.equal(trace(u,30.995,u,37.107),cinemaStair.level);
  assert.equal(trace(u,37.107,u,30.995,cinemaStair.level),0);
  assert.ok(stairFloorAt(u,34.829)>0);
}
trace(2.34,31.06,2.34,37.14);
for(const [u,v] of [[-10.54,37.861],[-3.52,37.4],[9.741,37.15],[10.127,29.81]])assert.ok(!canWalk(...mall.world(u,v)));
console.log('OK',steps,'foot samples,',rays,'rays,',daylight,'clear vault samples and eight glass facets');
