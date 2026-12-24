// Boundary and representative samples only. Check segments between turns,
// not just the markers, with the island's actual walkability decisions.
import assert from 'node:assert/strict';
import {clearDeck,deckPlan} from '../../city/flight/station-interior.js';
import {deckPath} from '../../city/flight/deck-route.js';
import {remainingStreet,westWalk} from '../../city/island-trail.js';
import {courtCrosses} from '../../city/rain-court.js';
import {canWalk} from '../../city/places.js';
import {createShuttle} from '../../city/shuttle.js';
import {indoorFloor} from '../../city/architecture/visits.js';

function follow(path,valid){
  let [a,b]=path[0];
  for(const [u,v] of path.slice(1)){
    const n=Math.ceil(Math.hypot(u-a,v-b)/.08);
    for(let i=0;i<n;i++){
      const x=a+(u-a)/(n-i),z=b+(v-b)/(n-i);
      assert.ok(valid(x,z,a,b),JSON.stringify({x,z,path}));a=x;b=z;
    }
  }
}
for(const [x,z,goal] of [[0,3.6,'air'],[-1,4.4,'microgravity'],[1.51,-10,'microgravity'],
  [4.8,.58,'power'],[4.9,-2.62,'observation'],[2.4,-1,'hatch']]){
  follow([[x,z],...deckPath(deckPlan,x,z,goal)],clearDeck);
}
const shuttle=createShuttle();
follow(westWalk,(x,z,a,b)=>canWalk(x,z)&&!courtCrosses(a,b,x,z)&&!shuttle.blocks(x,z)&&indoorFloor(a,b,0,x,z)===0);
for(let i=1;i<westWalk.length;i++){
  const [u,v]=westWalk[i],[a,b]=westWalk[i-1];
  assert.deepEqual(remainingStreet((u+a)/2,(v+b)/2),westWalk.slice(i));
}
assert.equal(remainingStreet(18,24),null);
console.log('PASS cabin doorway, power street, turns and departure');
