import * as T from '../../vendor/three.module.js';
import {gym} from '../architecture/sites.js';
import {sportsPlan} from '../architecture/arena-zones.js';
import {athlete,stance} from '../architecture/fencing.js';
import {sceneBytes,disposeBlock} from '../architecture/resources.js';
import {light} from '../display.js';
import {figures} from './figure.js';

// The camera is fixed only during an exchange. Save the lit room on the
// same renderer, then draw just the moving players and contact shadows.
// No framebuffer readback, second WebGL context, or texture left on exit.
export function pisteView(host,game,account,reduce){
  const {canvas,renderer,scene,camera}=host,source=camera.clone();
  const gpu=!!renderer.isWebGLRenderer;
  const {frame}=sportsPlan.mounted.find(b=>b.frame.id==='fence');
  const originalRatio=gpu?renderer.getPixelRatio():1;
  const shadow=gpu&&renderer.shadowMap.autoUpdate;
  const eye=new T.Vector3(),aim=new T.Vector3(),hidden=[];
  const origin=frame.mount(),[x,z]=gym.world(...frame.position);
  let blend=0,showLunge=false;
  const pair=figures(gpu,s=>{
    const {at,player,foe}=game.pose(reduce);
    const blue=(at+stance)*blend-stance;
    if(blend<1){
      for(const body of [player,foe])for(const part in body)body[part]*=blend;
      if(showLunge)player.lunge=(player.lunge||0)+1-blend;
    }
    athlete(s,1,blue,player);athlete(s,-1,stance,foe);
    s.oval(0x446174,blue+.15*(player.lunge||0),.035,.012,.638,.007,.184);
    s.oval(0x446174,stance-.15*(foe.lunge||0),.035,.012,.638,.007,.184);
  });
  const {root}=pair,live=new T.Scene();
  root.position.set(x,origin[1]*gym.heightScale,z);
  root.rotation.y=gym.heading+frame.heading;
  root.scale.setScalar(gym.scale);
  const cost=gpu?pair.extra:sceneBytes(root,true).scratch;
  let still,stored,zoom=1,w,h,ready=false;
  if(gpu){
    const light=new T.DirectionalLight(0xfff1dd,1.64);
    light.position.set(3.2,5,2.9).applyAxisAngle(new T.Vector3(0,1,0),root.rotation.y);
    const rim=new T.DirectionalLight(0xaeedff,1.3);
    rim.position.set(-1,2,-3).applyAxisAngle(new T.Vector3(0,1,0),root.rotation.y);
    live.add(new T.HemisphereLight(0xfff9ee,0xc0d3ef,2.23),light,rim);
    stored=new T.WebGLRenderTarget(1,1,{depthBuffer:true,stencilBuffer:false,colorSpace:T.SRGBColorSpace});
    live.background=stored.texture;
  }
  function restore(){
    for(const [m,visible] of hidden)m.visible=visible;
    if(gpu){
      stored?.dispose();
      renderer.shadowMap.autoUpdate=shadow;renderer.setPixelRatio(originalRatio);
      live.background=null;
    }else{still=null;renderer.setDynamic([]);}
    pair.release();disposeBlock(root);
    account(null,false,0,'fence');
  }
  function size(){
    w=Math.max(1,canvas.clientWidth);h=Math.max(1,canvas.clientHeight);
    if(gpu){
      const limit=light()?246000:508000;
      renderer.setPixelRatio(Math.min(originalRatio,1.5,Math.sqrt(limit/(w*h))));
    }
    renderer.setSize(w,h,false);
    const gutter=h<340?140:180;
    zoom=Math.min(w/4.45,Math.max(56,h-gutter)/1.92);
  }
  function view(f){
    const k=f*f*(3-2*f),distance=4.57;
    eye.set(0,1.34,distance).applyMatrix4(root.matrixWorld);
    aim.set(0,.903-Math.min(40,h*.079)/zoom,0).applyMatrix4(root.matrixWorld);
    camera.position.copy(source.position).lerp(eye,k);
    camera.lookAt(aim);camera.quaternion.slerp(source.quaternion,1-k);
    camera.aspect=w/h;
    camera.fov=source.fov*(1-k)+k*360/Math.PI*Math.atan(.5*h/(zoom*distance));
    camera.updateProjectionMatrix();camera.updateMatrixWorld();
  }
  function paint(){
    pair.frame();
    if(gpu&&stored&&root.parent===live)renderer.render(live,camera);
    else renderer.render(scene,camera,null,still);
  }
  function transition(f){
    still=null;
    if(root.parent!==scene)scene.add(root);
    blend=f*f*(3-2*f);view(f);paint();ready=f===1;
  }
  function resize(){
    if(!ready)return;
    size();view(1);
    if(gpu){
      const {width,height}=canvas;
      if(stored.width!==width||stored.height!==height){
        stored.setSize(width,height);
        account(root,false,cost+width*height*8,'fence');
      }
      live.add(root);
      // Rendering into the target works even if a browser discards the
      // default framebuffer between animation callbacks.
      const previous=renderer.getRenderTarget();
      renderer.setRenderTarget(stored);
      try{renderer.render(scene,camera);}
      finally{renderer.setRenderTarget(previous);}
    }else if(renderer.background){
      // The depth buffer matters at the ends of the piste. Keep both
      // buffers, in CSS-independent drawing pixels, only while stationary.
      still=null;
      root.visible=false;
      try{
        renderer.render(scene,camera);
        still=renderer.background();
        account(root,true,cost+still.pixels.byteLength+still.depth.byteLength,'fence');
      }finally{root.visible=true;}
    }
    paint();
  }
  try{
    scene.traverse(m=>{
      if(m.userData.practice===frame.id||m.userData.channel===frame.id){
        if(m.visible&&m.userData.active)showLunge=true;
        hidden.push([m,m.visible]);m.visible=false;
      }
    });
    if(gpu)renderer.shadowMap.autoUpdate=false;
    else renderer.setDynamic(root.children);
    account(root,!gpu,cost,'fence');
    scene.add(root);root.updateMatrixWorld();
    size();
  }catch(error){restore();throw error;}
  return {paint,restore,resize,transition};
}
