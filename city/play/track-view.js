import * as T from '../../vendor/three.module.js';
import {disposeBlock,sceneBytes} from '../architecture/resources.js';
import {gym} from '../architecture/sites.js';
import {course,skateWorld} from '../architecture/skate-plan.js';
import {light} from '../display.js';
import {skater} from './skater.js';
import {trackPass} from './track-pass.js';

// Only the rider and the stopping preview are new. Ride among the very
// same markers, gym, gates, shadows and trees as a visitor on foot.
export function trackView(host,game,account,reduce){
  const {renderer,scene,canvas,camera}=host,source=camera.clone(),s=game.s;
  const gpu=!!renderer.isWebGLRenderer;
  const player=skater(gpu),deck=[],arches=[];
  scene.traverse(m=>{if(m.userData.skate==='deck')deck.push([m,m.visible]);});
  const far=68,follow=4.08,cameraHeight=2.23;
  const [cx,cz]=skateWorld(course.length/2);
  const zone=new T.Sphere(new T.Vector3(cx,cameraHeight,cz),far+course.length/2+follow+4);
  const pass=gpu?trackPass(scene,deck[0]?.[0].parent,zone):null;
  const owned=new T.Group(),guide=new T.Group();
  owned.add(player.root,guide);
  const geometry=new T.BoxGeometry(),material=new T.MeshBasicMaterial({color:0xffd944});
  for(const [x,z,w,d] of [[0,-1.81,.083,1.06],[0,1.81,.083,1.06],
    [.247,1.34,.56,.085],[.247,-1.34,.56,.085]]){
    const piece=new T.Mesh(geometry,material);
    piece.position.set(x,0,z);piece.scale.set(w,.022,d);
    piece.userData.localGeometry=true;guide.add(piece);
  }
  const liveRatio=gpu?renderer.getPixelRatio():1;
  const shadow=gpu&&renderer.shadowMap.autoUpdate;
  const eye=new T.Vector3(),goal=new T.Vector3();
  function point(out,at,x,y){
    const [u,v]=skateWorld(at,x);
    return out.set(u,y,v);
  }
  let ready=false,frames=0,elapsed=0,low=light();
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    camera.aspect=w/Math.max(h,1);
    if(gpu)renderer.setPixelRatio(Math.min(low?.87:1.12,liveRatio,Math.sqrt((low?196000:372000)/(w*h))));
    renderer.setSize(w,h,false);
  }
  function restore(){
    if(gpu){
      renderer.setPixelRatio(liveRatio);
      renderer.shadowMap.autoUpdate=shadow;
    }else renderer.setDynamic([]);
    for(const [m,visible] of deck)m.visible=visible;
    for(const {mesh,visible,original,fade} of arches){
      mesh.visible=visible;mesh.material=original;
      fade.dispose(); // the sign atlas still belongs to the gym
    }
    pass?.dispose();
    player.release();disposeBlock(owned);
    account(null,false,0,'skate');
  }
  try{
    const cpu=gpu?0:sceneBytes(owned,true).scratch;
    account(owned,!gpu,cpu+game.scratch+player.extra+(pass?.bytes||0),'skate');
    scene.traverse(mesh=>{
      if(mesh.userData.skate!=='arch')return;
      const original=mesh.material,fade=original.clone();
      fade.onBeforeCompile=original.onBeforeCompile;
      fade.transparent=true;fade.depthWrite=false;
      arches.push({mesh,visible:mesh.visible,original,fade});
    });
    scene.add(owned);
    if(gpu)renderer.shadowMap.autoUpdate=false;
    else{
      const list=[];
      owned.traverse(m=>{if(m.isMesh)list.push(m);});
      renderer.setDynamic(list);
    }
    resize();render(0);
  }catch(error){restore();throw error;}
  function render(t=1,back=false){
    // Leaving coasts the spectator camera back along the recorded line,
    // then lowers it to the same spot on the start mat.
    const stage=back?Math.min(1,t*3.35):t,k=stage*stage*(3-2*stage);
    const path=back?Math.max(0,(t-.2985)/.7015):1;
    const sample=back&&path<1?game.poseAt(s.at*path*path*(3-2*path)):s;
    const {at,x,yaw}=sample;
    const behind=at-follow;
    const prev=game.poseAt(Math.max(0,behind)).x;
    const u=x*.42+prev*.45-.79;
    // Once the skater has passed a gate, clear the sightline for the
    // following camera. Rolling back restores each gate in reverse order.
    for(const {mesh,visible,original,fade} of arches){
      const f=Math.max(0,Math.min(1,(at-mesh.userData.courseAt+.29)/1.09));
      mesh.visible=visible&&f<1;
      mesh.material=f>0?fade:original;
      fade.opacity=1-f*f*(3-2*f);
    }
    point(eye,behind,u,cameraHeight);
    point(goal,at+1.53,x*.92,.53);
    camera.position.copy(source.position).lerp(eye,k);
    camera.lookAt(goal);
    camera.quaternion.slerp(source.quaternion,1-k);
    if(!reduce)camera.rotateZ(k*s.lean*.049);
    camera.far=source.far+(far-source.far)*k;
    camera.fov=source.fov*(1-k)+k*Math.min(72,Math.max(52,59/camera.aspect**.3));
    camera.updateProjectionMatrix();camera.updateMatrixWorld();
    const active=k>.26;
    for(const [m,visible] of deck)m.visible=visible&&!active;
    owned.visible=active;
    if(active){
      point(player.root.position,at,x,0);
      player.root.rotation.y=gym.heading-yaw;
      player.pose(back?{speed:0,lean:0,kick:0,roll:at}:s);
      guide.visible=!back&&s.gate===course.gates.length&&s.phase==='rolling'&&s.speed>.09;
      point(guide.position,Math.min(s.stopAt,course.length-.64),0,.073);
      guide.rotation.y=gym.heading;
    }
    if(pass){
      if(k===1)pass.frame(camera);
      else pass.reset();
    }
    renderer.render(scene,camera);
    ready=t===1;
  }
  function paint(dt){
    // Sustained slow draws reduce only the moving 3D buffer. Text and
    // controls stay at their native CSS resolution; the city restores it.
    if(!low&&gpu){
      elapsed+=dt;
      if(++frames>=14){
        if(elapsed>frames/28){low=true;resize();}
        frames=elapsed=0;
      }
    }
    render();
  }
  return {render,paint,restore,resize(){resize();if(ready)render();}};
}
