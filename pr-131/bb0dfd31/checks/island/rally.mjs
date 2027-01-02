import assert from 'node:assert/strict';
import {rally,reach,readyZ,court} from '../../city/play/bounce.js';
import {courtStop,walks} from '../../city/architecture/gym.js';
import {sportsPlan} from '../../city/architecture/arena-zones.js';

assert.equal(walks[0].stops[courtStop('serve')][0],sportsPlan.mounted.find(b=>b.frame.id==='serve').spec.caption);
assert.equal(courtStop('empty'),-1);
function wait(game,ready,hz=60){
  for(let i=0;i<6*hz;i++){
    if(ready(game.s))return;
    game.advance(1/hz);
  }
  assert.fail(JSON.stringify(game.s));
}
const stopped=s=>s.phase==='miss';
const live=s=>s.phase==='receive'&&s.ball.z>=readyZ;
for(const hz of [24,60]){
  const record=[];
  const game=rally(event=>record.push(event));
  game.launch();
  for(let i=1;i<=4;i++){
    wait(game,live,hz);
    const b=game.s.ball;
    if(i===1||i===4)assert.deepEqual(record.slice(-3),['bot','bounce','bounce']);
    else assert.deepEqual(record.slice(-2),['bot','bounce']);
    game.move(b.x);
    game.swing();game.swing();
    assert.equal(game.s.returns,i-1);
    assert.equal(game.s.phase,'out');
    const at=-b.z/b.vz;
    assert.ok(b.y+b.vy*at-4.905*at*at>court.net+court.radius);
    wait(game,s=>s.returns===i,hz);
    const {x,z}=game.s.bounce;
    console.log(hz,i,'landed',x.toFixed(3),z.toFixed(3));
    assert.ok(z<0&&z>-court.end&&Math.abs(x)<court.side);
    if(i===3){
      assert.equal(game.s.phase,'award');
      game.launch();
      assert.equal(game.s.fast,true);
    }
  }
  assert.equal(game.s.best,4);
}
for(const kind of ['early','wide','late','untouched','edge']){
  const game=rally();game.launch();
  if(kind==='early'){
    wait(game,s=>s.phase==='feed');game.swing();
  }else if(kind==='wide'){
    wait(game,live);game.move(reach+.001);game.swing();
  }else if(kind==='late'){
    wait(game,s=>s.ball.z>1.82,180);game.swing();
  }else if(kind==='edge'){
    wait(game,live);game.swing();
    wait(game,s=>s.returns===1);wait(game,live);
    game.move(game.s.ball.x+reach-.002);game.swing();
    assert.equal(game.s.phase,'out');
  }
  wait(game,stopped);
  assert.equal(game.s.returns,kind==='edge'?1:0);
  assert.equal(game.s.chain,0);
  console.log(kind,game.s.note);
  game.launch();wait(game,live);
  game.move(game.s.ball.x);game.swing();
  wait(game,s=>s.returns===(kind==='edge'?2:1));
}
console.log('PASS two clocks, bounce order, visible returns, edge, misses, retries and speed change');
