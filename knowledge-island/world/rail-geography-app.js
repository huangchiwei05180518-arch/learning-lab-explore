import * as T from '../../vendor/three.module.js';
import {createSoftwareWorld} from './world-software.js';
import {geoLandmarks,railStations} from './central-rail-geodata.js?v=landmark-catalog-2';
import {createJourney,mapPoint,steps,walkingPaths} from './rail-geography-route.js';
import {makeGeography,makeWalkingArea} from './rail-geography-scene.js?v=landmark-catalog-2';

const $=id=>document.getElementById(id);
const canvas=$('rail-view'),areaButtons=[...document.querySelectorAll('button[data-area]')];
const mapGuide=$('map-guide'),tripGuide=$('trip-guide'),action=$('trip-action'),turntable=$('turn-roundhouse');
const mapTab=$('show-map'),tripTab=$('show-trip'),notice=$('scene-status'),controls=$('walk-tools');
const labelHost=$('map-labels'),districtList=$('districts'),detail=$('landmark-detail');
const counties=window.ISLAND_COUNTIES,byLandmark=new Map(window.ISLAND_LANDMARKS.map(place=>[place.id,place]));
const points=geoLandmarks.map(record=>({...record,place:byLandmark.get(record.id),map:mapPoint(record.point)}));
const query=new URLSearchParams(location.search),saveKey='island-central-geography-trip-v1';
let area=['B','N'].includes(query.get('county'))?query.get('county'):'';
let selected=points.find(place=>place.id===query.get('landmark'));
let view='map',guide=false,frame=0,last=0,yawOffset=0,pointer;
let renderer,mapScene,shownScene;
const walkingScenes=new Map(),held=new Map(),keys=new Set(),labels=new Map(),items=new Map();
const mapCamera=new T.PerspectiveCamera(48,1,.1,985),walkCamera=new T.PerspectiveCamera(64,1,.07,145);
const projected=new T.Vector3();
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
const saved=readProgress();
let journey=createJourney(saved?.trip);
const resume=query.get('resume')==='1'&&journey.state.stage==='roundhouse';
if(resume&&Number.isFinite(saved?.yaw))yawOffset=saved.yaw;

function readProgress(){
  try{return JSON.parse(sessionStorage.getItem(saveKey));}catch{return null;}
}
window.addEventListener('pagehide',()=>{
  try{sessionStorage.setItem(saveKey,JSON.stringify({trip:journey.state,yaw:yawOffset}));}catch{}
});

function text(node,value){if(node.textContent!==value)node.textContent=value;}
function makeButton(label,run){
  const button=document.createElement('button');button.type='button';button.textContent=label;
  button.addEventListener('click',run);
  return button;
}
function showPlace(item){
  selected=item;
  for(const {id} of points)for(const button of [items.get(id),labels.get(id)])button?.setAttribute('aria-pressed',String(id===item?.id));
  detail.hidden=!item;
  detail.replaceChildren();
  if(!item)return;
  const location=document.createElement('p');
  location.textContent=counties[item.county].name+'・'+item.district;
  const lesson=document.createElement('a');lesson.textContent='看地標教學';lesson.href='./landmark.html?place='+item.id;
  const model=document.createElement('a');model.textContent='近看 3D 模型';
  model.href='./world.html?'+new URLSearchParams({county:item.county,landmark:item.id});
  const source=document.createElement('a');source.textContent='地點來源';source.href=item.source;
  detail.append(location,lesson,model,source);
  redraw();
}

for(const item of points){
  const label=makeButton(item.place.name,()=>showPlace(item));label.hidden=true;
  labels.set(item.id,label);labelHost.append(label);
}
function setArea(code){
  area=code;
  for(const button of areaButtons)button.setAttribute('aria-pressed',String(button.dataset.area===area));
  districtList.replaceChildren();items.clear();
  for(const county of ['B','N']){
    if(area&&county!==area)continue;
    const heading=document.createElement('h3');heading.textContent=counties[county].name;
    districtList.append(heading);
    const countyPoints=points.filter(place=>place.county===county);
    for(const district of new Set(countyPoints.map(place=>place.district))){
      const districtHeading=document.createElement('h4');districtHeading.textContent=district;
      const list=document.createElement('div');list.className='area-entries';
      for(const item of countyPoints.filter(place=>place.district===district)){
        const button=makeButton(item.place.name,()=>showPlace(item));
        items.set(item.id,button);list.append(button);
      }
      districtList.append(districtHeading,list);
    }
  }
  showPlace(!area||area===selected?.county?selected:null);
  redraw();
}
areaButtons.forEach(button=>button.addEventListener('click',()=>setArea(button.dataset.area)));

const stationItems=railStations.map((station,i)=>{
  const item=document.createElement('li');
  const link=document.createElement('a');link.href='https://www.railway.gov.tw/tra-tip-web/tip/tip00H/tipH41/viewStaInfo/'+station.id;
  link.textContent=station.name+'車站';item.append(link);
  if(i===2||i===4)item.append(i===2?' · 轉臺中捷運大慶站':' · 步行轉高鐵臺中站、臺中捷運高鐵臺中站');
  $('station-sequence').append(item);
  return item;
});

function setView(mode){
  if(mode==='trip'&&!renderer)return;
  view=mode;
  if(mode==='map')guide=false;
  else if(journey.state.stage==='riding')$('route-stations').open=true;
  mapTab.setAttribute('aria-pressed',String(mode==='map'));
  tripTab.setAttribute('aria-pressed',String(mode==='trip'));
  mapGuide.hidden=mode!=='map';tripGuide.hidden=mode==='map';
  sync();redraw();
}
function focusScene(){
  const bounds=canvas.getBoundingClientRect();
  if(bounds.top<0||bounds.bottom>innerHeight)canvas.scrollIntoView({block:'start',behavior:'instant'});
  canvas.focus({preventScroll:true});
}
mapTab.addEventListener('click',()=>setView('map'));
tripTab.addEventListener('click',()=>{setView('trip');if(renderer)focusScene();});

function sync(){
  const {stage}=journey.state,step=steps[stage],riding=stage==='riding';
  const ride=journey.currentRide(),walking=view==='trip'&&stage.endsWith('-walk');
  const mapShown=view==='map'||riding,atEnd=stage==='roundhouse';
  labelHost.hidden=!mapShown;
  $('map-north').hidden=!mapShown;controls.hidden=!walking;
  notice.hidden=view==='map'&&!riding;
  const rideStatus=ride.stopped?'停靠 '+ride.stationName:'下一站 '+ride.nextName;
  text(notice,riding?rideStatus:step.name);
  canvas.setAttribute('aria-label',mapShown?'臺中與彰化 3D 地理總覽':step.name+' 3D 場景');
  text($('trip-title'),step.name);
  text($('trip-note'),riding?rideStatus+'。從橘色山線辨認列車行進方向。':
    walking&&guide?'沿步道前進。可用方向鍵接手。':step.note);
  action.hidden=riding||atEnd;
  text(action,walking&&guide?'停止步行導覽':step.action??'');
  turntable.hidden=!atEnd;
  $('roundhouse-lesson').hidden=!atEnd;
  $('restart-trip').hidden=!atEnd;
  for(const [i,item] of stationItems.entries()){
    const active=riding?i===ride.station:i===(stage==='taichung-platform'?0:stage.startsWith('changhua')||atEnd?railStations.length-1:-1);
    if(active)item.setAttribute('aria-current','true');else item.removeAttribute('aria-current');
  }
}

action.addEventListener('click',()=>{
  const {stage}=journey.state;
  if(stage.endsWith('-walk')){guide=!guide;yawOffset=0;if(guide)focusScene();}
  else{
    journey.press();yawOffset=0;
    if(journey.state.stage==='riding'){$('route-stations').open=true;focusScene();}
  }
  sync();redraw();
});
$('restart-trip').addEventListener('click',()=>{
  journey=createJourney();guide=false;yawOffset=0;sync();redraw();focusScene();
});
turntable.addEventListener('click',()=>{
  const model=walkingScenes.get('changhua')?.roundhouse;
  if(!model)return;
  model.action.move();renderer.update?.();text($('trip-note'),'車臺已轉動。觀察中央軌道改接哪一條庫道。');redraw();
});

function frameMap(aspect,riding){
  const corners=(area==='B'||area==='N')&&view==='map'?points.filter(item=>item.county===area).map(item=>item.map):points.map(item=>item.map);
  const x=corners.map(a=>a[0]),z=corners.map(a=>a[1]);
  if(riding||!area){for(const s of railStations){const [a,b]=mapPoint(s.point);x.push(a);z.push(b);}}
  const midX=(Math.min(...x)+Math.max(...x))/2,midZ=(Math.min(...z)+Math.max(...z))/2;
  const half=Math.max(25,(Math.max(...z)-Math.min(...z))*.62,((Math.max(...x)-Math.min(...x))*.62+9)/aspect);
  const radius=half/Math.tan(Math.PI*mapCamera.fov/360);
  mapCamera.aspect=aspect;
  mapCamera.position.set(midX,radius*.92,midZ+radius*.392);mapCamera.lookAt(midX,.4,midZ);mapCamera.updateProjectionMatrix();
  mapScene.train.visible=riding;
  if(riding){const train=journey.currentRide();mapScene.train.position.set(train.x,1,train.z);mapScene.train.rotation.y=train.yaw;}
  return mapCamera;
}

function render(){
  const {stage,distance}=journey.state,riding=stage==='riding';
  const onMap=view==='map'||riding;
  const width=canvas.clientWidth,height=canvas.clientHeight,aspect=Math.max(.15,width/Math.max(1,height));
  let target,camera;
  if(onMap){target=mapScene;camera=frameMap(aspect,riding);}
  else{
    const {area}=steps[stage];
    if(!walkingScenes.has(area))walkingScenes.set(area,makeWalkingArea(area));
    target=walkingScenes.get(area);camera=walkCamera;
    const p=walkingPaths[area].at(stage==='changhua-platform'?0:distance);
    const startYaw=stage==='changhua-platform'?1.65:stage==='taichung-platform'?-1.55:stage==='roundhouse'?0:p.yaw;
    const pitch=stage==='roundhouse'?-.13:.012;
    camera.aspect=aspect;camera.fov=aspect<1?71:63;
    camera.position.set(p.x,1.76,p.z);camera.rotation.set(pitch,startYaw+yawOffset,0,'YXZ');camera.updateProjectionMatrix();
  }
  if(shownScene!==target){renderer.setScene?.(target.scene,target.train);shownScene=target;}
  camera.updateMatrixWorld(true);
  renderer.render(target.scene,camera);
  if(onMap)positionLabels(camera,width,height,riding);
}

function positionLabels(camera,width,height,riding){
  const occupied=[];
  const priority=selected?[selected,...points.filter(item=>item!==selected)]:points;
  for(const item of priority){
    const label=labels.get(item.id);
    if((area&&area!==item.county&&view==='map')||(riding&&view==='trip')){label.hidden=true;continue;}
    projected.set(item.map[0],3,item.map[1]).project(camera);
    const x=(projected.x*.5+.5)*width,y=(.5-projected.y*.5)*height;
    const boxHalf=item.place.name.length*(width<460?5.7:6.4)+10;
    const offset=[-17,22,-44,50].find(dy=>{
      const top=y+dy;
      return x>=boxHalf+2&&x<=width-boxHalf-2&&top>23&&top<height-20&&
        !occupied.some(p=>Math.abs(p.x-x)<p.half+boxHalf&&Math.abs(p.y-top)<35);
    });
    label.hidden=offset===undefined;
    if(offset===undefined)continue;
    label.style.left=x+'px';label.style.top=(y+offset)+'px';
    occupied.push({x,y:y+offset,half:boxHalf});
  }
}

function redraw(){if(renderer&&!frame)frame=requestAnimationFrame(tick);}
function tick(time){
  frame=0;
  const dt=last?Math.min((time-last)/1000,.24):1/60,stage=journey.state.stage;
  const heldKey=key=>keys.has(key)||[...held.values()].some(entry=>entry.key===key);
  const turn=Number(heldKey('left'))-Number(heldKey('right'));
  const pace=Number(heldKey('forward'))-Number(heldKey('back'));
  if(view==='trip'&&!['riding','changhua-platform','taichung-platform'].includes(stage))yawOffset+=turn*dt*1.65;
  if(view==='trip'&&stage.endsWith('-walk')&&(guide||pace)){
    if(journey.walkBy(pace?pace*dt*4.6:dt*7.1)){guide=false;held.clear();keys.clear();yawOffset=0;}
  }
  if(stage==='riding')journey.rideBy(dt*(reduceMotion.matches?1.8:1));
  if(stage!==journey.state.stage||stage==='riding'||guide||pace)sync();
  render();
  if(guide||keys.size||held.size||journey.state.stage==='riding'){last=time;redraw();}else last=0;
}

const bindings={ArrowUp:'forward',ArrowDown:'back',ArrowLeft:'left',ArrowRight:'right',w:'forward',s:'back',a:'left',d:'right'};
canvas.addEventListener('keydown',event=>{
  const key=bindings[event.key]??bindings[event.key.toLowerCase()];
  if(!key||view!=='trip'||event.ctrlKey||event.metaKey||event.altKey||journey.state.stage==='riding')return;
  event.preventDefault();guide=false;keys.add(key);sync();redraw();
});
window.addEventListener('keyup',event=>{keys.delete(bindings[event.key]??bindings[event.key.toLowerCase()]);redraw();});
function clearControls(){keys.clear();held.clear();pointer=null;}
window.addEventListener('blur',clearControls);
canvas.addEventListener('blur',()=>{keys.clear();});
for(const control of controls.querySelectorAll('button')){
  const key=control.dataset.control;
  const step=()=>{
    if(key==='left'||key==='right')yawOffset+=key==='left'?.23:-.23;
    else if(journey.walkBy(key==='forward'?.7:-.7))yawOffset=0;
    sync();redraw();
  };
  control.addEventListener('pointerdown',event=>{
    if(event.button!==0)return;
    control.setPointerCapture(event.pointerId);guide=false;held.set(event.pointerId,{key,time:performance.now()});sync();redraw();
  });
  control.addEventListener('pointerup',event=>{
    const input=held.get(event.pointerId);held.delete(event.pointerId);
    if(input&&performance.now()-input.time<115)step();
    redraw();
  });
  control.addEventListener('lostpointercapture',event=>{held.delete(event.pointerId);});
  control.addEventListener('click',event=>{if(!event.detail){guide=false;step();}});
}
canvas.addEventListener('pointerdown',event=>{
  if(view!=='trip'||event.button!==0||journey.state.stage==='riding')return;
  pointer={id:event.pointerId,x:event.clientX};canvas.setPointerCapture(event.pointerId);
});
canvas.addEventListener('pointermove',event=>{
  if(pointer?.id!==event.pointerId)return;
  const dx=event.clientX-pointer.x;if(dx){yawOffset-=dx*.0065;pointer.x=event.clientX;redraw();}
});
canvas.addEventListener('lostpointercapture',()=>{pointer=null;});

try{
  const context=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'low-power'});
  renderer=context?new T.WebGLRenderer({canvas,context}):createSoftwareWorld(canvas);
  if(context)renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
  canvas.dataset.renderer=context?'webgl':'software';
  mapScene=makeGeography(counties);
  const resize=()=>{renderer.setSize(Math.max(1,canvas.clientWidth),Math.max(1,canvas.clientHeight),false);redraw();};
  resize();new ResizeObserver(resize).observe(canvas);
}catch{
  renderer=null;$('graphics-fallback').hidden=false;tripTab.disabled=true;
}
setArea(area);
setView(resume&&renderer?'trip':'map');
if(resume&&renderer){
  const lesson=$('roundhouse-lesson');
  lesson.scrollIntoView({block:'nearest',behavior:'instant'});lesson.focus({preventScroll:true});
}
