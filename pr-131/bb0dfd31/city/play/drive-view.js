import * as T from '../../vendor/three.module.js';
import {duringBuild,disposeBlock,sceneBytes} from '../architecture/resources.js';
import {poseOf,rollDoors} from '../architecture/fire-plan.js';
import {fire} from '../architecture/sites.js';
import {motionDetail,light} from '../display.js';
import {course as p,unit,clamp} from './drive-motion.js';
import {equipment} from './drive-props.js';

const ease=t=>{t=clamp(t);return t*t*(3-2*t);};
const lerp=(a,b,t)=>a+(b-a)*t;
const enter=850;

export function driveView(host,game,account,reduce){
  const {canvas,scene,camera,rig,renderer,apply}=host,{s}=game;
  const {root,hubs}=rig,parent=root.parent,first=camera.clone();
  const initial={...poseOf(unit),y:root.position.y};
  const shutter=rollDoors.get(unit.id),beacon=rig.beacon.visible;
  const wheels=hubs.map(({hub,knuckle})=>[hub.rotation.x,knuckle.rotation.y]);
  const gpu=!!renderer.isWebGLRenderer,detail=motionDetail(true);
  const ratio=gpu?renderer.getPixelRatio():1,shadow=gpu&&renderer.shadowMap.enabled;
  const auto=gpu&&renderer.shadowMap.autoUpdate;
  const fog=scene.fog,oldDensity=fog?.density;
  const field=new T.Group(),eye=new T.Vector3(),target=new T.Vector3(),vantage=new T.Vector3();
  const heading=new T.Euler(0,0,0,'YXZ'),turn=new T.Quaternion();
  let w,h,paint,distance=0,zoom=0,shown=0,returning,span;
  const head={x:0,y:0};
  field.renderOrder=-2;field.name='drive-practice';
  function fit(){
    w=Math.max(1,canvas.clientWidth);h=Math.max(1,canvas.clientHeight);
    camera.aspect=w/h;renderer.setSize(w,h,false);
  }
  function gate(value){
    if(value===rollDoors.get(unit.id))return;
    rollDoors.set(unit.id,value);apply();
  }
  function restore(){
    if(fog)fog.density=oldDensity;
    rig.setPose(initial);
    rig.lights(beacon);
    hubs.forEach(({hub,knuckle},i)=>{
      hub.rotation.x=wheels[i][0];knuckle.rotation.y=wheels[i][1];
    });
    gate(shutter);
    if(gpu){
      renderer.shadowMap.enabled=shadow;renderer.shadowMap.autoUpdate=auto;
      if(renderer.getPixelRatio()!==ratio)renderer.setPixelRatio(ratio);
    }else renderer.setDynamic([]);
    disposeBlock(field);account(null,false,0,'drive');
  }
  function render(t,d,mix,moving){
    const pose=game.pose(d);
    pose.y=lerp(initial.y,.095,ease((pose.z-fire.apron[2])/(p.lane-fire.apron[2])));
    rig.setPose(pose);rig.roll(d-distance);rig.steering(pose.angle);
    distance=d;shown=t;zoom=mix;
    rig.lights(t>.7&&d>.02||beacon);
    field.visible=t>.05;
    const compare=ease(mix-1);
    paint(rig,pose,s,compare>.62);
    // Leave through the clear windscreen, rise beyond the lintel, and
    // track from the opposite side of the street. No cut or second canvas.
    const exterior=ease((mix-.24)/.76),window=ease(mix/.39);
    const yaw=fire.heading+pose.yaw+Math.PI,aspect=w/h;
    rig.eye.getWorldPosition(eye);
    const forward=(.118+window*1.29)*fire.scale;
    eye.x-=Math.sin(yaw)*forward;
    eye.z-=Math.cos(yaw)*forward;
    const [x,z]=fire.world(pose.x,p.lane+4.56);
    vantage.set(x,eye.y,z);
    eye.lerp(vantage,exterior);
    const [,v]=fire.local(eye.x,eye.z);
    const up=ease((v-fire.apron[2]-.5)/2.4);
    eye.y+=up*exterior*lerp(5,7.8,clamp(1-aspect));
    const [tx,tz]=fire.world(pose.x,pose.z);
    target.set(tx,1.03,tz);
    const ingress=ease(t);
    if(compare){
      const [cx,cz]=fire.world(unit.x+s.side*(p.radius-.79),p.line+s.at-p.axle+2.09);
      target.lerp(vantage.set(cx,.12,cz),compare);
      vantage.set(cx+Math.sin(fire.heading)*3.86,8.1,cz+Math.cos(fire.heading)*3.86);
      eye.lerp(vantage,compare);
    }
    camera.position.copy(first.position).lerp(eye,ingress);
    camera.position.z+=.144*Math.sin(Math.PI*ingress);
    camera.lookAt(target);
    // Look slightly into the end marker on narrow screens. Preserve the
    // driver's free head turn and the actual off-centre parking position.
    const ahead=p.length+p.post+s.goal-d-rig.seat.position.z*unit.scale-.118;
    const aim=s.side*Math.atan2(s.at-p.axle,ahead)*ease((Math.abs(pose.yaw)-1.22)/.35);
    turn.setFromEuler(heading.set(-.099+head.y,yaw+aim+head.x,0,'YXZ'));
    camera.quaternion.slerp(turn,1-ease((mix-.19)/.78));
    camera.quaternion.slerp(first.quaternion,1-ingress);
    const fov=lerp(clamp(63/aspect**.23,54,83),clamp(57/aspect**.56,48,90),exterior);
    camera.fov=lerp(first.fov,lerp(fov,clamp(52/aspect**.72,44,92),compare),ingress);
    camera.near=lerp(first.near,.038,ingress);camera.far=lerp(first.far,49,ingress);
    if(fog)fog.density=lerp(oldDensity,.039,ingress);
    camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
    if(gpu){
      const cap=moving?Math.min(ratio,light()?.84:1.18,Math.sqrt(410000/(w*h))):ratio;
      const size=detail(moving,cap,w,h,performance.now());
      const scale=moving&&size<cap?Math.min(size,Math.max(.37,Math.sqrt(139000/(w*h)))):size;
      if(renderer.getPixelRatio()!==scale)renderer.setPixelRatio(scale);
    }
    renderer.render(scene,camera);
  }
  try{
    const meter={bytes:0,peak:0};
    paint=duringBuild(meter,()=>equipment(field,rig.seat.position.x*unit.scale));
    account(field,!gpu,meter.peak+(gpu?0:sceneBytes(field,true).scratch),'drive');
    parent.add(field);
    if(gpu)renderer.shadowMap.autoUpdate=renderer.shadowMap.enabled=false;
    else{
      const items=[];
      field.traverse(m=>{if(m.isMesh){m.userData.localGeometry=true;items.push(m);}});
      renderer.setDynamic(items);
    }
    fit();render(0,0,0,true);
  }catch(error){restore();throw error;}

  // Rewind the actual route before leaving, even from a stopped or failed
  // turn. If interrupted during a retry, depart from that exact frame.
  function rewind(){
    const from=distance,view=zoom,at=rollDoors.get(unit.id),pan={...head};
    const park=from?Math.max(640,from*174):0;
    const inspect=Math.max(0,view-1)*1380,side=Math.min(view,1);
    const back=side*1510,bay=Math.abs(at-shutter)*660,duration=inspect+park+back+bay;
    return {duration,draw(elapsed){
      const ms=elapsed-inspect;
      const left=park?1-ease(ms/park):0;
      const high=back?1-clamp((ms-park)/back):0;
      const close=bay?ease((ms-park-back)/bay):1;
      const centre=ease(ms/Math.max(1,Math.min(600,duration)));
      head.x=pan.x*(1-centre);head.y=pan.y*(1-centre);
      gate(lerp(at,shutter,close));
      render(1,from*left,side*high+Math.max(0,-ms)/1380,true);
    }};
  }
  let lastExitFrame,delay=0;
  return {restore,head,rewind,
    get outside(){return zoom;},
    returnTime(){
      if(!returning){
        returning=rewind();
        span=returning.duration+enter;
      }
      // The shared session clock runs on the document timeline. Stretch
      // just this return if a frame stalls, so the truck cannot skip a bend.
      const now=document.timeline?.currentTime??performance.now();
      if(lastExitFrame!==undefined&&returning.duration)delay+=Math.max(0,now-lastExitFrame-57);
      lastExitFrame=now;
      return span+delay;
    },
    transition(t,out){
      if(out&&returning?.duration){
        const elapsed=(1-t)*(span+delay)-delay;
        if(elapsed<returning.duration)return returning.draw(elapsed);
        gate(shutter);head.x=head.y=0;
        t=clamp((span-elapsed)/enter);
      }
      render(t,0,0,true);
    },
    resize(){fit();render(shown,distance,zoom,false);},
    render(dt,outside,moving){
      gate(s.shutter);
      const step=reduce?2:Math.min(dt,.06)/1.34;
      render(1,s.d,clamp(zoom+clamp(outside-zoom,-step,step),0,2),moving);
    }};
}
