import * as T from '../../vendor/three.module.js';
import {duringBuild,sceneBytes,disposeBlock} from '../architecture/resources.js';
import {light,motionDetail} from '../display.js';
import {snowfield} from './snowfield.js';
import {summits} from './ski-horizon.js';
import {skier} from './skier.js';
import {clamp,ease} from './downhill.js';

const positionTime=2.85;
const mix=(a,b,t)=>a+(b-a)*t;

// A curved move from the actual walking eye. Keep one canvas, one scene,
// and the original habitat. Exit unwinds from the skier's current pose.
export function skiView(host,p,s,account,reduce){
  const {scene,renderer,canvas,camera}=host,first=camera.clone();
  const gpu=!!renderer.isWebGLRenderer,night=scene.userData.night;
  const ratio=gpu?renderer.getPixelRatio():1,shadows=gpu&&renderer.shadowMap.autoUpdate;
  const detail=motionDetail(true),sunShadows=gpu&&renderer.shadowMap.enabled;
  const field=new T.Group(),fog=scene.fog,tint=fog.color.clone(),density=fog.density;
  const horizon=new T.Color(night?0x597490:0xcde3f3);
  const eye=new T.Vector3(),begin=new T.Euler().setFromQuaternion(first.quaternion,'YXZ');
  const yaw=T.MathUtils.euclideanModulo(p.yaw-begin.y+Math.PI,2*Math.PI)-Math.PI;
  const [x,z]=p.at(0,0);
  field.position.set(x,0,z);field.rotation.y=p.yaw;
  let shown=0,leftAt,model,sky,phase=reduce?1:.85/positionTime;
  function restore(){
    fog.color.copy(tint);fog.density=density;
    if(gpu){
      renderer.shadowMap.autoUpdate=shadows;renderer.shadowMap.enabled=sunShadows;
      if(renderer.getPixelRatio()!==ratio)renderer.setPixelRatio(ratio);
    }else renderer.setDynamic([]);
    model?.release();disposeBlock(field);
    account(null,false,0,'ski');
  }
  function fit(){
    const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);
    camera.aspect=w/h;renderer.setSize(w,h,false);
  }
  function render(t,moving=true){
    shown=t;
    const travel=ease((t-.08)/.92),turn=ease((t-.04)/.78),k=ease((t-.17)/.62);
    const fov=clamp(61/camera.aspect**.30,53,75);
    const short=canvas.clientHeight<443;
    const arm=clamp(6*camera.aspect**.29,5.08,7.24);
    const y=p.height(s.d),altitude=p.height(s.d-arm)+1.81;
    const h=Math.max(y+4.15,altitude);
    const pitch=Math.atan((h-y-.81)/arm)-Math.atan((short?.052:.263)*Math.tan(fov*Math.PI/360));
    eye.set(s.x*.765,h,-s.d+arm);
    sky.position.copy(eye);
    eye.applyMatrix4(field.matrixWorld);
    camera.position.copy(first.position).lerp(eye,travel);
    camera.position.y+=(9+.2*s.d)*Math.sin(Math.PI*ease(t));
    camera.rotation.set(mix(begin.x,-pitch,turn)-.292*Math.sin(Math.PI*turn),
      begin.y+yaw*turn,reduce?0:-s.edge*.051*k,'YXZ');
    camera.fov=mix(first.fov,fov,k);
    camera.far=mix(first.far,142,k);camera.near=mix(first.near,.155,k);
    camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
    fog.color.copy(tint).lerp(horizon,k);fog.density=mix(density,.0155,k);
    sky.material.opacity=k;
    field.visible=t>.005;
    model.update();
    if(gpu){
      const w=canvas.clientWidth,h=canvas.clientHeight;
      const cap=moving?Math.min(ratio,light()?.83:1.18,Math.sqrt(435000/(w*h))):ratio;
      const requested=detail(moving,cap,w,h,performance.now());
      // The normal frame clock decides when a device is slow. A very
      // wide canvas needs one more step to stay near the mobile workload.
      const scale=moving&&requested<cap?Math.min(requested,Math.max(.38,Math.sqrt(154000/(w*h)))):requested;
      if(renderer.getPixelRatio()!==scale)renderer.setPixelRatio(scale);
    }
    renderer.render(scene,camera);
  }
  try{
    const meter={bytes:0,peak:0};
    duringBuild(meter,()=>{
      sky=summits(field,night);
      snowfield(field,p,night);
      model=skier(field,p,s,gpu,night);
    });
    const scratch=gpu?0:sceneBytes(field,true).scratch;
    account(field,!gpu,meter.peak+scratch+model.extra,'ski');
    // Fill the depth buffer with the near snow and skier first. Large
    // street meshes under the field can then skip fragment shading.
    field.renderOrder=-2;
    scene.add(field);field.updateWorldMatrix(true,true);
    // The plaza shadow map covers only its central 48 metres.
    // The entire exercise lies well outside that fixed sun frustum.
    if(gpu)renderer.shadowMap.autoUpdate=renderer.shadowMap.enabled=false;
    else{
      const items=[];
      field.traverse(m=>{if(m.isMesh){m.userData.localGeometry=true;items.push(m);}});
      renderer.setDynamic(items);
    }
    fit();render(0);
  }catch(error){restore();throw error;}
  return {restore,resize(){fit();render(shown,false);},
    render(moving){render(1,moving);},
    transition(t,out){
      if(out){leftAt??=phase;render(t*leftAt);}
      else render(phase*t);
    },
    returnTime:()=>2100+26*s.d,
    position(dt){
      if(phase<1){
        phase=clamp(phase+dt/positionTime);
        render(phase,phase<1);
      }
      return phase===1;
    }
  };
}
