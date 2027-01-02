import assert from 'node:assert/strict';
import {worldSports as world,stand,onStandSteps,sportsZone,sportsAdvance,CITY_SPORTS_SCALE as scale} from '../../city/sports-integration.mjs';
import {marketBlocked,marketScreens} from '../../city/neighborhood-market.js';
import {marketSite} from '../../city/architecture/sites.js';
import {concourse} from '../../city/architecture/arena-kit.js';
import {walks,courtStop} from '../../city/architecture/gym.js';

const {lane,front,turn,rise,depth,rows,end}=stand;
const route=[[0,28.726],[0,concourse],[-lane,concourse],[-lane,turn],[-lane,0]];
for(let i=0;i<rows;i++)route.push([-front-i*depth-.48,0]);
let current=world(route[0][0],0,route[0][1]),level=0;
const seen=new Set();
function along(x,z){
  const initial=current,q=world(x,0,z);
  const steps=Math.ceil(Math.hypot(q[0]-initial[0],q[2]-initial[2])/.115);
  for(let i=1;i<=steps;i++){
    const [u,,v]=q.map((t,j)=>initial[j]+(t-initial[j])*i/steps);
    const h=sportsAdvance(current[0],current[2],level,u,v);
    assert.ok(Number.isFinite(h)&&Math.abs(h-level)<=scale*rise/3+.001,[x,z,u,v,h]);
    assert.equal(sportsAdvance(u,v,h,u,v),h,'resting feet must resume on the same tread');
    if(h!==level)assert.ok(onStandSteps(current[0],current[2],level),'pace must change before the riser');
    seen.add(Math.round(h*3/(rise*scale)));
    current=[u,h,v];level=h;
  }
}
for(const [x,z] of route.slice(1))along(x,z);
assert.equal(seen.size,3*rows+1);
assert.ok(sportsZone(current[0],current[2],level).endsWith('第3排'));
for(let row=rows-1;row>=0;row--){
  const x=-front-row*depth-.48;
  along(x,0);assert.ok(Math.abs(level-(row+1)*rise*scale)<1e-6);
  for(const dir of [-1,1]){
    along(x,dir*(end-.45));
    const [u,,v]=world(x-.54,0,dir*(end-.45));
    assert.equal(sportsAdvance(current[0],current[2],level,u,v),null,'seats stay solid');
    along(x,0);
  }
}
for(const [x,z] of route.slice(0,5).reverse())along(x,z);
assert.equal(level,0);
assert.equal(onStandSteps(current[0],current[2],level),false,'keep the lobby at normal pace');
assert.equal(walks[0].stops[courtStop('basket')][0],'到籃球場試投');
assert.equal(walks[0].stops[courtStop('basket')+1][0],'到看台看球場');
for(const [l,r,n,s] of marketScreens){
  for(const z of [n,(n+s)/2,s])assert.ok(marketBlocked(...marketSite.world((l+r)/2,z)));
}
for(const z of [37.41,35.55,33.06,31.8,30.78])assert.ok(!marketBlocked(...marketSite.world(12.845,z)));
console.log('PASS three rows from lobby, both aisle ends, 9 treads, seat blocking, resume, return, basketball and market screens');
