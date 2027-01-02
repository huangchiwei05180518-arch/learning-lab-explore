import * as T from '../../vendor/three.module.js';
import {gym} from '../architecture/sites.js';
import {skateWorld} from '../architecture/skate-plan.js';
import {duringBuild,sceneBytes,disposeBlock} from '../architecture/resources.js';
import {light,motionDetail} from '../display.js';
import {trackPass} from './track-pass.js';
import {ease,pads,ledge} from './vault-run.js';
import {mats} from './vault-kit.js';
import {runner} from './runner.js';

const mix=(a,b,k)=>a+(b-a)*k;
const level=.159;
export function vaultView(host,game,account,reduce){
  const {scene,renderer,camera,canvas}=host,{s}=game,source=camera.clone();
  const gpu=!!renderer.isWebGLRenderer,detail=motionDetail(true);
  const ratio=gpu?renderer.getPixelRatio():1,shadows=gpu&&renderer.shadowMap.autoUpdate;
  const base=new T.Group(),floor=new T.Group(),runnerRig=new T.Group();
  const [ox,oz]=skateWorld(0);
  base.position.set(ox,level,oz);base.rotation.y=gym.heading;
  const racks=[];
  scene.traverse(m=>{
    if(m.userData.skate==='arch'||m.userData.skate==='deck')
      racks.push({m,y:m.position.y,visible:m.visible});
  });
  const [x,z]=skateWorld(12);
  const pass=gpu&&racks.length?trackPass(scene,racks[0].m.parent,new T.Sphere(new T.Vector3(x,2,z),75)):null;
  const actor=runner(gpu,s),paints=new Set();
  actor.root.traverse(m=>{if(m.isMesh)paints.add(m.material);});
  const stamp=new T.CircleGeometry(1,28);
  function disc(color,alpha,width,depth){
    const mark=new T.Mesh(stamp,new T.MeshBasicMaterial({
      color,opacity:alpha,transparent:true,depthWrite:false
    }));
    mark.rotation.x=-Math.PI/2;
    mark.scale.set(width,depth,1);
    return mark;
  }
  const shadow=disc(0x071530,.46,.58,.19);
  const centre=disc(0xfff7d9,.84,.271,.135),guide=disc(0xff8049,1,.20,.098);
  base.add(floor,runnerRig,centre,guide);
  runnerRig.add(actor.root,shadow);
  // Rebase the short and long jump at the same line. The stripe lengths
  // come from the two landings, omitting the supported vault in between.
  const tape=new T.Group(),bar=new T.BoxGeometry();
  for(const [i,color] of [0x95ffde,0xffcf49].entries()){
    const strip=new T.Group(),paint=new T.MeshBasicMaterial({color});
    const back=new T.MeshBasicMaterial({color:0x092739});
    for(const [material,width] of [[back,.178],[paint,.092]]){
      const line=new T.Mesh(bar,material);
      line.position.set(.5,material===back?.051:.064,0);
      line.scale.set(1,.011,width);strip.add(line);
    }
    for(const x of [0,1]){
      const pin=new T.Mesh(bar,paint);pin.scale.set(.022,.03,.25);
      pin.position.set(x,.067,0);strip.add(pin);
    }
    strip.position.z=.43+.395*i;
    tape.add(strip);
  }
  base.add(tape);
  const eye=new T.Vector3(),look=new T.Vector3();
  let ready=false;
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    camera.aspect=w/Math.max(h,1);renderer.setSize(w,h,false);
  }
  function restore(){
    for(const {m,y,visible} of racks){m.position.y=y;m.visible=visible;}
    pass?.dispose();
    if(gpu){
      renderer.shadowMap.autoUpdate=shadows;
      if(renderer.getPixelRatio()!==ratio)renderer.setPixelRatio(ratio);
    }else renderer.setDynamic([]);
    actor.release();disposeBlock(base);account(null,false,0,'vault');
  }
  function tint(k){
    for(const mat of paints){
      if(mat.transparent!==(k<1)){
        mat.transparent=k<1;mat.depthWrite=k>=1;mat.needsUpdate=true;
      }
      mat.opacity=k;
    }
    shadow.material.opacity=k*(.49-s.drop*.42);
  }
  function render(t=1,out=false,moving=false){
    // Settle back onto the original board rack after tracking the actual
    // length of the course. Do not pull the athlete through the vault.
    const k=ease(out?t/.38:t);
    const at=out?s.at*ease((t-.38)/.50):s.at;
    const rise=ease((k-.22)/.59);
    const rewind=s.phase==='rewind';
    const kBody=out?ease((t-.88)/.12):ease((k-.62)/.38);
    const backTo=s.replay?0:s.from;
    const opacity=kBody*(rewind?1-ease((s.back-s.at)/.89)*ease((s.at-backTo)/.89):1);
    for(const {m,y,visible} of racks){
      const lift=ease(k*2.15);
      m.position.y=y-3.08*lift;
      m.visible=visible&&lift<1;
    }
    floor.position.y=-.996*(1-rise);
    floor.visible=rise>.001;
    runnerRig.visible=opacity>.001;
    if(runnerRig.visible){
      tint(opacity);
      runnerRig.position.x=s.at;
      shadow.position.set(.012,.039+(Math.abs(s.at-pads[1].at)<ledge.width/2?ledge.height:0),.037);
      actor.frame();
    }
    // Show both takeoff and landing on the final comparison. Keep the
    // same view when restarting, then ease back onto the approach.
    const report=s.land!==null&&(s.reason||s.index===pads.length-1);
    const review=report?(rewind?1-ease(s.age/.46):s.phase==='settle'?ease(s.age/.57):1):0;
    const result=review*(out?ease((t-.85)/.15):1);
    const first=s.results[0];
    const ok=!!first&&!s.reason&&s.index===pads.length-1;
    tape.visible=ok&&result>.001;
    if(tape.visible){
      tape.position.x=s.launch;
      tape.children[0].scale.x=first.range*result;
      tape.children[1].scale.x=(s.land-s.launch)*result;
    }
    centre.visible=guide.visible=!ok&&!out&&s.land!==null&&['settle','miss'].includes(s.phase);
    if(centre.visible){
      centre.position.set(s.land,.042,.43);guide.position.set(s.land,.047,.43);
    }

    // Stay between the row of trees and the near edge of the practice
    // mats. Track along the facade, looking ahead of the runner.
    const wide=ease((camera.aspect-1)/1.2);
    const middle=report?(s.launch+Math.max(s.land+.21,game.pad().target+.14))/2:0;
    const [u,v]=skateWorld(mix(at-2.74-.4*wide,middle,result),3.18+.48*result);
    const [a,b]=skateWorld(mix(at+.84+.6*wide,middle,result));
    eye.set(u,mix(2.18+.32*wide,2.73,result),v);
    look.set(a,level+mix(.632+(reduce?0:s.drop*.22*kBody),.252,result),b);
    camera.position.copy(source.position).lerp(eye,k);
    camera.lookAt(look);camera.quaternion.slerp(source.quaternion,1-k);
    camera.far=mix(source.far,62,k);
    const field=Math.max(51,Math.min(74,61/camera.aspect**.23));
    camera.fov=mix(source.fov,field+(18-10*wide)*result,k);
    camera.updateProjectionMatrix();camera.updateMatrixWorld();
    if(gpu){
      const w=canvas.clientWidth,h=canvas.clientHeight,active=out||moving||t<1;
      const max=active?Math.min(ratio,light()?.82:1.05,Math.sqrt(284000/(w*h))):ratio;
      const scale=detail(active,max,w,h,performance.now());
      if(renderer.getPixelRatio()!==scale)renderer.setPixelRatio(scale);
      if(k===1)pass?.frame(camera);else pass?.reset();
    }
    renderer.render(scene,camera);
    ready=t===1;
  }
  try{
    const meter={bytes:0,peak:0};
    floor.add(...duringBuild(meter,mats));
    const cpu=gpu?0:sceneBytes(base,true).scratch;
    account(base,!gpu,cpu+meter.peak+actor.extra+(pass?.bytes||0),'vault');
    scene.add(base);
    if(gpu)renderer.shadowMap.autoUpdate=false;
    else{
      const all=[];
      base.traverse(m=>{if(m.isMesh){m.userData.localGeometry=true;all.push(m);}});
      renderer.setDynamic(all);
    }
    resize();render(0);
  }catch(e){restore();throw e;}
  return {render,paint:moving=>render(1,false,moving),restore,resize(){resize();if(ready)render();}};
}
