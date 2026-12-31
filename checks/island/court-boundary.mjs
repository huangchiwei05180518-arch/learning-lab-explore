// A plinth in another street used to claim the space in front of the
// rain inlet, even when the observatory itself had already left the scene.
import assert from 'node:assert/strict';
import {skyDeck,marketSite} from '../../city/architecture/sites.js';
import {rainCourt,courtAt,courtBlocked} from '../../city/rain-court.js';
import {orrery,ring,deckDecision} from '../../city/architecture/sky-plan.js';
import {fixtureAt} from '../../city/architecture/sky-studio.js';
import {canWalk} from '../../city/places.js';

const bounds=skyDeck.bounds(orrery.bounds(orrery.footprint));
const court=marketSite.bounds(rainCourt.plot);
// Both footprints are surveyed on the same x range. Keep the whole
// access lane between the plinth and the outer wall of the rain court.
const gap=court[2]-bounds[3];
assert.ok(bounds[3]<skyDeck.position[1]-skyDeck.walkway.half-.131);
assert.ok(court[2]>skyDeck.position[1]+skyDeck.walkway.half+.131);
console.log(JSON.stringify({bounds,court,gap,ports:orrery.ports}));
assert.ok(gap>.131,'solar table reaches into rain court');
assert.ok(Math.hypot(...orrery.position)-ring>.898+.211);
let n=0;
for(let i=0;i<=27;i++)for(let j=0;j<=36;j++){
  const q=marketSite.world(12.459+i*.0385,30.44+j*.03);
  assert.equal(courtBlocked(...q),false);
  assert.equal(courtAt(...q),i===0?'':'observe');
  assert.equal(deckDecision(...q),null);
  assert.ok(canWalk(...q),'court '+q);
  n++;
}
for(let i=0;i<=36;i++){
  const v=30.644+i*.023;
  assert.equal(canWalk(...marketSite.world(13.648,v)),false,'inside bed');
  assert.ok(canWalk(...marketSite.world(13.51,v)),'next to bed');
  n+=2;
}
for(let i=0;i<=83;i++)for(const z of [-1.087,0,1.087]){
  assert.ok(canWalk(...skyDeck.world(-8.327+.057*i,z)));
  n++;
}
const [x,z,yaw]=skyDeck.pose(orrery.views[0]);
assert.equal(fixtureAt({x,z,yaw})[0],orrery.id);
assert.ok(canWalk(x,z));
assert.ok(!canWalk(...skyDeck.world(...orrery.position)));
console.log('PASS',n,'pavement, inlet, planter and sky walk samples, aligned controls');
