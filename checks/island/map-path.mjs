import assert from 'node:assert/strict';
import {mapPath} from '../../city/map-path.js';
import {harbour} from '../../city/architecture/sites.js';

// Use the same real opening as the passenger walk. The sign hangs below
// the roof. Cross it at eye height in either direction.
const [lip,end,side,other]=harbour.roofs[0];
const [gate,lane,yaw,pitch]=harbour.entrances['passenger-pier'];
const pier={x:gate,z:lane,via:{x:lip-1.65,z:lane,y:1.76,yaw:-Math.PI/2}};
const dock={x:gate,z:lane,y:1.76,yaw,pitch,fov:71};
const plaza={x:0,z:0,high:true};
const sky={x:0,y:72,z:137,yaw:0,pitch:-.66,fov:48};
const school={x:-14,z:17};
const street={...school,y:1.76,yaw:3.04,pitch:.09,fov:64};

function trace(from,first,to,last){
  const path=mapPath(first,from,to);
  assert.equal(path.retain,!from.high);
  const eyes=[];
  let released=false;
  for(let time=0;!path.done&&time<7600;time+=32){
    const pos=path.draw(last,time,false);
    if(released)assert.ok(!path.retain);
    if(!path.retain)released=true;
    if(pos.x>=lip&&pos.x<=end&&pos.z>=side&&pos.z<=other){
      assert.ok(pos.y<=1.77&&Math.abs(pos.z-lane)<1e-6,'must use the aisle below the sign');
    }
    if(eyes.length){
      const prev=eyes.at(-1);
      const d=Math.hypot(pos.x-prev.x,pos.y-prev.y,pos.z-prev.z);
      assert.ok(d/Math.max(pos.y,prev.y,5)<.28);
      const turn=pos.yaw-prev.yaw;
      assert.ok(Math.abs(Math.atan2(Math.sin(turn),Math.cos(turn)))<.3);
    }
    eyes.push(pos);
  }
  assert.ok(path.done&&released);
  for(const k of ['x','y','z','yaw','pitch','fov'])assert.ok(Math.abs(eyes[0][k]-first[k])<1e-9);
  assert.deepEqual(eyes.at(-1),last);
  return eyes;
}
trace(plaza,sky,pier,dock);
trace(pier,dock,plaza,sky);
trace(school,street,pier,dock);
trace(pier,dock,school,street);
const loading=mapPath(sky,plaza,pier);
let hold;
for(let i=0;i<40;i++)hold=loading.draw(dock,50*i,true);
assert.ok(loading.waiting&&!loading.done&&loading.center.high);
assert.ok(hold.y>20&&hold.x<lip);
assert.deepEqual(loading.draw(dock,150000,true),hold);
trace(loading.center,hold,plaza,sky);
const resumed=loading.draw(dock,310000,false);
assert.ok(!loading.waiting&&!loading.done&&resumed.y>hold.y*.9&&resumed.y<hold.y);
console.log('PASS round trips at the passenger shelter, long stall, change of destination and resumed descent');

// Under heavy drawing load a launch should not take the same number of
// frames as a 16 Hz display. The limits still apply even after a tab nap.
// Cross each change in direction exactly, including the foot of the canopy.
function pace(from,first,to,last,ms){
  const flight=mapPath(first,from,to);
  let count=0,prev=first,lipSeen=false;
  while(!flight.done){
    assert.ok(count<330);
    const p=flight.draw(last,count++*ms,false);
    const gap=Math.hypot(prev.x-p.x,prev.y-p.y,prev.z-p.z);
    const yaw=p.yaw-prev.yaw;
    assert.ok(gap/Math.max(5,prev.y,p.y)<.39);
    assert.ok(Math.hypot(Math.atan2(Math.sin(yaw),Math.cos(yaw)),p.pitch-prev.pitch)<.39);
    if(p.x===pier.via.x&&p.z===lane&&Math.abs(p.y-dock.y)<.001)lipSeen=true;
    if((to.via||from.via)&&Math.max(p.y,prev.y)<1.77)assert.ok(gap<.81);
    prev=p;
  }
  if(to.via||from.via)assert.ok(lipSeen);
  assert.deepEqual(prev,last);
  return count;
}
for(const route of [[plaza,sky,pier,dock],[pier,dock,plaza,sky],[school,street,pier,dock]]){
  const low=pace(...route,460);
  assert.ok(low>=14&&low<pace(...route,64));
  assert.equal(low,pace(...route,28000));
}
console.log('PASS bounded slow frames, visible foot of the shelter, original aisle stride');
