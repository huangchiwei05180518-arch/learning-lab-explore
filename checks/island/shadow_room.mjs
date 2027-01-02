// Use the same batched actors and passable lanes as a visit. No alternate stage.
import assert from 'node:assert/strict';
import {PerspectiveCamera,Vector3} from '../../vendor/three.module.js';
import {room} from '../../city/architecture/campus-room.js';
import {batchMeshes} from '../../city/world.js';
import {museumWalk} from '../../city/architecture/museum-layout.js';
import {artWalk} from '../../city/architecture/art-layout.js';
import {museumShadowEntry} from '../../city/museum-shadow.js';
import {pathTo} from '../../city/architecture/visits.js';
import {roomAdvance,roomWalkable,enterRoom} from '../../city/places.js';
import {disposeBlock,limits,sceneBytes} from '../../city/architecture/resources.js';
import {lightRail,shadowLens,followRailAccess} from '../../city/shadow/room.mjs';

const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,[a,b]);
for(const [id,walk] of [['museum',museumWalk()],['art-gallery',artWalk()]]){
  const pieces=[],show=await room(id);
  for(const _ of show.build(pieces)){}
  const group=batchMeshes(pieces);
  show.present(group,3);
  const rig=lightRail(group);
  const {lamp,screen,bird,image,marks,unit}=rig;
  assert.ok(sceneBytes(group).total<=limits.resident);
  assert.equal(!!rig.marquee,id==='art-gallery');
  close(lamp.distanceTo(screen),6*unit);
  const levels=[];
  for(const [i,d]of [2,3,4].entries()){
    show.present(group,d);
    const actor=bird.getWorldPosition(new Vector3()),projection=image.getWorldPosition(new Vector3());
    close(actor.distanceTo(marks[i]),0);
    close(screen.distanceTo(projection),0);
    close(lightRail(group).lamp.distanceTo(lamp),0);
    close(image.scale.y/unit,[3,2,1.5][i]);
    levels.push(image.scale.y);
  }
  const goal=new Vector3();
  for(const [w,h]of [[320,252],[390,482],[870,848],[284,274],[560,344],[516,240]]){
    const camera=new PerspectiveCamera(60,w/h,.08,300);
    shadowLens(rig,{clientWidth:w,clientHeight:h})(camera);
    camera.updateProjectionMatrix();camera.updateMatrixWorld();
    goal.copy(camera.position);
    if(rig.marquee){
      const {min,max}=rig.marquee;
      for(const x of [min.x,max.x])for(const y of [min.y,max.y]){
        const pt=new Vector3(x,y,max.z).project(camera);
        assert.ok(Math.abs(pt.x)<.98&&Math.abs(pt.y)<.92,'keep the title inside the aperture');
      }
    }
    let last=-1;
    for(const [i,centre]of [lamp,...marks,screen].entries()){
      const hw=i===0?.25:i===4?1.5:.54;
      const x=centre.clone().project(camera).x;
      assert.ok(x>last+.08);
      last=x;
      for(const sign of [-1,1]){
        const limit=centre.clone().addScaledVector(new Vector3(hw,hw,0),sign*unit).project(camera);
        assert.ok(Math.abs(limit.x)<1&&Math.abs(limit.y)<1&&Math.abs(limit.z)<1,JSON.stringify({id,w,h,i,limit}));
      }
    }
  }
  const entrance=id==='museum'?museumShadowEntry:enterRoom(id);
  const starts=[[entrance.x,entrance.z],...walk.stops.filter(a=>['側看影偶','去光影區','到舞台前'].includes(a[0])).map(a=>a.slice(1,3))];
  assert.equal(starts.length,3);
  const paths=[];
  for(const [x,z]of starts){
    const place={room:id,x,z,elevation:0};
    const nodes=pathTo(place,walk,['',goal.x,goal.z],(...args)=>roomAdvance(id,...args));
    assert.ok(nodes.length,JSON.stringify({place,goal}));
    const follow=followRailAccess([[x,z],...nodes]);
    const sample=t=>{
      const p=new Vector3(x,1.72,z).lerp(goal,t);
      follow?.(p,t);
      assert.ok(roomWalkable(id,p.x,p.z),JSON.stringify({place,t,p}));
      return p;
    };
    close(sample(1).distanceTo(goal),0);
    // Include both ends, intermediate turns and cancelling partway.
    for(const progress of [0,.13,.37,.68,1]){
      const mid=sample(progress);
      if(follow){
        follow(mid,progress);
        close(mid.distanceTo(sample(progress)),0);
        follow(mid,0);close(mid.x,x);close(mid.z,z);
      }
    }
    paths.push(nodes.length);
  }
  if(id==='museum')assert.ok(paths[0]>1,'the porch crosses the gallery doorway');
  console.log('PASS',id,'shadow',levels.map(y=>y/unit),'camera legs',paths);
  disposeBlock(group);
  assert.equal(group.children.length,0);
}
