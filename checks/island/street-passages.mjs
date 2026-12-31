// Sample the usable strips, not only the gaps between footprint boxes.
// Work in the street frame except at connections to the adjoining districts.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {frontage,street,fire,civic,marketSite,mall,farm,skyDeck} from '../../city/architecture/sites.js';
import {streetStep} from '../../city/walk.js';
import {fireLookoutAt,lookoutSide} from '../../city/fire-lookout.js';
import {marketAt} from '../../city/neighborhood-market.js';
import {passageFocus} from '../../city/sky-tags.js';
import {districtAt} from '../../city/districts.js';

const {watch,turn,sky}=street.passages;
const between=(s,t)=>t.bounds(t.footprint)[0]-s.bounds(s.footprint)[1];
assert.ok(between(civic,fire)>=2.8);
assert.ok(between(mall,marketSite)>=1.4);
assert.ok(between(marketSite,skyDeck)>0);
for(const zone of [watch,turn,sky]){
  assert.ok(street.sidewalks.includes(zone)&&street.walkable.includes(zone));
  assert.ok(zone[1]-zone[0]>1.1&&zone[3]-zone[2]>1.5);
}
const mid=(rect,i=0)=>(rect[i]+rect[i+1])/2;
const watchX=mid(watch),bendZ=mid(turn,2);
const [skyX,skyZ]=skyDeck.world(...skyDeck.entrances.observatory);
const shopX=mid(sky)+.09;
assert.ok(Math.abs(shopX-skyX)<.16);
assert.equal(fireLookoutAt(...frontage.world(watchX,bendZ)),'turn');
assert.equal(marketAt(...frontage.world(shopX,mid(sky,2))),'path');
assert.equal(marketAt(...mall.world(...mall.entrances['clothing-shop'])),'approach');
const [gateX,gateZ]=marketSite.entrances.market;
for(const gap of [-.18,0,.206,.41]){
  assert.equal(marketAt(...marketSite.world(gateX,gateZ+gap)),'entry');
}
assert.notEqual(marketAt(...marketSite.world(gateX,gateZ+.6)),'entry');
assert.notEqual(marketAt(13,41),'entry');
for(const z of [38.06,39,40.4]){
  for(const x of [civic.entrances['police-station'][0],-38.17,fire.lookout.x]){
    const expected=x===fire.lookout.x?'fire-station':'police-station';
    assert.equal(districtAt(x,z)?.id,expected);
    assert.equal(lookoutSide(x,z),expected);
  }
}

for(const [x,z,yaw,id] of [[watchX,bendZ,-Math.PI/2,'garden'],[watchX,bendZ,Math.PI,'police-station'],
  [watchX,31,0,'garden'],[shopX,34,0,'observatory'],[shopX,34,Math.PI,'market']]){
  const p={x,z,yaw};
  assert.equal(passageFocus(p),id);
  assert.equal(passageFocus({...p,flying:true}),undefined);
  assert.equal(passageFocus({...p,elevation:-3}),undefined);
}
let samples=0;
function roundTrip(points){
  for(const path of [points,[...points].reverse()]){
    let [x,z]=path[0];
    for(const [a,b] of path.slice(1)){
      const dx=a-x,dz=b-z,n=Math.ceil(Math.hypot(dx,dz)/.05);
      for(let i=1;i<=n;i++){
        const p=a-dx*(1-i/n),q=b-dz*(1-i/n);
        assert.equal(streetStep(x,z,0,p,q),0,'blocked '+[x,z,p,q]);
        x=p;z=q;samples++;
      }
    }
  }
}
// Project two clear strips beyond the old hydrant and the planter, plus
// the outside of the turn. The market entrance remains on the main road.
for(const offset of [-.48,0,.48]){
  const x=watchX+offset,z=bendZ+offset;
  roundTrip([[x,40.45],[x,z],[turn[1]+.59,z]].map(p=>frontage.world(...p)));
  const y=shopX+offset;
  roundTrip([[y,skyZ],[y,39.6],marketSite.world(...marketSite.entrances.market)]);
}
const survey=JSON.parse(readFileSync(new URL('../../island-plan.html',import.meta.url),'utf8')
  .split('id="survey">')[1].split('</script>')[0]);
const link=survey.links.find(q=>q.from==='observatory'&&q.to==='market');
assert.ok(link.length<14&&link.line.every(([x])=>x>mall.bounds(mall.footprint)[1]));
roundTrip(link.line);
assert.equal(districtAt(...farm.world(...farm.entrances.garden)).id,'garden');
console.log('PASS',samples,'bidirectional foot samples. Sky-market',link.length,'metres');
