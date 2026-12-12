import * as T from '../../vendor/three.module.js';
import {eyeHeight} from '../../city/terrain.js';
import {disposeMeshes} from './model-kit.js';
import {makeAtlas,makeRegion,plaza,mainStreet} from './world-scenes.js?v=campus-1';
import {moveWalker,streetRoute} from './world-navigation.js?v=changhua-walk-1';
import {createSoftwareWorld} from './world-software.js?v=changhua-walk-1';
import {makeCountyAtlas,municipalPose,landmarkPose} from './taichung-scene.js?v=landmark-catalog-2';
import {inVisitArea,makeCountyVisit,visitEyeHeight} from './county-visit-scene.js?v=lukang-streets-1';

const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const markerVector=new T.Vector3();

export function createWorld(canvas, counties, places, {onFrame,onPick,onLost,onCountyFrame,onCountyDistrict,onCountyVisit}) {
  const context=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'});
  const renderer=context?new T.WebGLRenderer({canvas,context}):createSoftwareWorld(canvas,{useCameraNear:true});
  if(context){
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.65));
  }
  canvas.dataset.renderer=context?'webgl':'software';
  const camera=new T.PerspectiveCamera(48,1,.12,420);
  const ray=new T.Raycaster(), position={...plaza};
  const countyScenes=new Map();
  let city,cityPose,cityOverview,cityStop,siteVisit,streetAim;
  let atlas, atlasTarget={x:0,z:0}, district, scene, mode='atlas', yaw=-.12, pitch=.99, zoom=1;
  let width=1,height=1, frame=0,lastFrame=0, target=null, destination=null,running=false;
  let pointer=null, failed=false, lastForward=-Infinity, sprinting=false;
  const keys=new Set(), buttons=new Map();

  function resize(){
    width=Math.max(canvas.clientWidth,1);height=Math.max(canvas.clientHeight,1);
    camera.aspect=width/height;camera.updateProjectionMatrix();renderer.setSize(width,height,false);
    request();
  }
  resize();
  new ResizeObserver(resize).observe(canvas);

  function request() {
    if(!failed&&!frame)frame=requestAnimationFrame(tick);
  }
  function aimCamera() {
    camera.near=mode==='county-atlas'?.003:.12;
    if(mode==='county-atlas'){
      const {x,y,z,range,depth,yaw,pitch,zoom}=cityPose;
      camera.fov=48;
      const radius=1.26*Math.max(depth,range/Math.max(camera.aspect,.44))*zoom;
      camera.position.set(x+Math.sin(yaw)*Math.cos(pitch)*radius,y+Math.sin(pitch)*radius,z+Math.cos(yaw)*Math.cos(pitch)*radius);
      camera.lookAt(x,y,z);
    }else if(mode==='county-walk'){
      const cos=Math.cos(siteVisit.rotation),sin=Math.sin(siteVisit.rotation);
      camera.fov=(camera.aspect<1.1?69:60)*zoom;
      camera.position.set(cos*position.x+sin*position.z,visitEyeHeight,cos*position.z-sin*position.x);
      camera.rotation.set(pitch,yaw+siteVisit.rotation,0,'YXZ');
    }else if(mode==='region'){
      camera.fov=(camera.aspect<1.1?72:64)*zoom;
      camera.position.set(position.x,eyeHeight,position.z);
      camera.rotation.set(pitch,yaw,0,'YXZ');
    }else{
      camera.fov=48;
      const comfort=Math.max(atlas.depth*.9,atlas.width*.92/Math.max(camera.aspect,.43));
      const radius=comfort*1.68*zoom;
      camera.position.set(atlasTarget.x+Math.sin(yaw)*Math.cos(pitch)*radius,Math.sin(pitch)*radius,atlasTarget.z+Math.cos(yaw)*Math.cos(pitch)*radius);
      camera.lookAt(atlasTarget.x,0,atlasTarget.z);
    }
    camera.updateProjectionMatrix();camera.updateMatrixWorld();
  }
  function project(x,y,z,screenMargin) {
    markerVector.set(x,y,z).project(camera);
    const lx=(markerVector.x*.5+.5)*width, ly=(.5-markerVector.y*.5)*height;
    return {x:lx,y:ly,visible:markerVector.z>-1&&markerVector.z<1&&lx>screenMargin&&lx<width-screenMargin&&ly>70&&ly<height-32};
  }
  function direction() {
    const held=value=>keys.has(value)||[...buttons.values()].includes(value);
    return {forward:Number(held('up'))-Number(held('down')),side:Number(held('strafe-right'))-Number(held('strafe-left')),
      rotate:Number(held('left'))-Number(held('right'))};
  }
  function advance(dt) {
    const {forward,side,rotate}=direction(), sprint=running||keys.has('run');
    if(forward||side||rotate){
      target=null;destination=null;streetAim=null;
      yaw+=rotate*1.65*dt;
      const boosted=sprint||(forward>0&&sprinting);
      const speed=siteVisit?.street?(boosted?5.9:3.15):siteVisit?(boosted?4.75:2.85):(boosted?6.24:3.9);
      const pace=speed*dt/Math.max(1,Math.hypot(forward,side));
      const dx=(side*Math.cos(yaw)-forward*Math.sin(yaw))*pace;
      const dz=(-forward*Math.cos(yaw)-side*Math.sin(yaw))*pace;
      const area=siteVisit??district;
      moveWalker(position,dx,dz,area.rocks,area.bounds);
    }else if(target?.length){
      const minimumStep=.0001;
      let budget=(siteVisit?.street?(sprint?8.9:6.9):(sprint?12.6:7.2))*dt;
      while(target.length&&budget>=minimumStep){
        const step=target[0], gap=distance(position,step);
        if(gap<minimumStep){target.shift();continue;}
        const length=Math.min(budget,gap),mx=(step.x-position.x)/gap*length,mz=(step.z-position.z)/gap*length;
        face(step,dt);
        const area=siteVisit??district, previous={...position};
        moveWalker(position,mx,mz,area.rocks,area.bounds);budget-=length;
        if(siteVisit?.street&&distance(previous,position)<minimumStep){target.length=0;streetAim=null;break;}
        if(distance(position,step)<.025)target.shift();
        else break;
      }
      if(!target.length){
        const stop=district?.stops.find(entry=>entry.place.id===destination);
        if(stop)face(stop.center);
        if(streetAim)face(streetAim);
        target=null;destination=null;streetAim=null;
      }
    }
    return Boolean(forward||side||rotate||target?.length);
  }
  function face(point, dt) {
    const angle=Math.atan2(position.x-point.x,position.z-point.z);
    const delta=Math.atan2(Math.sin(angle-yaw),Math.cos(angle-yaw));
    yaw+=dt===undefined?delta:clamp(delta,-5.6*dt,5.6*dt);
    pitch=dt===undefined?.03:pitch*Math.max(0,1-8*dt);
  }
  function tick(time) {
    frame=0;
    if(failed||!scene)return;
    let dt=lastFrame?clamp((time-lastFrame)/1000,.001,.25):1/60;
    lastFrame=time;
    let animate=false;
    while((mode==='region'||mode==='county-walk')&&dt>0){
      const step=Math.min(dt,.028);
      animate=advance(step);
      if(!animate)break;
      dt-=step;
    }
    aimCamera();
    renderer.render(scene,camera);
    if(mode==='region'){
      const room=district.stops.find(stop=>stop.room)?.room(position);
      const near=destination||room?null:district.stops.find(stop=>distance(position,stop.stand)<3.1);
      onFrame({near:near?.place.id,destination,room,positions:district.stops.map(stop=>project(stop.center.x,stop.labelHeight+2,stop.center.z,50))});
    }
    if(mode==='county-walk')onCountyVisit?.({
      inside:siteVisit.area?inVisitArea(position,siteVisit.area):false,
      x:position.x,z:position.z,guiding:Boolean(target?.length),
      heading:((Math.round(-(yaw+siteVisit.rotation)*180/Math.PI)%360)+360)%360
    });
    if(mode==='county-atlas')onCountyFrame?.({
      positions:city.stops.map(stop=>project(stop.x,cityStop===stop? .134+(stop.height??0):.34,stop.z,28)),
      townPositions:[...city.districtsById.values()].map(town=>project(town.x,.134,town.z,18)),
      north:cityPose.yaw
    });
    if(animate)request();
    else lastFrame=0;
  }
  function clearRegion() {
    if(!district)return;
    disposeMeshes(district.scene);renderer.renderLists?.dispose();district=null;
  }
  function setAtlas(highlight, mainMap=false) {
    closeCountyVisit();clearRegion();mode='atlas';destination=null;target=null;yaw=-.12;pitch=1.04;zoom=1;
    if(context){renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.22;}
    atlas??=makeAtlas(counties,places,{showLandmarks:!mainMap});
    atlasTarget=mainMap&&highlight?atlas.center(highlight):{x:0,z:0};
    if(mainMap&&highlight)zoom=.48;
    atlas.highlight(highlight);scene=atlas.scene;renderer.setScene?.(scene);
    canvas.setAttribute('aria-label','臺灣 3D 地圖。可以拖曳旋轉，或點縣市進入。');
    canvas.dataset.mode=mode;request();
  }
  function setCountyAtlas(config,town=''){
    closeCountyVisit();clearRegion();
    if(!countyScenes.has(config.code))countyScenes.set(config.code,makeCountyAtlas(config));
    city=countyScenes.get(config.code);
    mode='county-atlas';scene=city.scene;cityStop=null;
    city.choosePlace('');city.highlight(town);
    cityPose=municipalPose(city,town);cityOverview=null;
    if(context){renderer.toneMapping=T.NoToneMapping;renderer.toneMappingExposure=1;}
    renderer.setScene?.(scene);
    canvas.dataset.mode=mode;
    canvas.setAttribute('aria-label',config.name+' 3D 地理總圖。拖曳移動，點'+config.districtLabel+'或地標。');
    request();
  }
  function townCounty(town){
    if(mode!=='county-atlas')return;
    cityStop=null;cityOverview=null;
    city.choosePlace('');
    city.highlight(town);
    renderer.update?.();
    cityPose=municipalPose(city,town);
    request();
  }
  function focusCounty(id){
    if(mode!=='county-atlas')return false;
    const stop=city.stops.find(x=>x.place.id===id);
    if(id&&!stop)return false;
    if(stop){
      if(!cityStop)cityOverview={...cityPose};
      if(city.choosePlace(id))renderer.update?.();
      cityPose=landmarkPose(stop);
    }else if(cityOverview){
      if(city.choosePlace(''))renderer.update?.();
      cityPose=cityOverview;cityOverview=null;
    }
    cityStop=stop;
    request();
    return true;
  }
  function northCounty(){
    if(mode==='county-atlas'){cityPose.yaw=0;request();}
  }
  let countyCanvasLabel='';
  function startCountyVisit(config,place){
    if(mode!=='county-atlas'||!config.visits?.[place.id])return false;
    return beginCountyWalk(makeCountyVisit(config,place),place.name);
  }
  function startStreetVisit(street){
    if(mode!=='county-atlas')return false;
    return beginCountyWalk(street,'鹿港—福興街區');
  }
  function guideStreet(path,gate){
    if(!siteVisit?.street)return;
    target=path.slice(1).map(([x,z])=>({x,z}));
    streetAim=gate?{x:gate[0],z:gate[1]}:null;
    request();
  }
  function beginCountyWalk(visit,name){
    siteVisit=visit;
    countyCanvasLabel=canvas.getAttribute('aria-label');
    mode='county-walk';scene=siteVisit.scene;
    Object.assign(position,siteVisit.start);
    yaw=siteVisit.yaw;pitch=-.025;zoom=1;target=null;destination=null;
    renderer.setScene?.(scene);
    canvas.dataset.mode=mode;
    canvas.setAttribute('aria-label',name+'第一人稱步行。可用方向鍵或畫面按鈕移動。');
    request();
    return true;
  }
  function closeCountyVisit(){
    if(!siteVisit)return;
    disposeMeshes(siteVisit.scene);renderer.renderLists?.dispose();siteVisit=null;
    mode='county-atlas';scene=city.scene;
    renderer.setScene?.(scene);
    canvas.dataset.mode=mode;
    canvas.setAttribute('aria-label',countyCanvasLabel);
    request();
  }
  function setRegion(entries,firstStop,options) {
    closeCountyVisit();clearRegion();mode='region';destination=null;target=null;yaw=0;pitch=.015;zoom=1;
    if(context){renderer.toneMapping=T.NoToneMapping;renderer.toneMappingExposure=1;}
    district=makeRegion(entries,options);scene=district.scene;renderer.setScene?.(scene);
    const initial=district.stops.find(s=>s.place.id===firstStop);
    Object.assign(position,initial?.stand??plaza);
    if(initial)face(initial.center);
    canvas.setAttribute('aria-label','縣市 3D 街景。上下鍵前後走，左右鍵轉向，或拖曳看四周。');
    canvas.dataset.mode=mode;request();
  }
  function visit(id) {
    const stop=district?.stops.find(s=>s.place.id===id);
    if(!stop)return false;
    const steps=streetRoute({...position},stop.stand,mainStreet,district.rocks);
    if(!steps.length)return false;
    target=steps;destination=id;request();
    return true;
  }
  function interact(id) {
    const stop=district?.stops.find(s=>s.place.id===id);
    if(!stop?.action||distance(position,stop.stand)>=3.1)return;
    stop.action.move();renderer.update?.();request();
  }
  function label(id) {
    return district?.stops.find(s=>s.place.id===id)?.action?.name;
  }
  function turn(action) {
    if(mode==='county-atlas'){
      if(action==='turn-left'||action==='turn-right'){
        if(cityStop)cityPose.yaw+=(action==='turn-left'?.23:-.23);
      }else adjustZoom(action==='far'?1.2:1/1.2);
      request();return;
    }
    if(action==='turn-left')yaw+=.23;
    else if(action==='turn-right')yaw-=.23;
    else adjustZoom(action==='far'?1.2:1/1.2);
    request();
  }
  function adjustZoom(ratio){
    if(mode==='county-atlas'){cityPose.zoom=clamp(cityPose.zoom*ratio,.25,2.6);return;}
    zoom=mode==='atlas'?clamp(zoom*ratio,.42,2.1):clamp(zoom*ratio,.76,1.2);
  }
  function pick(event) {
    if(failed||mode!=='atlas'&&(mode!=='county-atlas'||cityStop))return;
    const rect=canvas.getBoundingClientRect();
    ray.setFromCamera({x:(event.clientX-rect.left)/rect.width*2-1,y:1-(event.clientY-rect.top)/rect.height*2},camera);
    const hit=ray.intersectObjects(mode==='county-atlas'?city.meshes:atlas.meshes,false)[0];
    if(hit&&mode==='county-atlas')onCountyDistrict?.(hit.object.userData.district);
    else if(hit)onPick(hit.object.userData.code);
  }
  canvas.addEventListener('pointerdown',event=>{
    if(event.button!==0||pointer||failed)return;
    pointer={id:event.pointerId,x:event.clientX,y:event.clientY,drag:false};
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove',event=>{
    if(pointer?.id!==event.pointerId)return;
    const dx=event.clientX-pointer.x,dy=event.clientY-pointer.y;
    if(!pointer.drag&&Math.hypot(dx,dy)<6)return;
    pointer={id:event.pointerId,x:event.clientX,y:event.clientY,drag:true};
    if(mode==='atlas'){
      yaw-=dx*.0043;pitch=clamp(pitch+dy*.0043,.44,1.51);
    }else if(mode==='county-atlas'){
      if(cityStop){
        cityPose.yaw-=dx*.006;
        cityPose.pitch=clamp(cityPose.pitch+dy*.004,.19,1.43);
      }else{
        const dragScale=cityPose.range*cityPose.zoom/Math.max(width,1);
        cityPose.x=clamp(cityPose.x-dx*dragScale,-city.width*.7,city.width*.7);
        cityPose.z=clamp(cityPose.z-dy*dragScale,-city.depth*.8,city.depth*.8);
      }
    }else{
      yaw-=dx*.0065;pitch=clamp(pitch-dy*.005,-1.08,1.08);
    }
    request();
  });
  canvas.addEventListener('pointerup',event=>{
    if(pointer?.id!==event.pointerId)return;
    const click=!pointer.drag;pointer=null;
    if(click)pick(event);
  });
  canvas.addEventListener('lostpointercapture',()=>{pointer=null;});
  canvas.addEventListener('wheel',event=>{
    if(failed)return;
    event.preventDefault();adjustZoom(Math.exp(event.deltaY*.001));request();
  },{passive:false});
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault();failed=true;
    if(frame)cancelAnimationFrame(frame);onLost();
  });

  return {setAtlas,setRegion,setCountyAtlas,townCounty,focusCounty,northCounty,startCountyVisit,startStreetVisit,guideStreet,closeCountyVisit,visit,turn,interact,label,
    key(action,on,time){
      if(on){
        if(action==='up'&&!keys.has(action)&&Number.isFinite(time)){
          sprinting=time-lastForward<300;lastForward=time;
        }
        keys.add(action);
      }else{
        keys.delete(action);
        if(action==='up')sprinting=false;
      }
      request();
    },
    button(pointerId,action){if(action)buttons.set(pointerId,action);else buttons.delete(pointerId);request();},
    run(on){running=on;request();},
    stop(){keys.clear();buttons.clear();lastForward=-Infinity;sprinting=false;target=null;destination=null;streetAim=null;request();}
  };
}
