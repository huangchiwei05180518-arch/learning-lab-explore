import * as T from '../vendor/three.module.js';
import {mobiusGeometry,ribbonBoundary,ribbonEdge,ribbonFinish,ribbonPose} from './world.js?v=ribbon-edge-1';
import {softwareRenderer} from './software.js';

/* Same surface, rim curve, and orientation as the sculpture in the hall.
   Center the close-up by translating the camera and sculpture together. */
export function ribbonStage(){
  const curve=ribbonBoundary();
  const pose=new T.Matrix4().makeRotationFromEuler(new T.Euler(...ribbonPose.rotation));
  const group=new T.Group();
  for(const [geometry,color] of [[mobiusGeometry(),ribbonFinish.band],[ribbonEdge(curve),ribbonFinish.edge]]){
    const local=geometry.toNonIndexed();
    geometry.dispose();
    group.add(new T.Mesh(local.applyMatrix4(pose),new T.MeshBasicMaterial({color,side:T.DoubleSide})));
  }
  return {group, edgeAt:turns=>curve.getPoint(turns/2).applyMatrix4(pose)};
}

const reports=[
  {button:'沿邊走一圈',status:'先從圓環標出的起點出發。'},
  {button:'再沿邊走一圈',status:'走完一圈，青點停在起點的相對側。還要再走多遠？'},
  {button:'再追一次',status:'第二圈回到起點。看似分開的兩側，其實是一條連續的邊。'}
];

export function createRibbonPlayback({draw,report,frame,cancel,reduced,duration=2600}){
  let turns=0,step=0,handle=null,alive=true;
  function show(){
    draw(turns);
    const message=turns===step?reports[step]:{
      button:step?'走完第二圈':'走完第一圈',status:'青點停在亮邊上。可以往回拉，也可以繼續。'
    };
    report({...message,running:false});
  }
  function seek(to){
    if(!alive||!Number.isFinite(to))return;
    if(handle!==null)cancel(handle);
    handle=null;
    turns=Math.max(0,Math.min(2,to));
    step=Math.floor(turns);
    show();
  }
  function advance(){
    if(!alive||handle!==null)return;
    if(step===2){step=0;turns=0;draw(turns);}
    const from=turns,to=step+1;
    if(reduced()){step=to;turns=to;show();return;}
    report({button:'沿邊前進中…',status:'正在沿同一條邊前進。',running:true});
    let start=null;
    function tick(now){
      if(!alive)return;
      start??=now;
      turns=Math.min(to,from+(now-start)/duration);
      if(turns===to){handle=null;step=to;show();}
      else {draw(turns);handle=frame(tick);}
    }
    handle=frame(tick);
  }
  show();
  return {advance,seek,stop(){
    alive=false;
    if(handle!==null)cancel(handle);
    handle=null;
  }};
}

export function mountRibbonTrace({stage,canvas,start,marker,button,status,rotation,onComplete}){
  if(!canvas.getContext('2d',{alpha:false}))return null;
  const model=ribbonStage();
  const renderer=softwareRenderer(canvas,model.group);
  const camera=new T.PerspectiveCamera(44,1,.08,300);
  const distance=5.5;
  let position=0,projectionReady=false;
  function place(node,turns){
    const p=model.edgeAt(turns).project(camera);
    node.style.left=(50+50*p.x)+'%';
    node.style.top=(50-50*p.y)+'%';
  }
  function draw(turns){
    position=turns;
    if(projectionReady){place(start,0);place(marker,turns);}
  }
  function resize(){
    const w=stage.clientWidth,h=stage.clientHeight;
    if(!w||!h)return;
    const aspect=w/h;
    camera.aspect=aspect;
    camera.fov=2*Math.atan(Math.max(.39,.49/aspect))*180/Math.PI;
    const yaw=Number(rotation?.value||0)*Math.PI/180;
    camera.position.set(.10+distance*Math.sin(yaw),.32,distance*Math.cos(yaw));
    camera.lookAt(0,0,0);
    camera.updateProjectionMatrix();camera.updateMatrixWorld();
    projectionReady=true;renderer.setSize(w,h);renderer.render(null,camera);draw(position);
  }
  const playback=createRibbonPlayback({
    draw,
    report({button:label,status:copy,running}){
      button.textContent=label;
      button.setAttribute('aria-disabled',String(running));
      status.textContent=copy;
      if(!running&&position===2)onComplete?.();
    },
    frame:cb=>requestAnimationFrame(cb),cancel:id=>cancelAnimationFrame(id),
    reduced:()=>matchMedia('(prefers-reduced-motion: reduce)').matches
  });
  button.onclick=playback.advance;
  rotation?.addEventListener('input',resize);
  const observer=typeof ResizeObserver==='function'?new ResizeObserver(resize):null;
  if(observer)observer.observe(stage);else window.addEventListener('resize',resize);
  resize();
  return ()=>{
    playback.stop();button.onclick=null;rotation?.removeEventListener('input',resize);
    if(observer)observer.disconnect();else window.removeEventListener('resize',resize);
    for(const mesh of model.group.children){mesh.geometry.dispose();mesh.material.dispose();}
  };
}
