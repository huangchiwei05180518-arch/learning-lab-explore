import {light} from '../display.js';
import * as T from '../../vendor/three.module.js';
import {spaceCentre as port} from '../architecture/sites.js';
import {RAD} from '../sky-frame.js';
import {BOARD,READY,ORBIT,DOCK,WINDOW,smooth,clamp,mix,dip} from './journey.js';
import {hardware} from './hardware.js';
import {pilotSeat} from './pilot-seat.js';
import {makeSky} from './atmosphere.js';

const [x,z]=port.pad,[mx,mz]=port.mast;
const seatY=port.padFloor+11.862;
const HALF=Math.PI/2;
const reducedScale=.609;
const bearing=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k;
function point(p,u,h,v){
  const [wx,wz]=port.world(u,v);
  return p.set(wx,h,wz);
}

// Flight is another camera on the island's existing renderer, never a new
// WebGL context. Only the street and adaptive sky use temporary targets.
export function flightView(host,assets,studyAssets,shell){
  const {canvas,scene,renderer,pad,camera}=host;
  const background=scene.background,fog=scene.fog,auto=renderer.autoClear;
  const clear=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha();
  const previous=renderer.getRenderTarget();
  const oldRatio=renderer.getPixelRatio(),cast=renderer.shadowMap.autoUpdate;
  const goal=new T.Vector3(),seat=new T.Vector3(),bay=new T.Vector3(),entry=camera.position.clone();
  const startYaw=camera.rotation.y-port.heading,startPitch=camera.rotation.x,startFov=camera.fov;
  const newFog=new T.FogExp2(0xaad3e4,.004);
  const target=new T.WebGLRenderTarget(1,1,{depthBuffer:true,stencilBuffer:false});
  const sky=makeSky(assets,target),objects=hardware(pad);
  const {owned,actors}=objects;
  let cabin,zoom=0,focus=0,yaw=0,tilt=0,ratio=0,ready=false,gone=false,detail=1;
  // Framebuffer storage is 4 colour + up to 4 depth bytes per pixel.
  // Retain the common street geometry only once. Charge the temporary
  // catalogue decode and the geometry builder's high-water mark at start.
  const tableBytes=assets.rows?assets.rows.length*16*8:0;
  let cargo=[],working=0,streetBuffer=true,resized=false,adaptive=false,skyRatio=1;
  const {weatherPass}=sky;
  const weatherBytes=()=>adaptive?weatherPass.width*weatherPass.height*4:0;
  function account(extra=0){
    const cost=target.width*target.height*8+weatherBytes()+tableBytes+extra;
    studyAssets([owned,sky.sky,...(cabin?[cabin.scene]:[]),...cargo],false,cost+working,'flight');
  }
  let bufferWidth,bufferHeight,shellHeight;
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    // A narrow screen adds a second row of boarding buttons at docking.
    // Adapt the lens to its CSS box below, but keep the same backing store
    // until the outer scene changes size (e.g. rotation or fullscreen).
    if(w!==bufferWidth||shellHeight!==shell.clientHeight){
      bufferWidth=w;bufferHeight=h;shellHeight=shell.clientHeight;
    }
    const next=Math.min(1.4,window.devicePixelRatio||1,Math.sqrt(855000/(w*bufferHeight)))*detail;
    // Updating pixel ratio and size separately can clear the same buffer twice.
    if(Math.abs(ratio-next)>.002||canvas.width!==Math.floor(w*next)||canvas.height!==Math.floor(bufferHeight*next)){
      renderer.setDrawingBufferSize(w,bufferHeight,next);
      ratio=next;resized=true;
    }
    skyRatio=next*(adaptive?reducedScale:1);
    const sample=Math.min(skyRatio,Math.sqrt(396000/(w*h)));
    const W=streetBuffer?Math.ceil(w*sample):1,H=streetBuffer?Math.ceil(h*sample):1;
    const sw=adaptive?Math.ceil(w*sample):1,sh=adaptive?Math.ceil(h*sample):1;
    if(target.width!==W||target.height!==H||weatherPass.width!==sw||weatherPass.height!==sh){
      target.setSize(W,H);
      weatherPass.setSize(sw,sh); // Also frees the old attachments when held.
      account();
    }
    camera.aspect=w/h;
    camera.near=.044;camera.far=720;
  }
  function init(){
    renderer.autoClear=false;renderer.shadowMap.autoUpdate=false;
    scene.background=null;scene.fog=newFog;
    resize();
    account(objects.peak+13115);
    ready=true;
  }
  let currentYaw=0,currentTilt=0,windowMix=0,windowTarget=0,instant=0;
  // The visitor looks along the tangent at 400 km. Reuse the held sky
  // (including the star catalogue, cloud field and observation epoch).
  const glassCamera=new T.PerspectiveCamera();
  const tangent=new T.Quaternion(),horizon=new T.Euler(0,-.217,0,'YXZ');
  function windowView(eye,cabin,height=400,orbitMinute=null){
    // Only the active observation bench changes the demonstration height.
    // The flight clock and the docked vehicle remain at their held values.
    horizon.x=-dip(height)-.022;
    tangent.setFromEuler(horizon);
    glassCamera.copy(eye,false);
    glassCamera.quaternion.premultiply(tangent);
    glassCamera.updateMatrixWorld(true);
    sky.update(glassCamera,height,instant,0,skyRatio,orbitMinute);
    const layer=sky.layer(renderer,glassCamera);
    renderer.setRenderTarget(null);
    renderer.clear(true,true,false);
    // Opaque bulkheads write depth first. The sky or its reduced
    // projection appears only through the portholes and cupola.
    renderer.render(cabin,eye);
    renderer.render(layer,glassCamera);
  }
  const head=new T.Quaternion(),turn=new T.Euler();
  const pose=(v,dt,look)=>{
    const {t,h,progress:r,back,departure,from}=v;
    const aspect=camera.aspect,portrait=aspect<1;
    const boardReturn=back&&!from;
    const step=boardReturn?mix(departure,BOARD,smooth(0,1,r)):t;
    const leave=back&&from>0?smooth(0,.287,r):0;
    const docking=smooth(ORBIT,DOCK,t)*(1-leave);
    const cupola=smooth(DOCK,WINDOW,t)*(1-leave);
    const cruise=smooth(18,49,t);
    const takeoff=smooth(-4.78,-2.22,step);
    const align=smooth(-8.397,-6.34,step);
    const inside=smooth(-6.39,-5.11,step);
    const board=smooth(-8.88,READY,step);
    const fallout=boardReturn?0:leave*smooth(0,.7,r);
    const returning=back&&from>0;
    const scripted=look.window&&!back&&t<=DOCK;
    windowTarget=scripted?1:0;
    windowMix=mix(windowMix,windowTarget,1-Math.exp(-5.9*dt));
    if(Math.abs(windowMix-windowTarget)<.004)windowMix=windowTarget;
    zoom=mix(zoom,focus,1-Math.exp(-9*dt));
    if(Math.abs(zoom-focus)<.001)zoom=focus;
    const cockpit=windowMix*inside;
    instant=v.elapsed;
    const time=step;
    // Heights shown to users are km. Scale only the immediate neighbourhood:
    // beyond the clouds, near objects stay in a camera-relative frame.
    const above=Math.min(545,h*219);
    const angle=smooth(9,50,t)*HALF*(1-leave);
    const sep=smooth(22,31,t);
    const displayHeight=mix(seatY,1.096,leave);
    const [homeX,homeZ]=port.returnPad;
    point(seat,mix(x,homeX,leave),above+displayHeight,mix(z,homeZ,leave));
    const kind=smooth(42,50,t);
    const horizontal=smooth(28,50,t);
    const angularDip=dip(h);
    // At the station, the optical axis can point exactly at the geometric
    // limb. A straight reference through the centre makes curvature visible.
    let pitch=mix(.063,-.396,smooth(-.75,3,t));
    pitch-=.283*(smooth(1.54,5,t)-smooth(5,12,t));
    // Stay over the town long enough to see the actual plaza, shoreline and
    // streets contract before entering the first cloud layer.
    const glance=smooth(3.73,6.67,t)*(1-smooth(7.43,10.82,t));
    pitch=mix(pitch,-.983-.366*smooth(.31,1.29,h),glance);
    pitch=mix(pitch,-.207,smooth(8,14,t));
    pitch=mix(pitch,-angularDip+.048,horizontal);
    pitch=mix(pitch,-angularDip,cupola);
    pitch=mix(pitch,-angularDip-.21,leave);
    const rendezvous=smooth(39,50,t)*(1-leave)*(1-cupola);
    let azimuth=mix(.735,-.217,cruise)-(.241+.218*docking)*rendezvous;
    pitch+=rendezvous*(.077+.029*docking);
    azimuth=mix(azimuth,.839,glance);
    azimuth=mix(azimuth,1.063,fallout);
    currentYaw=mix(currentYaw,yaw,1-Math.exp(-11*dt));
    currentTilt=mix(currentTilt,tilt,1-Math.exp(-11*dt));
    const control=smooth(-2.16,0,t)*(1-smooth(.69,.98,r))*(1-cockpit);
    const a=azimuth+currentYaw*control;
    const p=clamp(pitch+currentTilt*control,-1.39,1.37);
    const baseFov=portrait?71:52;
    const orbitFov=portrait?79:68;
    const halfWidth=aspect*Math.tan(orbitFov*RAD/2);
    // Frame the capsule (negative X after pitching over) and then the
    // complete station. A tall window needs extra dolly distance.
    let range=mix(20.87,Math.max(11.56,4.361/(aspect*Math.tan(baseFov*RAD/2))),sep);
    range=mix(range,Math.max(20.05,4.8+14.83/halfWidth),kind);
    range=mix(range,Math.max(17.08,4.18+9.641/halfWidth),docking);
    range=mix(range,14.527,leave);
    const q=1-windowMix;
    const c=range*q;
    const focusY=-mix(5.397,1.726,sep)*Math.cos(angle);
    const focusX=mix(-1.703*Math.sin(angle),8.602,kind);
    goal.copy(seat);
    goal.y+=mix(focusY,2.431*smooth(4,0,h),leave)*q;
    goal.x+=mix(mix(focusX,4.02,docking),0,leave)*q;
    goal.z+=1.1*docking*q;
    goal.y+=.772*docking*q;
    const viewX=Math.sin(a)*Math.cos(p),viewZ=Math.cos(a)*Math.cos(p);
    camera.position.set(goal.x+c*viewX,goal.y-c*Math.sin(p),goal.z+c*viewZ);
    // Keep the pressure ring in the forward window even as the craft
    // pitches over. The external camera still frames both spacecraft.
    const forward=smooth(39,49.5,t)*(1-leave)*(1-cupola)*windowMix;
    if(forward){
      bay.set(seat.x-1.009,seat.y+.116,seat.z+.148);
      camera.position.lerp(bay,forward);
    }
    if(cupola){
      // Follow a curved path just below the dark glass at the bottom
      // of the second node. Pass below the rim and between the wings
      // before the final frame. No sight line goes through a solid wall.
      bay.set(seat.x+1.341+4.424,seat.y-2.07-2.094*Math.sin(Math.PI*cupola),seat.z-1.067);
      camera.position.lerp(bay,1-(1-cupola)**1.88);
    }
    let pitchNow=p,yawNow=a;
    let fov=mix(baseFov,orbitFov,kind);
    if(forward){
      const dockX=2.35+14.181*(1-smooth(36,50,t))+6.672*(1-docking);
      const dockZ=.148+Math.max(0,50-t)**2*1.79;
      yawNow=mix(a,-Math.atan2(dockX,dockZ),forward);
      pitchNow=clamp(mix(p,-Math.atan2(.116,Math.hypot(dockX,dockZ)),forward),-1.39,1.37);
      fov=mix(fov,mix(portrait?96:81,portrait?78:60,docking),forward);
    }
    fov=mix(fov,portrait?108:79,cupola);
    if(step<-2.216){
      // Continuous lift on the open west side, an eastward curve onto
      // the bridge and a turn inside the capsule to look over the island.
      const entryProgress=smooth(-10,-9.21,time);
      const rise=smooth(-9.371,-6.95,time);
      const bridge=smooth(-7.41,-5.813,time);
      const offset=smooth(-8.061,-6.174,time);
      const eye=new T.Vector3();
      point(eye,mx-1.566*(1-offset),mix(1.76,port.bridge+1.35,rise),mz+mix(.232,1.44,align)+bridge*.955);
      eye.lerp(point(new T.Vector3(),x-1.081,seatY+.12,z-.663),inside);
      eye.lerp(entry,1-entryProgress);
      camera.position.lerp(eye,1-takeoff);
      const liftYaw=bearing(startYaw,-Math.PI,smooth(-9.65,-7.27,time));
      const exitYaw=bearing(liftYaw,1.651,inside);
      yawNow=bearing(exitYaw,a,takeoff);
      pitchNow=mix(mix(startPitch,.011,entryProgress)-.577*board,p,takeoff);
      fov=mix(mix(startFov,74,entryProgress),fov,takeoff);
    }
    // A rotation about the pilot's eye, independent of the guided
    // course. Apply it consistently to the open glazing and outside view.
    // Aim through the centre of the clear glass, above the glare shield.
    pitchNow-=.148*forward+.275*cockpit*smooth(-4.8,-1.4,t)*(1-smooth(.48,3.92,t));
    const headYaw=clamp(currentYaw,-1.16,1.16)*cockpit;
    const headPitch=clamp(currentTilt,-.76,.67)*cockpit;
    camera.fov=fov;
    camera.rotation.set(pitchNow,yawNow+port.heading,0,'YXZ');
    if(cockpit)camera.quaternion.multiply(head.setFromEuler(turn.set(headPitch,headYaw,0,'YXZ')));
    camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
    objects.prepare(step);
    objects.update(v,seat,angle,(step< -5.512||takeoff>.065)&&cupola<.9,cupola,windowMix);
    return {
      cockpit,headYaw,headPitch,zoom,
      cupola:smooth(.57,.986,cupola),angle:angularDip/RAD,pitch:pitchNow/RAD,azimuth:yawNow/RAD,
      fov,ratio,eye:camera.position.toArray()
    };
  };
  function board(){
    // Keep the flight clock, attitude and camera. Release the cockpit
    // display and shell before any of the interior builders allocate.
    cabin?.dispose();cabin=null;
    const wings=objects.board();
    account();
    return wings;
  }
  function render(v,dt,look){
    if(!ready){init();}
    if(gone)return;
    const rebuilt=objects.resume();
    if(rebuilt){account(rebuilt);account();}
    const frame=pose(v,dt,look);
    const street=1-smooth(1.104,2.216,v.h);
    renderer.setClearColor(0,0);
    // The city pass has no consumers in orbit. Release the attachments
    // before loading either the station interior or the Moon, and size
    // them again only when the streets fade back in on descent.
    if(streetBuffer!==(street>.0001)){
      streetBuffer=street>.0001;
      resize();
    }
    if(streetBuffer){
      newFog.density=mix(.004,.00171,smooth(.004,.671,v.h));
      renderer.setRenderTarget(target);
      renderer.clear(true,true,false);
      renderer.render(scene,camera);
    }
    const skyState=sky.update(camera,v.h,v.elapsed,street,skyRatio);
    const layer=sky.layer(renderer,camera);
    renderer.setRenderTarget(null);
    renderer.clear(true,true,false);
    renderer.render(layer,camera);
    renderer.clearDepth();
    renderer.render(actors,camera);
    if(frame.cockpit>.09){
      if(!cabin){cabin=pilotSeat();account(cabin.peak);account();}
      cabin.draw(renderer,v,frame.cockpit,camera.aspect,frame.headYaw,frame.headPitch,zoom);
    }
    return {...frame,weatherBytes:weatherBytes(),stars:skyState.skyStars.length,sunlit:skyState.sunlit};
  }
  function dispose(){
    if(gone)return;
    gone=true;
    scene.background=background;scene.fog=fog;
    renderer.shadowMap.autoUpdate=cast;renderer.autoClear=auto;
    renderer.setRenderTarget(previous);renderer.setClearColor(clear,alpha);
    target.dispose();sky.dispose();objects.dispose();cabin?.dispose();
    renderer.setPixelRatio(oldRatio);
    studyAssets(null,false,0,'flight');
  }
  return {render,dispose,resize,
    // On WebKit the first frame after a buffer resize can have valid GL
    // pixels while the composited canvas is still black. Give the active
    // owner one paint at the final size before its animation loop sleeps.
    needsRepaint(){const again=resized;resized=false;return again;},
    station:{windowView,board},
    lunar:{camera,renderer,earth:sky.earth,fog:sky.fog,
      record(roots,bytes=0){cargo=roots;working=bytes;if(!gone)account();}},
    get moving(){return Math.abs(currentYaw-yaw)+Math.abs(currentTilt-tilt)>.001||windowMix!==windowTarget||zoom!==focus;},
    pan(dx,dy){
      focus=0;
      yaw=windowTarget?clamp(yaw+dx,-1.16,1.16):yaw+dx;
      tilt=windowTarget?clamp(tilt+dy,-.76,.67):clamp(tilt+dy,-1.157,1.673);
    },
    panel(){yaw=0;tilt=-.383;focus=1;},
    home(){yaw=tilt=focus=0;},
    get low(){return detail<1||adaptive;},
    detail(low){
      const next=light()?reducedScale:1,scaleSky=low&&next===1;
      if(detail!==next||adaptive!==scaleSky){
        detail=next;adaptive=scaleSky;
        resize();
        resized=true;
      }
    }
  };
}
