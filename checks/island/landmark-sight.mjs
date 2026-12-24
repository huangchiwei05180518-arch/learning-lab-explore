// A badge above a nearer roof can read as a second sign for that building.
// Use real mounts and terrain heights, including the corresponding flight view.
import assert from 'node:assert/strict';
import {landmarks,buildingById} from '../../city/landmarks.js';
import {screened} from '../../city/sky-tags.js';
import {walkingHeight,eyeHeight} from '../../city/terrain.js';

function blocked(x,z,subject,lift=0){
  const eye={x,z,y:walkingHeight(x,z)+eyeHeight+lift};
  return screened(eye,buildingById.get(subject),landmarks.filter(d=>d.mount));
}
for(const [x,z,front,behind] of [
  [4.3,3.25,'library','clothing-shop'],
  [-7.62,3.84,'school','shopping-centre']
]){
  assert.equal(blocked(x,z,front),false,front);
  assert.equal(blocked(x,z,behind),true,behind+' must not label '+front);
  assert.equal(blocked(x,z,behind,12),false,'clear overhead view of '+behind);
}
for(const id of ['police-station','fire-station','shopping-centre','clothing-shop','wafer-hall'])
  assert.equal(blocked(-44.48,44.75,id),false,'clear street view of '+id);
assert.equal(blocked(-43,67.6,'island-station'),false,'the open apron must not hide the station');
console.log('PASS campus roofs, high flight, shared frontage and airport apron');
