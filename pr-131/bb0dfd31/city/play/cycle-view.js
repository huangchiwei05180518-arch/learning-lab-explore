import * as T from '../../vendor/three.module.js';
import {harbour} from '../architecture/sites.js';
import {rack} from '../architecture/cycle-plan.js';
import {axle} from '../architecture/cycle-rack.js';
import {duringBuild,disposeBlock,sceneBytes} from '../architecture/resources.js';
import {motionDetail,light} from '../display.js';
import {smooth} from './gears.js';
import {cyclist} from './cycle-rider.js';
import {lessonRoute,surface} from './cycle-lane.js';
import {trackPass} from './track-pass.js';

const mix=(a,b,k)=>a+(b-a)*k;
export function cycleView(host,game,account,reduce){
  const {camera,renderer,bike,canvas,scene}=host,{loop,s}=game,source=camera.clone();
  const gpu=!!renderer.isWebGLRenderer,detail=motionDetail(true);
  const ratio=gpu?renderer.getPixelRatio():1,shadows=gpu&&renderer.shadowMap.autoUpdate;
  const rider=cyclist(gpu),owned=new T.Group(),ground=new T.Group();
  const body=new T.Group(),start=bike.position.clone(),rotation=bike.quaternion.clone();
  const [cx,cz]=harbour.world(rack.x-12,rack.lane),zone=new T.Sphere(new T.Vector3(cx,0,cz),104);
  const pass=gpu?trackPass(scene,bike.parent,zone):null;
  const shade=new T.Mesh(new T.CircleGeometry(1,18),new T.MeshBasicMaterial({
    color:0x0b2031,transparent:true,depthWrite:false,opacity:.43
  }));
  shade.scale.set(1.12,.34,1);
  shade.rotation.x=-Math.PI/2;
  shade.position.set(-.02,.019,.031);
  const eye=new T.Vector3(),look=new T.Vector3(),angles=new T.Euler();
  const hands=new Set();
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    camera.aspect=w/Math.max(h,1);
    renderer.setSize(w,h,false);
  }
  function place(v,x,y,z){
    const [u,w]=harbour.world(x,z);
    v.set(u,y,w);
  }
  function fade(jersey,k){
    const fading=k<1;
    if(jersey.transparent!==fading){
      jersey.transparent=fading;jersey.depthWrite=!fading;jersey.needsUpdate=true;
    }
    jersey.opacity=k;
  }
  function restore(){
    pass?.dispose();
    if(gpu){
      renderer.shadowMap.autoUpdate=shadows;
      if(renderer.getPixelRatio()!==ratio)renderer.setPixelRatio(ratio);
    }else renderer.setDynamic([]);
    bike.userData.park();
    rider.release();disposeBlock(owned);
    account(null,false,0,'cycle');
  }
  // Keep the contact patch and helmet in the space between the controls.
  // Resolve in camera space so flat and WebGL renderers share the framing.
  const anchor=new T.Vector3();
  function fitRider(k){
    if(!k)return;
    const vh=Math.max(1,canvas.clientHeight);
    const foot=vh<360&&canvas.clientWidth>488?94:161;
    const limit=(foot*2/vh-1)*Math.tan(camera.fov*Math.PI/360);
    function elevation(x,y){
      anchor.set(x,y,0).applyMatrix4(bike.matrixWorld).applyMatrix4(camera.matrixWorldInverse);
      return Math.atan2(anchor.y,-anchor.z);
    }
    const lo=Math.min(elevation(-axle,-.025),elevation(axle,-.025));
    const hi=elevation(.16,1.89);
    const room=Math.atan((1-116/vh)*Math.tan(camera.fov*Math.PI/360));
    const pitch=Math.max(-.27,Math.min(0,Math.max(hi-room,lo-Math.atan(limit))));
    if(pitch<0){
      camera.rotateX(k*pitch);
      camera.updateMatrixWorld();
    }
  }
  function position(m,k,travel){
    const lateral=s.lateral*travel;
    const p=loop.sample(m,lateral);
    const front=loop.sample(m+axle,lateral),back=loop.sample(m-axle,lateral);
    const h=(front.y+back.y)/2+surface(loop,m)+.007;
    const tilt=Math.atan2(front.y-back.y,2*axle);
    const roll=s.lean*travel,angle=s.angle*travel,steer=s.steer*travel;
    angles.set(roll,p.heading,tilt,'YXZ');
    bike.quaternion.setFromEuler(angles).slerp(rotation,1-k);
    bike.position.set(p.x,h,p.z).lerp(start,1-k);
    bike.userData.drive(m,angle,steer,s.gear);
    bike.updateMatrixWorld(true);
    body.position.copy(bike.position);body.quaternion.copy(bike.quaternion);
    rider.pose(angle,steer,roll);
    for(const mat of hands)fade(mat,smooth(k*3.5));
    body.visible=k>.001;
    // The starting pose shows the bicycle side-on. As the wheel rolls
    // away from the rack, follow the lane, clear of the portico supports.
    const f=smooth(m/6),arm=camera.aspect>1.58?4.42:3.82;
    const bend=smooth((m-loop.bend+5)/5)*smooth((loop.out+5-m)/5);
    const follow=loop.sample(m-arm,1.08);
    // On a switchback the old lane runs underneath the front wheel.
    // Keep the camera behind the moving tangent, not in the other lane.
    const heading=p.heading;
    follow.x=mix(follow.x,p.x-arm*Math.cos(heading)+.92*Math.sin(heading),bend);
    follow.z=mix(follow.z,p.z+arm*Math.sin(heading)+.92*Math.cos(heading),bend);
    const u=mix(rack.x+1.97,Math.min(rack.x+1.98,follow.x),f);
    const v=mix(rack.lane-.93,follow.z,f);
    place(eye,u,mix(h,Math.max(follow.y,h-.23),f)+1.84+.73*bend,v);
    const ahead=loop.sample(m+.42+.88*f,lateral*.66);
    place(look,ahead.x,h+.72-f*(.22+.05*bend),ahead.z);
    camera.position.copy(source.position).lerp(eye,k);
    camera.lookAt(look);camera.quaternion.slerp(source.quaternion,1-k);
    if(!reduce)camera.rotateZ(.066*roll*k);
    camera.far=mix(source.far,86,k);
    camera.fov=mix(source.fov,Math.min(74,Math.max(49,62/camera.aspect**.29)),k);
    camera.updateProjectionMatrix();camera.updateMatrixWorld();fitRider(k);
  }
  let ready=false;
  function render(t=1,leaving=false,moving=false){
    const dock=s.m>=loop.length-4.6;
    const k=smooth(leaving&&!dock?t*3.2:t);
    const travel=leaving&&!dock?smooth((t-.3125)/.6875):1;
    const m=s.m*travel;
    position(m,k,travel);
    // Recover the borrowed bicycle and the street buffer even after
    // leaving during a retry, after a turn or via the keyboard.
    ground.visible=k>.002;
    ground.position.y=-2.41*(1-smooth(k*2.3));
    if(gpu){
      const w=canvas.clientWidth,h=canvas.clientHeight;
      const base=moving||leaving||t<1?Math.min(ratio,light()?.83:1.18,Math.sqrt(339000/(w*h))):ratio;
      const scale=detail(moving||leaving||t<1,base,w,h,performance.now());
      if(renderer.getPixelRatio()!==scale)renderer.setPixelRatio(scale);
      if(k===1)pass.frame(camera);
      else pass.reset();
    }
    renderer.render(scene,camera);
    ready=t===1;
  }
  try{
    const meter={bytes:0,peak:0};
    const pieces=duringBuild(meter,()=>lessonRoute(loop));
    ground.add(...pieces);
    body.add(shade,rider.root);
    rider.root.traverse(m=>{if(m.isMesh)hands.add(m.material);});
    owned.add(ground,body);
    const temp=loop.scratch+rider.extra+meter.peak+(pass?.bytes||0);
    const cpu=gpu?0:sceneBytes(owned,true).scratch;
    account(owned,!gpu,cpu+temp,'cycle');
    bike.parent.add(owned);
    if(gpu)renderer.shadowMap.autoUpdate=false;
    else{
      const items=[];
      owned.traverse(m=>{if(m.isMesh){m.userData.localGeometry=true;items.push(m);}});
      renderer.setDynamic(items);
    }
    resize();render(0);
  }catch(error){restore();throw error;}
  return {render,paint:moving=>render(1,false,moving),restore,resize(){resize();if(ready)render();}};
}
