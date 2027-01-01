// Geometric boundaries shared by the roof badges, compass and walking route.
import assert from 'node:assert/strict';
import {fits,topSlot,cueSlot,observationSlot} from '../../city/path-hud.js';
import {ahead,badgeOpacity,screened} from '../../city/sky-tags.js';
import {buildingById,waymarks} from '../../city/landmarks.js';
import {sightToStop} from '../../city/island-trail.js';

const origin=buildingById.get('island-sports').site;
const [x,z]=origin.pose(origin.entrances['island-sports']);
const eye={x,z,y:1.67};
const buildings=waymarks.filter(d=>d.mount);
for(const [id,hidden] of [['hospital',false],['school',true]]){
  const mark=buildingById.get(id);
  const b=ahead({x,z,yaw:Math.atan2(x-mark.x,z-mark.z),pitch:0});
  assert.equal(b.d,mark);
  assert.equal(screened(eye,b.d,buildings),hidden);
  assert.equal(+badgeOpacity(b.distance,hidden).toFixed(2),hidden ? .53 : 1);
}
assert.ok(badgeOpacity(66)<badgeOpacity(42));
assert.ok(badgeOpacity(66)>badgeOpacity(35,true));
const frontage={x:-10.45,z:43.55,yaw:4.9681,pitch:.03};
const close=ahead(frontage).d;
assert.equal(close.id,'clothing-shop');
assert.equal(ahead(frontage,new Set([close])).d.id,'market');
assert.ok(!ahead(frontage,new Set([close,buildingById.get('market')])));

const strip=[[5,3,108,47],[216,4,288,56],[113,47,215,98]];
assert.deepEqual(topSlot(292,8,strip),{left:108,space:108});
assert.equal(topSlot(292,8,strip.concat([[107,3,217,18]])).space,0);
const button=[[2,137,104,197]];
const cue={w:292,h:420,x:0,y:180,width:124,height:28};
assert.equal(cueSlot(cue,button),undefined);
const [u,v]=cueSlot({...cue,edge:true},button);
assert.ok(fits([u-62,v-28,u+62,v],292,420,button));
assert.equal(cueSlot({...cue,edge:true},[[0,0,292,420]]),undefined);
const [a,b]=observationSlot({x:37,y:169},40,34,292,420,button);
assert.ok(fits([a-40,b-34*.94,a+40,b+34*.06],292,420,button));
assert.equal(observationSlot({x:37,y:169},40,34,292,420,[[0,0,292,420]]),undefined);
const p={x:2,z:1};
const corridor=(_x,_z,h,x,z)=>x>=3&&z>=2?null:h;
assert.ok(sightToStop(p,[2,4],corridor));
assert.equal(sightToStop(p,[4,4],corridor),false);
assert.equal(sightToStop({...p,elevation:2.55},[2,4],corridor),false);
assert.equal(sightToStop(p,[2,4],()=>.15),false);
console.log('PASS blocked school, visible hospital, market bearing, small HUD, observation leader and floor');
