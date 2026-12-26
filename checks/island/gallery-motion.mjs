// Exercise the real guides under a slow render cadence. Nominal FPS cannot
// reveal a skipped tread, an abrupt turn or a partition-crossing shortcut.
import assert from 'node:assert/strict';
import {enterRoom,roomAdvance,roomWalkable} from '../../city/places.js';
import {createVisit,guideSpeed} from '../../city/architecture/visits.js';
import {labWalk,labTread,nearLabSteps,labEyeHeight,labRise,stairHall} from '../../city/architecture/quantum-layout.js';
import {museumWalk} from '../../city/architecture/museum-layout.js';
import {artWalk} from '../../city/architecture/art-layout.js';

for(const [id,walk] of [['physics',labWalk()],['museum',museumWalk()],['art-gallery',artWalk()]]){
  const p={...enterRoom(id),mode:'walk'};
  const visit=createVisit(p,null,(...args)=>roomAdvance(id,...args),()=>walk);
  visit.sync();
  const camera=()=>[p.x,p.z,id==='physics'?labEyeHeight(p):p.elevation,p.yaw,p.pitch];
  let maxGap=0,maxTurn=0,n=0,up=0,down=0;
  for(const [label,x,z,,,target=0] of walk.stops){
    visit.start();
    assert.ok(visit.moving&&visit.corridor,label);
    while(visit.moving){
      const [u,v,h,a,b]=camera(),base=p.elevation;
      assert.ok(++n<8000,label+' guide did not finish');
      let dt=nearLabSteps(p)?labTread/guideSpeed:.16;
      while(visit.moving&&dt>.0001){
        const d=Math.min(dt,.024);
        visit.update(d);dt-=d;
      }
      const yaw=p.yaw-a;
      const turn=Math.hypot(Math.atan2(Math.sin(yaw),Math.cos(yaw)),p.pitch-b);
      const gap=Math.hypot(p.x-u,p.z-v,camera()[2]-h);
      maxGap=Math.max(gap,maxGap);maxTurn=Math.max(turn,maxTurn);
      assert.ok(gap<=.56&&turn<.53,[id,label,gap,turn]);
      assert.ok(roomWalkable(id,p.x,p.z,p.elevation),[id,label,p.x,p.z,p.elevation]);
      if(id==='physics'&&base!==p.elevation){
        assert.ok(Math.abs(p.elevation-base)<=labRise/stairHall.steps+.0001);
        if(p.elevation>base)up++;else down++;
      }
    }
    assert.ok(Math.hypot(p.x-x,p.z-z,p.elevation-target)<.001,[id,label,p.x,p.z,p.elevation,x,z,target]);
  }
  if(id==='physics')assert.deepEqual([up,down],[2*stairHall.steps,2*stairHall.steps]);
  console.log(id,walk.stops.length,'stops',n,'frames',maxGap.toFixed(3),'units',maxTurn.toFixed(3),'rad',up,down);
}
