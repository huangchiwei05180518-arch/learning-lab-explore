import * as T from '../../vendor/three.module.js';
import {duringBuild,sceneBytes,disposeBlock} from '../architecture/resources.js';
import {light,motionDetail} from '../display.js';
import {quadcopter} from './quadcopter.js';
import {waterCourse} from './drone-water.js';
import {clamp,ease,lens} from './drone-flight.js';

const lerp=(a,b,t)=>a+(b-a)*t;
const side=204;
// The square is a crop from the SAME perspective and actual drawing buffer.
// For a 3 m shot the lens centre is 3 m above the survey mark, not the bed.
export function droneView(host,p,game,account,reduce,prints){
  const {s}=game;
  const {scene,renderer,canvas,camera}=host,first=camera.clone();
  const gpu=!!renderer.isWebGLRenderer,night=scene.userData.night;
  const ratio=gpu?renderer.getPixelRatio():1,auto=gpu&&renderer.shadowMap.autoUpdate;
  const detail=motionDetail(true),shadows=gpu&&renderer.shadowMap.enabled;
  const fog=scene.fog,tint=fog.color.clone(),density=fog.density;
  const horizon=new T.Color(night?0x41638a:0xb8dfdf);
  const field=new T.Group(),eye=new T.Vector3(),spot=new T.Vector3();
  const angle=new T.Euler().setFromQuaternion(first.quaternion,'YXZ');
  const shortest=a=>T.MathUtils.euclideanModulo(a+Math.PI,2*Math.PI)-Math.PI;
  const course=2.08;
  let robot,water,frame,shown=0,exitAt,entry=0,rot=0,clock=0;
  let w,h;
  field.position.set(p.x,0,p.z);
  field.renderOrder=-2;
  function restore(){
    fog.color.copy(tint);fog.density=density;
    if(gpu){
      renderer.shadowMap.enabled=shadows;
      renderer.shadowMap.autoUpdate=auto;
      if(renderer.getPixelRatio()!==ratio)renderer.setPixelRatio(ratio);
    }else renderer.setDynamic([]);
    disposeBlock(field);
    for(const image of prints)image.width=image.height=0;
    account(null,false,0,'drone');
  }
  function fit(){
    w=Math.max(1,canvas.clientWidth);h=Math.max(1,canvas.clientHeight);
    camera.aspect=w/h;renderer.setSize(w,h,false);
    frame=lens(w,h);
  }
  function animate(dt,k,lift){
    const {craft,rotors,gimbal,shade}=robot;
    if(!reduce)clock+=dt;
    const spin=s.phase==='land'?1-ease((s.time-1.81)/.45):s.phase==='takeoff'?ease(s.time/.51):lift;
    rot+=dt*spin*(reduce?1:16.1);
    craft.position.set(s.x,p.plane+.237+s.h+.023*Math.sin(2.7*clock)*lift,s.z+.152*lift);
    craft.rotation.set(s.pitch,-s.vx*.094,s.roll,'YXZ');
    gimbal.rotation.x=-Math.PI/2*k;
    for(const {motor,dir,disc}of rotors){
      motor.rotation.y=dir*(rot+.7*dir+.64);
      disc.material.opacity=.22*spin*(1-ease((k-.18)/.46));
    }
    // Cross the near plane behind the gimbal only after the fuselage
    // has disappeared. The island geometry and sea stay lit and visible.
    craft.visible=k<.64;
    if(craft.visible)craft.traverse(m=>{
      if(m.isMesh&&m.material.depthWrite){
        m.material.transparent=true;m.material.opacity=1-ease((k-.18)/.46);
      }
    });
    shade.position.set(s.x,s.h<.5?p.plane+.01:p.water+.06,s.z);
    shade.material.opacity=(1-k)*(.41-lift*.21);
    shade.visible=k<1;
    water.ripples.position.z=Math.sin(clock*1.28)*.05;
    water.ripples.material.opacity=.66+Math.sin(clock*1.96)*.105;
  }
  function render(t,moving=true,dt=0){
    shown=t;
    const pitch=angle.x,aspect=camera.aspect;
    const travel=ease(t),roll=ease((t-.06)/.9);
    const k=ease(s.angle);
    const lift=s.phase==='ready'||s.phase==='done'?0:s.phase==='takeoff'?ease(s.time/1.66):
      s.phase==='land'?1-ease((s.time-.25)/1.77):1;
    const returning=s.phase==='home'||s.phase==='land';
    const arm=lerp(clamp(1.57/aspect**.59,1.42,2.83),4.24,lift);
    const yaw=-2.59*(1-lift);
    const offset=lerp(arm*.544,2.96,lift);
    const lead=clamp((game.target().x-s.x)*.21,-.72,.72)*lift;
    const look=lerp(-Math.atan2(offset,arm)-.087,returning?-.79:-.485,lift);
    const fov=lerp(58,clamp(67/aspect**.18,54,79),lift);
    eye.set(p.x+s.x+(arm*Math.sin(yaw)+lead)*(1-k),
      p.plane+s.h+(offset+.237)*(1-k),
      p.z+s.z+arm*Math.cos(yaw)*(1-k));
    camera.position.copy(first.position).lerp(eye,travel);
    camera.position.y+=6.85*Math.sin(Math.PI*travel);
    camera.rotation.set(lerp(pitch,lerp(look,-Math.PI/2,k),roll)-.27*Math.sin(Math.PI*roll),
      angle.y+shortest(yaw-angle.y)*roll,0,'YXZ');
    camera.fov=lerp(first.fov,lerp(fov,frame.fov,k),roll);
    camera.far=lerp(first.far,124,roll);camera.near=lerp(first.near,.085,roll);
    camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
    fog.color.copy(tint).lerp(horizon,roll);fog.density=lerp(density,.019,roll);
    water.dome.position.copy(camera.position).sub(field.position);
    water.dome.material.opacity=roll;
    field.visible=t>.006;
    animate(dt,k,lift);
    if(gpu){
      const cap=moving?Math.min(ratio,light()?.84:1.18,Math.sqrt(418000/(w*h))):ratio;
      const size=detail(moving,cap,w,h,performance.now());
      const scale=moving&&size<cap?Math.min(size,Math.max(.37,Math.sqrt(151000/(w*h)))):size;
      if(renderer.getPixelRatio()!==scale)renderer.setPixelRatio(scale);
    }
    renderer.render(scene,camera);
  }
  function capture(n){
    if(!prints[n]||s.angle!==1||!s.locked)return false;
    const out=prints[n].getContext('2d',{alpha:false});
    if(!out)return false;
    // WebGL may discard the back buffer at the next task. Draw and copy
    // synchronously, without the HTML aiming marks or a network upload.
    fit();render(1,false);
    const x=canvas.width*frame.edge/w,y=canvas.height*frame.edge/h;
    out.drawImage(canvas,(canvas.width-x)/2,(canvas.height-y)/2,x,y,0,0,side,side);
    return true;
  }
  function aim(){
    const q=game.target();
    spot.set(p.x+q.x,p.plane,p.z+q.z).project(camera);
    return {x:(1+spot.x)*w/2,y:(1-spot.y)*h/2,visible:spot.z<=1,edge:frame.edge};
  }
  function destination(x,y){
    spot.set(2*x/w-1,1-2*y/h,.5).unproject(camera).sub(camera.position);
    if(spot.y>=-1e-4)return;
    spot.multiplyScalar((p.plane-camera.position.y)/spot.y).add(camera.position);
    game.point(spot.x-p.x,spot.z-p.z);
  }
  try{
    const meter={bytes:0,peak:0};
    duringBuild(meter,()=>{
      water=waterCourse(field,p,host.coastline,night);
      robot=quadcopter(field);
    });
    const extra=(gpu?0:sceneBytes(field,true).scratch)+prints.length*side*side*8;
    account(field,!gpu,meter.peak+extra,'drone');
    for(const image of prints)image.width=image.height=side;
    scene.add(field);field.updateWorldMatrix(true,true);
    if(gpu)renderer.shadowMap.autoUpdate=renderer.shadowMap.enabled=false;
    else{
      const items=[];
      field.traverse(m=>{if(m.isMesh){m.userData.localGeometry=true;items.push(m);}});
      renderer.setDynamic(items);
    }
    fit();render(0);
  }catch(error){restore();throw error;}
  return {aim,capture,destination,restore,
    resize(){fit();render(shown,false);},
    render(dt,moving=true){render(1,moving,dt);},
    transition(t,out){
      // Shader compilation and the first sea draw can occupy a long
      // frame. Never skip the intervening coast to catch up to wall time.
      if(out){
        exitAt??=t>0?shown/t:0;
        render(t*exitAt);
      }else{
        entry=reduce?1:Math.min(t*.85/course,entry+.09/course);
        render(entry);
      }
    },
    returnTime:()=>1000*Math.max(.65,entry*course*1.14),
    position(dt){
      entry=clamp(entry+dt/course);
      render(entry,entry<1);
      return entry===1;
    }
  };
}
