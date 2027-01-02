// Z01/01. Survey the ground as a visitor and the proposed utility profiles
// as engineering lines. This is an island model, not an actual airport plan.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {writeFileSync} from 'node:fs';
import {source} from './source.mjs';
import {rainGate} from '../../../city/power-hall.js';
import {terrainHeight} from '../../../city/terrain.js';
import {streetStep,roofAt,flightClear} from '../../../city/walk.js';
import {airfield} from '../../../city/architecture/sites.js';
import {northWalk,approaches,grove,tower,towerBlocked,postOffice,postOfficeBlocked} from '../../../city/architecture/z01-ground.js';
import {lots,sewer,feed} from '../../../city/architecture/reserves.js';

const plan=source();
const pins=[...plan.entries.map(a=>[a.id,...a.point]),['green-roof',...rainGate.entry.slice(0,2)]].sort();
const approved=createHash('sha256').update(JSON.stringify(pins)).digest('hex');
assert.equal(pins.length,50);
assert.equal(approved,'d8881cf31f8ae5bfb0bc1ce7008a47c178f7845ea5f4db74760eb46cf278d90d');
assert.deepEqual(plan.z01.anchors,['plaza','physics','museum','power-hall']);

function linear(points,offset=0){
  const trace=[];
  let length=0;
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[a,b]=points[i],d=Math.hypot(a-x,b-z),count=Math.ceil(d/.08);
    assert.ok(count);
    for(let j=0;j<=count;j++){
      const u=x+(a-x)*j/count+(b-z)*offset/d;
      const v=z+(b-z)*j/count-(a-x)*offset/d;
      trace.push({x:u,z:v,y:terrainHeight(u,v),s:length+j*d/count});
    }
    length+=d;
  }
  return trace;
}
const approachesTest=[];
for(const reverse of [false,true])for(const offset of [0,-.25,.25]){
  const trace=linear(reverse?[...northWalk].reverse():northWalk,offset);
  trace.forEach(({x,z,y},i)=>{
    const q=trace[Math.max(0,i-1)];
    assert.equal(streetStep(q.x,q.z,0,x,z),0,'blocked path '+[x,z]);
    assert.ok(flightClear(x,z,4)&&Math.abs(y-q.y)<.01,'unexpected step or flight block');
  });
  approachesTest.push({reverse,offset,samples:trace.length,length:trace.at(-1).s});
}
for(const {x,z} of approaches){
  assert.equal(streetStep(x,z+.17,0,x,z),null);
  assert.ok(!flightClear(x,z,0)&&flightClear(x,z,1));
}
for(const [x,z] of grove)assert.equal(streetStep(x,z+.14,0,x,z),null);

const [left,right,top,bottom]=airfield.bounds(airfield.footprint);
const fields={};
for(const [id,[l,n,r,b]] of Object.entries(lots)){
  let samples=0,highest=0,high=-Infinity,low=Infinity;
  const blocked=[];
  for(let x=l+.125;x<r;x+=.25)for(let z=n+.125;z<b;z+=.25){
    const y=terrainHeight(x,z);
    if(streetStep(x,z,0,x,z)!==0)blocked.push([x,z,roofAt(x,z)]);
    const crown=id==='W'&&Math.hypot(tower.x-x,tower.z-z)<tower.r+.23;
    assert.equal(flightClear(x,z,4),!crown,id+' air survey');
    if(id==='W'){
      assert.ok(flightClear(x,z,tower.top),'water tank overflight');
      assert.equal(streetStep(x,z,0,x,z)===null,towerBlocked(x,z),'supply parcel at '+[x,z]);
    }
    if(id==='D'){
      assert.ok(flightClear(x,z,postOffice.top),'post office overflight');
      assert.equal(streetStep(x,z,0,x,z)===null,postOfficeBlocked(x,z),'post office parcel at '+[x,z]);
    }
    highest=Math.max(highest,roofAt(x,z));
    high=Math.max(y,high);low=Math.min(y,low);samples++;
  }
  const terminalGap=Math.hypot(Math.max(left-r,l-right,0),Math.max(top-b,n-bottom,0));
  assert.ok(terminalGap>0);
  fields[id]={samples,low,high,highest,blocked,terminalGap};
  // Existing pillars at the east edge of the parking reservation must
  // remain clear. Keep the original tree line inside the future park.
  if(id==='K')assert.ok(blocked.every(([x,z])=>x>=-51&&z>=48&&z<=51));
  else if(id==='W')assert.ok(blocked.length>0&&highest===tower.top);
  else if(id==='D')assert.ok(blocked.length>0&&blocked.length<samples&&highest===postOffice.top);
  else if(id!=='P')assert.deepEqual(blocked,[],id);
}
const gravity=linear(sewer),supply=linear(feed);
const start=gravity[0].y-1.22,grade=.006,diameter=.24;
const profile=gravity.map(({x,z,s,y})=>{
  const invert=start-grade*s;
  return {s,x,z,y,invert,cover:y-invert-diameter};
});
const metroWest=Math.min(...plan.transit.tunnel.map(p=>p[0]));
const railGap=points=>Math.min(...points.map(({x,z})=>Math.min(...plan.transit.track.map(
  ([a,b])=>Math.hypot(x-a,z-b)))));
const gravityTest={start,end:profile.at(-1).invert,length:profile.at(-1).s,grade,diameter,
  minCover:Math.min(...profile.map(p=>p.cover)),railGap:railGap(gravity),waterRailGap:railGap(supply),
  metroGap:metroWest-Math.max(...gravity.concat(supply).map(p=>p.x))};
assert.ok(gravityTest.minCover>.55&&gravityTest.railGap>3&&gravityTest.waterRailGap>3&&gravityTest.metroGap>3);
assert.ok(fields.S.high<0&&fields.R1.low>0);
const report={approved,fields,approachesTest,gravityTest,profile};
if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify(report));
console.log('PASS fixed 50, paths both directions, field survey and gravity corridor',gravityTest);
