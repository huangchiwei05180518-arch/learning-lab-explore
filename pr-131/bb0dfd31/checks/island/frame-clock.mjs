// A few boundaries for the power-saving clock, independent of GPU speed.
import assert from 'node:assert/strict';
import {display,light,frameClock,motionDetail} from '../../city/display.js';

for(const mode of ['auto','light']){
  display.mode=mode;
  const clock=frameClock('street');
  assert.equal(light(),mode==='light');
  assert.equal(clock.skip(0),false);
  assert.equal(clock.skip(8.33),false);
}
display.mode='eco';
assert.equal(light(),true);
for(const hz of [60,90,120]){
  const clock=frameClock('flight'),step=1000/hz;
  // Two refresh periods at 30 FPS. A rejected callback must not reset the clock.
  assert.equal(clock.skip(0),false);
  for(let i=1;i<=2*hz/30;i++)assert.equal(clock.skip(i*step),i%(hz/30)!==0);
  assert.equal(clock.skip(750),false);
  assert.equal(clock.skip(758),true);
  assert.equal(frameClock('deck').skip(758),false);
  display.mode='auto';
  assert.equal(clock.skip(759),false);
  display.mode='eco';
}
console.log('PASS independent clocks, 60/90/120 Hz samples, interruption and mode changes');

// Never lower the resolution on one long frame or at the 30 Hz cap.
const hall=motionDetail(),tour=(t,walk=true)=>hall(walk,.94,362,440,t);
for(const t of [0,32,128,161,225,289,354])assert.equal(tour(t),.94);
assert.equal(tour(419),.72);
assert.equal(tour(436),.72);
assert.equal(tour(438,false),.94);
assert.equal(tour(4900),.94);
assert.equal(tour(4990),.94);
// A burst of keystrokes needs fresh evidence. An ongoing game remembers
// its own slow transitions between shots but always stops at full size.
const court=motionDetail(true);
for(const t of [0,72])assert.equal(court(true,1,1280,680,t),1);
assert.equal(court(true,1,1280,680,146),.46);
assert.equal(court(false,1.65,1280,680,148),1.65);
assert.equal(court(true,.94,390,480,5000),.72);
assert.equal(court(true,.48,844,390,5100),.48);
assert.equal(court(false,1.5,844,390,5150),1.5);
assert.equal(motionDetail(true)(true,1,844,390,0),1);
console.log('PASS two consecutive slow frames, stop, new visit, rotation and a lower original cap');
