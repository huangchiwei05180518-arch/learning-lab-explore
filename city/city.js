import {walkControls,walkKey} from './walk-keys.js';
import {rainAddress,atRainWing} from './architecture/rain-plan.js';
import {display} from './display.js';
import {recallSeal} from './challenge-labels.js?v=1';
import {skyEntry} from './sky-frame.js';
import {decorateMap} from './sky-tags.js';
import {islandPlatforms} from './station-line.js';
import {firstRoute,actions,firstPending,plazaDirection,routeChoice,freeWalk,setFreeWalk,nextInPlaza} from './first-route.js?v=island-streets-1';
import {complete,learned as measured} from './learning-record.js';
import {biaApproach,worldSports} from './sports-integration.mjs?v=city-bia-visible-4';
import {renderBodyComposition} from './body-composition-ui.mjs';
import {campRoomCopy} from './camp-exhibition.js?v=city-camp-indoors-1';
import {civicRoomById,roomCopy} from './civic-rooms.js?v=island-streets-1';
import {pressReading} from './qiaotou/press-model.mjs';
import {museumShadowNote} from './museum-shadow.js?v=city-museum-shadow-1';
import {fireLookoutNote} from './fire-lookout.js?v=island-streets-1';
import {readingNote} from './campus-reading.js?v=city-campus-reading-1-sign-1';
import {plazaParallaxNote} from './plaza-parallax.js?v=city-plaza-parallax-1-copy-1';
import {courtNote} from './rain-court.js?v=city-rain-court-1';
import {isMarketLocation,marketNote} from './neighborhood-market.js?v=city-neighborhood-market-1';
import {shuttleNote,shuttleStops} from './shuttle.js?v=city-shuttle-1';
import {metroStations} from './metro.js';
import {siteFor} from './architecture/sites.js';
import {mallDirections} from './mall-layout.js';
import {forecourtRestNote} from './forecourt-rest.js?v=city-forecourt-rest-1';
import {centerWayNote} from './center-wayfinding.js?v=city-ground-1';
import {campusWayNote} from './campus-wayfinding.js?v=city-campus-way-1';
import {halls as rooms, hallAt, plazaSigns} from './places.js?v=island-streets-1';
import {setupFullscreen} from './fullscreen.js?v=island-walk-1';
import {createCityExpansion} from './expansion.js?v=island-streets-1';

const $=id=>document.getElementById(id);
const viewer=$('viewer'),canvas=$('world'),poster=$('view-poster'),markers=$('markers');
const walking=walkControls(viewer);
const walkButton=$('walk'),plaza=$('plaza'),nearButton=$('near-action'),pad=viewer.querySelector('.pad');
const biaLook=$('bia-look'),biaPin=$('bia-machine-pin');
const entryPrompts={
  school:'看正門上的山牆，再到裡面對照立面圖。',
  library:'在查詢機找「身體組成」放在哪一架。',
  'police-station':'先領號碼牌，再到等候區對號。',
  'shopping-centre':'先進中庭，找找通往二樓影城的電梯。'
};
const directionButton=$('rail-direction');
const railButton=$('rail-action'),railLive=$('rail-live'),railControls=$('rail-controls'),campusWay=$('campus-wayfinding');
const busView=document.createElement('button');
busView.id='shuttle-view';busView.type='button';busView.hidden=true;
busView.setAttribute('aria-keyshortcuts','V');
busView.onclick=()=>{engine?.toggleShuttleView();canvas.focus({preventScroll:true});};
viewer.append(busView);
const lead=document.querySelector('.city-title>p>span:first-child'),originalLead=lead?.textContent;
const touchGuide=matchMedia('(pointer:coarse)').matches;
const walkLead=touchGuide?'按「下一步」走到下一站，再按一次可停下。靠近設備按「互動」。也可長按箭頭走動，拖曳轉向。':'按 F 走到下一站，再按一次可停下。靠近設備按 E 互動。也可用方向鍵走動、拖曳轉向，從地圖直達其他地點。';
const walkNext=$('walk-next'),walkMeter=$('walk-meter'),walkProgress=$('walk-progress'),walkPercent=$('walk-percent');
const readingDock=$('campus-reading-dock'),readingOpen=$('campus-reading-open');
const stationName=id=>metroStations.find(s=>s.id===id)?.name||islandPlatforms.find(s=>s.id===id)?.name||'';
const dialog=$('exhibit'),body=$('exhibit-body'), locationLabel=$('location'),help=$('view-help');
const dialogTitle=$('exhibit-title'),dialogHall=$('exhibit-hall'),closeExhibit=$('close-exhibit');
const labDock=$('city-lab'),labModes=[...labDock.querySelectorAll('[data-slit-mode]')];
const labFire=$('lab-fire'),labCount=$('lab-count'),labLive=$('lab-live');
const labCompare=$('lab-compare'),labFill=$('lab-fill'),labLegend=$('lab-comparison-legend');
const labRecord=$('lab-record'),labPrior=$('lab-prior');
const labFeedback=document.createElement('p');
labFeedback.id='lab-feedback';labFeedback.hidden=true;labFeedback.style.cssText='margin:0;flex-basis:100%';
labLegend.after(labFeedback);
let labSession=null, cameraMode=null, booting=true, queuedPhysics=false;
const photonKey='city-single-photon-v1';
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
let animation=0, shotStart=null, lastDraw=0, firing=false, flight=840;
const firstFlight=840, nextFlight=340;
const cityArticleKey='city-double-slit-article-v1';
const cityURL=new URL(location.href),cityQuery=cityURL.searchParams;
// Keep old bookmarks and search returns in the same island scene.
if(cityQuery.get('world')==='central'||cityQuery.has('rail-tour')){
  for(const key of ['world','point','rail-tour','resume'])cityQuery.delete(key);
  cityQuery.set('place','island-station');
}
for(const key of ['place','exhibit'])if(cityQuery.get(key)==='old-taichung-station')cityQuery.set(key,'island-station');
if(cityURL.href!==location.href)history.replaceState(history.state,'',cityURL.href);
const initialExhibit=cityQuery.get('exhibit');
const initialLab=initialExhibit==='double-slit';
const focusedTitles={'double-slit':'電子雙縫模擬','observatory-sky':skyEntry().name};
let focused=cityQuery.get('view')==='experiment'&&Object.hasOwn(focusedTitles,initialExhibit);
const islandEmbed=focused&&cityQuery.get('islandEmbed')==='1'&&window.parent!==window;
function exitIslandExperiment(){window.parent.postMessage({type:'lab-campus-exit'},location.origin);}
if(focused){
  document.body.classList.add('experiment-focus');
  if(islandEmbed){
    const back=$('focused-back');back.textContent='回館門口';
    back.addEventListener('click',event=>{event.preventDefault();exitIslandExperiment();});
  }
  document.title=focusedTitles[initialExhibit]+'｜互動知識實驗室';
  $('focused-title').textContent=focusedTitles[initialExhibit];
  try{
    const requested=cityQuery.get('returnTo');
    if(initialLab&&!islandEmbed&&requested==='quantum.html#experiment'){
      $('focused-back').href='quantum.html#experiment';
      $('focused-back').textContent='回電子雙縫說明';
    }
    const target=new URL(requested||'about:blank',location.href);
    if(target.origin===location.origin&&!target.username&&!target.password&&/^\/learning-lab-explore\/articles(?:\.html)?$/.test(target.pathname)){
      $('focused-back').href=target.pathname+target.search+target.hash;
      $('focused-back').textContent='回搜尋結果';
    }
  }catch{}
  $('city-scene').setAttribute('aria-label',initialLab?'3D 實驗':skyEntry().name);
}

try{
  const source=new URL(cityQuery.get('returnTo')||'',location.href);
  if(source.origin===location.origin&&!source.username&&!source.password&&/^\/learning-lab-explore\/quantum-(double-slit|probability-amplitude)(?:\.html)?$/.test(source.pathname)&&source.hash){
    const link=$('lab-article-return');link.href=source.href;link.hidden=false;
  }
}catch{}
const porchLabel=rooms.museum.name+'・右側門廊';
const museumEntry=initialExhibit==='museum-ribbon'||initialExhibit==='museum-shadow';
const initialMetro=initialExhibit==='metro-centre';
const teachingEntry=['island-station','fire-station'].includes(initialExhibit);
const cityScenes=typeof labContentRoutes==='undefined'?[]:Object.values(labContentRoutes.scenes);
const observationEntry=cityScenes.find(record=>record.id===cityQuery.get('scene')&&record.observationRoute);
const initialWater=observationEntry&&cityQuery.get(observationEntry.observationRoute.waterParam)==='high'?'high':'low';
const cityArticleReturn=cityQuery.get('return')==='double-slit' && location.hash==='#city-lab';
function readCityArticle(){
  try{return JSON.parse(sessionStorage.getItem(cityArticleKey));}catch{return null;}
}
const returnSnapshot=cityArticleReturn?readCityArticle():null;
function addCityArticle(parent,title,slug,section){
  const link=append('a',title,parent);
  link.href=slug+'.html?from=city-double-slit#'+section;
  link.dataset.cityArticle='';
  link.addEventListener('click',event=>{
    if(event.button||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return;
    event.preventDefault();
    expansion.openDiagram(link.href,link,'物理實驗樓・雙縫實驗');
  });
}
document.addEventListener('click',event=>{
  if(event.defaultPrevented||!event.target.closest?.('a[data-city-article]'))return;
  stopShots(false);if(activeExhibit!=='physics')labSession?.save();remember();
  try{sessionStorage.setItem(cityArticleKey,JSON.stringify({
    fallback:activeExhibit==='physics'
  }));}catch{}
});
setupFullscreen($('city-scene'),$('scene-fullscreen'),dialog,document,()=>{
  if(!canvas.hidden)canvas.focus({preventScroll:true});
},fitWalk);
function fitWalk(){
  const scene=viewer.parentElement;
  if(dialog.open||document.fullscreenElement||scene.classList.contains('scene-expanded'))return;
  if(cameraMode&&!recall){
    // Native fullscreen can restore the top of the page on exit. Keep the
    // tabletop AND the controls visible without changing the visitor pose.
    if(!focused&&Math.abs(viewer.getBoundingClientRect().top)>1)
      viewer.scrollIntoView({block:'start',behavior:'instant'});
    return;
  }
  if(expansion.active){
    if(scene.classList.contains('orrery-active'))scene.scrollIntoView({block:'start',behavior:'instant'});
    return;
  }
  const bounds=viewer.getBoundingClientRect();
  const bottom=recall?scene.getBoundingClientRect().bottom:bounds.bottom+campusWay.offsetHeight;
  if(bounds.top<0||bounds.top>innerHeight*.6||bottom>innerHeight){
    viewer.scrollIntoView({block:'start',behavior:'instant'});
  }
}
const fallbackKey='knowledge-city-place-v1';
let engine=null,state={mode:'overview',hall:'plaza',near:null}, activeExhibit='',opener=null,interacted=false;
// Leave the outdoor plan out of the plaza, transport and launch downloads.
let trailRequest;
const lesson={power:new Set(),stage:-1,hits:0,comparison:null};
let whenReady,openingTool=false,openingWork=null,openingShadow=null;
// A failed import is cached by URL, including across the two planner buttons.
// Keep one successful module per tool; only retry the file that failed.
function optional(load,file){
  let promise,failed=false;
  return ()=>promise??=(failed?import(new URL(file+'?retry='+Date.now(),import.meta.url).href):load())
    .catch(error=>{promise=null;failed=true;throw error;});
}
const mazeEntries=document.querySelectorAll('.island-intro [data-maze],#city-map [data-maze]');
const plinthModule=optional(()=>import('./ribbon-room.js?v=original-1'),'./ribbon-room.js');
const plannerModule=optional(()=>import('./itinerary.js?v=maze-entry-1'),'./itinerary.js');
const passportModule=optional(()=>import('./passport.js'),'./passport.js');
const plazaModule=optional(()=>import('./plaza-recall.js?v=1'),'./plaza-recall.js');
async function openPlazaRecall(button){
  if(openingTool||document.querySelector('dialog[open]'))return;
  openingTool=true;
  button?.setAttribute('aria-busy','true');
  try{
    const {showPlazaRecall}=await plazaModule();
    // A retry may have come from the map instead of the original button.
    for(const entry of document.querySelectorAll('[data-plaza-recall]')){
      if(entry.textContent==='重試回想')entry.textContent='回想三站';
    }
    if((button&&!button.getClientRects().length)||document.querySelector('dialog[open]'))return;
    // Read over the current view, including the last lamp in full screen.
    const walk=engine&&!expansion.active?engine:null;
    showPlazaRecall({
      pause:()=>walk?.pause(true),
      resume:()=>walk?.pause(false),
      visit:id=>{setFreeWalk(false);visitPlace(id,true);}
    });
  }catch(error){
    if(button)button.textContent='重試回想';
    else $('island-stops')?.scrollIntoView({block:'nearest'});
    console.warn(error);
  }finally{
    openingTool=false;button?.removeAttribute('aria-busy');
  }
}
function passportOptions(){
  return {engine,expansion,visitPlace,fitWalk,state,startRecall:queueRecall,openPlazaRecall,approachCourt,approachSkate,approachCycle,approachAircraft,afterLanding(fn){
    if(state.arriving)whenReady=fn;
    else fn(state);
  }};
}
document.addEventListener('click',async event=>{
  const maze=event.target.closest('[data-maze]');
  if(maze){
    if(openingTool||!engine||cameraMode||focused||state.rail?.aboard||state.shuttle?.aboard)return;
    maze.closest('dialog')?.close();
    if(state.inRoom===recallSeal.place&&!state.guiding){
      expansion.closeMenu();fitWalk();
    }else visitPlace(recallSeal.place,true);
    queueRecall();
    return;
  }
  const recall=event.target.closest('[data-plaza-recall]');
  if(recall)return openPlazaRecall(recall);
  const guide=event.target.closest('[data-first-guide]');
  if(guide&&!openingTool){
    setFreeWalk(!freeWalk());
    if(guide.closest('#city-map'))expansion.closeMenu(true);
    showState(state);
    return;
  }
  const planner=event.target.closest('[data-itinerary]');
  if(planner&&!openingTool){
    openingTool=true;
    planner.setAttribute('aria-busy','true');
    try{
      const {openItinerary}=await plannerModule();
      if(document.querySelector('[data-itinerary][data-retry]')){
        for(const b of document.querySelectorAll('[data-itinerary]'))b.removeAttribute('data-retry');
        window.dispatchEvent(new Event('island-itinerary'));
      }
      if(!planner.getClientRects().length||document.querySelector('dialog[open]'))return;
      openItinerary(passportOptions,()=>showState(state),passportModule);
    }catch(error){
      planner.setAttribute('data-retry','');planner.textContent='重試行程';console.warn(error);
    }finally{
      openingTool=false;planner.removeAttribute('aria-busy');
    }
    return;
  }
  const control=event.target.closest('[data-display]');
  if(control&&!openingTool){
    openingTool=true;
    control.setAttribute('aria-busy','true');
    try{
      const {showDisplay}=await import('./display-tools.js');
      showDisplay();
    }catch(error){
      control.textContent='重試';console.warn(error);
    }finally{
      openingTool=false;control.removeAttribute('aria-busy');
    }
    return;
  }
  const button=event.target.closest('[data-passport],[data-errand-open]');
  if(!button||openingTool)return;
  openingTool=true;
  button.setAttribute('aria-busy','true');
  try{
    const {openPassport}=await passportModule();
    openPassport(passportOptions(),button.hasAttribute('data-errand-open'));
  }catch(error){
    button.textContent='重試護照';console.warn(error);
  }finally{
    openingTool=false;button.removeAttribute('aria-busy');
  }
},true);
function startTrail(){
  if(focused||trailRequest)return;
  trailRequest=import('./island-trail.js').then(({mountTrail})=>{
    if(engine)mountTrail(viewer,engine,lesson,()=>state,()=>cameraMode);
  }).catch(()=>{trailRequest=null;}); // The original 3D controls remain usable.
}
const expansion=createCityExpansion({go:visitPlace,showDialog,getEngine:()=>engine,observationEntry,initialWater,appendExperimentSearch,
  onLine:openLineBench,
  onPowerStage(i){
    lesson.stage=i;lesson.power.add(i);
    if(lesson.power.size===5)complete(actions['power-hall']);
    const recall=document.querySelector('[data-city-power-station] [data-plaza-recall]');
    if(recall)recall.hidden=focused||i!==4||!!nextInPlaza();
  },
  fromIsland:Boolean(observationEntry)&&cityQuery.get('ecoEntry')==='island',
  onExitSky(){
    // A model link enters the full island. After leaving, reload at
    // the deck, retaining the search return, not inside the instrument.
    if(cityQuery.get('exhibit')==='studySolar'&&location.href===cityURL.href){
      cityQuery.delete('exhibit');cityQuery.set('place','observatory');
      history.replaceState(history.state,'',cityURL.href);
      previousSearch=location.search;
      return;
    }
    if(!focused||initialExhibit!=='observatory-sky'||document.documentElement.classList.contains('lab-embed'))return;
    focused=false;
    engine?.resumeStreet();
    markVisit??=firstRoute(document.querySelector('.city-title'),visitPlace,$('island-stops'));
    document.body.classList.remove('experiment-focus');
    cityQuery.delete('view');cityQuery.delete('exhibit');cityQuery.set('place','observatory');
    history.replaceState(history.state,'',cityURL.href);
    document.title='知識島嶼｜互動知識實驗室';
    $('city-scene').setAttribute('aria-label','沉浸園區');
  }});
expansion.syncOnStudyChange(()=>showState(state));

// Keep the street free of additional floating controls. All pixels come
// from the island renderer, never from the device camera or screen.
const overheadModule=optional(()=>import('./overlook.js?v=2'),'./overlook.js');
const aerial=$('open-overlook');
let exitOverlook;
aerial.onclick=async()=>{
  if(openingTool||exitOverlook)return;
  const at=location.href;
  openingTool=true;
  aerial.setAttribute('aria-busy','true');
  const label=aerial.textContent;
  aerial.textContent='準備中';
  try{
    const {openOverlook}=await overheadModule();
    if(!engine||!canPhotograph()||location.href!==at||aerial.hidden||$('city-map').hidden)return;
    expansion.closeMenu(true);
    if(state.mode!=='overview')visitPlace('plaza',true);
    passportOptions().afterLanding(()=>{
      if(!engine||state.mode!=='overview'||exitOverlook||dialog.open)return;
      fitWalk();
      exitOverlook=openOverlook(viewer,passportOptions,passportModule,()=>{exitOverlook=null;});
    });
  }catch(error){
    aerial.textContent='重試鳥瞰';
    console.warn(error);
  }finally{
    if(aerial.textContent==='準備中')aerial.textContent=state.mode==='overview'?'鳥瞰':label;
    aerial.removeAttribute('aria-busy');
    openingTool=false;
  }
};
const fieldModule=optional(()=>import('./field-camera.js?v=1'),'./field-camera.js');
const fieldButton=document.querySelector('#city-map [data-field-camera]');
const loadTransit=optional(()=>import('./transit-board.js'),'./transit-board.js');
const mapCast=$('city-map').querySelector('[data-broadcast]'),stopCast=mapCast.cloneNode(true);
const strip=$('ride-strip');
let cast=null;
stopCast.hidden=true;
$('city-place-controls').append(stopCast);
const stopName=(key,id)=>key==='bus'?shuttleStops.find(s=>s.id===id)?.name:stationName(id);
function openCast(event){
  const trigger=event.currentTarget;
  if(dialog.open||state.rail?.aboard||state.shuttle?.aboard)return;
  showDialog('resource','交通播報',trigger,'知識島嶼 · 跟車觀察');
  const root=append('section','正在讀取車站與路線…');
  root.className='traffic-news';
  async function load(){
    try{
      const news=await loadTransit();
      if(!dialog.open||!root.isConnected)return;
      cast=news;
      cast.mount(root,state,stopName,id=>{
        dialog.close();
        expansion.closeMenu(true);
        if(id)visitPlace(id,true,trigger===mapCast?'city-map-toggle':null);
        else canvas.focus({preventScroll:true});
      },!!engine);
    }catch{
      if(!dialog.open||!root.isConnected)return;
      root.textContent='播報暫時打不開。仍能從地圖選站搭車。';
      append('button','重試播報',root).onclick=load;
    }
  }
  load();
}
mapCast.onclick=stopCast.onclick=openCast;
$('city-place-controls').append(fieldButton.cloneNode(true));
function canPhotograph(){
  return !cameraMode&&!expansion.active&&!focused&&!state.rail?.aboard&&!state.shuttle?.aboard&&
    !document.querySelector('dialog[open]');
}
async function takePhoto(trigger){
  if(openingTool||!canPhotograph())return;
  const keyboard=trigger===canvas;
  const at=location.href;
  const drawer=trigger.closest('.city-drawer');
  if(!keyboard)trigger.textContent='取景中';
  openingTool=true;
  trigger.setAttribute('aria-busy','true');
  try{
    const {openCamera}=await fieldModule();
    if(!canPhotograph()||location.href!==at||!trigger.getClientRects().length||
      (keyboard&&document.activeElement!==canvas)||(drawer&&drawer.hidden))return;
    for(const b of document.querySelectorAll('[data-field-camera]'))b.textContent='拍照';
    openCamera({engine,place:locationLabel.textContent,canvas,closeMenu:expansion.closeMenu});
  }catch(error){
    for(const b of document.querySelectorAll('[data-field-camera]'))b.textContent='重試拍照';
    if(keyboard)$('city-map-toggle').click();
    console.warn(error);
  }finally{
    if(!keyboard&&trigger.textContent==='取景中')trigger.textContent='拍照';
    trigger.removeAttribute('aria-busy');
    openingTool=false;
  }
}
for(const b of document.querySelectorAll('[data-field-camera]'))b.onclick=()=>takePhoto(b);
canvas.addEventListener('keydown',e=>{
  if(e.code!=='KeyP'||e.altKey||e.ctrlKey||e.metaKey||e.isComposing||!canPhotograph())return;
  e.preventDefault();
  if(!e.repeat)takePhoto(canvas);
});
const flightToggle=$('city-flight-toggle'), flightControls=$('city-flight-controls');
flightToggle.addEventListener('click',()=>{
  expansion.closeMenu?.();
  if(engine?.toggleFlight?.())canvas.focus({preventScroll:true});
});
$('city-scene').addEventListener('keydown',event=>{
  if(event.key!=='Escape'||dialog.open||event.defaultPrevented)return;
  if(expansion.closeMenu?.(true))event.preventDefault();
  else if(expansion.active&&$('city-study-controls').dataset.study==='space'&&!document.documentElement.classList.contains('lab-embed')){
    event.preventDefault();expansion.leave(true);
  }
});
function setText(node,text){if(node.textContent!==text)node.textContent=text;}
let entry='walk';
const returnToEntry=$('return-to-entry');
const loadQuestions=optional(()=>import('./exhibit-questions.js'),'./exhibit-questions.js');
function askExhibit(key,verify){
  const root=append('details');
  root.className='ask-exhibit';
  append('summary','問問展品 · 3 個問題',root);
  const status=append('div','讀取問題中…',root);
  status.setAttribute('role','status');
  async function load(){
    try{
      const {mount}=await loadQuestions();
      if(root.isConnected&&dialog.open)mount(root,key,verify);
    }catch{
      if(!root.isConnected||!dialog.open)return;
      status.textContent='問題暫時載不到，仍可操作展品。';
      append('button','重試問題',status).onclick=load;
    }
  }
  root.ontoggle=()=>{
    if(!root.open)return;
    root.ontoggle=null;
    load();
  };
}
const pressMore=document.createElement('button');
pressMore.id='press-more';
pressMore.type='button';
pressMore.hidden=true;
pressMore.textContent='製程與來源';
pressMore.setAttribute('aria-haspopup','dialog');
pressMore.addEventListener('click',()=>{
  if(!state.pressing||dialog.open)return;
  const status=pressReading(state.pressing==='pressed'?1:0);
  showDialog('resource','橋仔頭糖廠｜甘蔗怎麼出汁',pressMore,roomCaption('museum','博物館・製糖工藝廳'));
  append('p',status.status);
  for(const [name,reading] of [['蔗汁',status.juice],['蔗渣',status.fiber]])append('p',name+'　'+reading);
  askExhibit('qiaotou-sugar-press',()=>{
    opener=$('building-use');
    dialog.close();
  });
  const info=append('section','製程說明載入中…');
  info.className='press-note';
  info.setAttribute('aria-live','polite');
  const load=()=>import('./qiaotou/press-notes.js').then(m=>m.mount(info)).catch(()=>{
    if(!info.isConnected)return;
    info.textContent='暫時無法讀取製程說明。';
    append('button','重試',info).onclick=load;
  });
  load();
  appendExperimentSearch('qiaotou-sugar-press','甘蔗怎麼出汁');
});
walkNext.after(pressMore);
const loadLine=optional(()=>import('./power/line-bench.js'),'./power/line-bench.js');
function openLineBench(trigger){
  if(dialog.open||cameraMode)return;
  showDialog('resource','輸電實驗台',trigger,roomCaption('physics',state.inRoom==='physics'?'物理實驗樓':'電力教學站 · 輸電'));
  const root=append('section','正在準備輸電曲線…');
  root.className='line-bench';
  async function load(){
    try{
      const {mount}=await loadLine();
      if(root.isConnected&&dialog.open)mount(root);
    }catch(error){
      if(!root.isConnected||!dialog.open)return;
      root.textContent='暫時載不到曲線。送出相同功率時，提高電壓可降低電流，減少電線發熱。';
      append('button','重試載入',root).onclick=load;
    }
  }
  load();
}
const wallNote=$('lab-wall-note');
const benchNote=$('lab-note');
const notebook={memo:''};
let noteRetries=0;
async function showLabNote(trigger){
  if(!engine||!labSession||dialog.open)return;
  if(firing)stopShots();
  showDialog('resource','實驗白板',trigger,roomCaption('physics','物理實驗樓・量子實驗室'));
  const holder=append('section','正在讀取紀錄牆…');
  holder.className='slit-note';
  async function load(){
    try{
      const sheet=await (noteRetries?import('./lab-note.js?retry='+noteRetries):import('./lab-note.js'));
      if(!holder.isConnected||!dialog.open)return;
      if(!engine){holder.textContent='3D 畫面中斷。可關閉白板，改看平面備援。';return;}
      sheet.mount(holder,labSession,notebook,{
        record(copy){
          const saved=engine.recordSlits(copy);
          if(copy&&cameraMode)syncLedger();
          return saved;
        },
        wall:trigger===wallNote,detector:!!state.elevation,
        apply:key=>{dialog.close();if(engine)selectMode(key);}
      });
      askExhibit('city-double-slit',plate=>{
        holder.querySelector('[data-plate="'+plate+'"]').click();
        return holder.querySelector('[data-apply]');
      });
    }catch{
      noteRetries++;
      if(!holder.isConnected||!dialog.open)return;
      holder.textContent='白板暫時打不開。關閉後仍可操作原來的實驗。';
      append('button','重試',holder).onclick=load;
    }
  }
  await load();
}
wallNote.onclick=()=>showLabNote(wallNote);
benchNote.onclick=()=>showLabNote(benchNote);
const trainSlip=document.createElement('button');
trainSlip.id='rail-ticket';
trainSlip.type='button';
trainSlip.hidden=true;
trainSlip.setAttribute('aria-haspopup','dialog');
campusWay.append(trainSlip);
trainSlip.onclick=()=>openTimetable(trainSlip);
const roundAlt=$('round-alt'),roundQuit=$('round-quit');
roundAlt.onclick=()=>engine?.useRound(true);
roundQuit.onclick=()=>engine?.useRound(false,true);
const mallOrder=$('mall-order');
mallOrder.onclick=()=>engine?.startSale(mallOrder);
let failedNotes=0;
function openTimetable(trigger){
  const ticket=state.trainTicket;
  if(!ticket||state.rail?.aboard||dialog.open||!engine)return;
  showDialog('resource','島內線乘車資訊',trigger,'知識島嶼站');
  const holder=append('section','正在打開乘車資訊…');
  holder.className='rail-note';
  async function load(){
    try{
      const note=await (failedNotes?import('./rail-note.js?retry='+failedNotes):import('./rail-note.js'));
      if(!holder.isConnected||!dialog.open)return;
      note.mount(holder,ticket,{inside:state.stationIndoor,at:state.rail?.at,select:id=>engine.chooseTrain(id)});
    }catch{
      failedNotes++;
      if(!holder.isConnected||!dialog.open)return;
      holder.replaceChildren();
      append('p','車票暫時無法開啟。仍可直接搭車。',holder);
      append('p',ticket.stops.map(s=>s.name).join('  —  '),holder);
      append('button','重試',holder).onclick=load;
    }
  }
  load();
}
// The map and return controls keep their position when flight becomes
// unavailable under a roof. Keep the keyboard order identical.
$('city-map-toggle').after(returnToEntry);
returnToEntry.addEventListener('click',()=>{
  if(state.inRoom){
    // A second press can precede the native close event. Release the
    // hidden reader before asking the walk controller to leave the room.
    finishExhibitClose();
    if(engine?.leaveRoom())canvas.focus({preventScroll:true});
  }else if(!engine?.walkBack(entry))visitPlace(entry);
});
// Only a missing room or an unavailable close-up needs a still. The
// catalogue and standalone exhibition retain their original cover.
const ribbonPoster='city/ribbon-preview.webp';
const guidePhoto=$('ribbon-guide').querySelector('img'),retryPhoto=$('retry-ribbon');
guidePhoto.onerror=()=>{retryPhoto.hidden=false};
guidePhoto.onload=()=>{
  if(document.activeElement===retryPhoto)$('ribbon-guide').firstElementChild.focus({preventScroll:true});
  retryPhoto.hidden=true;
};
if(guidePhoto.complete&&!guidePhoto.naturalWidth)retryPhoto.hidden=false;
retryPhoto.onclick=()=>{guidePhoto.srcset=ribbonPoster+'?retry='+Date.now()+' 640w'};
const roomPoster=room=>room?.image==='ribbon'?ribbonPoster:'city/'+(room?.image||'campus')+'.webp';
const fieldGames=[
  {key:'ski',entry:$('play-ski'),name:'滑雪過旗門',wait:'準備雪道…',retry:'重試滑雪',
    load:optional(()=>import('./play/ski.min.js?v=3'),'./play/ski.min.js')},
  {key:'drone',entry:$('play-drone'),name:'無人機取景',wait:'準備無人機…',retry:'重試航拍',
    load:optional(()=>import('./play/drone.min.js?v=1'),'./play/drone.min.js')}
];
const driveGame=optional(()=>import('./play/drive.min.js?v=1'),'./play/drive.min.js');
const jetButton=$('play-plane'),jetGame=optional(()=>import('./play/landing.min.js?v=2'),'./play/landing.min.js');
const cycleButton=$('ride-cycle'),cycleGame=optional(()=>import('./play/cycle.min.js?v=1'),'./play/cycle.min.js');
const boardButton=$('ride-board'),vaultButton=$('play-vault');
const vaultGame=optional(()=>import('./play/vault.min.js?v=1'),'./play/vault.min.js');
let trackGoal;
const skateGame=optional(()=>import('./play/carve.min.js?v=2'),'./play/carve.min.js');
const onCourt=(s,key)=>key==='basket'?s.sportsAction==='basket':s.railwayDevice===key;
const busyShooting=s=>s.sportsCharging||s.sportsInAir;
const sports={
  basket:{entry:$('play-hoop'),name:'投籃',go:'去投籃',start:'三站投籃',gear:'籃球',tag:'data-at-hoop',
    load:optional(()=>import('./play/hoop.min.js?v=2'),'./play/hoop.min.js')},
  serve:{entry:$('play-court'),name:'桌球',go:'去打桌球',start:'拿拍對打',gear:'球拍',tag:'data-at-table',
    load:optional(()=>import('./play/rally.min.js?v=2'),'./play/rally.min.js')},
  fence:{entry:$('play-fence'),name:'擊劍',go:'去練擊劍',start:'上劍道',gear:'護具',tag:'data-at-piste',
    load:optional(()=>import('./play/fence.min.js?v=2'),'./play/fence.min.js')}
};
let closeCourt;
function syncCourt(s){
  for(const {key,entry,name} of fieldGames){
    entry.hidden=!engine||!s[key]||s.inspection||s.arriving||s.roomUnavailable;
    if(entry.hidden&&!entry.disabled)setText(entry,name);
  }
  jetButton.hidden=!engine||!s.aircraft||s.inspection||s.arriving||s.roomUnavailable;
  jetButton.toggleAttribute('data-at-plane',s.aircraft==='stand');
  if(!jetButton.disabled&&!jetButton.hidden)setText(jetButton,s.aircraft==='stand'?'側風降落':'去開飛機');
  cycleButton.hidden=!engine||!s.cycle||s.inspection||s.roomUnavailable;
  cycleButton.toggleAttribute('data-at-rack',s.cycle==='rack');
  if(!cycleButton.disabled&&!cycleButton.hidden)setText(cycleButton,s.cycle==='rack'?'上車換檔':'去騎腳踏車');
  boardButton.hidden=!engine||!!s.arenaRound||s.arriving||s.inspection||s.roomUnavailable||s.flying||
    s.sports!=='入口外'&&!s.skate;
  boardButton.toggleAttribute('data-at-track',!!s.skate);
  if(!boardButton.disabled&&!boardButton.hidden)setText(boardButton,s.skate?'上板出發':'滑板與跑酷');
  vaultButton.hidden=boardButton.hidden||!s.skate;
  if(!vaultButton.hidden&&!vaultButton.disabled)setText(vaultButton,'跑酷落點');
  if(trackGoal&&s.skate&&!s.guiding&&!boardButton.hidden){
    const target=trackGoal;trackGoal=null;
    requestAnimationFrame(()=>{if(!target.hidden&&!dialog.open)target.focus({preventScroll:true});});
  }else if(!s.sports&&!s.skate&&!s.guiding)trackGoal=null;
  for(const [key,{entry,go,start,tag}] of Object.entries(sports)){
    const here=onCourt(s,key);
    entry.hidden=!engine||!!s.arenaRound||s.skate||!s.sports||s.flying||s.arriving||s.inspection||s.roomUnavailable||
      !here&&s.sports!=='1F · 大廳'&&s.entryGate!=='open'&&(key==='basket'||s.sports!=='入口外');
    if(key==='basket'&&!entry.hasAttribute('aria-busy'))entry.disabled=!!busyShooting(s);
    entry.toggleAttribute(tag,here);
    if(!entry.hidden&&!entry.disabled)setText(entry,here?start:go);
  }
}
async function approachCourt(key='serve'){
  const {entry,name,gear,load}=sports[key];
  if(closeCourt||entry.disabled||!state.sports||state.arriving||state.inspection)return;
  const here=onCourt(state,key);
  entry.setAttribute('aria-busy','true');
  entry.disabled=true;
  setText(entry,here?'準備'+gear+'…':key==='basket'?'找球場…':'找東廳…');
  try{
    if(!here){
      const {courtStop}=await import('./architecture/gym.js');
      if(!state.sports||state.arriving||state.inspection)return;
      canvas.focus({preventScroll:true});
      const restore=()=>{if(!entry.hidden)entry.focus({preventScroll:true});};
      if(!engine.toStation('sports',courtStop(key),()=>requestAnimationFrame(restore),true))
        throw Error(name+'走道暫時無法通行');
      return;
    }
    await startGame(load,entry,key);
  }catch(error){
    console.warn(name+'暫時無法開始',error);
    setText(entry,'重試'+name);
    return;
  }finally{
    entry.removeAttribute('aria-busy');
    entry.disabled=key==='basket'&&!!busyShooting(state);
  }
  syncCourt(state);
}
async function studyOrDrive(key,entry,index){
  if(key!=='studyDrive')return expansion.openAtFixture(key,entry,index);
  if(closeCourt||entry.disabled||entry.hidden||!engine)return;
  entry.disabled=true;setText(entry,'準備水箱車…');
  try{
    await startGame(driveGame,entry);
    if(entry.dataset.equipment===key)setText(entry,'開水箱車');
  }catch(error){
    console.warn('水箱車練習未載入',error);
    if(entry.dataset.equipment===key)setText(entry,'重試開車');
  }finally{entry.disabled=false;}
}
async function startGame(load,entry,key){
  const {play}=await load();
  if(closeCourt||entry.hidden||state.arriving||state.inspection||dialog.open)return;
  const field=fieldGames.find(game=>game.entry===entry);
  const ready=load===driveGame?entry.dataset.equipment==='studyDrive'&&state.railwayDevice==='studyDrive':field?state[field.key]:entry===jetButton?state.aircraft==='stand':
    entry===boardButton||entry===vaultButton?state.skate:entry===cycleButton?state.cycle==='rack':onCourt(state,key)&&!busyShooting(state);
  if(!ready)return;
  closeCourt=play(viewer,engine,()=>{
    closeCourt=null;syncCourt(state);
    if(!entry.hidden)entry.focus({preventScroll:true});
  });
}
for(const {entry,name,wait,retry,load} of fieldGames)entry.addEventListener('click',async()=>{
  if(closeCourt||entry.disabled||entry.hidden||!engine)return;
  entry.disabled=true;setText(entry,wait);
  try{
    await startGame(load,entry);
    setText(entry,name);
  }catch(error){
    console.warn(name+'暫時無法開始',error);
    setText(entry,entry.hidden?name:retry);
  }finally{entry.disabled=false;}
});
async function approachAircraft(){
  if(closeCourt||jetButton.disabled||jetButton.hidden||!engine)return;
  const focus=()=>requestAnimationFrame(()=>{
    if(!jetButton.hidden&&!dialog.open&&state.aircraft==='stand')jetButton.focus({preventScroll:true});
  });
  if(state.aircraft!=='stand'){
    canvas.focus({preventScroll:true});
    if(!engine.walkToAircraft(focus))setText(jetButton,'靠近走道再試');
    return;
  }
  jetButton.disabled=true;setText(jetButton,'準備跑道…');
  try{await startGame(jetGame,jetButton);}
  catch(error){
    console.warn('飛行練習暫時無法開始',error);
    setText(jetButton,'重試飛行');return;
  }finally{jetButton.disabled=false;}
  syncCourt(state);
}
jetButton.addEventListener('click',approachAircraft);
async function approachCycle(){
  if(closeCourt||cycleButton.hidden||cycleButton.disabled||!engine)return;
  if(state.cycle==='pier'){engine.walkToCycle();return;}
  cycleButton.disabled=true;setText(cycleButton,'準備腳踏車…');
  try{await startGame(cycleGame,cycleButton);}
  catch(error){
    console.warn('腳踏車暫時無法開始',error);
    setText(cycleButton,'重試腳踏車');return;
  }finally{cycleButton.disabled=false;}
  syncCourt(state);
}
cycleButton.addEventListener('click',approachCycle);
async function approachSkate(goal){
  if(closeCourt||boardButton.hidden||boardButton.disabled||vaultButton.disabled||!engine)return;
  const vault=goal==='sport-vault';
  const button=vault?vaultButton:boardButton;
  if(!state.skate){
    trackGoal=goal?button:null;engine.walkToSkate();return;
  }
  const gear=vault?'跑酷軟墊':'滑板';
  button.disabled=true;setText(button,'準備'+gear+'…');
  try{await startGame(vault?vaultGame:skateGame,button);}
  catch(error){
    console.warn(gear+'暫時無法開始',error);
    setText(button,vault?'重試跑酷':'重試滑板');return;
  }finally{button.disabled=false;}
  syncCourt(state);
}
boardButton.addEventListener('click',()=>approachSkate());
vaultButton.addEventListener('click',()=>approachSkate('sport-vault'));
for(const [key,{entry}] of Object.entries(sports))entry.addEventListener('click',()=>approachCourt(key));
const loadSlits=optional(()=>import('./slit-lesson.js'),'./slit-lesson.js');
let slitTools,slitLoading=false;
function syncPlates(){
  const rack=state.atRack&&!cameraMode&&!recall&&!state.guiding&&!state.arriving&&!expansion.active;
  slitTools?.rack(rack&&labSession?.mode);
}
function prepareSlits(){
  if(slitTools||slitLoading)return;
  slitLoading=true;
  loadSlits().then(({mountSlits})=>{
    slitTools=mountSlits(campusWay,labLegend,operateLab);
    syncPlates();
    if(labSession&&!paired)syncLedger();
  }).catch(()=>{
    // The original controls and detector still work. Retry on the next
    // equipment action, never on every walking frame.
    if(cameraMode==='detector')setText(labLive,'圖表暫時無法載入。重新開啟比較可重試。');
  }).finally(()=>slitLoading=false);
}
function showState(next){
  syncCourt(next);
  if(next.publicRest==='inside'&&state.publicRest!=='inside')window.dispatchEvent(new Event('island-rest'));
  // In compact layouts a portal replaces the short overview with a
  // taller walking frame. Bring the controls into view on entry only.
  const departing=(next.path&&!state.path)||
    (state.mode==='overview'&&next.mode==='walk'&&interacted);
  const inLab=next.inRoom===recallSeal.place;
  const newStop=next.inRoom!==state.inRoom||state.roomUnavailable||next.atRack&&!state.atRack;
  state=next;
  if(next.near!=='museum'||next.guiding)openingWork=null;
  if(next.guiding||engine&&!atPuppet(next)&&!next.roomUnavailable)openingShadow=null;
  if(inLab&&newStop&&!next.roomUnavailable)prepareSlits();
  for(const entry of mazeEntries)entry.disabled=!engine||focused||!!cameraMode||
    !!next.rail?.aboard||!!next.shuttle?.aboard;
  if(recall&&(!inLab||!engine||next.roomUnavailable))endRecall();
  recallLaunch.hidden=!inLab||focused||!engine||!!cameraMode||expansion.active||
    next.arriving||next.roomUnavailable||!!next.guiding&&!recall;
  if(recall)recall.sync(next);
  const intro=display.simple&&inLab&&next.near&&!next.guiding&&!next.arriving&&!next.roomUnavailable&&!cameraMode;
  viewer.classList.toggle('slit-intro',!!intro);
  const touring=next.inRoom==='museum'||next.inRoom==='art-gallery'||inLab;
  viewer.classList.toggle('museum-tour',touring);
  viewer.classList.toggle('at-sculpture',next.inRoom==='museum'&&next.galleryId==='sculpture');
  if(whenReady&&!next.arriving){const fn=whenReady;whenReady=null;queueMicrotask(()=>fn(state));}
  if(next.mode==='walk'&&(next.power||next.inRoom==='physics'||next.inRoom==='museum'||next.door))startTrail();
  // Reuse the first-load queue for a direct link or an early click at the
  // door. Leaving the room cancels it, even if the import settles later.
  if(queuedPhysics&&!booting&&(!inLab||!next.arriving)){
    queuedPhysics=false;
    if(inLab&&next.near==='physics')queueMicrotask(()=>{
      if(!cameraMode&&!dialog.open&&state.near==='physics'&&state.inRoom==='physics')openExhibit('physics');
    });
  }
  // A direct experiment link can start before the lab's lazy shell arrives.
  // Hand the reader the same article fallback if that separate request fails.
  if(next.roomUnavailable&&next.inRoom==='physics'&&cameraMode){
    exitLab(false);openDialog('physics');return;
  }
  const rail=next.rail, roadRide=next.shuttle, aboard=rail?.aboard||roadRide?.aboard;
  const ticket=next.trainTicket;
  const alert=ticket?.issued&&!ticket.complete&&rail?.phase==='boarded'&&rail.at===ticket.origin.id&&rail.to!==ticket.choice.id;
  const railNote=alert?'列車往'+stationName(rail.to)+'，票面往'+ticket.choice.name+'。可先改方向。'
    :rail?.phase==='platform'?'已到月台。按「候車」，等列車進站。'
    :rail?.phase==='riding'?'列車行駛中，下一站：'+stationName(rail.to)
    :rail?.phase==='waiting'?'列車正在進站，請在月台等候。'
    :rail?.phase==='elsewhere'?'列車正在前往另一站。'
    :rail?.phase==='arrived'?'已到'+stationName(rail.at)+'。按「下車」回到月台。'
    :rail?.phase==='boarded'?'拖曳或用方向鍵環視。按「發車」前往'+stationName(rail.to)+'。'
    :next.metroExit&&rail?.phase==='ready'?'已下車，跟著出口箭頭走。'
    :rail?.phase==='ready'?(rail.island?'往'+stationName(rail.to)+'，可上車。':'列車停靠，可上車。')
    :next.mode==='walk'&&next.district==='metro-campus'&&!next.flying&&!next.campusWay&&$('building-visit').hidden?'經藍色校門回校園，再沿廣場步道走到物理實驗樓。':'';
  busView.hidden=!roadRide?.aboard;
  setText(busView,roadRide?.interior?'看車外':'到車內');
  const rideAction=rail?.action||roadRide?.action, transitNote=railNote||(roadRide?shuttleNote(roadRide):'');
  railButton.hidden=!rideAction||!!cameraMode;
  const busName=id=>shuttleStops.find(s=>s.id===id)?.name;
  directionButton.hidden=(!next.connection&&!rail?.alternate&&!roadRide?.alternate)||!!cameraMode;
  if(roadRide?.phase==='ready'){
    railButton.dataset.to='往'+busName(roadRide.to);
    railButton.setAttribute('aria-description',railButton.dataset.to);
  }else{
    delete railButton.dataset.to;
    railButton.removeAttribute('aria-description');
  }
  setText(directionButton,next.connection?(next.selectedWalk?'切回原路線':next.connection.replace(/^步行[到轉回]/,'改往')):roadRide?.alternate?'搭往'+busName(roadRide.alternate):rail?.alternate?'改往'+stationName(rail.alternate):'');
  setText(railButton,rideAction||'');
  setText($('rail-copy'),transitNote);
  stopCast.hidden=!!(aboard||cameraMode||!engine||next.flying||
    !(rail||roadRide||ticket||next.stationIndoor||next.subway||next.busStop>=0));
  cast?.syncRide(next,strip,stopName);
  railLive.hidden=!transitNote;
  railControls.hidden=railButton.hidden&&railLive.hidden&&directionButton.hidden;
  const room=rooms[state.hall],overview=state.mode==='overview';
  aerial.hidden=focused||!engine||!!aboard||!!cameraMode||!!next.arriving||!!expansion.active;
  if(!aerial.hasAttribute('aria-busy'))aerial.textContent=overview?'鳥瞰':'回廣場鳥瞰';
  // The market shares an observation source with the clothing shop, but
  // owns its map entry. Use the arrival, never the URL or a passing vehicle.
  const atMarket=isMarketLocation(next);
  const here=room?next.hall:atMarket?'market':atRainWing(next.power)?rainAddress.id:next.district;
  if(!(booting&&next.mode==='still')&&!next.flying&&!aboard&&!next.arriving&&!next.roomUnavailable){
    markVisit?.(overview?(interacted?'plaza':null):here);
  }
  if(overview)entry='walk';
  else if(!next.flying&&!aboard&&placeIds.has(here))entry=here;
  // The shared café corridor returns to the main arcade entrance, not
  // to the last store. Name the destination before the visitor leaves.
  const mallExit=next.indoors==='mall-passage'&&entry==='shopping-centre';
  setText(returnToEntry,next.inRoom?'出館':entry==='hospital'&&next.indoorArea?'走回醫院正門':mallExit?'回商場正門':'回到入口');
  returnToEntry.hidden=!!next.door||focused||overview||!engine||!!aboard||!!cameraMode||expansion.active;
  const flatGym=next.hall==='sports'&&!overview&&!cameraMode&&(!engine||next.roomUnavailable);
  const gymGuide=!focused&&!overview&&!cameraMode&&!expansion.active&&!next.changing&&(flatGym||!!next.sports);
  expansion.sync(gymGuide?{...state,district:'',gymGuide,flatGym}:state,!!cameraMode);
  biaLook.hidden=!engine||!!cameraMode||next.arriving||!!next.sportsAction||!next.sports?.includes('健身房');
  const previousWay=!cameraMode&&!expansion.active?(plazaParallaxNote(next.parallax)||marketNote(next.market)||courtNote(next.court)||plazaDirection(next)||campusWayNote(next.campusWay)||forecourtRestNote(next.publicRest)||centerWayNote(next.centerWay)) : '';
  // Reserve the final two-line note and header as soon as a destination
  // is chosen. A slow room import must not move the camera under a finger.
  const waiting=(booting&&next.mode==='still'&&(siteFor.has(here)||atRainWing(next.power)))||(next.arriving&&!next.guiding);
  const guided=(!next.inRoom||touring)&&!overview&&!next.flying&&!aboard&&!cameraMode&&!expansion.active&&
    (waiting||next.roomUnavailable||!$('building-visit').hidden);
  const twoThumbs=viewer.hasAttribute('data-thumb');
  // A choice can temporarily replace F. Retain the walking header until
  // the round ends so its line count cannot move the embedded viewport.
  if(lead)setText(lead,!engine&&!booting?'圖文備援｜3D 未載入。點選場館或開啟地圖直達，再點展項操作。'
    :twoThumbs?'左手推搖桿移動，右手滑動轉向。':(guided||next.arenaRound)?walkLead:originalLead);
  const learned=!cameraMode&&!expansion.active&&next.arrival;
  const path=guided&&next.path;
  const gateHint=next.connection&&next.gate===1&&!next.guiding?
    '選「改往學校」，再走地面步道。':'';
  const inGallery=touring&&!inLab&&!focused&&!cameraMode&&!expansion.active&&!next.roomUnavailable;
  const museum=inGallery&&next.inRoom==='museum',art=inGallery&&!museum;
  const atPorch=museum&&next.museumShadow==='porch';
  // Mount both lines with the doorway so an uncached room doesn't shift the directory.
  const entrance=!inGallery?'':next.arriving?'正在準備'+(next.roomArea||'雕塑展廳')+'。'
    :art?(next.near?'順著銅線找舞台兩側的拱門。':'跟著地面銅線繞回舞台。')
    :next.near?'眼前是《迴帶》。':next.galleryHint||'沿銅線前往後方的螺旋坡道。';
  const localWork=display.simple&&museum&&!next.guiding&&!next.arriving&&
    (next.near||!$('building-use').hidden);
  viewer.classList.toggle('gallery-focus',!!localWork);
  const pressResult=museum&&next.pressing==='pressed'?pressReading(1).status:'';
  const slip=ticket&&!next.guiding&&!aboard&&!next.roomUnavailable&&!cameraMode&&!expansion.active;
  const device=next.railwayDevice;
  const check=slip&&ticket.arrived&&rail?.at===ticket.arrived.id?
    ticket.complete?'票面和下車站相同。':'下車站與票面不同，可搭回大廳月台。':'';
  const wayNote=next.inspection||check||(!cameraMode&&!next.guiding&&next.labFeedback)||(art&&next.artFeedback)||pressResult||learned||(!cameraMode&&!expansion.active&&(device==='startRound'&&next.verge?.id==='water-tower'?'靜水壓示意。留意指針和藍色水柱。':next.verge?.note))||gateHint||((!cameraMode&&!expansion.active&&(readingNote(next.readingNook)||fireLookoutNote(next.fireLookout)||museumShadowNote(next.museumShadow)))||previousWay);
  readingDock.hidden=!engine||!!cameraMode||expansion.active||next.readingNook!=='read';
  campusWay.classList.toggle('market-note',!!(next.market||next.court));
  // A walk in progress owns the strip even when it passes another route.
  const entryPrompt=display.simple&&guided&&!waiting&&!next.roomUnavailable&&!next.guiding&&!learned&&
    !next.inspection&&!next.near&&(
      expansion.guideHint()||
      (next.power==='sideDoor'&&'沿箭頭走進西門，或直接點門口。')||
      (next.power==='gallery'&&!$('building-use').hidden&&$('building-use').dataset.equipment==='startRain'&&
        '選「'+$('building-use').textContent+'」，或先看兩側的模型。')||
      (atPorch&&wayNote)||(museum&&next.insideFront&&!measured(actions.museum)&&'往前走近《迴帶》，就能觀察它的邊。')||
      (next.skate&&'選滑板過門或跑酷落點。')||entryPrompts[next.entrance]||
    (next.sports==='入口外'&&!wayNote?'從正門進去，到服務臺取號。':''));
  viewer.classList.toggle('entry-prompt',!!entryPrompt);
  const crossing=next.fireCrossing&&!guided&&!cameraMode&&!expansion.active;
  const order=engine&&!cameraMode&&!expansion.active&&!path&&!next.selectedWalk&&next.sale;
  mallOrder.hidden=!order?.label;
  if(!mallOrder.hidden)setText(mallOrder,order.label);
  const patrol=engine&&!cameraMode&&!expansion.active&&!path&&!next.inspection&&next.arenaRound;
  roundAlt.hidden=!patrol?.alt;
  if(!roundAlt.hidden)setText(roundAlt,patrol.alt);
  roundQuit.hidden=!patrol?.note||patrol.done||patrol.quit===false;
  const gateNote=engine&&!cameraMode&&!expansion.active&&!next.inspection&&
    ({card:'閘門關著，先到左邊服務臺領卡再回來刷。',swipe:'閘門關著，按「刷卡進場」等燈變綠再走。'})[next.entryGate];
  const flatLab=inLab&&next.roomUnavailable&&next.near==='physics';
  const recovery=flatLab?'可先讀圖解，或按「原地重試」。'
    :touring?'可按「原地重試」，或先回廣場。':'可先按「觀察」閱讀，或按「原地重試」。';
  const cue=path?path.label:next.pausedWalk?(touchGuide?'已停步，點「下一步」繼續。':'已停步，按 F 繼續。'):next.selectedWalk?(touchGuide?'點「下一步」出發，再點一次停下。':'按 F 出發，再按一次停下。'):patrol?.note?patrol.note:gateNote?gateNote:order?.note?order.note:next.clinicalEntry?(entryPrompt||'門診和衛教走正門，急診在左側。'):entryPrompt||(next.door?'你在'+rooms[next.door].name+'門外，身後是中央廣場。':'')||wayNote||entrance||(guided?(next.roomUnavailable?recovery:
    waiting?'正在準備導覽，載入後可以跟著走。':next.guiding?'沿著走道前進，隨時可以停下來。':
    twoThumbs?'左手推搖桿，右側滑動轉向。按「下一步」跟著走。':
    touchGuide?'按「下一步」跟著走，也能用箭頭自由探索。':'按 F 跟著走，也能用方向鍵自由探索。'):
    crossing?(next.fireCrossing==='civic'?'沿街可走到警察局或消防局。':'沿街可走到消防局或購物中心。'):'');
  campusWay.classList.toggle('guided',!!(guided||learned||crossing));
  campusWay.classList.toggle('arrived',!!learned);
  // Give the station, gate and museum a visible next action alongside
  // the observation. The live region stays quiet as the percentage changes.
  const completedRoom=next.door||next.inRoom;
  const leaving=actions[completedRoom]&&measured(actions[completedRoom]);
  const remaining=leaving&&firstPending();
  const suggestion=next.pausedWalk||next.selectedWalk?'':next.atRack&&!next.guiding&&!cameraMode&&!recall?'點板去發射。':order||!cue||atPorch||path||cameraMode||expansion.active||next.inspection||next.flying||next.labWall&&next.labFeedback?''
    :next.roomUnavailable?''
    :inLab&&!next.arriving?(next.near?'操作雙縫，或到左邊換狹縫板。':!$('building-use').hidden?'按「'+$('building-use').textContent+'」。':'按「出館」回到門口。')
    :art?(next.near?'按「試皮影」調整影偶距離。':next.arriving?'':!$('building-use').hidden?'按「'+$('building-use').textContent+'」。':'按「出館」回到門口。')
    :museum&&next.museumShadow==='theatre'?'選「試皮影」移動影偶。'
    :leaving&&freeWalk()&&nextInPlaza()?(next.inRoom?'按「出館」回到門口。':'在地圖選「續走主線」可接著走。')
    :leaving?remaining?(next.inRoom?'按「出館」，':'')+'跟著小地圖去'+remaining[1]+'。':routeChoice()?.status().next?'從地圖打開行程，前往下一項。':routeChoice()?'自選行程已完成，可以回廣場。':'新手三站已完成，可以回廣場。'
    :next.door?'往前走，或按「進入'+rooms[next.door].name+'」。'
    :museum?(!next.near?'按「出館」回到門口。':next.arriving?'可以先按「近看《迴帶》」。':'按「近看《迴帶》」觀察細節。')
    :slip&&device==='isleTicket'?(ticket.issued?'已取票，往':'預選')+ticket.choice.name+'。'
    :slip&&device==='isleOffice'&&ticket.queried?'搭車前可查路線、選目的地。'
    :slip&&device==='isleGate0'&&ticket.issued?(ticket.checked?'已驗票，往'+ticket.choice.name+'。':'對準讀票區刷票。')
    :slip&&device==='isleBoard'?'可查方向和本次搭車進度。'
    :rail&&!aboard?railNote
    :next.gate===2?'沿樓梯下到 B1 月台。'
    :gateHint?(learned?gateHint:'搭捷運先過藍色校門，再下樓。')
    :next.metroExit?'跟著出口箭頭上樓。'
    :next.subway==='B1'?'沿青綠色標記走到候車區。'
    :next.subway==='樓梯'?'往下到 B1，往上回街道。':'';
  setText($('walking-cue'),intro&&labSession?.mode==='double'&&!labSession.experiments.double.hits.length?'讓電子一顆顆通過雙縫，最後會排成什麼圖案？':cue);
  const placard=museum&&next.pressing&&!next.guiding;
  pressMore.hidden=!placard;
  wallNote.hidden=!next.labWall||next.guiding||!!cameraMode||expansion.active;
  setText(walkNext,placard?'':suggestion);
  walkNext.hidden=!!placard||!suggestion||!!intro||!!localWork||!!entryPrompt;
  walkMeter.hidden=!path||display.simple;
  if(path){
    if(walkProgress.value!==path.percent)walkProgress.value=path.percent;
    setText(walkPercent,path.percent+'%');
  }
  trainSlip.hidden=!slip||!cue;
  if(!trainSlip.hidden)setText(trainSlip,ticket.issued?'車票':'查路線');
  campusWay.hidden=!cue;
  syncPlates();
  if(departing)requestAnimationFrame(fitWalk);
  viewer.classList.toggle('walking',!overview);
  viewer.classList.toggle('lab-active',!!cameraMode);
  $('scene-tools').hidden=!!cameraMode||expansion.active;locationLabel.parentElement.hidden=!!cameraMode||expansion.active;
  markers.hidden=!overview;walkButton.hidden=focused||!engine||!overview;pad.hidden=focused||!engine||aboard||overview||!!cameraMode||expansion.active;plaza.hidden=focused||overview||!!aboard;
  flightToggle.hidden=focused||!engine||!!cameraMode||expansion.active||(!next.flying&&next.canTakeOff===false);
  flightControls.hidden=flightToggle.hidden||!next.flying;
  flightToggle.setAttribute('aria-pressed',String(!!next.flying));
  flightToggle.disabled=!!next.holdOverPost;
  setText(flightToggle,next.flying?'降落':'飛行');
  const porch=shadowReady();
  const gymAction=flatGym||next.sportsAction&&!cameraMode;
  nearButton.hidden=queuedPhysics||(!state.near&&!next.door&&!porch&&!gymAction)||!!cameraMode||!!(touring&&next.guiding);
  nearButton.disabled=queuedPhysics;
  if(flatGym||next.sportsAction==='bia')nearButton.setAttribute('aria-haspopup','dialog');else nearButton.removeAttribute('aria-haspopup');
  if(next.door)setText(nearButton,'進入'+rooms[next.door].name);
  else if(flatGym)setText(nearButton,'圖文備援 · 試測身體組成');
  else if(gymAction)setText(nearButton,next.sportsAction==='bia'?'試測身體組成':next.sportsAction==='basket'?(next.sportsCharging?'放開出手':'按住投籃'):next.sportsAction.includes('Entry')?'下水':'上岸');
  else if(openingShadow)setText(nearButton,'準備影偶…');
  else if(porch)setText(nearButton,'試皮影');
  else if(state.near)setText(nearButton,flatLab?'開啟雙縫備援':rooms[state.near].action);
  walking.sync(next);
  const civicInside=civicRoomById.get(next.civicRoom);
  const bay=next.fireZone==='車庫';
  const clinicArea=next.district==='hospital'?next.indoorArea:'';
  const atShelves=next.district==='library'&&(next.readingNook==='shelves'||next.readingNook==='read');
  const locationName=overview?'中央廣場':next.changing?next.changing:next.door?rooms[next.door].name+'・門口外':next.cycle==='rack'?'客運棧橋・自行車架':next.skate?'體育館・滑板練習道':next.sports?'體育館・'+next.sports:atPorch?porchLabel:room?room.name+'・'+(next.roomArea||room.room):next.stationIndoor?'知識島嶼站・候車大廳':clinicArea?'教學醫院・'+clinicArea:campRoomCopy[next.campIndoor]?campRoomCopy[next.campIndoor].label:civicInside?(expansion.place?.name||'市政街')+'・'+(next.fireZone||next.civicZone||civicInside.name):next.liftStop?'商場・電梯':next.indoors==='mall-passage'?'商場共用走廊':next.indoors==='cinema-booth'?'電影院・放映室':next.indoors==='mall-balcony'?'商場・二樓迴廊':next.indoors==='cinema-east'?'二樓電影院・2 廳':next.indoors==='cinema-upper'?'二樓電影院':next.indoors==='cinema-stairs'?'商場樓梯':next.mode==='still'&&next.district==='cinema'?'電影院・2樓':next.power==='sideDoor'?rainAddress.name+'・西門外':next.power==='roofGarden'?rainAddress.name+'・試雨步道':next.power==='gallery'?'電力教學站・'+rainAddress.name:next.power==='observation'?'電力教學站・觀察區':next.power==='hall'?'電力教學站・室內':next.waferArea?'晶圓學習館・'+next.waferArea:next.wafer==='observation'?'晶圓學習館・對準與曝光':next.wafer==='hall'?'晶圓學習館・教學流水線':next.pier==='service'?'客運棧橋・公共等候棚':next.pier==='lookout'?'客運棧橋・觀海點':next.pier==='ramp'?'客運棧橋・岸側坡道':atShelves?'圖書館・戶外閱覽角':next.indoorArea?(expansion.place?.name||'航空交通區')+'・'+next.indoorArea:next.aviation==='landside'?'航空交通區・公共等候室':next.aviation==='waiting'?'航空交通區・等候點':next.aviation==='door'?'航空交通區・航廈外門':next.court==='observe'?'市場後小院':atMarket?'鄰里市場':next.publicRest==='inside'?'站前休息區':next.verge?.name||expansion.place?.name||(next.shoreRoute?'港灣步道':'城市步道');
  const locationDetail=next.holdOverPost?'飛行中・移至空地':next.flying?'飛行中':next.subway==='B1'?'地下月台 B1':next.subway||next.ocean;
  const stationLocation=next.district==='island-station'&&!next.flying?'知識島嶼站・'+(next.indoorArea||next.stationZone||'站前廣場'):'';
  const arrivedAt=roadRide?.aboard?'教學接駁・'+(shuttleStops.find(s=>s.id===roadRide.to)?.name||''):aboard?(rail.island?'島內線・':'捷運・')+stationName(rail.at):next.busStop>=0?(next.publicRest==='inside'?'站前休息區':'教學接駁・'+shuttleStops[next.busStop].name):(!next.sports&&stationLocation)||(locationDetail?locationName+'・'+locationDetail:locationName);
  setText(locationLabel,viewer.hasAttribute('data-glide')?'前往'+arrivedAt.split('・')[0]:arrivedAt);
  const touch=matchMedia('(pointer:coarse)').matches;
  canvas.setAttribute('aria-label',next.inspection?'建築觀察。用方向鍵或拖曳轉動視角，按 E 切換屋頂，Esc 回原處。':roadRide?.aboard?'教學接駁，可用 V 切換視角，拖曳或方向鍵環視':rail?.aboard?(rail.island?'島內線':'捷運')+'車廂，可拖曳或用方向鍵環視':cameraMode?'雙縫實驗 3D 裝置':'園區 3D 視野，可用方向鍵移動、拖曳轉向');
  if(focused&&!cameraMode)canvas.setAttribute('aria-label',focusedTitles[initialExhibit]+' 3D 場景');
  if(cameraMode)canvas.setAttribute('aria-describedby','lab-caption');else canvas.setAttribute('aria-describedby',cue?'view-help campus-wayfinding':'view-help');
  setText(help,twoThumbs&&!overview&&!cameraMode&&!aboard&&!expansion.active?
    (next.flying?'搖桿移動，右側滑動轉向，用升高與降低調整高度。':'左手搖桿移動，右側滑動轉向。點右下的動作鍵進入或互動。'):
    next.flying?'空白鍵升高，Shift 降低，連按兩下空白鍵降落。連按兩下前進並按住可加速。':overview?(engine?'從地圖選地點，或連按兩下空白鍵起飛。':'從島嶼地圖選地方。'):engine
    ? (next.cycle==='rack'?'上車比較兩個檔位，或照原路線參觀棧橋。':next.skate?'選滑板過門或跑酷落點。':next.sports==='入口外'&&display.simple?'從正門進去，到服務臺取號。':next.sports==='入口外'?'由正前方進館。進門面向中央樓梯時：左繞到健身房與身體組成分析儀，沿樓梯兩側到籃球場，右繞經更衣區到泳池。要回街道，走原門。':next.sports?.includes('健身房')?'進門正前方的淺色「身體組成分析儀」。找不到時點「看向分析儀」。':next.sports?'一樓路線（以進門面向中央樓梯為準）：左側健身房與分析儀、樓梯兩側往籃球場、右側經更衣區往泳池；直上樓梯是二樓跑道。球場可按住 E 投籃，泳池梯按 E 下水或上岸。':next.stationIndoor?'候車大廳為教學示意，非歷史室內復原。看候車座椅與服務櫃檯如何讓中央通道保持暢通；從原拱門回站前。':campRoomCopy[next.campIndoor]?campRoomCopy[next.campIndoor].help:bay?'沿車側看器材艙。車頭前方通往街道，側邊可回值勤室。':next.fireZone==='防災教育室'?'沿連橋回訓練塔，從原梯下樓。':next.fireZone&&next.fireZone!=='值勤室'?'沿地面標線回車庫或值勤室。二樓由訓練塔下樓。':civicInside?roomCopy[next.civicRoom]:next.indoors==='cinema-booth'?'從放映機旁的小門回到二樓，旁邊是影廳入口。':next.indoors==='mall-balcony'?'沿迴廊的銅色線可到電梯或影廳。':next.indoors==='cinema-upper'?mallDirections.upper
      :next.indoors==='cinema-stairs'?mallDirections.steps
      :next.indoors==='cinema'?mallDirections.passage
      :next.indoors==='mall-passage'?mallDirections.passage
      :next.indoors?'後方門框接共用走廊，原門可回街。用方向鍵移動，也可拖曳環視。'
      :clinicArea==='花園'?'沿金黃線回醫院北門。橫向步道通往圖書館和體育館。'
      :clinicArea==='衛教大廳'?(siteFor.get('hospital').gallery?'左邊報到，右邊候診。沿青綠線直走到衛教操作區。金黃線回正門。':'大廳中央是人體展示。沿金黃線走回正門。')
      :clinicArea==='衛教操作區'?'靠近桌面，面向模型按互動。金黃線回大廳，青綠線通往花園。'
      :clinicArea?'循房間色帶回西翼走道，往東接衛教大廳。'
      :next.district==='hospital'?'沿青綠標線直走，穿過正門進衛教大廳。'
      :next.metroExit?'沿出口指標走回地面。'
      :next.district?.startsWith('metro-')&&!rail?(next.subway==='B1'?'青綠色地標是候車區，沿出口指標上樓回街道。':'沿樓梯往下走到 B1 月台，或跟著下一步進站。')
      :next.power==='sideDoor'?'走進西門，先選「準備試雨」，再按「上屋頂試雨」。'
      :next.power==='gallery'?'東門上屋頂試雨，西門回城市步道。'
      :next.power==='roofGarden'?'沿木棧道上坡，分水閥和花園在坡腳。'
      :next.waferArea&&next.waferArea===siteFor.get('wafer-hall').extension?.flags?'沿著色帶回休息廊，再從原門回晶圓廠。'
      :next.waferArea==='更衣室'?'穿上無塵衣，再到風淋室。黃色通道可以自由參觀。'
      :next.waferArea==='風淋室'?'側牆噴嘴吹落微粒。內門開啟後進入產線。'
      :next.waferArea==='良率監控室'?'先在牆邊檢查良率，再到交接臺回想合格顆數。'
      :next.wafer==='hall'||next.wafer==='observation'?'走近地面編號操作設備，完成後循原門回街道。'
      :next.verge?.id==='urgent-turn'?'沿斑馬紋走到紅棚。藍線留給救護車。'
      :next.verge?.note?next.verge.note
      :next.verge?'沿綠邊走西口、橘邊走東口，兩側都能繞回廣場。'
      :next.shoreRoute?'沿青綠標線走到客運棧橋；循金黃標線可走回市中心站街側。'
      :expansion.place?.observations?.length?'點眼前的生物或開啟觀察選單。用箭頭移動，連按兩下空白鍵起飛。'
      :touch?'拖曳轉向，長按箭頭移動。連按兩下前進並按住可衝刺。':'方向鍵走動與轉向，A、D 可側移。連按兩下 W 或 ↑ 並按住可衝刺。')
    :'圖像導覽・點展項可在原處操作與閱讀。');
  if(engine&&next.inRoom&&next.roomUnavailable){
    poster.src=roomPoster(room);poster.alt=room.alt;
    poster.hidden=false;canvas.hidden=true;
  }
  if(!engine){
    if(initialExhibit==='studySolar'&&!interacted){
      markers.hidden=true;
      setText(locationLabel,'太陽系模型載入中…');
      return;
    }
    const visual=atRainWing(next.power)?{src:'city/green-roof.svg',alt:rainAddress.summary}:expansion.fallback;
    poster.classList.toggle('station-poster',flatGym||next.district==='school'||next.district==='library'||next.district==='hospital'||next.district?.startsWith('island-')||next.district?.startsWith('shuttle-')||next.district?.startsWith('metro-')||next.district==='aviation-terminal'||next.district==='passenger-pier'||next.district==='wafer-hall'||next.district==='power-hall');
    poster.src=flatGym?'city/gym.svg':visual?.src||roomPoster(room);
    poster.alt=visual?.alt||(room?room.alt:'中央廣場由左至右是物理實驗樓、美術館和博物館。');
  }
}
// Build the URL allowlist from the complete map, not unrelated exhibit IDs.
const placeIds=new Set(Array.from(document.querySelectorAll('#city-map-content [data-place-id]'),button=>button.dataset.placeId));
let markVisit=focused?null:firstRoute(document.querySelector('.city-title'),visitPlace,$('island-stops'));
decorateMap();
function readPlace(){
  const key=new URL(location.href).searchParams.get('place');
  const id=key==='physics-lab'?'physics':key;
  return placeIds.has(id)?id:null;
}
let previousSearch=location.search;
let previousEntry=history.state;
function visitPlace(id,fromDirectory=false,mapOpener=null){
  if(!go(id,fromDirectory)||!placeIds.has(id)||focused||readPlace()===id)return;
  const url=expansion.guideAddress(id)??new URL(location.pathname,location.origin);
  url.searchParams.set('place',id==='physics'?'physics-lab':id);
  const cityStep=(history.state?.cityStep??0)+1;
  history.pushState({cityPlace:id,cityStep,mapOpener},'',url);
  previousEntry=history.state;
  previousSearch=location.search;
  expansion.syncGuide();
}
window.addEventListener('popstate',()=>{
  if(focused||previousSearch===location.search)return;
  previousSearch=location.search;
  expansion.syncGuide();
  const id=readPlace();
  if(!id&&location.search){location.reload();return;}
  if(dialog.open)dialog.close();
  // Restore the exact map button only when undoing that one map visit.
  const opener=previousEntry?.cityStep===(history.state?.cityStep??0)+1?previousEntry.mapOpener:null;
  previousEntry=history.state;
  if(!go(id||'plaza')){location.reload();return;}
  if(opener==='city-map-featured'||opener==='city-map-toggle'){
    const button=$(opener);
    if(button&&!button.hidden){
      button.focus({preventScroll:true});
      requestAnimationFrame(()=>{
        if(document.activeElement===button)button.scrollIntoView({block:'nearest',behavior:'instant'});
      });
    }
  }
});
function go(id,fromDirectory=false){
  closeCourt?.(true);
  if(state.rail?.aboard||state.shuttle?.aboard)return;
  exitOverlook?.();
  whenReady=openingWork=openingShadow=null;interacted=true;queuedPhysics=false;
  expansion.closeMenu?.();
  expansion.leave();
  if(cameraMode)exitLab(false);
  if(id==='walk')startTrail();
  if(engine)engine.go(id,!booting);
  else showState(id==='plaza'?{mode:'overview',hall:'plaza',near:null}:rooms[id]
    ?{mode:'still',hall:id,near:id}:id==='market'?{mode:'still',hall:'plaza',near:null,district:'clothing-shop',market:'entry'}
    :id===rainAddress.id?{mode:'still',hall:'plaza',near:null,district:'power-hall',power:'sideDoor'}
    :{mode:'still',hall:'plaza',near:null,district:id});
  if(fromDirectory)fitWalk();
  const target=state.near||shadowReady()?nearButton:state.mode==='overview'?markers.querySelector('button'):engine?canvas:expansion.place?.kind==='urban'?$('city-place-action'):$('location');
  target.focus({preventScroll:true});
  return true;
}
document.querySelectorAll('[data-go]').forEach(control=>control.addEventListener('click',e=>{e.preventDefault();visitPlace(control.dataset.go,control.matches('.hall-card,.island-express a'));}));
// Touch browsers can omit click just after a pan. Use the same hit test
// at pointerup for the west entrance, solar desk and slit rack. Never advance
// again on the compatibility click from this tap.
let touchPicked=false;
let benchTap;
canvas.addEventListener('pointerdown',e=>{
  touchPicked=false;
  benchTap=cameraMode&&e.isPrimary&&e.button===0?[e.clientX,e.clientY]:null;
});
const canTouchScene=()=>!cameraMode&&!expansion.active&&!state.inspection&&
  !recall&&$('city-map').hidden&&$('city-place-controls').hidden;
// A tap on the real equipment takes exactly the same path as the visible
// controls. A tap can never choose a prediction, fill missing data or issue a stamp.
function touchInstrument(event){
  if(!engine||!cameraMode||paired||dialog.open||!readDock.hidden||!forecast.hidden)return false;
  if(!benchTap||Math.hypot(event.clientX-benchTap[0],event.clientY-benchTap[1])>12)return false;
  const hit=engine.pickLab(event.clientX,event.clientY);
  if(!hit)return false;
  if(hit==='detector')labCompare.click();
  if(hit==='fire'){
    if(cameraMode==='detector')labCompare.click();
    labFire.click();
  }
  if(hit==='mode'){
    const i=labModes.findIndex(b=>b.dataset.slitMode===labSession.mode);
    labModes[(i+1)%labModes.length].click();
  }
  return true;
}
canvas.addEventListener('pointerup',event=>{
  if(event.pointerType==='touch'&&event.isPrimary&&cameraMode)touchPicked=touchInstrument(event);
  if(event.pointerType==='touch'&&event.isPrimary&&canTouchScene())
    touchPicked=engine?.pickEquipment?.(event.clientX,event.clientY,$('building-use').dataset.equipment!=='studySolar');
});
// On a phone, the first tap after turning can have no compatibility click.
// Consume the shelf tap at touchend so it cannot also hit the dialog underneath.
canvas.addEventListener('touchend',event=>{
  if(touchPicked||!event.cancelable||event.touches.length||event.changedTouches.length!==1||
      $('building-use').dataset.equipment!=='studyShelf'||!canTouchScene())return;
  const tap=event.changedTouches[0];
  touchPicked=engine?.pickEquipment?.(tap.clientX,tap.clientY);
  if(touchPicked)event.preventDefault();
},{passive:false});
viewer.addEventListener('click',event=>{
  if(touchPicked&&event.target===canvas){touchPicked=false;return;}
  if(event.target===canvas&&cameraMode){touchInstrument(event);return;}
  if(state.inspection||event.target===canvas&&expansion.closeMenu?.())return;
  if(recall&&event.target===canvas)return;
  if(engine && state.mode==='overview' && (event.target===canvas||event.target===poster)){
    const hall=engine.pickHall(event.clientX,event.clientY);
    if(hall)visitPlace(hall);
  }else if(engine&&event.target===canvas&&!cameraMode&&!expansion.active){
    if(engine.pickBia?.(event.clientX,event.clientY)){openBodyComposition(canvas);return;}
    if(engine.pickEquipment?.(event.clientX,event.clientY))return;
    const observation=engine.pickObservation?.(event.clientX,event.clientY);
    if(observation){expansion.openObservation(observation,canvas);return;}
    const hit=engine.pickLandmark?.(event.clientX,event.clientY);
    if(typeof hit==='string')expansion.openAtFixture(hit,canvas);
    else if(hit)expansion.openAction(state.waferStation?canvas:undefined);
  }
});
directionButton.addEventListener('click',()=>{
  if(state.connection){engine?.switchWalk();return;}
  if(state.shuttle?.alternate){if(engine?.operateShuttle(true))canvas.focus({preventScroll:true});return;}
  if(engine?.changeTrain())railButton.focus({preventScroll:true});
});
railButton.addEventListener('click',()=>{
  const alighting=(state.rail||state.shuttle)?.phase==='arrived';
  if(state.shuttle?.action?engine?.operateShuttle():engine?.operateMetro()){
    if(!railButton.hidden&&!alighting)railButton.focus({preventScroll:true});
    else canvas.focus({preventScroll:true});
  }
});
walkButton.addEventListener('click',()=>go('walk'));plaza.addEventListener('click',()=>visitPlace('plaza',true));
function remember(){
  if(focused)return;
  try{sessionStorage.setItem(fallbackKey,JSON.stringify(engine?engine.snapshot():{mode:state.mode,hall:state.hall,district:state.district}));}catch{}
}
window.addEventListener('pagehide',remember);
function getSaved(key=fallbackKey){try{return JSON.parse(sessionStorage.getItem(key));}catch{return null;}}
const saved=initialExhibit==='studySolar'?null:getSaved();
function append(tag,copy,parent=body){const el=document.createElement(tag);if(copy)el.textContent=copy;parent.append(el);return el;}

function appendExperimentSearch(exhibitId, keyword, parent=body, type='experiment'){
  const result='#found-'+type+'-'+exhibitId;
  const fallback=new URL('articles.html',location.href);
  fallback.searchParams.set('q',keyword);
  fallback.searchParams.set('content',type);
  fallback.hash=result;
  const previous=document.querySelector('[data-experiment-search-return]:not([hidden])');
  const fromSameResult=previous?.hash===result;
  const actions=append('div',null,parent);
  actions.className='city-resources';
  const link=append('a',fromSameResult?'回原搜尋結果':type==='guide'?'在實驗室查看島嶼導覽':type==='experiment'?'在實驗室查看此實驗':'在實驗室查看此教學',actions);
  link.href=fromSameResult?previous.href:fallback;
}

let clearRibbonTrace=null;
function artworkNotes(target){
  askExhibit('city-museum-ribbon',()=>{
    const control=target();
    if(control)return control;
    details.open=true;
    return details.firstElementChild;
  });
  const details=append('details');append('summary','看作品解說',details);
  details.append(document.querySelector('#ribbon-guide>p').cloneNode(true));
  append('p','《迴帶》是本站為這座展廳設計的數位雕塑習作。',details);
  return details;
}

async function openPlinth(){
  if(!engine||state.roomUnavailable){openDialog('museum');return;}
  if(state.arriving){
    // A quick arrival and an old deep link can both beat the indoor chunk.
    // Only resume at the original sculpture. Walking away cancels the request.
    whenReady=next=>{if(next.near==='museum'&&!dialog.open)openPlinth();};
    return;
  }
  if(openingWork||dialog.open||state.near!=='museum')return;
  const request=openingWork={};
  setText(nearButton,'準備沿邊操作…');
  let tools;
  try{tools=await plinthModule();}catch{/* Keep the original reading and retry path. */}
  if(openingWork!==request)return;
  openingWork=null;
  setText(nearButton,rooms.museum.action);
  if(dialog.open||state.near!=='museum'||expansion.active)return;
  if(!tools||!engine){openDialog('museum',!tools);return;}
  engine.pause(true);
  const view=engine.roomView(),rim=view&&tools.rimPoints(view.model);
  if(!rim){openDialog('museum',true);return;}
  showDialog('museum',rooms.museum.title,nearButton,roomCaption('museum',rooms.museum.name));
  const work=tools.mountPlinth({dialog,view,rim,append,onComplete:()=>complete(actions.museum)});
  clearRibbonTrace=work.stop;
  const notes=artworkNotes(()=>work.button);
  appendExperimentSearch('city-museum-ribbon','莫比烏斯帶',notes);
  work.button.focus({preventScroll:true});
}

function museumDisplay(stillOnly){
  const prompt=append('p','沿著亮邊走，幾圈能回到起點？');
  const figure=append('figure');figure.className='museum-view';
  const stage=append('div',null,figure);stage.className='ribbon-stage';
  stage.setAttribute('aria-busy','true');
  const note=append('span','正在準備沿邊追蹤…',stage);note.className='ribbon-pending';
  const ribbonCanvas=append('canvas',null,stage);
  ribbonCanvas.setAttribute('role','img');
  ribbonCanvas.setAttribute('aria-label','《迴帶》原展品模型的近看視角');
  const start=append('span',null,stage),marker=append('span',null,stage);
  start.className='ribbon-trace-start';marker.className='ribbon-trace-dot';
  start.setAttribute('aria-hidden','true');marker.setAttribute('aria-hidden','true');
  start.hidden=marker.hidden=ribbonCanvas.hidden=true;
  const caption=append('figcaption','《迴帶》，本站為園區設計的數位雕塑習作。',figure);
  const button=append('button','沿邊走一圈');button.type='button';button.className='ribbon-trace-action';button.style.visibility='hidden';
  const status=append('p','');status.setAttribute('role','status');
  status.className='ribbon-trace-status';
  function unavailable(){
    setText(prompt,'看作品圖，找找帶子在哪裡扭轉。');
    const image=document.createElement('img');
    image.width=640;image.height=480;
    image.alt='正面所見的銅色莫比烏斯帶雕塑《迴帶》。';
    // Retry in the reserved image area. Never leave a button-sized gap
    // between the caption and explanation after a successful retry.
    stage.replaceChildren(note,image,button);
    button.textContent='重試作品圖';
    function load(){
      setText(note,'準備作品圖…');
      button.style.visibility='hidden';
      note.hidden=false;image.hidden=true;
      stage.setAttribute('aria-busy','true');
      image.src=ribbonPoster;
    }
    image.onload=()=>{
      stage.removeAttribute('aria-busy');note.hidden=button.hidden=true;image.hidden=false;
    };
    image.onerror=()=>{
      stage.removeAttribute('aria-busy');setText(note,'作品圖未載入');
      button.style.visibility='visible';
    };
    setText(status,'無法載入沿邊追蹤，可閱讀下方作品解說。');
    button.onclick=load;
    load();
  }
  if(stillOnly)unavailable();
  else import('./ribbon-view.js?v=ribbon-edge-1').then(({mountRibbonTrace})=>{
    if(!dialog.open||activeExhibit!=='museum'||!figure.isConnected)return;
    ribbonCanvas.hidden=false;
    clearRibbonTrace=mountRibbonTrace({stage,canvas:ribbonCanvas,start,marker,button,status,
      onComplete:()=>complete(actions.museum)});
    if(!clearRibbonTrace){unavailable();return;}
    note.remove();stage.removeAttribute('aria-busy');
    start.hidden=marker.hidden=false;button.style.visibility='visible';
    setText(caption,'按一次走一圈。白圈是起點，青點繞到背面也看得見。');
  }).catch(()=>{
    if(dialog.open&&activeExhibit==='museum'&&figure.isConnected)unavailable();
  });
  artworkNotes(()=>clearRibbonTrace&&button);
  if(!engine){
    const still=$('city-shadow-museum-still')?.cloneNode(true);
    if(still){still.removeAttribute('id');body.append(still);}
  }
  appendExperimentSearch('city-museum-ribbon','莫比烏斯帶');
}
function physicsDisplay(){
  append('p','這部裝置目前無法顯示 3D 操作台。可以先閱讀同一實驗的原理與實際累積圖。');
  addCityArticle(body,'看電子雙縫圖解','quantum-double-slit','diagram');
  addCityArticle(body,'看機率振幅圖解','quantum-probability-amplitude','diagram');
  flatObservation();
}
// Same local lesson for the walk, the apparatus and the reader.
const recallLaunch=$('recall-launch');
const loadRecall=optional(()=>import('./physics-trail.js?v=slit-prediction-1'),'./physics-trail.js');
let recall=null,recallProgress=null;
function endRecall(){
  const task=recall;
  recall=null;
  if(task)recallProgress=task.destroy();
  recallLaunch.textContent=recallProgress?'繼續路線':recallSeal.name;
}
// Direct entries, search results and earned stamps all use the same
// landing event. Going elsewhere clears whenReady along with the visit.
function queueRecall(){
  if(state.arriving){whenReady=queueRecall;return;}
  if(state.hall===recallSeal.place&&state.roomUnavailable){nearButton.focus();return;}
  startRecall();
}
async function startRecall(){
  if(!engine||!labSession||recall||dialog.open||state.guiding||state.inRoom!=='physics'||recallLaunch.disabled)return;
  recallLaunch.disabled=true;recallLaunch.textContent='準備中';
  try{
    const {createRecall}=await loadRecall();
    if(!engine||state.inRoom!=='physics'||state.guiding||state.roomUnavailable||dialog.open||cameraMode){
      endRecall();return;
    }
    recall=createRecall({engine,canvas,launch:recallLaunch,session:labSession,previous:recallProgress,
      guessPlate:selectMode,read:readCue,fit:fitWalk,stop:endRecall,
      openBench(id){
        labDock.dataset.station=id;
        const filled=Object.values(labSession.experiments).every(e=>e.hits.length>=400);
        enterLab(id==='labCompare'||filled?'detector':'apparatus');
        if(id==='labCompare')openPair();
        requestAnimationFrame(fitWalk);
      }});
    recall.start();
  }catch(error){
    endRecall();recallLaunch.textContent='重試路線';
    console.warn('記憶迷宮未載入，仍可自由參觀。',error);
  }finally{recallLaunch.disabled=false;}
}
recallLaunch.onclick=()=>{
  if(!recall){startRecall();return;}
  endRecall();showState(state);
  canvas.focus({preventScroll:true});
};

// The guide, instrument and walk all share this visit.
// Reading and re-sampling must never mutate an ordinary run.
const otherBench=$('lab-marker'),pairedDock=$('lab-pair'),readDock=$('lab-reading'),briefBtn=$('lab-brief');
const loadPair=optional(()=>import('./marker-bench.js?v=2'),'./marker-bench.js');
const loadCues=optional(()=>import('./bench-guide.js?v=2'),'./bench-guide.js');
const loadVoices=optional(()=>import('./physics-cues.js'),'./physics-cues.js');
const markerTrial={};
let readingOff=null,paired=null,pairRequest=0;
function resetCue(){
  readingOff?.();readingOff=null;
  readDock.hidden=true;readDock.replaceChildren();
  briefBtn.setAttribute('aria-expanded','false');
  delete labDock.dataset.reading;
}
function showCue(id,heading,note='',trigger=briefBtn){
  if(!cameraMode||dialog.open)return;
  if(firing)stopShots();
  resetCue();
  readDock.hidden=false;labDock.dataset.reading='';
  briefBtn.setAttribute('aria-expanded','true');
  const close=()=>{resetCue();trigger.focus({preventScroll:true});};
  readingOff=readCue(readDock,{id,heading,note,close});
}
function readCue(root,options){
  let active=true,release;
  async function open(){
    root.textContent='正在準備導讀…';
    append('button','收起導讀',root).onclick=options.close;
    try{
      // An unavailable audio index must never hide the equipment note or diagram.
      const [mod,voices]=await Promise.all([loadCues(),loadVoices().catch(()=>null)]);
      if(active){
        release=mod.guide(root,options,voices?.narration?.[options.id]);
        if(recall)requestAnimationFrame(()=>{if(active)fitWalk();});
      }
    }catch{
      if(!active)return;
      root.firstChild.textContent='導讀暫時沒有載入。';
      append('button','重試',root).onclick=open;
    }
  }
  open();
  return ()=>{active=false;release?.();};
}
briefBtn.onclick=()=>paired
  ?showCue(paired.trial.guess?'labCompare':'labPredict','觀測效應',paired.trial.guess?'':'上排不標記，下排都標記。先預測兩個框裡的點數。')
  :showCue('labBench','雙縫導讀');

function clearPair(){
  pairRequest++;
  otherBench.removeAttribute('aria-busy');
  otherBench.textContent='實驗二・觀測效應';
  paired=null;
  pairedDock.hidden=true;pairedDock.replaceChildren();delete labDock.dataset.pair;
}
function leavePair(){
  if(recall?.instrument==='labCompare'){exitLab();return;}
  const from=paired?.from;
  if(!from||!cameraMode)return;
  resetCue();clearPair();
  cameraMode=from;engine.labCamera(from);updateLab();
  otherBench.focus({preventScroll:true});
}
async function openPair(){
  if(!engine||!cameraMode||dialog.open||paired||otherBench.getAttribute('aria-busy'))return;
  if(firing)stopShots();
  const ticket=++pairRequest;
  otherBench.setAttribute('aria-busy','true');
  otherBench.textContent='準備觀測台…';
  try{
    const mod=await loadPair();
    if(ticket!==pairRequest||!engine||!cameraMode||dialog.open||!readDock.hidden)return;
    paired={from:cameraMode,reading:mod.reading,trial:recall?.trial??markerTrial};
    cameraMode='detector';engine.labCamera(cameraMode);
    labDock.dataset.pair='';
    pairedDock.hidden=false;
    mod.mount(pairedDock,labSession,paired.trial,view=>{
      paired.view=view;
      engine.showExperiment('double',[],null,view,null);
    },leavePair,false,trial=>recall?.measured(trial));
  }catch{
    if(ticket!==pairRequest)return;
    if(paired)leavePair();
    otherBench.textContent='重試觀測台';
    setText(labLive,'觀測台沒有載入，可以重試。');
    return;
  }finally{
    if(ticket===pairRequest){
      otherBench.removeAttribute('aria-busy');
      if(otherBench.textContent==='準備觀測台…')otherBench.textContent='實驗二・觀測效應';
    }
  }
}
otherBench.onclick=openPair;
labDock.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||dialog.open)return;
  if(!readDock.hidden){resetCue();briefBtn.focus({preventScroll:true});}
  else if(paired)leavePair();
  else return;
  e.preventDefault();e.stopPropagation();
});

function flatObservation(){
  const make=window.quantumDoubleSlitLab?.createSession;
  if(!make)return;
  const button=append('button','觀測效應・平面備援');
  button.className='fallback-marker';
  button.type='button';
  const area=append('section');area.className='marker-bench';area.hidden=true;
  area.setAttribute('aria-label','觀測效應・平面備援');
  const leave=()=>{
    area.hidden=true;area.replaceChildren();button.hidden=false;button.focus();
  };
  button.onclick=async()=>{
    button.disabled=true;
    try{
      const mod=await loadPair();
      if(!dialog.open||!area.isConnected)return;
      labSession??=make(photonKey);
      button.hidden=true;area.hidden=false;
      mod.mount(area,labSession,markerTrial,null,leave,true);
      area.scrollIntoView({block:'nearest'});
    }catch{
      leave();button.textContent='重試觀測效應・平面備援';
    }finally{button.disabled=false;}
  };
}

const caption=$('lab-caption');
const fullCaption=[...caption.childNodes];
const slitOptions=labDock.querySelector('.lab-group');
// A prediction is a claim about all three distributions. It is independent
// of the plate on the apparatus, which the visitor can still change.
const forecast=$('lab-forecast'),revise=$('lab-revise');
const modeNames=new Map(labModes.map(b=>[b.dataset.slitMode,b.textContent]));
let prediction,editing=false;
const started=()=>Object.values(labSession.experiments).some(e=>e.hits.length);
function choosePrediction(mode){
  if(forecast.hidden||!cameraMode||recall||paired||firing||started())return;
  prediction=mode;
  editing=false;
  labSession.save({prediction});
  updateLab();
  setText(labLive,'你猜'+modeNames.get(mode)+'。目前裝的是'+modeNames.get(labSession.mode)+'。');
  (cameraMode==='detector'?labFill:labFire).focus({preventScroll:true});
}
for(const [mode,label] of modeNames){
  const item=append('button',label,forecast);
  item.type='button';
  item.dataset.prediction=mode;
  item.setAttribute('aria-label','我猜'+label);
  item.onclick=()=>choosePrediction(mode);
}
revise.onclick=()=>{
  if(!cameraMode||revise.hidden||recall||paired||firing||started())return;
  editing=true;
  updateLab();
  focusQuestion();
};
function focusQuestion(){
  (forecast.querySelector('[aria-pressed=true]')||forecast.firstElementChild).focus({preventScroll:true});
}
function readPrediction(){
  if(prediction===undefined){
    const saved=labSession.read()?.prediction;
    prediction=modeNames.has(saved)?saved:'';
  }
  // The guided route asks a separate yes/no question earlier in the room.
  // A negative answer does not pick one of the other two plates.
  if(recall?.guess)return '你猜雙縫'+recall.guess+'有條紋';
  return prediction?'你猜'+modeNames.get(prediction):'';
}
// The table, whiteboard and physical log wall use the same three tallies.
function syncLedger(){
  const saved=engine?.recordSlits(false);
  const current=labModes.map(b=>labSession.experiments[b.dataset.slitMode].hits.length);
  const same=saved?.every((n,i)=>n===current[i]);
  labRecord.hidden=!forecast.hidden||!cameraMode;
  labRecord.disabled=!current.some(Boolean);
  setText(labRecord,same?'已記錄':saved?'重記':'記點數');
  const chart=!labLegend.hidden;
  labPrior.hidden=chart||!saved;
  if(saved&&!chart)setText(labPrior,'上次 '+saved[labModes.findIndex(b=>b.dataset.slitMode===labSession.mode)]+' 點');
  slitTools?.compare(labSession,chart,saved);
}
labRecord.onclick=()=>{
  if(!cameraMode||paired||!forecast.hidden||!engine||labRecord.disabled)return;
  if(firing)stopShots();
  const saved=engine.recordSlits();
  syncLedger();
  setText(labLive,'已抄到紀錄牆。'+labModes.map((b,i)=>b.textContent+' '+saved[i]+' 點').join('、')+'。');
};
function updateLab() {
  if(paired){
    if(paired.view)engine?.showExperiment('double',[],null,paired.view,null);
    return;
  }
  const {mode,limit,experiments}=labSession,{hits}=experiments[mode];
  for(const b of labModes)b.setAttribute('aria-pressed',String(b.dataset.slitMode===mode));
  const answer=readPrediction(),fresh=!started();
  // Keep old sessions with actual hits readable. Never invent a prediction
  // for a distribution the visitor has already had a chance to see.
  const asking=fresh&&(!answer||editing&&!recall);
  forecast.hidden=!asking;
  labDock.toggleAttribute('data-forecast',asking);
  if(asking)for(const b of forecast.children)b.setAttribute('aria-pressed',String(b.dataset.prediction===prediction));
  revise.hidden=asking||!fresh||!!recall||firing;
  const comparison=!asking&&cameraMode==='detector'?labSession.compareThree():null;
  lesson.hits=hits.length;
  lesson.comparison=comparison?.count??null;
  if(comparison?.count>=400)complete(actions.physics);
  const fmt=n=>n.toLocaleString('zh-TW');
  labFire.hidden=asking||!!comparison;labFill.hidden=!comparison||comparison.count>=400;
  labCompare.hidden=asking;labFill.disabled=asking;
  // The optional pilot first asks for actual events. Free play still
  // supports opening the detector and filling all three sets directly.
  labCompare.disabled=asking||!!recall&&!comparison&&(firing||!hits.length);
  labLegend.hidden=!comparison;
  if(comparison&&!slitTools)prepareSlits();
  syncLedger();
  // Keep the physical controls available. Only one step gets emphasis.
  const simple=display.simple;
  const ready=Object.values(experiments).every(e=>e.hits.length>=400);
  labDock.toggleAttribute('data-ready',ready);
  otherBench.hidden=!ready||firing;
  if(!otherBench.hasAttribute('aria-busy'))otherBench.textContent='實驗二・觀測效應';
  const beat=comparison?(ready?5:4):firing?2:hits.length?3:1;
  for(const item of [caption,labFeedback]){
    if(simple&&(!ready||comparison)&&(comparison?item===labFeedback:item===caption))
      item.dataset.beat=beat+'/5';
    else delete item.dataset.beat;
  }
  slitOptions.hidden=asking||simple&&!!comparison;
  caption.hidden=simple&&!!comparison;
  if(asking){
    delete caption.dataset.beat;
    setText(caption,'先猜哪一組會出現明暗細條紋？');
  }else if(fresh&&!firing){
    setText(caption,answer+'。已裝'+modeNames.get(mode)+'。點電子源發射，點板換組。');
  }else if(simple){
    const cue=firing?'看亮點累積，先停下來。':
      ready?'自由操作，換狹縫板或試觀測效應。':
      hits.length?'點偵測屏，用相同點數比較三組。':
      '已裝'+modeNames.get(mode)+'，發射後看這一組的落點。';
    setText(caption,cue);
  }else{
    fullCaption[0].textContent=answer||'逐顆發射，觀察亮點累積';
    if(caption.firstChild!==fullCaption[0])caption.replaceChildren(...fullCaption);
  }
  const primary=asking?null:recall&&ready?$('lab-exit'):comparison?(labFill.hidden?$('lab-exit'):labFill):!firing&&hits.length?labCompare:labFire;
  for(const b of [labFire,labCompare,labFill,$('lab-exit')])b.toggleAttribute('data-primary',(simple||!!recall)&&b===primary);
  labCompare.setAttribute('aria-pressed',String(Boolean(comparison)));
  setText(labCompare,comparison?'回到選板':'同量比較');
  labFire.disabled=asking||hits.length>=limit&&!firing;
  setText(labFire,firing?'停止發射':hits.length>=limit?'已達上限':'開始發射');
  setText(labCount,comparison?'每組 '+fmt(comparison.count)+' 個落點':fmt(hits.length)+' 個落點');
  labFeedback.hidden=!comparison;
  setText(labFeedback,!comparison?'':!comparison.count?
    (answer?answer+'。':'')+'補到每組 400 點，用相同點數比較。':
    comparison.count<400?'先讓三組各有 400 點，再找出明暗交錯的那一排。':
    (answer?answer+'。':'')+'雙縫有干涉條紋。單縫亮點集中在中央，加上路徑標記後雙縫的條紋消失。');
  // A first visit directly to the upstairs console stays on its own empty
  // monitor until the visitor chooses. The sample buffers remain untouched.
  const waiting=asking&&cameraMode==='detector'&&state.elevation;
  engine?.showExperiment(mode,comparison?[]:hits,null,comparison??(waiting?{waiting:true}:false),null);
}
function countMessage(){
  if(paired)return paired.trial.current?paired.reading(paired.trial.current):'上排不標記，先預測下排。';
  const {mode,experiments}=labSession;
  if(cameraMode==='detector')return '由上至下為單縫、雙縫、雙縫加路徑標記。'+labCount.textContent+'。'+labFeedback.textContent;
  return experiments[mode].label+'，'+labCount.textContent+'。';
}
function operateLab(key,carry=false){
  if(cameraMode||dialog.open||recall)return;
  if(!labSession){openExhibit('physics');return;}
  if(key==='compare'){
    enterLab('detector');
  }else{
    if(carry&&(!state.atRack||state.guiding||!engine||expansion.active))return;
    selectMode(key);
    if(!carry)return;
    // Follow the same collision-checked route as F. The arrival callback
    // belongs to this trip only: stopping or walking away cancels it.
    canvas.focus({preventScroll:true});
    if(engine.toStation('physics',engine.benchStop,()=>queueMicrotask(()=>{
      if(!engine||state.near!=='physics'||state.guiding||recall||dialog.open||labSession.mode!==key)return;
      enterLab('apparatus',true);
    }),true))fitWalk();
  }
}
function enterLab(view='apparatus',approach=false) {
  if(cameraMode)return;
  const make=window.quantumDoubleSlitLab?.createSession;
  if(!make){openDialog('physics');return;}
  labSession??=make(photonKey);
  editing=false;
  cameraMode=view;engine.labCamera(cameraMode,approach);
  setText($('lab-exit'),recall?'回路線':'離開實驗');
  labDock.hidden=false;showState(state);updateLab();
  fitWalk();
  setText(labLive,'');
  if(!forecast.hidden){focusQuestion();return;}
  (display.simple?labDock.querySelector('[data-primary]'):labModes.find(b=>b.dataset.slitMode===labSession.mode))?.focus({preventScroll:true});
}
function exitLab(focus=true){
  const compared=cameraMode==='detector';
  resetCue();clearPair();
  stopShots(false);cameraMode=null;
  if(compared&&labSession&&engine)updateLab();
  engine?.labCamera(null);labDock.hidden=true;showState(state);
  delete labDock.dataset.station;
  setText($('lab-exit'),'離開實驗');
  if(recall?.instrument)recall.returned();
  else if(focus)(nearButton.hidden?$('building-use'):nearButton).focus();
}
$('lab-exit').onclick=()=>islandEmbed?exitIslandExperiment():focused?location.assign($('focused-back').href):exitLab();
function selectMode(mode){
  if(cameraMode==='detector'){cameraMode='apparatus';engine.labCamera(cameraMode);}
  else if(mode===labSession.mode)return;
  stopShots(false);labSession.select(mode);labSession.save();updateLab();
  setText(labLive,countMessage());
}
for(const b of labModes)b.onclick=()=>selectMode(b.dataset.slitMode);
labCompare.onclick=()=>{
  if(!cameraMode||labCompare.disabled)return;
  stopShots(false);
  cameraMode=cameraMode==='detector'?'apparatus':'detector';engine.labCamera(cameraMode);updateLab();
  if(display.simple)labDock.querySelector('[data-primary]')?.focus({preventScroll:true});
  setText(labLive,countMessage());
};
labFill.onclick=()=>{
  if(cameraMode!=='detector'||!forecast.hidden)return;
  labSession.fillAllTo(400);labSession.save();updateLab();(display.simple?$('lab-exit'):labCompare).focus({preventScroll:true});
  setText(labLive,countMessage());
};
function stopShots(redraw=true){
  if(animation)cancelAnimationFrame(animation);
  animation=0;shotStart=null;lastDraw=0;firing=false;
  engine?.showPulse(labSession?.mode,null);
  if(redraw&&labSession){updateLab();setText(labLive,countMessage());}
}
function step(time){
  if(!cameraMode||document.hidden){stopShots();return;}
  if(shotStart===null)shotStart=time;
  const t=(time-shotStart)/flight;
  if(t>=1){
    labSession.fire(1);labSession.save();engine?.showPulse(labSession.mode,null);
    shotStart=null;lastDraw=0;flight=nextFlight;
    if(labSession.experiments[labSession.mode].hits.length>=labSession.limit){
      stopShots();return;
    }
    updateLab();
  }else if(!reduceMotion.matches&&(lastDraw===0||time-lastDraw>=31)){
    engine?.showPulse(labSession.mode,t);lastDraw=time;
  }
  animation=requestAnimationFrame(step);
}
labFire.onclick=()=>{
  if(cameraMode!=='apparatus'||!labSession||!forecast.hidden)return;
  if(firing){stopShots();return;}
  if(labSession.experiments[labSession.mode].hits.length>=labSession.limit)return;
  firing=true;flight=firstFlight;shotStart=performance.now();updateLab();
  setText(labLive,'正在逐顆發射。');
  animation=requestAnimationFrame(step);
};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&animation)stopShots();});
const readerTrigger=labDock.querySelector('[data-city-reader]');
function showIntro(event){
  if(!cameraMode||dialog.open||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
  event.preventDefault();
  stopShots();
  expansion.openDiagram(readerTrigger.href,readerTrigger,'物理實驗樓・雙縫實驗');
}
readerTrigger?.addEventListener('click',showIntro);
$('lab-screenshot').onclick=()=>{
  if(!cameraMode||!labSession||dialog.open)return;
  const trigger=$('lab-screenshot');
  let src;
  try{src=engine?.captureLabFrame();}catch{}
  const captured=countMessage();
  stopShots();
  engine?.pause(true);
  showDialog('screenshot','實驗截圖',trigger);
  if(src?.startsWith('data:image/png;base64,')){
    const figure=append('figure',null,body);
    figure.className='lab-capture';
    const img=append('img',null,figure);
    img.alt=paired?'偵測屏上下兩排與兩個計數框':'電子源、狹縫與偵測屏的 3D 模擬畫面';
    img.src=src;
    append('figcaption',captured+(paired?'兩排都是模擬落點。':cameraMode==='detector'?'三排都是模擬落點。':'橙點是模擬落點。'),figure);
  }else append('p','沒有擷取到 3D 畫面。關閉後可再試一次。');
};
function openBodyComposition(trigger){
  if(dialog.open||cameraMode||expansion.active)return;
  showDialog('resource','身體組成分析儀',trigger,'體育館 · 1F 健身房');
  renderBodyComposition(body);
  const why=body.querySelector('a[href*="card=bioelectrical-impedance"]');
  why?.addEventListener('click',event=>{
    if(event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    expansion.openBodyCard(why);
  });
}
function openExhibit(id){
  if(id==='art-gallery'){showShadow(nearButton);return;}
  if(id==='museum'){openPlinth();return;}
  if(id==='sports'){
    if(!engine||state.roomUnavailable)openBodyComposition(nearButton);
    else canvas.focus({preventScroll:true});
    return;
  }
  if(id==='physics'&&(booting||engine&&state.inRoom==='physics'&&state.arriving)){
    queuedPhysics=true;
    showState(state);
    return;
  }
  if(id==='physics' && engine&&!state.roomUnavailable){enterLab();return;}
  openDialog(id);
}
function roomCaption(id,fallback){
  return state.inRoom===id&&state.roomArea?rooms[id].name+'・'+state.roomArea:fallback;
}
function openDialog(id,stillOnly=false){
  if(!rooms[id]||dialog.open)return;
  const room=rooms[id];
  engine?.pause(true);
  const title=id==='physics'?'電子雙縫｜3D 未載入':room.title+(stillOnly?'｜圖文備援':'｜平面備援');
  showDialog(id,title,document.activeElement,roomCaption(id,room.name+' / '+room.room));
  if(id==='physics')physicsDisplay();else museumDisplay(stillOnly);
}
let nativeReturnFocus=null;
function showDialog(id,title,trigger,hall=''){
  // HTMLDialogElement.close() hides the dialog synchronously, but its
  // close event may run after the next lesson has already opened.
  if(activeExhibit&&!dialog.open)releaseExhibit();
  if(!dialog.open)nativeReturnFocus=document.activeElement;
  activeExhibit=id;opener=trigger;
  dialog.classList.toggle('lab-reader-dialog',id==='reader');
  dialog.classList.toggle('lab-capture-dialog',id==='screenshot');
  dialog.classList.toggle('city-resource-dialog',id==='resource');
  if(id==='resource')engine?.pause(true);
  dialogTitle.textContent=title;dialogHall.textContent=hall;
  body.replaceChildren();dialog.showModal();dialog.scrollTop=0;
  closeExhibit.focus({preventScroll:true});
}
function shadowReady(){
  return !!engine&&!dialog.open&&!cameraMode&&!expansion.active&&!state.near&&['porch','theatre'].includes(state.museumShadow);
}
let clearShadowPuppet=null,shadowDistance=3;
const shadowGuess={};
const shadowControls=optional(()=>import('./shadow/mount.mjs?v=city-museum-shadow-1'),'./shadow/mount.mjs');
const shadowRoom=optional(()=>import('./shadow/room.mjs?v=stage-1'),'./shadow/room.mjs');
function openShadow(){
  if(shadowReady())showShadow(nearButton);
}
function atPuppet(s){
  return s.near==='art-gallery'||s.museumShadow==='theatre'||s.museumShadow==='porch';
}
async function showShadow(trigger){
  const tmpl=$('city-shadow-template');
  if(!tmpl?.content||dialog.open||openingShadow||expansion.active)return;
  // A direct link can arrive while the room is still being built. Keep
  // walking active until it is ready and abandon a request on departure.
  if(engine&&state.arriving){
    const room=state.inRoom;
    whenReady=s=>{if(s.inRoom===room&&(atPuppet(s)||s.roomUnavailable))showShadow(trigger);};
    return;
  }
  const request=openingShadow={};
  const inRoom=engine&&state.inRoom&&!state.roomUnavailable;
  if(inRoom)setText(trigger,'準備影偶…');
  const [controls,tools]=await Promise.all([
    shadowControls().catch(()=>null),inRoom&&shadowRoom().catch(()=>null)
  ]);
  if(openingShadow!==request)return;
  openingShadow=null;
  if(dialog.open||expansion.active||cameraMode)return;
  const hallLabel=state.hall==='art-gallery'?roomCaption('art-gallery','美術館・光影展廳')
    :state.museumShadow==='theatre'?roomCaption('museum','博物館・光影廳'):porchLabel;
  showDialog('resource','皮影小試驗',trigger,hallLabel);
  dialog.classList.add('city-shadow-dialog');
  const host=tmpl.content.firstElementChild.cloneNode(true);
  body.append(host);
  const slider=host.querySelector('#city-shadow-distance');
  shadowDistance=engine?.getShadowDistance?.()??shadowDistance;
  slider.value=String(shadowDistance);
  const current=()=>{
    shadowDistance=slider.valueAsNumber;
    engine?.setShadowDistance(shadowDistance);
  };
  slider.addEventListener('input',current);
  const unmount=controls?.mountShadowPuppet(host,shadowGuess);
  const available=!host.querySelector('#city-shadow-interactive').hidden;
  askExhibit('city-museum-shadow',()=>{
    if(available)return slider;
    const example=host.querySelector('#city-shadow-static');
    example.tabIndex=-1;
    return example;
  });
  const notes=host.querySelector('details');
  const live=available&&tools?tools.play({dialog,host,slider,view:engine?.roomView()}):null;
  if(!live){
    const plain=available?'平面備援 · 滑動影偶比較影高。':'圖文備援 · 可查看三組數據。';
    const status=append('p',plain);
    status.setAttribute('role','status');body.prepend(status);
    if(inRoom||!available){
      const again=append('button','重新載入操作',status);
      again.className='retry';
      again.onclick=()=>{dialog.close();finishExhibitClose();showShadow(trigger);};
    }
  }
  appendExperimentSearch('city-museum-shadow','皮影',live?notes:body);
  clearShadowPuppet=()=>{live?.();slider.removeEventListener('input',current);unmount?.();};
  showState(state);
  if(available)slider.focus({preventScroll:true});
}
nearButton.addEventListener('pointerdown',e=>{
  if(e.button!==0||state.sportsAction!=='basket'||!engine?.beginSportsShot('pointer'))return;
  e.preventDefault();nearButton.setPointerCapture(e.pointerId);
});
nearButton.addEventListener('pointerup',()=>engine?.releaseSportsShot('pointer'));
for(const event of ['pointercancel','lostpointercapture'])nearButton.addEventListener(event,()=>engine?.cancelSportsShot('pointer'));
nearButton.addEventListener('keydown',e=>{
  if((e.key===' '||e.key==='Enter')&&state.sportsAction==='basket'){
    e.preventDefault();if(!e.repeat)engine?.beginSportsShot('button-key');
  }
});
nearButton.addEventListener('keyup',e=>{
  if((e.key===' '||e.key==='Enter')&&state.sportsAction==='basket'){
    e.preventDefault();engine?.releaseSportsShot('button-key');
  }
});
nearButton.addEventListener('blur',()=>engine?.cancelSportsShot('button-key'));
window.addEventListener('blur',()=>{for(const key of ['pointer','button-key','e'])engine?.cancelSportsShot(key);});
window.addEventListener('keyup',e=>{if(e.code==='KeyE'||e.key.toLowerCase()==='e')engine?.releaseSportsShot('e');});
nearButton.onclick=e=>{
  if(state.hall==='sports'&&(!engine||state.roomUnavailable)){openBodyComposition(nearButton);return;}
  if(state.door){visitPlace(state.door);return;}
  if(state.sportsAction==='basket'){
    if(e.detail===0&&engine?.beginSportsShot('assistive'))engine.releaseSportsShot('assistive',.64);
    return;
  }
  if(state.sportsAction==='bia'){openBodyComposition(nearButton);return;}
  if(state.sportsAction){engine?.operateSports();canvas.focus({preventScroll:true});return;}
  if(shadowReady())openShadow();else if(!dialog.open)openExhibit(state.near);
};
// Dispatch E and F once, via the same controls used for touch. Native
// button Enter/Space and input fields keep their ordinary behaviour.
// Controls floating over the scene keep the focus after a click, while
// E and F stay on show. An activity or map dialog owns its own keys.
const walkFocus='.viewer-bottom button,.city-hud button,#scene-fullscreen,#nearby-map,#plaza,#shuttle-view,'+
  '#bia-machine-pin,#city-observation-pins button,#street-load button';
viewer.addEventListener('keydown',e=>{
  const key=walkKey(e);
  if(!key||state.inspection||cameraMode||recall||dialog.open||focused||document.hidden||
     canvas.inert||viewer.hasAttribute('data-glide')||viewer.classList.contains('city-studying')||
     (!$('city-map').hidden||!$('city-place-controls').hidden)||
     (e.target!==canvas&&!e.target.closest(walkFocus)))return;
  const button=walking.target(key);
  if(!button)return;
  e.preventDefault();
  if(e.repeat)return;
  if(button===nearButton&&state.sportsAction==='basket')engine?.beginSportsShot('e');
  else button.click();
});
canvas.addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.isComposing||state.inspection)return;
  if(e.key!=='Enter')return;
  if(state.sportsAction==='bia'){e.preventDefault();openBodyComposition(canvas);return;}
  if(state.rail?.action||state.shuttle?.action){e.preventDefault();railButton.click();}
  else if(state.door){e.preventDefault();visitPlace(state.door);}
  else if(shadowReady()){e.preventDefault();openShadow();}
  else if(state.near){e.preventDefault();openExhibit(state.near);}
  else if(expansion.place){e.preventDefault();expansion.openAction(canvas);}
});
biaLook.onclick=()=>{if(engine?.lookAtBia())canvas.focus({preventScroll:true});};
const sportsGuide=$('sports-floor-guide');
if(sportsGuide){
  $('sports-reading').onclick=()=>openBodyComposition($('sports-reading'));
  const goBia=document.createElement('button');
  goBia.type='button';
  goBia.textContent='到身體組成分析儀前';
  goBia.style.minHeight='44px';
  const status=document.createElement('p');
  status.setAttribute('role','status');
  status.style.margin='0';
  sportsGuide.append(goBia,status);
  // Coordinates are in the same local model as the sports collision geometry.
  const stops=[
    ['到籃球場投籃點',-5,9.07,0,11.81],
    ['到泳池南側梯前乾岸',24.5,11.04,24.5,8.93],
    ['到健身區',-20,7,-22.75,11.55]
  ];
  for(const [label,x,z,tx,tz] of stops){
    const [wx,,wz]=worldSports(x,0,z);
    const [lookX,,lookZ]=worldSports(tx,0,tz);
    const pose={mode:'walk',x:wx,z:wz,elevation:0,pitch:-.16,yaw:Math.atan2(wx-lookX,wz-lookZ)};
    const button=document.createElement('button');
    button.type='button';
    button.textContent=label;
    button.style.minHeight='44px';
    button.addEventListener('click',()=>{
      if(sportsGuide.hidden||$('city-place-controls').hidden||!state.sports||state.flying||dialog.open)return;
      if(!engine?.restore(pose)){
        status.textContent='目前無法直達。請依一樓導覽步行前往。';
        return;
      }
      status.textContent='';
      expansion.closeMenu();
      canvas.focus({preventScroll:true});
    });
    sportsGuide.insertBefore(button,status);
  }

  goBia.addEventListener('click',()=>{
    if(sportsGuide.hidden||$('city-place-controls').hidden||!state.sports||state.flying||dialog.open)return;
    if(!engine?.restore(biaApproach)){
      status.textContent='目前無法直達。請從正門靠左步行前往健身房。';
      return;
    }
    status.textContent='';
    expansion.closeMenu();
    canvas.focus({preventScroll:true});
  });
}

biaPin.onclick=()=>{if(state.sportsAction==='bia')openBodyComposition(biaPin);else biaLook.click();};
readingOpen.onclick=()=>{if(!readingDock.hidden&&!dialog.open)expansion.openCampusReading(readingOpen);};
closeExhibit.onclick=()=>dialog.close();
function releaseExhibit(){
  expansion.resetReading();
  clearRibbonTrace?.();clearRibbonTrace=null;
  const wasShadow=dialog.classList.contains('city-shadow-dialog');
  clearShadowPuppet?.();clearShadowPuppet=null;
  if(activeExhibit==='museum'||activeExhibit==='screenshot'||activeExhibit==='reader'||activeExhibit==='physics'||activeExhibit==='resource')body.replaceChildren();
  dialog.classList.remove('lab-reader-dialog','lab-capture-dialog','city-resource-dialog');
  dialog.classList.remove('city-shadow-dialog');
  activeExhibit='';nativeReturnFocus=null;
  if(wasShadow)showState(state);
}
function finishExhibitClose(){
  if(dialog.open||!activeExhibit)return;
  // The browser restores focus before queuing close. Respect a new keyboard
  // target chosen in the meantime, even within the same instrument panel.
  const focus=document.activeElement;
  const restore=focus===document.body||focus===nativeReturnFocus||dialog.contains(focus);
  const inRoom=dialog.classList.contains('in-room');
  releaseExhibit();
  engine?.pause(expansion.active,inRoom);
  const returnFocus=cameraMode||engine||!state.near?opener:nearButton;
  if(restore)returnFocus?.focus({preventScroll:true});
}
dialog.addEventListener('close',finishExhibitClose);
dialog.addEventListener('click',e=>{
  if(e.target!==dialog)return;
  const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
});
function lose3D(previous){
  closeCourt?.(true);
  exitOverlook?.();
  $('street-load').hidden=true;canvas.removeAttribute('aria-busy');
  engine=null;if(cameraMode)exitLab(false);canvas.hidden=true;poster.hidden=false;
  if(dialog.classList.contains('in-room')){
    const puppet=dialog.classList.contains('city-shadow-dialog');
    dialog.close();finishExhibitClose();
    if(puppet)showShadow(nearButton);else openDialog('museum');
  }
  if(previous.shuttle?.aboard){
    // A lost graphics context must not leave somebody stranded in traffic.
    const bus=previous.shuttle,stop=bus.phase==='arrived'?bus.to:bus.stop;
    previous={district:'shuttle-'+stop};
  }
  showState(previous.district?{mode:'still',hall:'plaza',district:previous.district,power:previous.power,near:null}
    :rooms[previous.hall]?{mode:'still',hall:previous.hall,near:previous.hall}:{mode:'overview',hall:'plaza',near:null});
}
window.addEventListener('island-display',()=>{
  showState(state);
  if(cameraMode)updateLab();
});
function alignPlaza(){
  const {clientWidth:w,clientHeight:h}=viewer;
  if(!w||!h)return;
  for(const {id,px,py,depth} of plazaSigns(w/h)){
    const pin=markers.querySelector('[data-go="'+id+'"]');
    if(id==='sports'){
      // The west shortcut must never point at the wrong building.
      const visible=Math.abs(px)<.83&&Math.abs(py)<.83&&depth>=.08&&depth<=300;
      pin.toggleAttribute('data-edge-shortcut',!visible);
      if(!visible)continue;
    }
    pin.style.left=(px*.5+.5)*100+'%';
    pin.style.setProperty('--pin-top',(.5-py*.5)*100+'%');
  }
}
alignPlaza();
if(typeof ResizeObserver==='function')new ResizeObserver(alignPlaza).observe(viewer);
showState(state);
const initialPlace=readPlace();
if(!focused)expansion.syncGuide();
if(!initialExhibit&&!observationEntry&&!returnSnapshot&&initialPlace)go(initialPlace,initialPlace!=='plaza');
else if(initialExhibit==='wafer-hall')go('wafer-hall');
else if(observationEntry)go(observationEntry.id);
else if(saved?.mode==='still' && rooms[saved.hall])showState({mode:'still',hall:saved.hall,near:saved.hall});
function stage(detail){
  document.dispatchEvent(new CustomEvent('island-stage',{detail}));
}
(async()=>{
  try{
    stage('準備建築與街道…');
    const {startWalk}=await import('./walk.js?v=island-streets-1');
    engine=await startWalk(canvas,showState,lose3D,{stage,cards:expansion.cards,onProjection:expansion.project,onStudy:studyOrDrive,getLab:()=>labSession,onLab:operateLab,onTimetable:openTimetable,fixedExperiment:focused});
    if(observationEntry&&state.district===observationEntry.id)engine.setWater(observationEntry.id,initialWater);
    if(state.mode==='still' && (rooms[state.hall]||state.district))engine.go(state.market==='entry'?'market':atRainWing(state.power)?rainAddress.id:state.district||state.hall);
    else if(focused||interacted||!engine.restore(saved))engine.go('plaza');
    if(!window.quantumDoubleSlitLab?.createSession && document.readyState!=='complete')await new Promise(resolve=>window.addEventListener('load',resolve,{once:true}));
    labSession=window.quantumDoubleSlitLab?.createSession?.(photonKey);
    if(labSession)updateLab();
    if(dialog.open)engine.pause(true);
  }catch{lose3D(state);if(!interacted && saved?.mode==='walk') {
    const hall=hallAt(saved.x,saved.z,saved.room);if(rooms[hall])showState({mode:'still',hall,near:hall});
  }}finally{
    stage('');
    booting=false;const wantsLab=queuedPhysics;queuedPhysics=false;showState(state);
    // Direct links can arrive before fonts and the walking pad are ready.
    if(initialPlace===rainAddress.id&&atRainWing(state.power))requestAnimationFrame(fitWalk);
    if(returnSnapshot){
      go('physics');
      if(engine&&!returnSnapshot.fallback)openExhibit('physics');
      else openDialog('physics');
    }else if(initialLab&&!interacted){
      go('physics');openExhibit('physics');
    }else if(initialExhibit==='studySolar'&&!interacted){
      // A deep link has no walk-up trigger. The temporary place button
      // disappears when the deck finishes loading. Resume on the walk.
      go('observatory');expansion.openAtFixture(initialExhibit,engine?canvas:undefined);
    }else if(initialExhibit==='observatory-sky'&&!interacted){
      // Let walkers see and operate the same physical instrument as normal arrivals.
      go('observatory');
      if(focused||!engine)expansion.openObservatory();
    }else if(museumEntry&&!interacted){
      const shadow=initialExhibit==='museum-shadow';
      // Fit the scene before the modal prevents the page from scrolling.
      go(shadow&&engine?'museum-shadow':'museum',true);
      if(shadow)showShadow(nearButton);
      else openPlinth();
    }else if(initialMetro&&!interacted){
      if(engine?.startMetroLesson())canvas.focus({preventScroll:true});
      else {go('metro-centre');expansion.openAction();}
    }else if(teachingEntry&&!interacted){
      go(initialExhibit);
      expansion.openAction();
    }else if(initialExhibit==='body-composition'&&!interacted){
      engine?.restore(biaApproach);
      openBodyComposition(engine?canvas:$('location'));
    }else if(location.hash==='#shorts'&&!interacted&&!dialog.open){
      expansion.openShorts($('city-map-featured'));
    }else if(wantsLab&&state.hall==='physics')openExhibit('physics');
    else if(['spaceport','fire-station','police-station','sports','passenger-pier','aviation-terminal','observatory','camp-visitor','physics','plaza'].includes(initialPlace)&&cityQuery.has('goal')){
      passportModule().then(({followGoal})=>{
        if(location.search===cityURL.search&&!dialog.open)followGoal(cityQuery.get('goal'),passportOptions());
      }).catch(error=>console.warn('學習護照引導未載入，可沿館內指示自行前往。',error));
    }
  }
})();
