import * as T from '../../vendor/three.module.js';
import {smooth,mix} from './lunar-course.js';
import {framing} from './lunar-astronomy.js';
import {deepSky} from './lunar-sky.js';
import {lander} from './lunar-lander.js';
import {landscape} from './lunar-ground.js';

const clamp=(x,limit)=>Math.max(-limit,Math.min(limit,x));
export function world(view,assets,supplies,departure,entry){
  const {lunar}=view;
  const {renderer,record}=lunar;
  const eye={fov:lunar.camera.fov,quaternion:lunar.camera.quaternion.clone()};
  const camera=new T.PerspectiveCamera(76,1,.043,2700);
  const foreground=new T.Scene();
  const sky=deepSky(lunar,assets,supplies,departure);
  const ferry=lander(),ground=landscape(lunar.fog);
  foreground.add(ferry.rig,ground.stage);
  const roots=[sky.scene,foreground];
  // Shared maps and the first leg stay in the same accounting pass. Allow
  // for working geometry, the downloaded bitmap and the ephemeris cache.
  record(roots,Math.max(ferry.peak,ground.peak)+supplies.bytes+8192);
  record(roots,8192);
  const frame=new T.Quaternion(),target=new T.Quaternion(),rot=new T.Quaternion();
  const origin=new T.Vector3(),basis=new T.Matrix4(),angles=new T.Euler();
  let zoom=0,yaw=0,tilt=0,looking=0,pitch=0,slow=0;
  function render(v,state,dt,closeup){
    const blending=smooth(0,4,v.t);
    if(dt>.041&&state.moving&&slow<6)slow++;
    view.detail(slow>=6&&state.moving);
    if(blending<1)view.render({...entry,elapsed:entry.elapsed+state.seconds},dt,{window:false});
    camera.aspect=lunar.camera.aspect;
    eye.fov=camera.aspect<1?108:79;
    const {aim,fov}=framing(v,eye,camera.aspect);
    const f=1-Math.exp(-13*dt);
    zoom=clamp(zoom+(closeup?1:-1)*dt*1.42,1);
    zoom=Math.max(0,zoom);
    const look=1-smooth(0,.54,zoom);
    const detail=smooth(0,1,zoom);
    looking=mix(looking,yaw,f);pitch=mix(pitch,tilt,f);
    const pan=look*smooth(0,3,v.t);
    rot.setFromEuler(angles.set(pitch*pan,looking*pan,0,'YXZ'));
    camera.quaternion.copy(aim);
    camera.fov=fov;
    if(detail>0){
      target.setFromRotationMatrix(basis.lookAt(origin,v.earth,v.normal));
      camera.quaternion.slerp(target,smooth(0,.75,zoom));
      const close=Math.max(4.78,3.48/camera.aspect);
      camera.fov=mix(fov,close,detail);
    }
    camera.quaternion.multiply(rot);
    camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
    if(blending>0){
      frame.setFromRotationMatrix(basis.makeBasis(v.tangent.clone().cross(v.normal),v.normal,v.tangent.clone().negate()));
      ferry.position(v,aim,frame,fov,camera.aspect);
      ground.place(v,frame);
      sky.place(v,camera,blending,renderer);
      renderer.setRenderTarget(null);
      if(blending===1)renderer.clear(true,true,false);
      renderer.clearDepth();
      renderer.render(sky.scene,camera);
      renderer.clearDepth();
      renderer.render(foreground,camera);
    }
    const moving=Math.abs(yaw-looking)+Math.abs(tilt-pitch)>.001||zoom!==(closeup?1:0);
    let focus;
    if(!zoom&&v.t>=53&&!v.blackout&&Math.abs(looking)+Math.abs(pitch)<.002){
      const p=v.earth.clone().project(camera);
      focus=[.5+.5*p.x,.5-.5*p.y];
    }
    return {moving,zoom,focus,fov:camera.fov,ratio:renderer.getPixelRatio(),stars:assets.rows?.length||0};
  }
  function dispose(){
    foreground.clear();
    sky.dispose();ferry.dispose();ground.dispose();
    record([]);
  }
  return {render,dispose,
    pan(dx,dy){yaw+=dx;tilt=clamp(tilt+dy,1.39);},
    reset(){looking=Math.atan2(Math.sin(looking),Math.cos(looking));yaw=tilt=0;}
  };
}
