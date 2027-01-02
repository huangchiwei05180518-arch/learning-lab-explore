import assert from 'node:assert/strict';
import {dimensions,label,elapsed,workingBytes} from '../../city/field-camera.js';
for(const [w,h] of [[320,440],[1080,1920],[2100,900],[16384,2048]]){
  const [x,y]=dimensions(w,h);
  assert(x<=w&&y<=h&&x*y<=220000&&Math.max(x,y)<=1024);
  assert(Math.abs((x/y)/(w/h)-1)<.01);
}
assert(23911710+workingBytes<=24*1024**2);
const booked=Math.floor((24*1024**2-23911710)*2/3);
const [w,h]=dimensions(640,1340,booked);
assert(w*h<150000&&w*h*4+4*144+2*128*1024<=booked);
assert.equal(label({yaw:0}),'日景 · 北 0°');
assert.equal(label({yaw:-Math.PI/2,room:'museum'}),'館內 · 東 90°');
assert.equal(label({yaw:Math.PI,night:true}),'夜景 · 南 180°');
assert.equal(label({yaw:Math.PI/2,night:true,depth:4}),'水下 · 西 270°');
assert.equal(elapsed(2,16,false),2);
assert.equal(elapsed(3,3600,true),3.5);
assert.equal(elapsed(5.9,.4,true),6);
console.log('PASS camera bounds, underwater, night, room, compass and inactive time');
