import assert from 'node:assert/strict';
import {blend,high,routeIndex} from '../../city/overlook.js';
import {planFor} from '../../city/itinerary.js';
import {actions,stops} from '../../city/first-route.js';
import {orbit} from '../../city/passport-targets.js';

const centre={x:17,z:23};
for(const [w,h] of [[320,568],[390,844],[568,320],[1280,900]]){
  const point={x:-8,z:0};
  const sample=z=>high(point,w/h,z,centre,h);
  const a=sample(0);
  const street={x:5,y:1.76,z:43,yaw:Math.PI,pitch:.15,fov:64};
  assert.ok(a.y>sample(42).y&&sample(42).y>sample(100).y);
  assert.equal(a.yaw,0);
  assert.equal(sample(100).x,point.x);
  assert.deepEqual(blend(a,street,0,true),a);
  assert.deepEqual(blend(a,street,1,true),street);
  const above=blend(a,street,.56,true);
  const near=blend(a,street,.95,true);
  assert.ok(above.y>15&&near.y>street.y&&near.y<4.5);
  assert.ok(Math.abs(above.x-street.x)<1e-7&&Math.abs(above.z-street.z)<1e-7);
  assert.ok(above.pitch<-1);
  assert.ok(Math.abs(blend({...a,yaw:3},{...a,yaw:-3},.5).yaw-Math.PI)<1e-6);
}
assert.equal(routeIndex(),0);
const pending=new Set();
const group=planFor(['museum','power-hall','control','orbit'],20,k=>pending.has(k));
const next=()=>routeIndex(group.status().target);
assert.equal(next(),1);
pending.add(actions.museum);
assert.equal(next(),2);
pending.add(actions['power-hall']);
assert.equal(next(),stops.length);
assert.equal(routeIndex({id:orbit[0][0]}),stops.length);
assert.equal(routeIndex(planFor(['museum','power-hall'],5,()=>true).status().target),1);
console.log('PASS north-up frame, short landscape, both zoom stops, roof clearance, route and boarding');
