// A badge above a nearer roof can read as a second sign for that building.
// Use real mounts and terrain heights, including the corresponding flight view.
import assert from 'node:assert/strict';
import {landmarks,buildingById} from '../../city/landmarks.js';
import {ahead,screened,arrivalFocus} from '../../city/sky-tags.js';
import {fireLookout} from '../../city/fire-lookout.js?v=island-streets-1';
import {walkingHeight,eyeHeight} from '../../city/terrain.js';
import {busLine} from '../../city/architecture/sites.js';
import {canopies,stops} from '../../city/architecture/shuttle-plan.js';

// Even edge-on the stop name precedes the more distant building behind it.
for(const {i,id,name} of stops){
  const [u,,v]=canopies[i],[x,z]=busLine.world(u,v);
  for(const d of [5.1,9,11.5,17.1]){
    const p={x:x+d,z,yaw:Math.PI/2,pitch:.04};
    assert.equal(ahead(p)?.d.id,'shuttle-'+id);
    assert.equal(ahead(p).label,name);
    assert.notEqual(ahead({...p,x:x+2})?.d.id,'shuttle-'+id);
  }
}

for(const d of landmarks){
  const stop=d.site?.entrances?.[d.id];
  if(!d.mount||!stop)continue;
  const [x,z,yaw]=d.site.pose(stop);
  assert.equal(arrivalFocus({x,z,yaw}),d,d.id+' upon arrival');
  assert.notEqual(arrivalFocus({x,z,yaw:yaw+Math.PI}),d,d.id+' when turning away');
  assert.equal(arrivalFocus({x,z,yaw,flying:true}),undefined,d.id+' when flying');
}
assert.equal(arrivalFocus({x:4.32,z:13.19,yaw:Math.PI})?.id,'library');
assert.equal(arrivalFocus({x:4.32,z:11.19,yaw:Math.PI}),undefined);

{
  const [x,z]=fireLookout.view;
  const sign={x,z,yaw:0};
  assert.equal(arrivalFocus(sign)?.id,'fire-station');
  assert.notEqual(arrivalFocus({...sign,elevation:-2})?.id,'fire-station');
  assert.equal(arrivalFocus({...sign,flying:true}),undefined);
}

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
// At R2 these headings differ by less than two degrees. The roof in
// front stays the same while turning to face the school beyond it.
{
  const station=buildingById.get('island-sports').site;
  const [x,z]=station.pose(station.entrances['island-sports']);
  for(const id of ['hospital','school']){
    const target=buildingById.get(id);
    const p={x,z,yaw:Math.atan2(x-target.x,z-target.z),pitch:0};
    assert.equal(ahead(p).d,target);
    assert.equal(ahead({...p,flying:true}),undefined);
    assert.equal(ahead({...p,pitch:.8}),undefined);
    assert.notEqual(ahead({...p,yaw:p.yaw+Math.PI})?.d,target);
  }
}
console.log('PASS campus roofs, high flight, shared frontage and airport apron');
