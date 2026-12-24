// A few boundaries for the power-saving clock, independent of GPU speed.
import assert from 'node:assert/strict';
import {display,light,frameClock} from '../../city/display.js';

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
