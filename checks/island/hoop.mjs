import assert from 'node:assert/strict';
import {gym} from '../../city/architecture/sites.js';
import {sportsAction,sportsAdvance,worldSports} from '../../city/sports-integration.mjs';
import {ballAt,centered,practice,station,windowEdges} from '../../city/play/shots.js';
import {shotFor} from '../../packages/sports-hall/v2/activity.mjs';

for(const side of [-1,1]){
  const places=[0,1,2].map(i=>station(i,side));
  for(const {x,z,targetZ,targetY,range} of places){
    const pos=gym.world(x,z);
    assert.equal(sportsAction(...pos,0),'basket');
    const [u,h,v]=worldSports(0,targetY,targetZ);
    assert.ok(Math.abs(h-3.05)<1e-7);
    assert.ok(Math.abs(Math.hypot(pos[0]-u,pos[1]-v)-range*gym.scale)<1e-7);
    for(const p of windowEdges)assert.equal(shotFor({x,z},p).made,true);
    for(const p of [0,.57,.71,1])assert.equal(shotFor({x,z},p).made,false);
  }
  for(let i=0;i<places.length;i++){
    const a=places[i],b=places[(i+1)%places.length];
    let last=gym.world(a.x,a.z);
    for(let j=1;j<=24;j++){
      const now=gym.world(a.x+(b.x-a.x)*j/24,a.z+(b.z-a.z)*j/24);
      assert.equal(sportsAdvance(...last,0,...now),0);
      last=now;
    }
  }
  const dt=side>0?1/60:1/18;
  let stamps=0;
  const {s,tick,take,cancel,walk,release}=practice(side,()=>stamps++);
  const until=test=>{
    for(let i=0;i<360&&!test();i++)tick(dt);
    assert.ok(test(),s.phase);
  };
  function launch(power){
    take();
    until(()=>s.power>=power);
    release();release();
    assert.equal(s.phase,'flight');
    const [x,y,z]=ballAt(s);
    assert.ok(x===s.ball.x&&y===s.ball.startY&&z===s.ball.z);
    until(()=>s.phase==='net');
    const [,h]=ballAt(s);
    assert.ok(Math.abs(h-2.9)<.22);
    until(()=>s.phase!=='net');
  }
  release();walk();assert.equal(s.phase,'ready');
  take();tick(.31);cancel();assert.equal(s.phase,'ready');
  for(const p of [.18,.79]){launch(p);assert.equal(s.phase,'miss');}
  assert.deepEqual(s.hits,[]);
  for(let i=0;i<3;i++){
    assert.equal(s.index,i);assert.equal(stamps,0);
    launch(centered);
    assert.equal(s.phase,i===2?'award':'scored');
    assert.equal(s.hits[i],places[i].targetTime);
    tick(.3);walk();walk();
    until(()=>s.phase==='ready');
  }
  assert.equal(stamps,1);assert.equal(s.index,0);assert.equal(s.fast,true);
  launch(centered);assert.equal(s.phase,'scored');assert.equal(stamps,1);
  console.log(side,places.map(p=>[(p.range*gym.scale).toFixed(2),p.targetTime.toFixed(2)]));
}
