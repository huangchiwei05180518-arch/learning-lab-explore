import * as T from '../../vendor/three.module.js';
import {duringBuild,disposeBlock,sceneBytes} from '../architecture/resources.js';
import {motionDetail,light} from '../display.js';
import {trainingField} from './landing-strip.js';
import {livery} from './training-stripes.js';
import {approachDetail} from './approach-detail.js';
import {limit,ease} from './approach.js';

const PI=Math.PI,unit=PI/180;
const positionTime=2.95;
const lead=.85/positionTime;

// Share the aircraft, street, clock, renderer and camera origin. The strip
// is transient, in the parked craft's own frame (towards -Z in that frame).
// Only the Object3D moves. Never edit its shared pose or collision record.
export function landingView(host,s,account,reduce){
  const {scene,renderer,plane,canvas,camera}=host;
  const origin=plane.position.clone(),rotation=plane.quaternion.clone(),first=camera.clone();
  const gpu=!!renderer.isWebGLRenderer,detail=motionDetail(true),night=scene.userData.night;
  const ratio=gpu?renderer.getPixelRatio():1,shadows=gpu&&renderer.shadowMap.autoUpdate;
  const fog=scene.fog,skyTone=fog.color.clone(),density=fog.density;
  const field=new T.Group(),angles=new T.Euler();
  const forward=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),PI);
  field.position.copy(origin);
  field.quaternion.copy(rotation).multiply(forward);
  const gates=plane.parent.children.filter(m=>m.userData.apronGate).map(m=>[m,m.position.y]);
  const contact=plane.children.filter(m=>m.name==='contact'&&m.visible);
  const eye=new T.Vector3(),target=new T.Vector3(),tilt=new T.Quaternion();
  const horizon=new T.Color(night?0x415977:0xbee0e2);
  let kit,stripes,lod,shown=0,leftAt,phase=reduce?1:lead;
  function restore(){
    plane.position.copy(origin);plane.quaternion.copy(rotation);
    plane.updateMatrixWorld(true);
    for(const [m,y] of gates)m.position.y=y;
    for(const m of contact)m.visible=true;
    fog.color.copy(skyTone);fog.density=density;
    if(gpu){
      renderer.shadowMap.autoUpdate=shadows;
      if(renderer.getPixelRatio()!==ratio)renderer.setPixelRatio(ratio);
    }else renderer.setDynamic([]);
    lod?.release();
    disposeBlock(field);
    account(null,false,0,'plane');
  }
  function fit(){
    const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);
    camera.aspect=w/h;
    renderer.setSize(w,h,false);
  }
  function render(t,moving=true){
    shown=t;
    const {sky,shade,sleeves}=kit;
    const rise=ease(t*6),orbit=ease((t-.1)/.50),travel=ease((t-.51)/.49);
    const k=ease((t-.11)*2.4);
    const x=s.x*travel,d=s.d*travel,h=s.h*travel;
    const airborne=limit(h*1.8),yaw=s.yaw*unit*travel;
    const lift=s.flare===null?0:ease((s.flare-s.h)/.52);
    const pitch=(.106*lift-.021)*airborne;
    const bank=s.bank*unit*airborne;
    plane.position.set(x,h+.035*airborne,d).applyQuaternion(field.quaternion).add(origin);
    plane.quaternion.copy(field.quaternion)
      .multiply(tilt.setFromEuler(angles.set(pitch,-yaw,-bank,'YXZ'))).multiply(forward);
    stripes.position.set(x,h+.035*airborne,d);
    stripes.quaternion.copy(tilt).multiply(forward);
    stripes.visible=t>.36;
    for(const m of contact)m.visible=h<.04;
    shade.visible=d>6;
    shade.position.set(x+.11*h,d>153?-.83:0,d);
    shade.rotation.y=-yaw;
    shade.material.opacity=.41-.3*limit(h/13);
    for(const sleeve of sleeves){
      sleeve.rotation.y=s.wind<0?PI:0;
      sleeve.rotation.z=-(Math.abs(s.wind)<2?.16:.02)+.031*Math.sin(9*s.time);
    }
    for(const [m,y] of gates)m.position.y=y-4.2*ease((t-.1)/.26);
    field.visible=t>.003;
    sky.material.opacity=k;
    fog.color.copy(skyTone).lerp(horizon,k);
    fog.density=density+(.00247-density)*k;
    const aspect=camera.aspect;
    const fov=limit(52/aspect**.39,40,76),v=Math.tan(fov*unit*.5);
    const short=canvas.clientHeight<510;
    const size=limit((short?.57:.66)/aspect**.43,.33,.75);
    const arm=2.8+Math.max(10.2,5/(v*aspect*size));
    const elevation=.385;
    const down=Math.atan(elevation)-Math.atan(v*(short?.018:.205));
    const arc=PI*orbit,reach=7.16+(arm-7.16)*ease((t-.12)*2.1);
    eye.set(x*.97+Math.sin(arc)*reach,2.08+h+reach*elevation*ease((t-.03)*2.4),d-Math.cos(arc)*reach);
    target.set(x*.97,h+1.95,d);
    sky.position.copy(eye);
    eye.applyMatrix4(field.matrixWorld);target.applyMatrix4(field.matrixWorld);
    camera.position.copy(first.position).lerp(eye,rise);
    camera.lookAt(target);
    camera.rotateX((Math.atan(elevation)-down)*orbit);
    if(!reduce)camera.rotateZ(-.114*bank);
    camera.quaternion.slerp(first.quaternion,1-rise);
    camera.fov=first.fov+(fov-first.fov)*ease(t*3);
    camera.far=980;
    camera.near=first.near+(.435-first.near)*orbit;
    camera.updateProjectionMatrix();camera.updateMatrixWorld();
    if(gpu){
      lod.active(d);
      const w=Math.max(1,canvas.clientWidth),z=Math.max(1,canvas.clientHeight);
      const cap=moving?Math.min(ratio,light()?.84:1.18,Math.sqrt(405000/(w*z))):ratio;
      const scale=detail(moving,cap,w,z,performance.now());
      if(renderer.getPixelRatio()!==scale)renderer.setPixelRatio(scale);
    }
    renderer.render(scene,camera);
  }
  try{
    const meter={bytes:0,peak:0};
    kit=duringBuild(meter,()=>trainingField(field,night));
    stripes=livery(field);
    const scratch=gpu?0:sceneBytes(field,true).scratch;
    if(gpu)lod=approachDetail(scene,plane);
    account(field,!gpu,meter.peak+scratch+(lod?.bytes||0),'plane');
    plane.parent.add(field);field.updateWorldMatrix(true,true);
    if(gpu)renderer.shadowMap.autoUpdate=false;
    else{
      const items=[];
      field.traverse(m=>{if(m.isMesh)items.push(m);});
      renderer.setDynamic(items);
    }
    fit();render(0);
  }catch(error){restore();throw error;}
  return {
    restore,
    resize(){fit();render(shown,false);},
    render(moving){render(1,moving);},
    transition(t,out){
      if(out){
        leftAt??=phase;
        render(t*leftAt);
      }else render(phase*t);
    },
    returnTime:()=>Math.min(3130,1600+4*s.d),
    position(dt){
      if(phase<1){
        phase=limit(phase+dt/positionTime);
        render(phase,phase<1);
      }
      return phase===1;
    }
  };
}
