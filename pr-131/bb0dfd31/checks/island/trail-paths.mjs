// Boundary and representative samples only. Check segments between turns,
// not just the markers, with the island's actual walkability decisions.
import assert from 'node:assert/strict';
import {clearDeck,deckPlan} from '../../city/flight/station-interior.js';
import {deckPath} from '../../city/flight/deck-route.js';
import {legText} from '../../city/path-hud.js';
import {exteriorLeg,remainingStreet,westWalk} from '../../city/island-trail.js';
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
const walkable=(x,z,a,b)=>canWalk(x,z)&&!courtCrosses(a,b,x,z)&&!shuttle.blocks(x,z)&&indoorFloor(a,b,0,x,z)===0;
follow(westWalk,walkable);
follow([...westWalk].reverse(),walkable);
for(const [room,next] of [['physics','museum'],['museum','power-hall'],['museum','physics'],
                           ['physics','power-hall'],['street','physics'],['street','museum']]){
  const {start,path}=exteriorLeg(room,next);
  assert.ok(path.length);
  follow([[start.x,start.z],...path],walkable);
  const distance=path.reduce(([x,z,d],[u,v])=>[u,v,d+Math.hypot(x-u,z-v)],[start.x,start.z,0])[2];
  assert.equal(legText(start,path,3.9,'出館後'),'出館後 '+distance.toFixed(1)+' m · 約'+Math.ceil(distance/3.9)+'秒');
}
for(let i=1;i<westWalk.length;i++){
  const [u,v]=westWalk[i],[a,b]=westWalk[i-1];
  assert.deepEqual(remainingStreet((u+a)/2,(v+b)/2),westWalk.slice(i));
  assert.deepEqual(remainingStreet((u+a)/2,(v+b)/2,true),westWalk.slice(0,i).reverse());
}
assert.equal(remainingStreet(18,24),null);
console.log('PASS cabin doorway, power street, turns and departure');
