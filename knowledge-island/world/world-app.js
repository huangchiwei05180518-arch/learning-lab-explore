import {countyAtlases} from './county-atlas-data.js?v=landmark-catalog-2';
import {createWorld} from './world-engine.js?v=campus-1';
import {countyAtlasInterface} from './county-atlas-ui.js?v=landmark-catalog-2';
import {streetMap} from './street-map.js?v=lukang-streets-3';

import {hospitalUI} from './hospital-ui.js';

const byId=id=>document.getElementById(id);
const canvas=byId('world-canvas'), countyMenu=byId('world-county'), status=byId('world-status');
const dialog=byId('world-observation'), runButton=byId('world-run');
const stopList=byId('world-stop-links'), labels=byId('world-labels'), mapReturn=byId('world-return');
const counties=window.ISLAND_COUNTIES, places=window.ISLAND_LANDMARKS;
const groups=new Map(Object.keys(counties).map(code=>[code,places.filter(place=>place.county===code)]));
const buttons=new Map();
let engine, countyCode='', previousCounty='', placeId='', nearby, enRoute, opener, activeVisit, fast=false,loadStamp=0;

for(const name of ['北部','中部','南部','東部','離島']){
  const group=document.createElement('optgroup');
  group.label=name;
  for(const [code,entries] of groups){
    if(entries[0].region===name)group.append(new Option(counties[code].name,code));
  }
  countyMenu.append(group);
}
const help=byId('world-help');
const fallback=byId('world-fallback');
const walk=byId('world-walk');
const closeAtlas=byId('world-atlas');
const worldCamera=byId('world-camera');
const walkReturn=byId('world-visit-return'),compass=byId('world-visit-compass');
const hospital=hospitalUI({canvas, engine:()=>engine});
const headings=['北','東北','東','東南','南','西南','西','西北'];
const initialQuery=new URLSearchParams(location.search);
const mainMap=document.body.dataset.experience!=='campus';
const resumeTrip=initialQuery.get('journey')==='resume';
const campusStandalone=document.body.dataset.experience==='campus';
const campusRoom=byId('campus-room'), campusFrame=byId('campus-experience');
const campusPlaces=Object.freeze([
  {id:'campus-lab',name:'實驗館',description:'電子雙縫',href:'/learning-lab-explore/knowledge-city.html?exhibit=double-slit&view=experiment&islandEmbed=1#city-lab'},
  {id:'campus-sports',name:'體育館',description:'投籃、跑道、泳池',href:'./sports-hall/'}
]);
const campusPlace=id=>campusPlaces.find(place=>place.id===id);
let inCampus=false,campusOpener=null;
campusRoom.addEventListener('close',()=>{
  campusFrame.removeAttribute('src');
  campusOpener?.focus({preventScroll:true});
  campusOpener=null;
});
window.addEventListener('message',event=>{
  if(event.origin===location.origin&&event.source===campusFrame.contentWindow&&event.data?.type==='lab-campus-exit'&&campusRoom.open)campusRoom.close();
});
function openCampusRoom(place, item){
  if(!place||campusRoom.open)return;
  campusOpener=item;
  engine?.stop();
  byId('campus-room-title').textContent=place.name+'｜'+place.description;
  campusFrame.title=place.name+'的3D操作';
  campusFrame.src=place.href;
  campusRoom.showModal();
}
function enterCampus(){
  inCampus=true;
  document.body.classList.add('in-campus');
  closeAtlas.hidden=true;
  mapReturn.href='/learning-lab-explore/explore.html';
  countyMenu.closest('label').hidden=true;
  byId('world-title').textContent='中央學習區';
  document.title='中央學習區｜知識站';
  byId('world-stops').hidden=false;
  byId('world-stops').setAttribute('aria-label','中央廣場的兩座館');
  byId('world-rail-geography').hidden=true;
  status.textContent='中央廣場 · 左邊是實驗館，右邊是體育館';
  walk.hidden=!engine;worldCamera.hidden=!engine;
  canvas.hidden=!engine;fallback.hidden=Boolean(engine);
  help.textContent=engine?'用方向鍵走，或選一座館沿步道前往。到門口再進館。':'';
  nearby=undefined;enRoute=undefined;
  engine?.stop();engine?.setRegion(campusPlaces,'',{campus:true});
  stopButtons(campusPlaces);
  if(!engine){for(const a of stopList.querySelectorAll('a'))a.setAttribute('rel','noreferrer');}

}
if (mainMap) {
  mapReturn.textContent='← 知識島入口';
  fallback.querySelector('p').textContent='這台裝置無法顯示 3D。縣市選單仍可使用；可以回入口閱讀生態導覽。';
}

const streetUI=streetMap({
  onGuide:(path,gate)=>engine?.guideStreet(path,gate),
  focusScene:()=>canvas.focus({preventScroll:true})
});
const streetButton=byId('world-street-enter');
const countyAtlas=countyAtlasInterface({getEngine:()=>engine,legacyPlaces:places,visitPlace:place=>startVisit(place,true),
  walkStreet:id=>startLukang(id,true),
  saveAddress(town,id,mode){
    placeId=id;
    const url=new URL(location.href);
    if(town)url.searchParams.set('town',town);
    else url.searchParams.delete('town');
    if(id)url.searchParams.set('landmark',id);
    else url.searchParams.delete('landmark');
    if(url.href!==location.href)history[mode+'State'](history.state,'',url);
    setMapReturn();
  }
});

function lesson(place) {
  return place.external ?? './landmark.html?' + new URLSearchParams({place:place.id});
}
function setMapReturn() {
  if(mainMap){mapReturn.href='./';return;}
  if(!countyCode){mapReturn.href='./#city-entry';return;}
  const parameters=new URLSearchParams({county:countyCode});
  if(placeId&&places.some(place=>place.id===placeId)){parameters.set('return',placeId);parameters.set('via','world');}
  mapReturn.href='./?'+parameters;
}
function save(mode='replace') {
  const url=new URL(location.href);
  url.searchParams.delete('walk');
  url.searchParams.delete('street');
  if(countyCode)url.searchParams.set('county',countyCode);
  else url.searchParams.delete('county');
  if(countyAtlas.town)url.searchParams.set('town',countyAtlas.town);
  else url.searchParams.delete('town');
  if(placeId)url.searchParams.set('landmark',placeId);
  else url.searchParams.delete('landmark');
  if(url.href!==location.href)history[mode+'State'](history.state,'',url);
  setMapReturn();
}
function changeRun(enable) {
  fast=enable;
  runButton.setAttribute('aria-pressed',String(fast));
  engine?.run(fast);
}
function showObserve(place, triggeredBy) {
  opener=triggeredBy;
  byId('observation-county').textContent=counties[place.county].name;
  byId('observation-title').textContent=place.name;
  byId('observation-clue').textContent=place.clue;
  byId('observation-lesson').href=lesson(place);
  byId('observation-source').href=place.source;
  engine.stop();
  dialog.showModal();
}
dialog.addEventListener('close',()=>{if(opener?.isConnected)opener.focus({preventScroll:true});});
function goTo(place, item) {
  if(nearby===place.id){
    if(inCampus){openCampusRoom(place,item);return;}
    if(place.id==='taipei-hospital'){canvas.focus({preventScroll:true});status.textContent='沿青綠導線直走，從紅磚門廊進入。';return;}
    showObserve(place,item);return;
  }
  if(!engine.visit(place.id))status.textContent='請先沿步道走到地標附近。';
}
function stopButtons(entries) {
  buttons.clear();
  stopList.replaceChildren();labels.replaceChildren();
  for(const place of entries){
    const button=document.createElement(engine?'button':'a');
    if(engine)button.type='button';
    else button.href=inCampus?place.href:lesson(place);
    const title=document.createElement('strong'), note=document.createElement('span');
    title.textContent=place.name;note.textContent=engine?(inCampus?'沿路前往 · '+place.description:'沿路前往'):'開啟教學';
    button.append(title,note);stopList.append(button);
    if(!engine)continue;
    const floating=document.createElement('button');
    floating.type='button';
    floating.textContent=place.name;
    floating.hidden=true;
    labels.append(floating);
    button.addEventListener('click',()=>goTo(place,button));
    floating.addEventListener('click',()=>goTo(place,floating));
    const actionName=engine.label(place.id);
    const mechanism=actionName?document.createElement('button'):null;
    if(mechanism){
      mechanism.type='button';mechanism.textContent=actionName;
      mechanism.addEventListener('click',()=>{if(nearby===place.id)engine.interact(place.id);});
    }
    buttons.set(place.id,{button,note,floating,mechanism});
  }
}
function markStops(near, destination) {
  if(near){
    const place=inCampus?campusPlace(near):places.find(entry=>entry.id===near);
    status.textContent=near==='taipei-hospital'?'臺大醫院西址・沿青綠導線直走入門':place.name+'・已抵達';
    if(!inCampus&&placeId!==near){placeId=near;save();}
  }else if(destination){
    status.textContent='沿步道前往 '+(inCampus?campusPlace(destination):places.find(entry=>entry.id===destination)).name;
  }else{
    status.textContent='';
  }
  for(const [id,{button,note,floating}] of buttons){
    const at=id===near, heading=id===destination;
    button.classList.toggle('stop-near',at);
    floating.classList.toggle('stop-near',at);
    note.textContent=at?(inCampus?'進館':id==='taipei-hospital'?'到門口步行':'觀察地標'):heading?'前往中':inCampus?'沿路前往 · '+campusPlace(id).description:'沿路前往';
  }
  const mechanism=buttons.get(near)?.mechanism;
  byId('world-mechanism').replaceChildren(...(mechanism?[mechanism]:[]));
}
function frame({near,destination,positions,room}) {
  const area=hospital.update(room);
  if(area&&status.textContent!==area)status.textContent=area;
  if(nearby!==near||enRoute!==destination){
    nearby=near;enRoute=destination;markStops(near,destination);
    if(area)status.textContent=area;
  }
  for(const [i,{floating}] of [...buttons.values()].entries()){
    const p=positions[i];
    floating.hidden=Boolean(room)||!p?.visible;
    if(p?.visible){floating.style.left=p.x+'px';floating.style.top=p.y+'px';}
  }
}
function startVisit(place,saveAddress){
  const atlas=countyAtlases[countyCode];
  if(!place||!engine?.startCountyVisit(atlas,place))return;
  activeVisit=place;
  if(saveAddress){
    const url=new URL(location.href);url.searchParams.set('walk','1');
    history.pushState({...history.state,countyWalk:true},'',url);
  }
  showWalking(place.name);
  help.textContent='沿地面箭頭前進。拖曳轉向，按住 ↑↓ 走動。';
  status.textContent='入口外';
}

function showWalking(title){
  countyAtlas.showControls(false);
  byId('world-stops').hidden=true;
  byId('world-rail-geography').hidden=true;
  worldCamera.hidden=true;
  for(const item of [walk,walkReturn,compass])item.hidden=false;
  byId('world-title').textContent=title;
  canvas.focus({preventScroll:true});
}

async function startLukang(origin,writeAddress){
  if(countyCode!=='N'||!engine||activeVisit)return;
  const stamp=++loadStamp;
  streetButton.disabled=true;streetButton.textContent='載入街區…';
  status.textContent='正在載入鹿港—福興街區…';
  try{
    const {makeLukangStreet}=await import('./lukang-street.js?v=landmark-catalog-2');
    const visit=await makeLukangStreet(countyAtlases.N,origin);
    if(stamp!==loadStamp||!engine?.startStreetVisit(visit))return;
    activeVisit={id:placeId,street:visit.street};
    if(writeAddress){
      const url=new URL(location.href);
      url.searchParams.set('street','lukang');
      history.pushState({...history.state,countyWalk:true},'',url);
    }
    showWalking('鹿港—福興步行區');
    help.textContent='沿青綠步道走。用北向地圖選擇目的地。';
    streetUI.enter(visit.street,'lukang-folk-arts-museum');
  }catch{
    if(stamp===loadStamp)status.textContent='街區載入未完成，可再按一次「走鹿港—福興」。';
  }finally{
    if(stamp===loadStamp){streetButton.disabled=false;streetButton.textContent='走鹿港—福興';}
  }
}

walkReturn.addEventListener('click',()=>{
  if(history.state?.countyWalk){history.back();return;}
  const url=new URL(location.href);
  url.searchParams.delete('walk');
  url.searchParams.delete('street');
  history.replaceState(history.state,'',url);
  fromAddress();
});

function visitFrame({inside,heading,x,z,guiding}){
  if(!activeVisit)return;
  const direction='面向'+headings[Math.round(heading/45)%8]+' '+heading+'°';
  if(compass.textContent!==direction)compass.textContent=direction;
  const street=activeVisit.street;
  let message;
  if(street){
    const point=[x,z],venue=street.near(point);
    const area=street.townAt(point);
    const entry=street.entry(point);
    const road=street.road(point);
    message=guiding?area+'・'+(road||'沿步道前進'):venue?street.townAt(venue.gate)+'・'+venue.name:
      entry?area+'・'+entry.name+(entry.feature?'站牌':'入口'):area+(road?'・'+road:'');
    streetUI.frame({x,z,heading,indoors:Boolean(venue&&!venue.open)});
  }else message=inside?'已進入'+countyAtlases[countyCode].visits[activeVisit.id].name:'入口外';
  if(status.textContent!==message)status.textContent=message;
}

function load(code, at='', historyMode, town='', requestedVisit=false, requestedStreet=false) {
  if(mainMap){
    inCampus=false;
    document.body.classList.remove('in-campus');
    if(campusRoom.open)campusRoom.close();
    countyMenu.closest('label').hidden=false;
    countyCode=groups.has(code)?code:'';
    countyMenu.value=countyCode;
    placeId='';
    byId('world-title').textContent=countyCode?counties[countyCode].name+'｜知識島':'知識島 3D 地圖';
    document.title=byId('world-title').textContent;
    byId('world-rail-geography').hidden=true;
    byId('world-stops').hidden=true;
    walk.hidden=true;
    worldCamera.hidden=!engine;
    closeAtlas.hidden=!countyCode;
    closeAtlas.textContent='回臺灣全圖';
    status.textContent=countyCode?'目前選擇：'+counties[countyCode].name:'';
    help.textContent=engine?'拖曳旋轉地圖，點縣市或用上方選單移動視角。':'';
    fallback.hidden=Boolean(engine);
    canvas.hidden=!engine;
    stopButtons([]);
    engine?.stop();
    engine?.setAtlas(countyCode,true);
    if(historyMode)save(historyMode);
    else setMapReturn();
    return;
  }
  hospital.reset();
  loadStamp++;streetButton.disabled=false;streetButton.textContent='走鹿港—福興';streetUI.leave();
  const withinCounty=countyCode===code;
  const previousVisit=activeVisit;
  if(previousVisit)engine?.closeCountyVisit();
  activeVisit=null;
  walkReturn.hidden=true;compass.hidden=true;

  if(dialog.open)dialog.close();
  if(countyCode)previousCounty=countyCode;
  countyCode=groups.has(code)?code:'';
  const entries=groups.get(countyCode)??[];
  const atlas=countyAtlases[countyCode];
  placeId=(atlas?.places??entries).some(place=>place.id===at)?at:'';
  nearby=undefined;enRoute=undefined;
  countyMenu.value=countyCode;
  engine?.stop();changeRun(false);
  const title=countyCode?counties[countyCode].name+' 3D 地標':'臺灣 3D 世界';
  byId('world-title').textContent=title;document.title=title+'｜知識島';
  status.textContent='';
  walk.hidden=!countyCode||Boolean(atlas)||!engine;
  worldCamera.hidden=!engine;
  closeAtlas.hidden=!countyCode;
  byId('world-stops').hidden=!countyCode;
  byId('world-city').hidden=true;
  const railGeography=byId('world-rail-geography');
  railGeography.hidden=Boolean(countyCode)&&!['B','N'].includes(countyCode);
  const point=countyCode==='N'?'3360':'old-taichung-station';
  railGeography.href='../knowledge-city.html?'+new URLSearchParams(resumeTrip?{world:'central'}:{world:'central',point});
  railGeography.textContent=resumeTrip?'繼續 3D 試走':countyCode==='N'?'從彰化車站開始探索':'進入臺中—彰化 3D 試走';
  byId('world-mechanism').replaceChildren();
  fallback.hidden=Boolean(engine);
  canvas.hidden=!engine;
  help.textContent=!engine?'':atlas?'拖曳移動地圖，選'+atlas.districtLabel+'或景點。':countyCode?'↑↓ 前後走、←→ 轉向，或拖曳看四周。':'拖曳看地圖，點縣市或從選單進入。';
  stopList.hidden=Boolean(atlas);
  if(atlas){
    stopButtons([]);
    if(withinCounty&&engine){
      countyAtlas.showControls(true);
      if(previousVisit?.id!==placeId||countyAtlas.town!==(town??''))countyAtlas.displayTown(town,placeId);
    }
    else countyAtlas.enter(atlas,town,placeId);
  }else{
    countyAtlas.leave();
    if(countyCode)engine?.setRegion(entries,placeId);
    else engine?.setAtlas(previousCounty);
    stopButtons(entries);
  }
  if(historyMode)save(historyMode);
  else setMapReturn();
  if(requestedStreet)startLukang(placeId,false);
  else if(requestedVisit)startVisit(atlas?.places.find(place=>place.id===placeId),false);
  else if(withinCounty&&previousVisit?.id===placeId&&engine)(previousVisit.street?streetButton:byId('world-visit-enter')).focus({preventScroll:true});
}
function fromAddress() {
  const query=new URLSearchParams(location.search);
  if(campusStandalone){enterCampus();return;}
  // The old standalone Taiwan landmark viewer is retired; only the geography map remains.
  const url=new URL(location.href);
  for(const key of ['landmark','town','walk','street','journey','zone'])url.searchParams.delete(key);
  url.searchParams.set('view','main');
  if(url.href!==location.href)history.replaceState(history.state,'',url);
  load(query.get('county'),query.get('landmark'),undefined,query.get('town'),query.get('walk')==='1',query.get('street')==='lukang');
}
try {
  engine=createWorld(canvas,counties,places,{
    onFrame:frame,
    onCountyFrame:countyAtlas.frame,onCountyDistrict:countyAtlas.chooseTown,onCountyVisit:visitFrame,
    onPick:code=>load(code,'','push'),
    onLost(){engine=null;if(inCampus)enterCampus();else load(countyCode,placeId,undefined,countyAtlas.town);}
  });
} catch {
  engine=null;
}
countyMenu.addEventListener('change',()=>load(countyMenu.value,'','push'));
closeAtlas.addEventListener('click',()=>load('','','push'));
window.addEventListener('popstate',fromAddress);
window.addEventListener('blur',()=>engine?.stop());
fromAddress();

const bindings={ArrowUp:'up',w:'up',ArrowDown:'down',s:'down',ArrowLeft:'left',a:'strafe-left',ArrowRight:'right',d:'strafe-right',Shift:'run'};
function keyName(event){return bindings[event.key]??bindings[event.key.toLowerCase()];}
document.addEventListener('keydown',event=>{
  const key=keyName(event);
  if(!key||!engine||(!countyCode&&!inCampus)||(!inCampus&&countyAtlases[countyCode]&&!activeVisit)||campusRoom.open||dialog.open||hospital.dialog.open||event.altKey||event.ctrlKey||event.metaKey||
    (event.target.closest?.('input,select,textarea,a,button')&&!event.target.closest?.('#world-walk')))return;
  event.preventDefault();if(!event.repeat)engine.key(key,true,event.timeStamp);
});
document.addEventListener('keyup',event=>{const key=keyName(event);if(key)engine?.key(key,false);});
for(const control of walk.querySelectorAll('button[data-move]')){
  control.addEventListener('pointerdown',event=>{
    if(event.button!==0)return;
    control.setPointerCapture(event.pointerId);
    engine?.button(event.pointerId,control.dataset.move);
  });
  control.addEventListener('lostpointercapture',event=>engine?.button(event.pointerId));
  control.addEventListener('click',event=>{
    if(event.detail!==0||!engine)return;
    const action=control.dataset.move;
    engine.key(action,true);
    setTimeout(()=>engine?.key(action,false),190);
  });
}
runButton.addEventListener('click',()=>changeRun(!fast));
worldCamera.addEventListener('click',event=>{
  const action=event.target.closest?.('button[data-camera]')?.dataset.camera;
  if(action)engine?.turn(action);
});
