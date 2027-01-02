import assert from 'node:assert/strict';
import {MathUtils} from '../../vendor/three.module.js';
import {walks,fixtureAt,lobbyBoard} from '../../city/architecture/gym.js';
import {gym} from '../../city/architecture/sites.js';
import {streetStep} from '../../city/walk.js';
import {createVisit,pathTo} from '../../city/architecture/visits.js';
import {sportsZone,gymBlocked,lobbyLift} from '../../city/sports-integration.mjs';
import {courtGear,changingGear,rinsePoint,rinseBay,waterSwitch,turnstile} from '../../city/architecture/arena-kit.js';

const ordinary=walks[0];
assert.equal(ordinary.stops.length,14);
const [,x,z,yaw,pitch]=ordinary.stops[0];
const p={mode:'walk',x,z,yaw,pitch,elevation:0};
assert.equal(fixtureAt(p)?.[0],'startRound');
// Map arrival, walking over the threshold and walking out again should
// describe different actions without moving the original tour stops.
const portal=gym.pose(gym.entrances.sports);
const street={...p,x:portal[0],z:portal[1]};
// At the walking pitch the directory used to sit behind the two HUD
// rows on phones and outside the entire frame on desktop. Check the
// two ends of the walk-in activation band, both guided and unassisted.
const ease=MathUtils.smoothstep;
assert.equal(lobbyLift(p,ease),0);
const entering={...p,pitch:portal[3]};
for(const pos of [street,{...entering,yaw:yaw+Math.PI/2},{...entering,flying:true},
    {...entering,room:'physics'},{...entering,elevation:4.6}])assert.equal(lobbyLift(pos,ease),0);
let prev=-2;
for(const pitch of [-1,-.35,0,.094,.17,.33,.441,.75]){
  const sight=pitch+lobbyLift({...p,pitch},ease);
  assert.ok(sight>prev,'free vertical look must not stick or reverse');
  prev=sight;
}
const b=lobbyBoard;
for(const depth of [29.38,28.726,27.2]){
  const [x,z]=gym.world(0,depth);
  for(const incoming of [portal[3],pitch]){
    const tilt=incoming+lobbyLift({...p,x,z,pitch:incoming},ease);
    for(const [w,h,fov]of [[320,515,98],[390,805,98],[1280,854,64],[844,337,64]]){
      const lens=h/(2*Math.tan(fov*Math.PI/360));
      for(const edge of [1,-1]){
        const rise=edge*(b.h/2+.084);
        const y=b.y-1.76/gym.scale+rise*Math.cos(b.tilt);
        const d=depth-b.z-rise*Math.sin(b.tilt)-.1;
        const top=h/2-lens*Math.tan(Math.atan2(y,d)-tilt);
        const half=lens*(b.width/2+.2)/(d*Math.cos(tilt)+y*Math.sin(tilt));
        assert.ok(top>(w<=390?105:5)&&top<h*.68&&half<w*.45,
          JSON.stringify({depth,incoming,w,top,half}));
      }
    }
  }
}
console.log('PASS walk-in directory, guided pitch and free look');
assert.equal(ordinary.freeStep(street,0,false),0);
assert.equal(ordinary.freeStep(p,0,false),1);
assert.equal(ordinary.stops[ordinary.freeStep(p,1,false)][0],'到服務臺取號');
assert.equal(ordinary.freeStep(street,1,false),0);
assert.equal(ordinary.freeStep(street,6,true),0);
assert.equal(ordinary.freeStep(p,3,true),3);
const [,deskX,deskZ,deskYaw]=ordinary.stops[1];
const desk={...p,x:deskX,z:deskZ,yaw:deskYaw};
assert.equal(fixtureAt(desk)?.[0],'gymPass');
assert.equal(ordinary.freeStep(desk,1,false),2);
// Station 06 is the seating and 07 the scorer's table, as in Option A.
assert.deepEqual([6,7].map(i=>ordinary.stops[i][0]),['到看台看球場','到記分臺']);
const upper=ordinary.stops[6];
assert.equal(ordinary.freeStep({...p,x:upper[1],z:upper[2],elevation:upper[5]},1,false),7);
// The desk is offered in the foyer only. Past the readers the tour goes on.
const beyond=gym.world(0,23.5);
assert.equal(ordinary.freeStep({...p,x:beyond[0],z:beyond[1]},1,false),3);
const reader=ordinary.stops[2];
assert.equal(fixtureAt({...p,x:reader[1],z:reader[2]})[0],'gymGate');
// Nobody reaches the hall around the turnstiles: sweep the closed line.
const closed=(a,b)=>{
  const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.05);let q=gym.world(...a);
  for(let i=1;i<=n;i++){
    const next=gym.world(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n);
    if(streetStep(...q,0,...next)===null)return true;
    q=next;
  }
  return false;
};
for(let x=-15.8;x<3.6;x+=.1){
  const lane=turnstile.lanes.some(v=>Math.abs(v-x)<.5);
  if(!lane)assert.ok(closed([x,27],[x,23.7])&&closed([x,23.7],[x,27]),'gap in the foyer line at '+x.toFixed(2));
}
for(let z=25.3;z<29.1;z+=.1)assert.ok(closed([2.9,z],[4.6,z])&&closed([4.6,z],[2.9,z]),'gap in the foyer rail at '+z.toFixed(2));
for(const x of turnstile.lanes)for(const [a,b] of [[27,23.6],[23.6,27]])assert.ok(!closed([x,a],[x,b]),'turnstile '+x);
console.log('PASS street and manual threshold, lobby, turnstiles, seats, guided stop and walk back');
const values=new Set();
const machine={active:k=>values.has(k),setSwitch:(k,v=true)=>v?values.add(k):values.delete(k),
  clearSwitches:(...keys)=>keys.forEach(k=>values.delete(k))};
for(const [l,r,n,f] of [...courtGear,...changingGear]){
  assert.ok(gymBlocked((l+r)/2,(n+f)/2),'solid equipment '+[l,r,n,f]);
}
assert.ok(!gymBlocked(...rinsePoint));
for(let i=0;i<rinseBay.count;i++){
  const x=rinseBay.start+rinseBay.width*(i+.5);
  const [u,v]=gym.world(x,rinsePoint[1]);
  assert.equal(fixtureAt({...p,x:u,z:v})[0],waterSwitch(i));
  assert.ok(!gymBlocked(x,rinsePoint[1]));
  assert.ok(gymBlocked(x+rinseBay.width/2,rinsePoint[1]));
  assert.ok(gymBlocked(x,rinseBay.back));
}
for(const other of [false,true]){
  const place={...p},round=ordinary.beginRound(machine);
  const visit=createVisit(place,null,streetStep,p=>round.route(p));
  const steps=[],areas=[];
  const marks=[];
  for(let i=0;i<=8;i++){
    const from=[place.x,place.z],leg=round.tour,stop=leg.stops[0];
    const nodes=pathTo(place,leg,stop,streetStep);
    assert.equal(nodes.length,leg.via.length+1,stop[0]+' must use its marked aisle');
    visit.sync();visit.start();
    for(let j=0;j<7000&&visit.moving;j++){
      if(i===6&&other&&j===437){
        const stopped=[place.x,place.z];
        visit.cancel();visit.sync();
        assert.deepEqual([place.x,place.z],stopped);
        const resumed=round.route(place);
        assert.ok(resumed.ordered&&resumed.via.length<leg.via.length,'do not backtrack to the seats');
        visit.start();
      }
      const before={...place};
      visit.update(.024);
      assert.ok(Math.hypot(place.x-before.x,place.z-before.z)<.07,'position jumped');
      assert.ok(Math.abs(place.elevation-before.elevation)<.15,'skipped a tread');
      if(before.elevation!==place.elevation)steps.push(Math.sign(place.elevation-before.elevation));
    }
    assert.ok(!visit.moving&&Math.hypot(place.x-stop[1],place.z-stop[2])<.001,stop[0]+' blocked');
    areas.push(sportsZone(place.x,place.z,place.elevation));
    if(i===8){assert.ok(!round.contains(place));break;}
    assert.equal(round.fixture(place)[0],'roundUse');
    marks.push(nodes.reduce(([d,a],b)=>[d+Math.hypot(b[0]-a[0],b[1]-a[1]),b],[0,from])[0]);
    if(i===5){
      round.use(place,true);assert.equal(round.tour,leg);
      assert.match(round.prompt(place).note,/再看/);
    }
    round.use(place,i===6&&other);
    if(i===0)assert.ok(values.has('gymPass'));
    if(i===1)assert.ok(values.has('gymGate'));
    if(i===6)assert.ok(values.has(other?'scoreAway':'scoreHome'));
    if(i===2||i===3){
      const key=i===2?'locker':'shower';
      assert.ok(values.has(key));assert.equal(round.tour,leg);
      round.use(place);assert.ok(!values.has(key));
    }
    assert.notEqual(round.tour,leg);
  }
  assert.deepEqual(steps,[1,1,1,1,1,1,-1,-1,-1,-1,-1,-1]);
  assert.equal(values.size,0);
  round.leave();assert.equal(values.size,0);
  const sum=(a,b)=>marks.slice(a,b).reduce((x,y)=>x+y,0).toFixed(1);
  console.log('patrol',sum(0),'m to hand-over; stations 05 to 08',sum(5),'m;',marks.map(v=>v.toFixed(1)).join(' '));
  console.log('PASS',other?'away':'home',areas.join(' → '));
}
machine.setSwitch('locker');
const shift=ordinary.beginRound(machine);
assert.equal(values.size,0);shift.leave();
assert.deepEqual([...values],['locker']);
console.log('PASS cancelled patrol restores previous equipment, 14 public stops intact');
