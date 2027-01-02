import {hudRects,observationSlot} from './path-hud.js';
import {walkKey} from './walk-keys.js';
import {atRainWing,rainAddress} from './architecture/rain-plan.js';
import {rainGate} from './power-hall.js?v=city-power-hall-1';
import {twinkleSeal,fieldDesks,challenges} from './challenge-labels.js?v=1';
import {loadVideoCatalog} from '../video-catalog.js';
import {skyEntry} from './sky-frame.js';
import {mallDirections} from './mall-layout.js';
import {readingList,campusPlaces} from './architecture/learning-plan.js';
import {hospitalLobby} from './hospital-lobby.js?v=city-hospital-lobby-1';
import {fireLookoutAlt,fireLookoutFallback} from './fire-lookout.js?v=island-streets-1';
import {readingArticle,readingFallback} from './campus-reading.js?v=city-campus-reading-1-sign-1';
import {plazaParallaxFallback} from './plaza-parallax.js?v=city-plaza-parallax-1-copy-1';
import {courtFallback,courtNote} from './rain-court.js?v=city-rain-court-1';
import {isMarketLocation,marketFallback,marketNote} from './neighborhood-market.js?v=city-neighborhood-market-1';
import {districts, districtById, featuredDistricts, layoutObservationPins} from './districts.js?v=island-streets-1';
import {cityReading,element} from './reading.js?v=estuary-pilot';
import {createWaferUI} from './wafer-line-ui.js?v=city-shared-batch-1';
import {waferStationById,waferStop} from './architecture/wafer-plan.js';

const byId=id=>document.getElementById(id);
const cityArticles=()=>typeof knowledgeArticleListings==='undefined'?[]:knowledgeArticleListings;
const cityCards=()=>typeof knowledgeCardRecords==='undefined'?[]:knowledgeCardRecords;
const bookRoutes=()=>typeof labContentRoutes==='undefined'?{articles:{},scenes:{}}:labContentRoutes;

const studyTitles={flight:'前往登艙',human:'操作人體模型',space:'使用望遠鏡'};
let skyAttempt=0;
const studyModules={
  human:()=>import('./human-study.js'),
  flight:()=>import('./flight/mission.min.js?v=island-lift-1'),
  space:async()=>{
    const {spaceStudy,createIslandSky}=await (skyAttempt?
      import('./sky-study.min.js?v=island-twinkle-1&retry='+skyAttempt):
      import('./sky-study.min.js?v=island-lift-1'));
    return {spaceStudy:options=>spaceStudy({...options,createIslandSky})};
  }
};

const labels={ecology:'生態',universe:'宇宙',human:'人體',agriculture:'農業',physics:'物理'};
// Generated article listings use display names; knowledge cards use stable topic keys.
function cityTopicResources(topic,articles,cards){
  const display=labels[topic];
  return [
    ...articles.filter(record=>record.topic===topic||(display&&record.topic===display)).map(record=>({name:record.name,article:record.href})),
    ...[...cards].filter(record=>record.topic===topic).map(record=>({name:record.name,card:record.id}))
  ];
}
const regionGroups=[
  ['水岸與海洋',place=>!place.band&&['estuary','stream','lake','rock','reef','dune','ocean'].includes(place.terrain)],
  ['森林與高山',place=>!place.band&&['broadleaf','mixed','conifer','alpine','grass','ridge'].includes(place.terrain)],
  ['山地植群',place=>place.band]
];

function mapRegionLabel(place){
  if(['ecosystem-mixed','ecosystem-conifer','ecosystem-alpine'].includes(place.id))return place.name+'（場景）';
  if(place.id==='mountain-band-alpine')return place.name+'（植群帶）';
  return place.name;
}

export function createCityExpansion({go,showDialog,getEngine,observationEntry,initialWater='low',fromIsland=false,appendExperimentSearch,onExitSky,onPowerStage,onLine}){
  const cards=new Map(cityCards().map(record=>[record.id,record])), routes=bookRoutes();
  const panel=byId('city-place-controls'), pins=byId('city-observation-pins'), action=byId('city-place-action');
  const viewport=byId('city-study-view'), controls=byId('city-study-controls'), viewer=byId('viewer');
  const directory=byId('city-map'), mapToggle=byId('city-map-toggle'), placeToggle=byId('city-place-toggle');
  const featuredMap=byId('city-map-featured');
  const studies=new Map(), markerById=new Map();
  const scenes=new Map(Object.values(routes.scenes).map(record=>[record.id,record]));
  const waterByScene=new Map();
  if(observationEntry)waterByScene.set(observationEntry.id,initialWater);
  let location='', initialized='', activeStudy=null, launchId=0, currentStage=null, studyOpener=null, menu='', menuOpener=null;
  let twinkle,twinkleRetry=0,filmRetry=0;
  let shorts,fromShorts;
  byId('island-shorts').onclick=e=>openShorts(e.currentTarget);
  async function openShorts(trigger,selected){
    const dialog=byId('exhibit'),body=byId('exhibit-body');
    if(dialog.open)return;
    showDialog('resource','島上短片',trigger,'知識實驗室 · 影片資料區');
    const request=shorts=new AbortController();
    const reserve=n=>getEngine()?.overlayMemory?.(n)??true;
    async function load(retry=false){
      body.replaceChildren(element('p','正在讀取片單…',{role:'status'}));
      try{
        const path='./video-shelf.min.js?v=1';
        const {openShelf}=await import(retry?path+'&retry='+Date.now():path);
        if(request.signal.aborted||!dialog.open)return;
        openShelf({body,selected,signal:request.signal,reserve,places:districtById,challenges,
          hasDesk:f=>!!f.exercise||f.exhibit===twinkleSeal.id,
          visit(film){
            dialog.close();closeMenu();
            fromShorts=film;
            if(location!==film.place||placeToggle.hidden)go(film.place,true,mapToggle.id);
            else showFilmStop();
          }});
      }catch{
        if(request.signal.aborted||!dialog.open)return;
        body.replaceChildren(element('p','片單暫時無法載入。仍可關閉回到原處。',{role:'status'}),
          makeButton('重試片單',()=>load(true)));
      }
    }
    await load();
  }
  function showFilmStop(){
    if(!fromShorts||location!==fromShorts.place||placeToggle.hidden)return;
    const film=fromShorts;
    fromShorts=null;
    requestAnimationFrame(()=>{
      if(location!==film.place||placeToggle.hidden||byId('exhibit').open)return;
      if(menu!=='place')toggleMenu('place',placeToggle);
      panel.scrollTop=0;
      const entry=film.exhibit===twinkleSeal.id?byId('tw-card'):film.exercise?byId('field-card'):
        [...panel.querySelectorAll('[data-video]')].find(b=>b.dataset.video===film.id);
      entry?.focus({preventScroll:true});
    });
  }
  // Additional films need only a record at an existing place. The dedicated
  // measurement and field desks above keep their original interactions.
  async function extraFilms(id){
    const lib=await loadVideoCatalog().catch(()=>null);
    if(!lib||!id||location!==id||menu!=='place')return;
    for(const film of lib.atPlace(id)){
      if(film.exhibit===twinkleSeal.id||film.exercise)continue;
      if([...panel.querySelectorAll('[data-video]')].some(b=>b.dataset.video===film.id))continue;
      const card=makeButton('短片 · '+film.subject,()=>openShorts(card,film.id),
        {'data-video':film.id,'aria-haspopup':'dialog',class:'local-short'});
      inspect.before(card);
    }
  }
  const skyLesson=()=>loadVideoCatalog().then(m=>m.lessonFor(twinkleSeal),()=>twinkleSeal);
  function twinkleButton(id,look){
    const card=id==='tw-card';
    const btn=makeButton(twinkleSeal.name,()=>openTwinkle(btn,look?.(),card),{id});
    if(card){
      const title=element('span',twinkleSeal.name);
      const detail=element('small','測四秒星光');
      const poster=element('span','✦',{'aria-hidden':'true'});
      title.append(detail);btn.replaceChildren(poster,title);
      skyLesson().then(({film,clip,youtube})=>{
        if(!btn.isConnected||!film)return;
        btn.dataset.video=film.id;
        btn.title=film.title;
        if(clip?.video){
          detail.textContent='看 '+Math.round(film.editions['zh-Hant-wide'].seconds)+' 秒短片';
          detail.append(element('span','，再測星光'));
          poster.textContent='▶︎';
          poster.style.backgroundImage='linear-gradient(#06132c40,#06132c40),url("'+film.cover+'")';
        }
        if(youtube)btn.after(element('a','YouTube ↗',{href:youtube,id:'tw-youtube',target:'_blank',
          rel:'noopener noreferrer','aria-label':film.title+' · YouTube（另開分頁）'}));
      });
    }
    return btn;
  }
  async function openTwinkle(trigger,field,play=false){
    const body=byId('exhibit-body');
    showDialog('resource',twinkleSeal.name,trigger,'觀月台 · '+twinkleSeal.zone);
    const request=twinkle=new AbortController();
    const record=await skyLesson();
    if(request.signal.aborted||!byId('exhibit').open)return;
    const film=play&&!!record.clip?.video;
    body.append(element('p',film?'正在準備短片…':'正在準備星光測量板…',{role:'status'}));
    const reserve=n=>getEngine()?.overlayMemory?.(n)??true;
    try{
      const path='./sky-twinkle.min.js?v=1',lesson='./short-lesson.js?v=1';
      const [mod,player]=await Promise.all([import(twinkleRetry?path+'&retry='+twinkleRetry:path),
        film?import(filmRetry?lesson+'&retry='+filmRetry:lesson).catch(()=>null):null]);
      if(request.signal.aborted||!byId('exhibit').open)return;
      const show=()=>mod.openMeter({body,field,play:player?.playLesson,reserve,signal:request.signal,record});
      if(film&&!player){
        filmRetry++;
        const actions=element('div',null,{class:'city-study-row'});
        actions.append(makeButton('重試短片',()=>{request.abort();openTwinkle(trigger,field,true);}),
          makeButton('直接測量',show));
        body.replaceChildren(element('p','播放器未載入。仍可直接測量星光。',{role:'status'}),actions);
      }else show();
    }catch{
      if(request.signal.aborted)return;
      request.abort();twinkleRetry++;
      body.replaceChildren(element('p','測量板未載入。星光穿過流動的空氣，有時聚攏、有時散開，亮度便有起伏。',{role:'status'}),
        makeButton('重試測量',()=>openTwinkle(trigger,field,play)));
    }
  }
  const makeButton=(label,callback,attrs={})=>{
    const item=element('button',label,{type:'button',...attrs});
    item.onclick=callback;return item;
  };
  const reading=cityReading({body:byId('exhibit-body'),title:byId('exhibit-title'),hall:byId('exhibit-hall'),
    close:byId('close-exhibit'),dialog:byId('exhibit'),back:byId('city-reader-back'),cards,routes,showDialog,chooseDestination});
  const visit=(label,id)=>makeButton(label,()=>{
    const opener=menu==='map'?(menuOpener||mapToggle).id:null;
    closeMenu();go(id,true,opener);
  },{'data-place-id':id});
  const row=()=>element('div',null,{class:'city-study-row'});
  const status=element('p',null,{role:'status',class:'city-study-loading'});
  const stopButton=makeButton('回到原處',()=>leave(true),{class:'city-study-return'});
  const studyHeader=element('div',null,{class:'city-study-header'});
  studyHeader.append(status,stopButton);controls.append(studyHeader);
  const focusStage=node=>node.focus({preventScroll:true});

  function resources(topic,trigger){
    reading.topic(labels[topic]||'城市',cityTopicResources(topic,cityArticles(),cards.values()),trigger);
  }
  function chooseDestination(url,close){
    const file=url.pathname.split('/').pop().replace(/(?:\.html)?$/,'.html');
    const key=file==='ecosystem-mountain-band.html'?file+'?zone='+url.searchParams.get('zone'):file;
    const destination=routes.destinations?.[key]?.id;
    if(districtById.has(destination)){close();go(destination,true);return true;}
    if(file==='ecology-profile.html'){
      const scene=url.searchParams.get('scene');
      close();go(districtById.has(scene)?scene:'ecosystem-estuary',true);return true;
    }
    if(file==='human-body.html'){
      close();go('hospital',true);enter('human');return true;
    }
    if(['moon-phase.html','radio.html','galaxy.html'].includes(file)){
      close();go('observatory',true);
      enter('space',action,file==='radio.html'?'radio':file==='galaxy.html'?'solar':'phase');
      return true;
    }
    if(file==='quantum.html'){close();go('physics',true);return true;}
    return false;
  }
  function readButton(label,href,place){
    const button=makeButton(label,()=>reading.article(href,button,place));
    return button;
  }
  function cardButton(id,name,place){
    const button=makeButton(name,()=>reading.card(id,button,place));
    return button;
  }
  const mapContent=byId('city-map-content');
  const backPath=makeButton('',()=>{
    closeMenu(true);
    getEngine()?.walkConnection(true);
  },{id:'campus-return'});
  backPath.hidden=true;
  mapContent.before(backPath);
  const central=element('section',null,{class:'city-map-group'});
  const entrances=row();
  entrances.append(visit('中央廣場','plaza'),visit('物理實驗樓','physics'),visit('美術館','art-gallery'),visit('博物館','museum'),visit('西側體育館','sports'),
    ...featuredDistricts.slice(1).map(id=>visit(districtById.get(id).name,id)));
  // The west entrance is an independently addressable door, like the
  // market beside the boutique. Both sides still load the same workshop.
  if(rainGate)entrances.firstElementChild.after(visit(rainGate.name,rainGate.id));
  central.append(element('h3','廣場及周邊'),entrances);
  mapContent.append(central);
  // Keep the three connections together, with one visit button per place.
  const routesFirst=['island-station','metro-centre','shuttle-plaza'].map(id=>districtById.get(id));
  for(const name of new Set([...routesFirst,...campusPlaces,...districts].map(place=>place.districtGroup).filter(Boolean))){
    const group=element('section',null,{class:'city-map-group'}), destinations=row();
    destinations.append(...districts.filter(place=>place.districtGroup===name).map(place=>visit(place.name,place.id)));
    if(name===districtById.get('clothing-shop').districtGroup)destinations.append(visit('鄰里市場','market'));
    group.append(element('h3',name),destinations);mapContent.append(group);
  }
  for(const [name,filter] of regionGroups){
    const group=element('section',null,{class:'city-map-group'}),destinations=row();
    for(const place of districts.filter(place=>place.kind==='ecology'&&filter(place)))destinations.append(visit(mapRegionLabel(place),place.id));
    group.append(element('h3',name),destinations);mapContent.append(group);
  }
  const mapCount=mapContent.querySelectorAll('button').length;
  const localTitle=element('h2',null,{class:'city-local-title',id:'city-place-title'});
  const localNote=element('p',null,{class:'city-local-note'});
  const localActions=row(), localPlaces=row();
  const waferShift={
    preparation(){
      const engine=getEngine();
      if(!engine?.wearingGown())return '回更衣室穿無塵衣';
      if(!engine.waferAirDone())return '先到風淋室';
      return engine.waferReady()?'':'回到機台叫送晶圓盒';
    },
    stroke:id=>getEngine()?.waferStroke(id),
    sign:ok=>getEngine()?.waferChecked(ok),
    resume(i){
      const engine=getEngine();
      if(!engine)return;
      closeMenu();
      if(!engine.wearingGown()||!engine.waferAirDone())
        return engine.toStation('wafer-hall',engine.wearingGown()?waferStop.air:waferStop.change,undefined,true);
      return engine.toStation('wafer-hall',i-1);
    },
    toMonitor(open){
      closeMenu();
      return getEngine()?.toStation('wafer-hall',waferStop.monitor,()=>queueMicrotask(()=>{
        if(location!=='wafer-hall'||!waferMount)return;
        const atDesk=byId('building-use');
        if(atDesk&&!atDesk.hidden&&atDesk.dataset.equipment==='studyYield')open(atDesk);
      }),true);
    }
  };
  let waferMount=null, waferRun=null, powerMount=null, powerReady=false,flatGallery=false,gridBench=-1;
  let observedExhibit=false, exhibitRoute=null, exhibitRouteDetails=null;
  const placeClose=makeButton('關閉',()=>closeMenu(true),{'aria-label':'關閉觀察選單'});
  const resumeWalk=makeButton('繼續走動',()=>{
    const world=byId('world');
    if(resumeWalk.hidden||world.hidden)return;
    const wasInline=inlineDrawer('place');
    closeMenu();
    if(wasInline)viewer.scrollIntoView?.({block:'nearest',behavior:'instant'});
    focusStage(world);
  });
  resumeWalk.hidden=true;
  const mapClose=byId('city-map-close');
  const localHeader=element('header',null,{class:'city-drawer-head'});
  const localHeaderActions=element('div',null,{class:'city-drawer-actions'});
  localHeaderActions.append(placeClose,resumeWalk);
  localHeader.append(localTitle,localHeaderActions);
  // Occupy the same observation drawer as the other venues. Entering the
  // gym must never push the rest of the page down by an extra floor guide.
  const gymGuide=byId('sports-floor-guide');
  const inspect=makeButton('看建築全貌',()=>{
    closeMenu(true);getEngine()?.inspectBuilding();
  },{id:'building-view'});
  inspect.hidden=true;
  const sideTrip=makeButton('',()=>{
    closeMenu(true);
    getEngine()?.walkConnection('sky');
  },{id:'meridian-walk'});
  const roofWalk=makeButton('步行到'+rainAddress.name,()=>{
    closeMenu(true);getEngine()?.walkToGreenRoof();
  },{id:'green-roof-walk'});
  const portWalk=makeButton('',()=>{
    closeMenu(true);getEngine()?.walkConnection('port');
  },{id:'port-walk'});
  portWalk.hidden=sideTrip.hidden=true;
  panel.append(localHeader,inspect,localNote,portWalk,localActions,sideTrip,localPlaces,gymGuide);

  function updateMenus(){
    directory.hidden=menu!=='map';
    panel.hidden=menu!=='place';
    if(!panel.hidden)for(const img of panel.querySelectorAll('img[data-panel-src]')){
      img.src=img.dataset.panelSrc;
      delete img.dataset.panelSrc;
    }
    mapToggle.setAttribute('aria-expanded',String(menu==='map'));
    placeToggle.setAttribute('aria-expanded',String(menu==='place'));
    if(featuredMap){
      featuredMap.setAttribute('aria-expanded',String(menu==='map'));
      featuredMap.textContent=menu==='map'?'關閉完整地圖':'看完整地圖（'+mapCount+' 處）';
    }
    if(action.hasAttribute?.('aria-controls'))action.setAttribute('aria-expanded',String(menu==='place'));
  }
  const hasWalkButtons=()=>!byId('building-visit').hidden||!byId('building-use').hidden;
  function inlineDrawer(id){
    if(document.fullscreenElement||byId('city-scene').classList.contains('scene-expanded'))return false;
    if(id==='place'&&powerMount)return true;
    if(id==='place'&&hasWalkButtons()&&!panel.hasAttribute('data-city-open-exhibit'))
      return matchMedia('(max-width: 850px), (max-height: 540px)').matches;
    return (id==='map'||(id==='place'&&(['island-station','aviation-terminal','passenger-pier','metro-station'].includes(panel.dataset.cityLandmark)||panel.hasAttribute('data-city-open-exhibit'))))
      && globalThis.matchMedia?.('(max-width: 700px)').matches;
  }
  function closeMenu(restore=false){
    if(!menu)return false;
    const trigger=menuOpener||(menu==='map'?mapToggle:placeToggle);
    const restoreDrawer=restore&&inlineDrawer(menu);
    menu='';menuOpener=null;setExhibitMode(false);updateMenus();
    if(restore&&!trigger.hidden){
      if(restoreDrawer||trigger===featuredMap){
        // Returning to a lower HUD row alone can leave the top controls
        // clipped. Restore the whole scene whenever it fits on screen.
        const target=viewer.contains(trigger)&&viewer.clientHeight<=window.innerHeight?viewer:trigger;
        target.scrollIntoView?.({block:'nearest',behavior:'instant'});
      }
      trigger.focus({preventScroll:true});
    }
    return true;
  }
  function setExhibitMode(enabled){
    if(!enabled&&viewer.classList.contains('city-demo'))getEngine()?.stopAtStation?.();
    viewer.classList.toggle('city-demo',Boolean(enabled&&!flatGallery&&getEngine()&&(powerMount||waferMount)));
    if(enabled)panel.setAttribute('data-city-open-exhibit','');
    else panel.removeAttribute('data-city-open-exhibit');
    if(powerMount){
      localNote.hidden=enabled&&!flatGallery;
      powerMount.hidden=!enabled;
      if(enabled&&powerReady){
        if(gridBench>=0&&gridStep!==gridBench){gridStep=gridBench;powerController?.select(gridStep);}
        syncPowerExhibit(powerMount);
      }
      else if(powerMount.querySelector('details'))powerMount.querySelector('details').open=false;
      return;
    }
    if(!exhibitRouteDetails)return;
    localNote.hidden=enabled;
    exhibitRoute.hidden=enabled;
    exhibitRouteDetails.hidden=!enabled;
    if(!enabled)exhibitRouteDetails.open=false;
  }
  function toggleMenu(id,trigger=null,openExhibit=false){
    closePort();
    if(menu===id){
      if(!openExhibit||panel.hasAttribute('data-city-open-exhibit')){closeMenu(true);return;}
      // The open route drawer can switch straight to the intentionally selected exhibit.
    }
    menu=id;menuOpener=trigger;setExhibitMode(openExhibit);updateMenus();
    if(id==='map'&&selectedTour)directory.scrollTop=0;
    if(id==='place'&&!openExhibit)extraFilms(location);
    if(openExhibit)panel.scrollTop=0;
    if(openExhibit&&viewer.classList.contains('city-demo')){
      viewer.scrollIntoView?.({block:'start',behavior:'instant'});
    }else if(inlineDrawer(id))(id==='map'?directory:panel).scrollIntoView?.({block:openExhibit?'start':'nearest',behavior:'instant'});
    (id==='map'?mapClose:placeClose).focus({preventScroll:true});
  }
  // A place drawer supplies context for the current stop. A click, tap or
  // shortcut can carry on walking without finding a second Close control.
  viewer.addEventListener('click',event=>{
    if(menu==='place'&&event.target.closest?.('#building-visit,#building-use,#rail-direction,#near-action,#rail-action'))
      closeMenu();
  },true);
  panel.addEventListener('keydown',event=>{
    if(menu!=='place'||event.defaultPrevented||event.altKey||event.ctrlKey||event.metaKey||
      event.target.closest('input,textarea,select,[contenteditable]')||panel.hasAttribute('data-city-open-exhibit'))return;
    if(event.isComposing)return;
    const key=walkKey(event);
    const button=key==='F'?byId('building-visit'):key==='E'?
      viewer.querySelector('.viewer-bottom [aria-keyshortcuts~="E"]:not([hidden])'):null;
    if(!button||button.disabled||!button.getClientRects().length)return;
    event.preventDefault();
    if(!event.repeat)button.click();
  });
  mapToggle.onclick=()=>toggleMenu('map');
  if(featuredMap){
    featuredMap.onclick=()=>{
      if(mapToggle.hidden)return;
      toggleMenu('map',featuredMap);
      if(menu==='map')directory.scrollIntoView?.({block:'nearest',behavior:'instant'});
    };
    updateMenus();
  }
  placeToggle.onclick=()=>toggleMenu('place',placeToggle,observedExhibit);
  mapClose.onclick=()=>closeMenu(true);

  function openObservation(observation,trigger){
    const place=districtById.get(observation.scene);
    if(!place||place.id!==location)return;
    const scene=scenes.get(place.id), entry=scene?.reading[observation.point];
    const pointLink=entry?{href:(entry.article||scene.article)+'#'+entry.section,label:entry.label,expand:entry.expand}:null;
    reading.card(observation.card,trigger,place.name,pointLink);
  }
  function mountObservation(place,observation){
    const button=makeButton(observation.label,()=>{
      const trigger=markerById.get(observation.id);
      openObservation(observation,trigger);
    },{class:'city-world-pin','aria-haspopup':'dialog',title:observation.cue});
    button.dataset.featured=String(observation.featured===true);
    if(observation.id==='conifer-gold')button.classList.add('gold-wing-pin');
    button.hidden=true;pins.append(button);markerById.set(observation.id,button);
    const name=makeButton(observation.label,()=>openObservation(observation,name),{'aria-haspopup':'dialog',title:observation.cue});
    localActions.append(name);
  }
  const fieldCards={
    'ecosystem-estuary':'roots',
    'ecosystem-coast':'tide-pool',
    'ecosystem-nearshore':'coral-bleaching',
    'ecosystem-ocean':'marine-snow'
  };
  function ecology(place){
    const fieldCard=cards.get(fieldCards[place.id]);
    if(fieldCard)localPlaces.append(cardButton(fieldCard.id,'讀知識卡：'+fieldCard.name,place.name));
    for(const observation of place.observations)mountObservation(place,observation);
    if(getEngine()&&['rock','reef','ocean'].includes(place.terrain)){
      const direction=place.terrain==='ocean'?'沿海底步道繼續往下，回頭可沿同一路上岸。':'沿淺色步道往海裡走，可一路走到海床。';
      localNote.textContent=direction+' '+localNote.textContent;
    }
    const scene=scenes.get(place.id);
    const band=place.band&&window.mountainBands?.[place.id.slice('mountain-band-'.length)];
    if(band){
      localNote.textContent=band.body;
      for(const [href,,label] of band.scene){
        const id=href.replace(/\.html$/,'');
        if(districtById.has(id))localPlaces.append(visit(label,id));
      }
    }
    const parent=scenes.get(place.parent);
    const article=scene?.article||parent?.article;
    const section=scene?.section||parent?.section;
    if(article)localPlaces.append(readButton('原地看棲地圖解',article+(section?'#'+section:''),place.name));
    if(scene?.observationRoute){
      const route=scene.observationRoute;
      const lake=place.id==='ecosystem-lake';
      const profileLink=element('a','在'+route.label+'剖面找'+route.pointLabel);
      const readHref=lake?'ecosystem-lake-waterline.html#read-waterline':'ecosystem-estuary-shorebirds.html#estuary-water-level';
      localPlaces.append(readButton(lake?'讀水位和臺灣水韭':'讀潮位和水鳥',readHref,place.name));
      const waterStatus=element('span',null,{class:'city-water-state',role:'status'});
      const low=makeButton(route.low.label,()=>water('low'));
      const high=makeButton(route.high.label,()=>water('high'));
      function water(value){
        waterByScene.set(place.id,value);
        const query=new URLSearchParams({scene:place.id,locate:route.observationId,[route.waterParam]:value});
        if(fromIsland)query.set('ecoEntry','island');
        profileLink.href='ecology-profile.html?'+query;
        getEngine()?.setWater?.(place.id,value);
        low.setAttribute('aria-pressed',String(value==='low'));
        high.setAttribute('aria-pressed',String(value==='high'));
        waterStatus.textContent=route[value].description;
      }
      localActions.prepend(low,high,waterStatus);
      localPlaces.append(profileLink);
      water(getEngine()?.getWater?.(place.id)??waterByScene.get(place.id)??'low');
    }
    const next=[...place.neighbors??[]];
    if(place.id==='ecosystem-forest')next.push(['ecosystem-broadleaf','走向闊葉林'],['ecosystem-mixed','走向混合林'],['ecosystem-conifer','走向冷杉林']);
    if(place.id==='ecosystem-alpine')next.push(['ecosystem-ridge','走向岩稜'],['ecosystem-grass','走向箭竹草坡']);
    for(const [id,label] of next)if(districtById.has(id))localPlaces.append(visit(label,id));
    const materials=makeButton('生態圖解與知識卡',()=>resources('ecology',materials));
    localPlaces.append(materials);
  }
  const farmReadings={
    studyLeaf:['看番茄葉上的線索','pesticide.html#page=1'],
    studyInsects:['看田間的天敵','natural-enemies',true],
    studyWash:['讀蔬果清洗','pesticide.html#page=8']
  };
  function farm(place){
    for(const [name,id,card] of Object.values(farmReadings)){
      localActions.append(card?cardButton(id,name,place.name):readButton(name,id,place.name));
    }
    for(const id of ['ipm','preharvest-interval','pesticide-mrl']){
      const card=cards.get(id);
      if(card)localPlaces.append(cardButton(id,card.name,place.name));
    }
  }
  function stationLearning(){
    const lesson=element('section',null,{class:'city-landmark-learning','aria-label':'站前觀察'});
    lesson.append(element('h3','站前找三處'),
      element('p','找出金屬折頂下的站徽、通往月台的黃線，以及通往接駁站的橘色站牌。要轉乘公車，該往哪走？'));
    const answer=element('details');
    answer.append(element('summary','核對我的觀察'),
      element('p','站徽下是大廳入口。進站後沿黃線走過驗票口就到月台。轉乘接駁車則從大廳回到站前，面向正門時往右找橘色站牌。'));
    lesson.append(answer);
    return lesson;
  }
  function appendExhibitRoute(place, routeText){
    exhibitRoute=element('div',null);
    exhibitRoute.append(element('p',routeText,{class:'city-local-note'}));
    exhibitRouteDetails=element('details',null,{class:'city-exhibit-route'});
    exhibitRouteDetails.hidden=true;
    exhibitRouteDetails.append(element('summary','查看進出與回程路線'),
      element('p',place.summary,{class:'city-local-note'}),element('p',routeText,{class:'city-local-note'}));
    localActions.append(exhibitRoute);
  }
  const catalogue=typeof labContentCatalog==='undefined'?null:labContentCatalog;
  function canonicalPlace(place){
    return catalogue?.destinations?.find(row=>row.id===place.id&&!row.searchHidden&&row.type==='scene');
  }
  // A topic guide reuses the island's doors and existing navigation. Only
  // the guide URL opts in. An ordinary visit does not change the map.
  function itinerary(place){
    if(!place?.href.startsWith('knowledge-city.html?place='))return;
    const guide=catalogue.guides.find(g=>g.id===place.topic);
    if(!guide)return;
    const stops=catalogue.destinations.filter(p=>!p.searchHidden&&p.type==='scene'&&
      p.topic===guide.id&&districtById.has(p.id));
    const index=stops.indexOf(place);
    if(index<0)return;
    const back=document.querySelector('[data-experiment-search-return]:not([hidden])');
    const page=new URL(guide.href,window.location.href);
    page.hash=place.id;
    if(back)page.searchParams.set('searchReturn',back.getAttribute('href'));
    return {guide,stops,index,back,page};
  }
  // The guide does not change the active game or passport. Use the same
  // stop for the heading and map, including after Back and Forward.
  let selectedTour=null;
  function syncGuide(){
    const params=new URLSearchParams(window.location.search);
    const station=canonicalPlace({id:params.get('place')});
    const tour=params.has('guide')&&station?.topic===params.get('guide')&&itinerary(station);
    byId('topic-lead')?.remove();
    directory.querySelector('.topic-stops')?.remove();
    selectedTour=tour||null;
    if(!tour)return;
    const {stops,index,guide,page,back}=tour,next=stops[index+1];
    const count=(index+1)+' / '+stops.length+'　'+station.name;
    const lead=element('section',null,{id:'topic-lead','aria-label':guide.name});
    lead.append(element('strong',catalogue.topics[guide.id]+'　'+count),
      next?makeButton('開地圖換站',()=>toggleMenu('map',mapToggle)):element('a','回導覽',{href:page.href}),
      element('p',station.summary));
    byId('island-stops').after(lead);
    const bar=element('nav',null,{class:'topic-stops','aria-label':guide.name});
    bar.append(element('strong',count));
    if(next)bar.append(makeButton('下一站 · '+next.name,()=>{
      const opener=(menuOpener||mapToggle).id;
      closeMenu();go(next.id,true,opener);
    }));
    bar.append(element('a','回'+guide.name,{href:page.href}));
    if(back)bar.append(element('a',back.textContent,{href:back.href}));
    directory.querySelector('.island-map-tools').before(bar);
    directory.scrollTop=0;
  }
  function guideHint(){
    if(!selectedTour)return;
    const station=selectedTour.stops[selectedTour.index];
    if(station.id!==location)return;
    const p=getEngine()?.snapshot();
    const [x,z]=districtById.get(location).entry;
    if(p&&Math.hypot(p.x-x,p.z-z)<1.4)return station.action;
  }
  function guideAddress(id){
    const stop=selectedTour?.stops.find(place=>place.id===id);
    if(!stop)return;
    const target=new URL(stop.href,window.location.href);
    if(selectedTour.back)target.searchParams.set('returnTo',selectedTour.back.getAttribute('href'));
    return target;
  }
  function renderPlace(place,cinemaFallback=false){
    if(['island-station','island-sports'].includes(place?.id))panel.dataset.cityLandmark='island-station';
    else if(['aviation-terminal','passenger-pier','power-hall'].includes(place?.id))panel.dataset.cityLandmark=place.id;
    else if(['metro-centre','metro-campus'].includes(place?.id))panel.dataset.cityLandmark='metro-station';
    else delete panel.dataset.cityLandmark;
    waferRun?.unmount();
    syncPowerExhibit(null);
    panel.querySelector('.tw-entry')?.remove();
    for(const card of panel.querySelectorAll('.local-short'))card.remove();
    panel.querySelector('#field-card')?.remove();
    pins.replaceChildren();markerById.clear();localActions.replaceChildren();localPlaces.replaceChildren();waferMount=null;powerMount=null;exhibitRoute=null;exhibitRouteDetails=null;
    localNote.hidden=false;
    // On a trail without species pins, name the observation visitors can open.
    placeToggle.textContent=place?.band?'看植群':place?.kind==='ecology'&&!place.observations.length?'看棲地':'觀察';
    if(!place){localTitle.textContent='';localNote.textContent='';return;}
    const desk=fieldDesks.find(d=>d.place===place.id);
    if(desk){
      const card=makeButton(desk.button,()=>openDuty('field',placeToggle),{id:'field-card','aria-haspopup':'dialog'});
      card.append(element('span',desk.seals.length>1?'入營、原理對照與指揮官':'原理圖解',{style:'font-weight:500;margin-left:.75em'}));
      inspect.before(card);
    }
    const habitat=place.kind==='ecology';
    const shared=canonicalPlace(place);
    localTitle.textContent=cinemaFallback?'電影院・2樓':shared?.name??place.name;
    localNote.textContent=!getEngine()&&place.id==='island-station'?'圖文版｜金屬折頂下是車站大廳，左側售票，正前方通往島內線月台，站外右側可轉乘接駁車。'
      :!getEngine()&&place.id==='police-station'?'藍白門廊與市民資訊廳是虛構的公共空間。'
      :!getEngine()&&place.id==='fire-station'?'中央行人門通往值勤室，左側是車庫。從訓練塔過橋可到二樓防災教育室。圖文版不提供步行。'
      :place.summary||'看這一帶的植被，再沿步道往其他棲地。';
    const tour=itinerary(shared);
    if(tour){
      const {article,term:key,subject}=shared.reading||{};
      const term=cards.get(key);
      if(article&&term){
        localActions.append(readButton('圖解 · '+(subject||term.articleTitle),article,place.name),
          cardButton(term.id,'詞卡 · '+term.name,place.name));
      }
      // Sending a visitor back to this exact scene would reset their work.
      // Cross-link to its spot in the illustrated itinerary instead.
      localActions.append(element('a',tour.guide.name,{href:tour.page.href,class:'topic-guide-link'}));
    }else if(shared){
      localNote.textContent=shared.summary;
      if(place.summary&&place.summary!==shared.summary)localActions.append(element('p',place.summary,{class:'city-local-note'}));
      const card=element('details',null,{class:'city-city-catalogue'});
      card.append(element('summary','場景資料'));
      if(shared.cover){
        const figure=element('figure');
        // A lazy image may still load when the hidden card is replaced
        // on a district crossing. Attach the URL only for a real reader.
        const photo=element('img',null,{alt:shared.alt??shared.name+'封面',width:'320',height:'160'});
        card.addEventListener('toggle',()=>{
          if(card.open&&card.isConnected&&!photo.hasAttribute('src'))photo.src=shared.cover;
        });
        figure.append(photo,element('figcaption',shared.caption??''));
        card.append(figure);
      }
      card.append(element('a','從場景頁繼續看',{href:shared.href}));
      localActions.append(card);
    }
    if(habitat)ecology(place);
    if(place.kind==='agriculture')farm(place);
    if(place.id==='hospital')localActions.append(element('p',getEngine()?hospitalLobby.route:hospitalLobby.fallback,{class:'city-local-note'}));
    if(place.metro){
      localActions.append(element('p',getEngine()
        ?'從地面入口下樓到 B1，走到青綠色候車標記。看到「候車」就按一下。車停穩後按「上車」，再按「發車」。到站後先按「下車」，再沿出口標示上樓回到地面。'
        :'這是圖文版，不能搭車或步行。',{class:'city-local-note'}));
      if(place.id==='metro-centre')localActions.append(element('p',getEngine()?'往客運棧橋：從地面入口沿青綠標線向南走。回來跟金黃標線，不必搭車。':'從站外沿港灣步道可到客運棧橋。',{class:'city-local-note'}));
      if(place.id==='metro-campus'&&!getEngine())localActions.append(element('p',plazaParallaxFallback,{class:'city-local-note'}));
      if(place.id==='metro-campus'&&!getEngine()){
        const b02=readButton('讀 B02',readingArticle,'開架閱覽角・B02');
        b02.setAttribute('aria-haspopup','dialog');
        localActions.append(element('p',readingFallback,{class:'city-local-note'}),b02);
      }
      if(place.id==='metro-campus')localPlaces.append(visit('物理實驗樓','physics'),...campusPlaces.map(p=>visit(p.name,p.id)));
      else if(!getEngine())localPlaces.append(visit('看校園站圖文','metro-campus'));
    }else if(place.kind==='urban'){
      if(campusPlaces.includes(place)){
        const school=place.id==='school';
        const source=school?
          ['甘多小學 · Kéré Architecture','https://www.kerearchitecture.com/work/building/gando-primary-school-3']:
          ['北投分館 · 臺北市立圖書館','https://tpml.gov.taipei/News_Content.aspx?n=4F66F55F388033A7&s=8D29886CA91B88A4&sms=CFFFC938B352678A'];
        localActions.append(element('p',school?
          '今日課堂探究：先猜一猜，喝下 0.5 kg 水後體重上升，脂肪也會增加嗎？到自然角將量杯歸零後加水，觀察電子秤直接量到的總重變化；想查體脂估算原理，請點下方 C03。':
          '查書名，按架號取書。借書時核對書號，還書後由館員分類上架。A、B 兩架在門外也能找到。',{class:'city-local-note'}));
        for(const [code,title,key,card] of readingList){
          if(school&&!card)continue;
          localActions.append((card?cardButton(key,code+' '+title,place.name):readButton(code+' '+title,key,place.name)));
        }
        if(!school){
          const shelves=element('details',null,{class:'campus-shelves'});
          shelves.append(element('summary','按主題查館藏'));
          const books=row();
          for(const [topic,label] of Object.entries(labels)){
            const matches=cityTopicResources(topic,cityArticles(),cards.values());
            if(!matches.length)continue;
            const b=makeButton(label,()=>reading.topic(label,matches,b));
            books.append(b);
          }
          shelves.append(books);localActions.append(shelves);
        }
        const ref=element('details',null,{class:'campus-design'});
        const figure=element('img',null,{[panel.hidden?'data-panel-src':'src']:place.fallbackPoster,width:'800',height:'500',
          loading:'lazy',alt:school?'空氣從側窗進入，穿過天花開口，從上方屋簷排出。':'由門口看進去，左邊是閱覽席和人體書架，右邊是還書口。'});
        ref.append(element('summary',school?'校舍構造、自然通風與設計來源':'看建築設計與來源'),figure);
        if(school){
          ref.append(
            element('p','正門立面：中央為單一紅磚三角山牆與大鐘，左右對稱兩座紅磚通風塔，門廊下方懸掛校鈴。'),
            element('p','自然對流通風：涼風自兩側窗戶進入教室，室內暖空氣穿過天花板木條開縫上升，由外層挑高金屬遮陽屋頂下方排出；可在東窗實驗桌開啟氣流示範，或按上方「觀察 → 揭開屋頂」檢視夾層。'));
        }else{
          ref.append(element('p','從閱讀桌望向步道，看看深屋簷和直立木格柵怎麼遮陽。'));
        }
        ref.append(
          element('p','此處為島上原創的教學建築，空間和設備均為示意。'),
          element('a',source[0],{href:source[1],target:'_blank',rel:'noopener noreferrer'}));
        if(!school)ref.append(element('p','抬頭看入口的木拱，再找窗外一格格的六角框。'),
          element('a','卡加利中央圖書館 · Snøhetta',{href:'https://www.snohetta.com/projects/calgary-central-library',target:'_blank',rel:'noopener noreferrer'}));
        localActions.append(ref);
        localPlaces.append(visit('西側體育館','sports'),visit('捷運校園站','metro-campus'));
      }
      if(place.id==='shopping-centre'){
        localActions.append(element('p','長桌素材：KayKit Furniture Bits 1.0／Kay Lousberg（CC0 1.0）',{class:'city-local-note'}));
      }
      if(place.id==='fire-station'){
        if(!getEngine()){
          const play=makeButton('體驗消防接報 · 平面備援',()=>openDuty('intake',placeToggle));
          localPlaces.append(play);
        }
        const lookout=element('figure',null,{class:'city-local-note',style:'margin:.5rem 0'});
        lookout.append(element('img',null,{[panel.hidden?'data-panel-src':'src']:'city/fire-lookout.svg',width:'320',height:'193',
          loading:'lazy',alt:fireLookoutAlt,style:'display:block;max-width:100%;height:auto'}),
          element('figcaption',getEngine()?'觀察兩條視線，哪一條會被屋頂擋住？也可以沿街走到站外的望火樓示意牌。':fireLookoutFallback));
        localActions.append(lookout);
        appendExperimentSearch?.('city-fire-lookout','消防局望火樓',localPlaces,'scene');
      }
      if(place.id==='police-station'&&!getEngine())
        localPlaces.append(makeButton('體驗路口棋盤 · 平面備援',()=>openDuty('traffic',placeToggle)));
      if((place.id==='fire-station'||place.id==='police-station')&&!getEngine())
        localActions.append(element('p','這裡是虛構公共空間的圖文說明，不提供室內步行或現實服務。',{class:'city-local-note'}));
      if(place.id.startsWith('shuttle-')){
        const target={'shuttle-old':'island-station','shuttle-plaza':'plaza','shuttle-shops':'shopping-centre'}[place.id];
        localPlaces.append(visit('去'+(districtById.get(target)?.name||'中央廣場'),target));
        if(!getEngine())localActions.append(element('p','圖文版｜從橘色站牌辨認上車位置，這裡不能實際搭車。'));
      }
      if(place.id==='island-sports'){
        localPlaces.append(visit('西側體育館','sports'));
        if(!getEngine())localActions.append(element('p','圖文版｜地面火車連接知識島嶼站和體育館站。此處無法搭車。'));
      }
      if(place.id==='island-station'){
        localActions.append(stationLearning());
        appendExperimentSearch?.('knowledge-city','知識島嶼',localPlaces,'guide');
      }
      if(place.id==='wafer-hall'){
        appendExhibitRoute(place,'進門到更衣室換裝，再進風淋室。到 1 號機台叫送晶圓盒，走完八站到監控室抽驗、交班。黃色通道可自由參觀和離開。');
        waferMount=element('div',null,{id:'wafer-lab','data-city-wafer-anchor':''});
        waferMount.hidden=true;
        localActions.append(waferMount,exhibitRouteDetails);
        waferRun??=createWaferUI(token=>getEngine()?.setWaferWorkpiece?.(token),
          (id,opener,station)=>reading.card(id,opener,'晶圓學習館・第 '+station+' 站'),
          index=>getEngine()?.toStation?.('wafer-hall',index),showDialog,()=>getEngine()?.wearingGown?.(),waferShift);
        waferRun.mount(waferMount);
        appendExperimentSearch?.('city-wafer-line','晶圓產線',exhibitRoute);
        appendExperimentSearch?.('city-wafer-line','晶圓產線',exhibitRouteDetails);
      }
      if(place.id==='power-hall'){
        // A walking guide does not instantiate the exhibit.
        localNote.textContent=getEngine()?'穿過正門，走到燈形標記前；看完沿原門回街。':'這裡是圖文版，不提供步行。';
        powerMount=element('div',null,{id:'power-lab','data-city-power-anchor':''});
        powerMount.hidden=true;
        localActions.append(roofWalk,powerMount);
      }
      if(place.id==='clothing-shop'&&!getEngine())localActions.append(element('p',marketFallback,{class:'city-local-note'}),element('p',courtFallback,{class:'city-local-note'}));
      if(desk){
        // The exhibit and the photo control should both fit the short drawer.
        const note={
          'camp-visitor':'到營門旁哨所報到，或從中庭走進兩座展室。',
          'passenger-pier':'沿坡道觀海，不登船。原路回岸，跟金黃線到市中心站。',
          'aviation-terminal':'沿青綠箭頭進航廈領票，循橘線回步道。'
        };
        localNote.textContent=getEngine()?note[place.id]:'圖文備援可原地操作。步行動線需載入立體場景。';
      }
      if(place.id!=='power-hall')localPlaces.append(...districts.filter(other=>other.districtGroup===place.districtGroup&&other.id!==place.id)
        .map(other=>visit(cinemaFallback&&other.id==='shopping-centre'?'回購物中心一樓':'前往'+other.name,other.id)));
    }else if(!habitat){
      if(place.kind==='space'){
        const entry=element('div',null,{class:'tw-entry'});
        entry.append(twinkleButton('tw-card'));inspect.before(entry);
        const record=skyEntry();
        localActions.append(makeButton(record.name,()=>{closeMenu();enter('space',action,'ground');}));
        localActions.append(makeButton('操作太陽系模型',()=>{closeMenu();enter('space',action,'solar');}));
        if(record.summary)localActions.append(element('p',record.summary,{class:'city-local-note'}));
      }
      if(place.kind==='flight'){
        localActions.append(makeButton('前往登艙',()=>{closeMenu();activatePlace();}));
        const standby=makeButton('平面備援 · 地面設備',()=>openPort('missionBoard',placeToggle,1,true));
        standby.id='port-standby';localActions.append(standby);
        localPlaces.append(visit('回觀月台','observatory'));
      }
      const topic=place.kind==='space'||place.kind==='flight'?'universe':place.kind;
      const materials=makeButton(labels[topic]+(topic==='agriculture'?'知識卡與文章':'圖解與知識卡'),()=>resources(topic,materials));
      localPlaces.append(materials);
    }
  }
  let powerController=null,mountedPowerHost=null,powerRequest=0,gridStep=0;
  function syncPowerExhibit(host){
    if(host===mountedPowerHost)return;
    const id=++powerRequest;
    powerController?.destroy();
    mountedPowerHost?.replaceChildren();
    powerController=null;mountedPowerHost=host;
    if(!host)return;
    const tpl=document.getElementById('city-power-template');
    if(!tpl?.content)return;
    host.append(tpl.content.cloneNode(true));
    const line=host.querySelector('[data-line-open]');
    line.onclick=()=>{if(powerReady&&!line.disabled&&gridStep===1)onLine(line);};
    appendExperimentSearch?.('city-power-five-stations','電力教學',host);
    import('./power/embed/city-station.mjs?v=city-power-compact-1').then(({mountCityPowerStation})=>{
      if(id!==powerRequest||mountedPowerHost!==host||!host.isConnected)return;
      powerController=mountCityPowerStation(host.querySelector('[data-city-power-station]'),{
        initial:gridStep,onStage(index){gridStep=index;line.hidden=index!==1;getEngine()?.showPowerStage?.(index);onPowerStage?.(index);},
        onTravel:(index,arrive)=>getEngine()?.toStation?.('power-hall',index,arrive)
      });
    }).catch(()=>{}); // Initial note and five readable entries remain available.
  }
  function sync(state,inLab){
    const district=state.district||'';
    if(portPanel&&(district!=='spaceport'||state.guiding||state.arriving||inLab||state.flying||
      (!portPanel.flat&&(portPanel.opener.hidden||portPanel.opener.dataset.equipment!==portPanel.key))))closePort();
    portWalk.hidden=!state.portWalk||!!state.connection;
    if(state.portWalk&&portWalk.textContent!==state.portWalk)portWalk.textContent=state.portWalk;
    sideTrip.hidden=!state.sideTrip;
    if(state.sideTrip&&sideTrip.textContent!==state.sideTrip)sideTrip.textContent=state.sideTrip;
    backPath.hidden=!state.backPath;
    if(state.backPath&&backPath.textContent!==state.backPath)backPath.textContent=state.backPath;
    const cinemaFallback=state.mode==='still'&&district==='cinema';
    const marketView=district==='clothing-shop'&&isMarketLocation(state);
    inspect.hidden=!state.canInspect||!(state.gymGuide||district==='school'||district==='library'||district==='observatory'||district==='spaceport');
    gymGuide.hidden=!state.gymGuide;
    if(state.gymGuide){
      gymGuide.classList.toggle('flat',!!state.flatGym);
      byId('sports-reading').hidden=!state.flatGym;
    }
    // Entering by URL can render the observation menu before the walk is ready.
    // Rebuild it on either edge, including a lost context at the same desk.
    const stillGuide=!getEngine()&&(fieldDesks.some(d=>d.place===district)||district==='fire-station'||district==='police-station'||
      district==='island-station'||district==='island-sports'||district.startsWith('metro-')||
      district.startsWith('shuttle-'));
    const key=state.gymGuide?'gym:guide':marketView?'market':cinemaFallback?'cinema:still-upper':
      stillGuide?district+':still':district;
    if(key!==initialized){
      initialized=key;location=district;
      if(menu==='place')closeMenu();
      renderPlace(districtById.get(location),cinemaFallback);
      if(state.gymGuide){
        localNote.hidden=true;
        localTitle.textContent='體育館 · 一樓導覽';
      }
    }
    const place=districtById.get(location), study=studyTitles[place?.kind];
    const waferStation=waferMount?waferStationById.get(state.waferStation):null;
    flatGallery=!!(waferMount||powerMount)&&(state.mode==='still'||!!state.roomUnavailable);
    if(flatGallery)viewer.classList.remove('city-demo');
    gridBench=state.gridBench??-1;
    const transferring=state.travelling==='wafer-hall';
    if(waferMount){
      waferMount.hidden=!(waferStation||flatGallery||transferring);
      waferRun.sync(flatGallery,waferStation?.id,transferring);
    }
    const slopeVisit=atRainWing(state.power);
    const gridMoving=state.travelling==='power-hall';
    powerReady=Boolean(powerMount&&!slopeVisit&&!state.flying&&(state.power==='observation'||flatGallery||gridMoving));
    if(powerMount){
      if(flatGallery)localNote.hidden=false;
      roofWalk.hidden=!rainGate||flatGallery||slopeVisit||state.guiding||state.flying||state.arriving||
        !['approach','hall'].includes(state.power);
      const title=slopeVisit?rainGate.name:place.name;
      if(localTitle.textContent!==title)localTitle.textContent=title;
      localNote.textContent=slopeVisit?(flatGallery?'圖文備援 · '+rainGate.summary:
        '穿過西門，先選「準備試雨」，再按「上屋頂試雨」。回程走西門，或沿休息廊走回電力站。'):
        flatGallery?'圖文備援・3D 展示未載入，可依序查看五站。':'走到燈形標記前看電力展示，或穿過後門到綠坡展廊。';
      if(!powerReady)syncPowerExhibit(null);
      else powerController?.setMoving(gridMoving);
      const line=mountedPowerHost?.querySelector("[data-line-open]");
      if(line)line.disabled=gridMoving;
    }
    observedExhibit=(!!waferMount&&(!!waferStation||transferring||flatGallery))||powerReady;
    if(!observedExhibit&&panel.hasAttribute('data-city-open-exhibit'))closeMenu(true);
    const transitAboard=!!state.rail?.aboard||!!state.shuttle?.aboard;
    mapToggle.hidden=inLab||!!activeStudy||transitAboard;
    if(featuredMap)featuredMap.hidden=mapToggle.hidden;
    resumeWalk.hidden=mapToggle.hidden||!getEngine()||state.mode!=='walk'||state.flying||place?.id!=='island-station';
    const observingCourt=state.court==='observe'&&!marketView;
    placeToggle.hidden=mapToggle.hidden||(!place&&!state.gymGuide)||state.flying||observingCourt;
    if(mapToggle.hidden||(menu==='place'&&placeToggle.hidden))closeMenu();
    if(fromShorts&&!state.arriving)showFilmStop();
    pins.hidden=!place||!!activeStudy||inLab||state.flying;
    action.hidden=transitAboard||observingCourt||slopeVisit||!place||(!study&&!['agriculture','urban'].includes(place.kind))||!!activeStudy||inLab||state.flying;
    if(study&&!action.hidden)action.textContent=place.id==='observatory'&&state.mode==='walk'?'操作望遠鏡':study;
    if(place?.kind==='human'&&!action.hidden){
      // On foot only the physical stand can open the model. Keep the
      // direct accessible action when the hospital itself cannot load.
      action.hidden=!!getEngine()&&state.mode!=='still'&&!state.roomUnavailable;
      if(!action.hidden)action.textContent='平面備援 · 看人體';
    }
    if(place?.kind==='flight'&&!action.hidden){
      // An arrival is not a completed trial. The shortcut never visits
      // these instruments and must not populate an imaginary control log.
      const device=byId('building-use'),id=device.dataset.equipment;
      if(!device.hidden&&Object.hasOwn(portStops,id)&&!visited.has(id)){
        visited.add(id);
        import('./flight/mission-log.js').then(m=>m.visit(id,'太空中心 · '+portStops[id]))
          .catch(()=>visited.delete(id));
      }
      const standby=byId('port-standby');
      if(standby)standby.hidden=!!getEngine()&&!state.roomUnavailable;
      action.hidden=!!state.guiding||!!state.arriving||(!byId('building-use').hidden&&byId('building-use').dataset.equipment==='studyFlight');
      action.textContent=getEngine()&&!state.roomUnavailable?'前往登艙':'平面備援 · 升空';
    }
    if(place?.kind==='agriculture'&&!action.hidden)action.textContent='看番茄葉';
    if(place?.kind==='urban'){
      action.setAttribute('aria-controls','city-place-controls');
      action.setAttribute('aria-expanded',String(menu==='place'));
      if(!action.hidden)action.textContent=campusPlaces.includes(place)?(getEngine()&&!state.roomUnavailable?'看館內指引':'圖文備援 · '+place.name):place.id==='power-hall'?(flatGallery?'看電力教學':powerReady?'看電力展示':'看入站路線'):place.id==='wafer-hall'?(waferStation?'操作 '+waferStation.i+'｜'+waferStation.name:flatGallery?'操作圖文教學產線':'看入館路線'):place.id==='passenger-pier'?'看棧橋路線':place.metro?'看站內指引':place.id==='island-station'?'看車站指引'
        :marketView?'看鄰里市場'
        :state.indoors==='cinema-upper'?'看二樓電影院'
        :cinemaFallback?'看電影院・2樓'
        :state.indoors==='cinema-stairs'?'看樓梯路線'
        :state.indoors==='mall-passage'?'看共用走廊'
        :state.indoors||state.civicRoom?'看'+place.name+'室內':'看'+place.name+'入口';
      if(marketView){
        localTitle.textContent=state.court==='observe'?'市場後小院':'鄰里市場';
        localNote.textContent=state.mode==='still'?'市場在服飾店旁，這裡可讀圖文指引。'
          :courtNote(state.court)||marketNote(state.market||'entry');
      }
      if(place.id==='cinema')localNote.textContent=state.indoors==='cinema-upper'
        ?mallDirections.upper
        :cinemaFallback?'這張圖是二樓放映區。可用下方的「回購物中心一樓」回到大廳圖文。'
        :place.summary;
      if(place.id==='shopping-centre')localNote.textContent=state.indoors==='mall-passage'
        ?mallDirections.passage
        :state.indoors?'沿後方走廊前往服飾店或美食街，搭電梯上二樓看電影。':place.summary;
    }else if(action.hasAttribute?.('aria-controls')){
      action.removeAttribute('aria-controls');action.removeAttribute('aria-expanded');
    }
  }
  function project(placements){
    if(!markerById.size)return;
    const points=placements.filter(pos=>markerById.has(pos.id)).map(pos=>{
      const marker=markerById.get(pos.id);
      if(pos.id==='conifer-gold'&&pos.inView){
        // Leave space for the controls and keep the leader on the bird.
        const lift=Math.min(19,Math.max(0,pos.y*viewer.clientHeight/100-132));
        marker.style.setProperty('--bird-leader',(8+lift)+'px');
        pos={...pos,y:pos.y-lift*100/viewer.clientHeight};
      }
      const y=pos.target&&pos.id!=='estuary-mudskipper'?Math.max(33,pos.y*viewer.clientHeight/100-66)*100/viewer.clientHeight:pos.y;
      // Route the nymph line beside the egret rather than across its body.
      const x=pos.id==='lake-dragonfly-nymph'?pos.x-34*100/viewer.clientWidth:pos.x;
      return {...pos,x,y,label:marker.textContent,featured:marker.dataset.featured==='true'};
    });
    const layout=layoutObservationPins(points,viewer.clientWidth,viewer.clientHeight);
    // Reserve the original footprint so neighbouring bird labels do not cover the fish.
    const ridge=layout.get('ridge-gold');
    if(ridge){
      const pin=markerById.get('ridge-gold');
      // Keep the leader on the original bird, below the narrow toolbar.
      const drop=88, y=ridge.y+drop;
      const free=y<viewer.clientHeight-5&&![...layout.values()].some(p=>p!==ridge&&Math.abs(p.x-ridge.x)<78&&Math.abs(p.y-y)<38);
      pin.classList.toggle('lake-pin',free);
      pin.classList.toggle('stream-below',free);
      if(free){
        ridge.y=y;
        pin.style.setProperty('--leader-length',(drop-8-28)+'px');
        pin.style.setProperty('--leader-angle','180deg');
      }
    }
    const bird=layout.get('mixed-gold');
    if(bird){
      const marker=markerById.get('mixed-gold');
      const dx=bird.y<60?84:0,dy=dx?8:(viewer.clientWidth<360&&bird.x<100&&bird.y<188?-6:-20);
      const x=bird.x+dx,y=bird.y+dy;
      if(x<viewer.clientWidth-38&&![...layout.values()].some(p=>p!==bird&&Math.abs(p.x-x)<78&&Math.abs(p.y-y)<38)){
        bird.x=x;bird.y=y;
        marker.classList.add('lake-pin');
        marker.style.setProperty('--leader-length',Math.hypot(dx,8-dy)+'px');
        marker.style.setProperty('--leader-angle',Math.atan2(dx,8-dy)+'rad');
      }else marker.classList.remove('lake-pin');
    }
    const fish=layout.get('estuary-mudskipper');
    if(fish){
      const x=Math.max(30,fish.x-76);
      let y=Math.max(33,fish.y-66);
      if(viewer.clientWidth<=400){
        const home=byId('return-to-entry')?.getBoundingClientRect();
        if(home?.width){
          const origin=pins.getBoundingClientRect(), marker=markerById.get('estuary-mudskipper');
          marker.hidden=false;
          const half=marker.offsetWidth/2, h=marker.offsetHeight;
          if(x+half>home.left-origin.left&&x-half<home.right-origin.left
            &&y+.06*h>home.top-origin.top&&y-.94*h<home.bottom-origin.top)
            y=home.bottom-origin.top+.94*h+4;
        }
      }
      if(![...layout.values()].some(p=>p!==fish&&Math.abs(p.x-x)<78&&Math.abs(p.y-y)<38)){
        fish.x=x;fish.y=y;
      }
    }
    // Shift only the plover label left of the arrow pad; keep its line on the bird.
    const plover=layout.get('estuary-kentish-plover');
    if(plover){
      const marker=markerById.get('estuary-kentish-plover');
      marker.classList.remove('lake-pin');
      if(viewer.clientWidth<=400){
        marker.hidden=false;
        const origin=pins.getBoundingClientRect(), half=marker.offsetWidth/2, h=marker.offsetHeight;
        const {x,y}=plover;
        let left=x;
        for(const key of viewer.querySelectorAll('button[data-key]')){
          const r=key.getBoundingClientRect();
          if(r.width&&y+.06*h>r.top-origin.top&&y-.94*h<r.bottom-origin.top
            &&x+half>r.left-origin.left&&x-half<r.right-origin.left)
            left=Math.min(left,r.left-origin.left-half-4);
        }
        if(left<x&&left>=half+3&&![...layout.values()].some(p=>p!==plover&&Math.abs(p.x-left)<78&&Math.abs(p.y-y)<38)){
          plover.x=left;
          marker.classList.add('lake-pin');
          marker.style.setProperty('--leader-length',Math.hypot(x-left,8)+'px');
          marker.style.setProperty('--leader-angle',Math.atan2(left-x,8)+'rad');
        }
      }
    }
    // Avoid the narrow HUD for stream markers and the maple/juniper markers.
    const streamPins=markerById.has('stream-salmon');
    const treePin=markerById.get('mixed-maple')||markerById.get('ridge-juniper')||markerById.get('grass-bamboo')||markerById.get('dune-miscanthus');
    if(streamPins||treePin){
      for(const [id,marker] of markerById){
        if(!streamPins&&marker!==treePin)continue;
        marker.hidden=!layout.has(id);
        marker.classList.remove('lake-pin','stream-below');
      }
      const width=viewer.clientWidth,height=viewer.clientHeight;
      if(width<=400&&layout.size){
        const origin=pins.getBoundingClientRect();
        const hud='.city-hud button:not([hidden]),#scene-fullscreen,#plaza';
        const buttons=[...viewer.querySelectorAll(streamPins?hud:hud+',button[data-key]')]
          .map(el=>el.getBoundingClientRect()).filter(r=>r.width)
          .map(r=>({l:r.left-origin.left,t:r.top-origin.top,r:r.right-origin.left,b:r.bottom-origin.top}));
        const labels=[...layout].map(([id,p])=>{
          const marker=markerById.get(id);
          return {id,p,marker,w:marker.offsetWidth/2,h:marker.offsetHeight};
        });
        const box=({w,h},x,y)=>({l:x-w,t:y-.94*h,r:x+w,b:y+.06*h});
        const hits=(a,b,g=0)=>a.l<b.r+g&&a.r>b.l-g&&a.t<b.b+g&&a.b>b.t-g;
        for(const label of labels){
          if(!streamPins&&label.marker!==treePin)continue;
          // A leader behind a control cannot identify the tree. Show it again on pan.
          if(!streamPins&&buttons.some(r=>hits({l:label.p.x-4,r:label.p.x+4,t:label.p.y+4,b:label.p.y+12},r))){
            layout.delete(label.id);
            continue;
          }
          const {p,marker,w,h}=label,{x,y}=p;
          if(!buttons.some(r=>hits(box(label,x,y),r)))continue;
          const options=[];
          for(const r of buttons){
            options.push([r.r+w+4,y],[r.l-w-4,y],[x,r.b+h+4],[x,r.t-6]);
            for(const s of buttons)options.push([r.r+w+4,s.b+h+4],[r.l-w-4,s.b+h+4]);
          }
          // If the new label would cover its own anchor, drop it below the point.
          for(const option of options){
            if(option[1]>y+6&&option[1]<y+h+15)option[1]=y+h+15;
          }
          const distance=([u,v])=>Math.hypot(u-x,v-y);
          const free=options.sort((a,b)=>distance(a)-distance(b)).find(([u,v])=>{
            const rect=box(label,u,v);
            return rect.l>=3&&rect.r<=width-3&&rect.t>=3&&rect.b<=height-3
              &&!buttons.some(r=>hits(rect,r,2))
              &&!labels.some(q=>q!==label&&hits(rect,box(q,q.p.x,q.p.y),2));
          });
          if(!free)continue;
          [p.x,p.y]=free;
          const below=p.y>y+8;
          const dx=x-p.x,dy=y+8-p.y+(below ? .94*h : 0);
          marker.classList.add('lake-pin');
          marker.classList.toggle('stream-below',below);
          marker.style.setProperty('--leader-length',Math.hypot(dx,dy)+'px');
          marker.style.setProperty('--leader-angle',Math.atan2(-dx,dy)+'rad');
        }
      }
    }
    // The top controls, inset, active route and neighbouring labels have
    // real CSS sizes. Reserve them before the final projection, at any DPR.
    const zones=layout.size?hudRects(viewer,'#nearby-map,.sky-tag,.trail-pin'):[];
    const w=viewer.clientWidth,h=viewer.clientHeight;
    for(const [id,marker] of markerById){
      marker.hidden=!layout.has(id);
      marker.removeAttribute('data-placed');
    }
    for(const [id,position] of layout){
      const marker=markerById.get(id);
      const item=placements.find(p=>p.id===id);
      const half=marker.offsetWidth/2,height=marker.offsetHeight;
      const slot=observationSlot(position,half,height,w,h,zones);
      if(!slot){marker.hidden=true;continue;}
      const [x,y]=slot;
      zones.push([x-half-4,y-.94*height-4,x+half+4,y+.06*height+4]);
      marker.style.left=x+'px';marker.style.top=y+'px';
      if(x!==position.x||y!==position.y){
        const tx=item.target?item.target.x*w:item.x*w/100,ty=item.target?item.target.y*h:item.y*h/100+8;
        const dy=ty-y+(ty<y-height*.5?height*.94:-height*.06);
        marker.dataset.placed=ty<y-height*.5?'below':'above';
        marker.style.setProperty('--line-size',Math.hypot(tx-x,dy)+'px');
        marker.style.setProperty('--line-turn',Math.atan2(x-tx,dy)+'rad');
      }else if(item.target){
        const dx=item.target.x*w-x,dy=item.target.y*h-y-1;
        marker.classList.add('lake-pin');
        marker.style.setProperty('--leader-length',Math.hypot(dx,dy)+'px');
        marker.style.setProperty('--leader-angle',Math.atan2(-dx,dy)+'rad');
      }
    }
  }
  let scopeScroll,missingSky;
  function leave(returnFocus=false){
    job?.close();
    if(!activeStudy)return;
    ++launchId;
    missingSky?.remove();missingSky=null;
    const wasFlight=activeStudy==='flight',wasSky=activeStudy==='space';
    if(wasFlight)studies.delete('flight');
    if(wasSky)onExitSky?.();
    viewer.parentElement.classList.remove('sky-active','flight-active','orrery-active');
    const opener=studyOpener;studyOpener=null;
    currentStage?.deactivate();currentStage=null;activeStudy=null;
    viewport.hidden=true;controls.hidden=true;delete controls.dataset.study;
    viewer.classList.remove('city-studying','city-eyepiece');
    byId('world').hidden=!getEngine();
    byId('view-poster').hidden=!!getEngine();
    getEngine()?.pause(false,wasFlight);
    onState();
    if(returnFocus&&(wasSky||wasFlight)&&!document.fullscreenElement){
      if(scopeScroll!=null)window.scrollTo({top:scopeScroll,behavior:'instant'});
      // An inline observation menu can scroll the location and fullscreen
      // control offscreen before entry. Keep an unobstructed view in place.
      const {top,bottom}=viewer.getBoundingClientRect();
      if(top<0||top>100||bottom<100)
        viewer.scrollIntoView({block:'start',behavior:'instant'});
    }
    scopeScroll=undefined;
    if(returnFocus){
      const anchor=opener?.isConnected&&!opener.hidden?opener:action;
      const target=anchor.getClientRects().length?anchor:byId('world');
      if(!target.hidden)target.focus({preventScroll:true});
    }
  }
  let onState=()=>{};
  function syncOnStudyChange(fn){onState=fn;}
  function showSpaceView(mode){
    const worldVisible=mode==='ground'&&!!getEngine();
    viewer.classList.toggle('city-eyepiece',worldVisible);
    byId('world').hidden=!worldVisible;
    byId('view-poster').hidden=true;
    stopButton.textContent=document.body.classList.contains('experiment-focus')?'回觀月台':
      mode==='ground'?'離開目鏡':'回到原處';
    viewer.parentElement.classList.toggle('sky-active',mode==='ground');
    viewer.parentElement.classList.toggle('orrery-active',mode==='solar');
    status.textContent=mode==='ground'?skyEntry().name+(worldVisible?'':' · 平面備援'):'觀月台';
    controls.scrollTop=0;
    if(!document.fullscreenElement&&Math.abs(viewer.getBoundingClientRect().top)>60)
      viewer.scrollIntoView({block:'start',behavior:'instant'});
  }
  async function enter(kind,opener=action,view='ground',retry=false){
    closePort();
    if(activeStudy){
      if(!retry||activeStudy!==kind||!missingSky)return;
      missingSky.remove();missingSky=null;
    }else if((kind==='space'||kind==='flight')&&!document.body.classList.contains('experiment-focus'))scopeScroll=window.scrollY;
    studyOpener=opener;
    stopButton.textContent='回到原處';
    activeStudy=kind;const id=++launchId;
    status.textContent='正在準備展項…';
    controls.dataset.study=kind;
    if(kind==='space')viewer.parentElement.classList.add(view==='solar'?'orrery-active':'sky-active');
    if(kind==='flight'){
      viewer.parentElement.classList.add('flight-active');
      stopButton.textContent='離開任務';
    }
    viewport.hidden=false;controls.hidden=false;viewer.classList.add('city-studying');
    byId('world').hidden=kind!=='flight'||!getEngine();byId('view-poster').hidden=true;
    getEngine()?.pause(true);onState();stopButton.focus({preventScroll:true});
    if((kind==='flight'||view==='solar')&&!document.fullscreenElement)
      viewer.parentElement.scrollIntoView({block:'start',behavior:'instant'});
    try{
      if(!studies.has(kind)){
        const module=await studyModules[kind]();
        if(id!==launchId)return;
        const mount=kind==='flight'?module.flightStudy:kind==='human'?module.humanStudy:module.spaceStudy;
        studies.set(kind,mount({viewport,controls,reading,makeButton,focusStage,twinkleButton,
          flightHost:()=>getEngine()?.flightHost(),leave:()=>leave(true),
          studyAssets:(...args)=>getEngine()?.studyAssets?.(...args),topicResources:resources,appendExperimentSearch,onMode:kind==='space'?showSpaceView:undefined}));
      }
      if(id!==launchId)return;
      currentStage=studies.get(kind);
      status.textContent=kind==='flight'?'太空中心':kind==='human'?'教學醫院・人體模型':'觀月台';
      await currentStage.activate(kind==='space'?view:undefined);
      if(id!==launchId)return;
      return currentStage;
    }catch{
      if(id!==launchId)return;
      if(kind==='flight'){
        currentStage?.deactivate();currentStage=null;studies.delete(kind);
        status.textContent='太空中心 · 圖文備援';
        missingSky=element('div',null,{id:'flight-missing'});
        missingSky.append(element('p','飛行畫面未載入。越過 100 公里的卡門線，再往上約 300 公里，就到了示意太空站的軌道高度。從這裡能看到地平線彎成一道弧。',{role:'alert'}),
          makeButton('閱讀宇宙知識卡',()=>resources('universe',stopButton)),makeButton('重試',()=>window.location.reload()));
        viewport.append(missingSky);
        if(!document.fullscreenElement)viewer.parentElement.scrollIntoView({block:'start',behavior:'instant'});
        missingSky.querySelector('button').focus({preventScroll:true});
        return;
      }
      if(kind==='space'){
        currentStage?.deactivate();currentStage=null;
        studies.delete(kind);skyAttempt++;
        status.textContent='觀月台 · 圖文備援';
        stopButton.textContent='回觀月台';
        missingSky=element('div',null,{class:'city-study-controls',id:'sky-missing'});
        const shelf=makeButton('宇宙圖解與知識卡',()=>resources('universe',shelf));
        const actions=row();
        actions.append(cardButton('moon-phase','讀月相知識卡','觀月台'),shelf,
          makeButton('原地重試',()=>enter(kind,opener,view,true)));
        missingSky.append(element('p',(view==='solar'?'模型':'星圖')+'暫時無法載入。可以先讀月相知識卡，或回觀月台。',{role:'alert'}),actions);
        viewport.append(missingSky);
        actions.firstChild.focus({preventScroll:true});
        return;
      }
      leave(true);
      resources('human',action);
    }
  }
  // Keep the world and its E / F controls live. Discard delayed imports
  // after a move, a menu change, boarding, or a second press on the device.
  const portStops={missionBoard:'任務控制室',crewSeal:'太空衣架',crewWindow:'返回艙剖面',studyThrust:'發射場',recovery:'回收腳',studyFlight:'登艙電梯'};
  const visited=new Set();
  // Keep the walking camera and the original equipment in place. A late
  // district import must never reopen a cancelled visit.
  let job,failures=0;
  function openDuty(kind,origin,goal){
    if(job)return;
    closeMenu();
    const walk=getEngine();
    const shift=kind==='field'&&location==='camp-visitor'&&walk?.startCamp?
      {label:walk.onShift?'接著值勤':'進營區值勤',start:walk.startCamp,court:walk.visitCampCourt}:null;
    const loading=element('dialog',null,{id:'career-loading','aria-label':'準備職業體驗',
      style:'margin:auto;padding:20px;max-width:90vw;border:0;border-radius:16px;background:#122235;color:white'});
    const text=element('p',null,{role:'status'}),again=makeButton('重試',load);
    const cancel=makeButton('回原處',close);
    for(const b of [cancel,again])b.style.cssText='min-height:44px;margin:4px;padding:8px 14px';
    loading.append(text,again,cancel);
    loading.onkeydown=e=>e.stopPropagation();
    loading.oncancel=e=>{e.preventDefault();close();};
    const mount=byId('city-scene');
    const ticket=job={close,place:location};
    function close(){
      if(job!==ticket)return;
      job=null;
      loading.remove();ticket.view?.dispose();
      if(walk===getEngine())walk?.pause(false);
      origin?.focus({preventScroll:true});
    }
    async function load(){
      again.hidden=true;
      text.textContent='正在準備任務桌…';
      if(!loading.open){mount.append(loading);loading.showModal();}
      const get=url=>import(new URL(url+(failures?'&retry='+failures:''),import.meta.url).href);
      try{
        const taskUrl=name=>'./careers/'+name+'.min.js?v='+
          (name==='field'?5:['counter','traffic','camp-round'].includes(name)?2:1);
        const [task,ui,labels,field]=await Promise.all([get(taskUrl(kind)),
          get('./challenge-room.min.js?v=1'),get('./challenge-labels.js?v=3'),
          kind==='camp-round'&&goal.at===4?get(taskUrl('field')).catch(()=>null):null]);
        if(job!==ticket)return;
        if(ticket.place!==location)return close();
        ticket.view=task.open(origin,ui,labels,close,ticket.place,goal,field||shift,walk?.nextDuty);
        loading.close();loading.remove();
      }catch(error){
        failures++;
        if(job!==ticket)return;
        text.textContent='任務暫時無法載入。可以重試或回原處。';
        again.hidden=false;again.focus();
      }
    }
    walk?.pause(true);load();
  }
  let portPanel,tries=0;
  function closePort(){
    if(!portPanel)return;
    portPanel.dispose?.();
    portPanel.el.remove();
    portPanel=null;
  }
  async function openPort(key,opener,desk,flat=false){
    const toggle=portPanel?.key===key;
    closePort();
    if(toggle)return;
    closeMenu();
    const el=element('aside','正在接通設備…',{class:'port-bench','aria-label':'太空中心任務台'});
    const current=portPanel={key,el,opener,flat};
    viewer.after(el);
    function stop(){
      if(portPanel!==current)return;
      if(!flat&&!opener.hidden&&opener.dataset.equipment===key)opener.click();
      else{closePort();opener.focus({preventScroll:true});}
    }
    el.onkeydown=e=>{
      if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.defaultPrevented||e.isComposing)return;
      if(e.key==='Escape'||(!flat&&walkKey(e)==='E')){
        e.preventDefault();e.stopPropagation();stop();
      }else if(!flat&&walkKey(e)==='F'){
        const button=byId('building-visit');
        if(!button.disabled&&button.getClientRects().length){e.preventDefault();button.click();}
      }
    };
    try{
      const mod=await (tries?import(new URL('./flight/ground.min.js?retry='+tries,import.meta.url).href):
        import('./flight/ground.min.js'));
      if(portPanel===current)current.dispose=mod.groundLabs(el,key,desk,stop,flat);
    }catch{
      tries++;
      if(portPanel!==current)return;
      viewer.parentElement.classList.remove('port-open');
      const retry=makeButton('重試設備',()=>{closePort();openPort(key,opener,desk,flat);});
      el.replaceChildren('設備暫時無法載入。',retry,makeButton('收起設備',stop));
      retry.focus();
    }
  }
  function activatePlace(opener=action){
    closePort();
    const place=districtById.get(location);
    if(place?.kind==='flight'&&getEngine()?.toStation(place.id,0,()=>enter('flight',opener)))return;
    if(studyTitles[place?.kind])enter(place.kind,opener);
    else if(place?.kind==='agriculture')reading.article(farmReadings.studyLeaf[1],opener,place.name);
    else if(place?.kind==='urban')toggleMenu('place',place.id==='wafer-hall'?opener:action,observedExhibit);
  }
  action.onclick=()=>activatePlace();
  return {cards,sync,project,syncGuide,guideAddress,guideHint,openObservation,leave,syncOnStudyChange,closeMenu,
    openShorts,
    resetReading(){shorts?.abort();shorts=null;twinkle?.abort();twinkle=null;reading.reset();},
    openObservatory(){return enter('space',undefined,'ground');},
    openDiagram(href,trigger,place){return reading.article(href,trigger,place);},
    openLabCard(trigger){return reading.card('quantum-interference',trigger,'物理實驗樓・雙縫實驗');},
    openCampusReading(trigger){return reading.article(readingArticle,trigger,'開架閱覽角・B02');},
    get active(){return !!activeStudy;},get place(){return districtById.get(location);},
    get fallback(){
      const place=districtById.get(location);
      if(!place)return null;
      if(place.id.startsWith('shuttle-'))return {src:place.fallbackPoster,alt:'路邊公車雙向接駁，依序為車站前、中央廣場、商圈。'};
      if(campusPlaces.includes(place))return {src:place.fallbackPoster,alt:place===campusPlaces[0]?
        '學校屋頂剖面示意。金屬屋頂和開縫天花之間留出通風空間，進門往左是量測桌，往右是教室。':
        '圖書館平面示意。進門往左查架號，往書架找 C03，窗前有閱讀座位，右邊是還書口。'};
      if(place.id==='island-sports')return {src:place.fallbackPoster,alt:'地面火車從知識島嶼站沿彎道前往體育館站。'};
      if(place.id==='island-station')return {src:place.fallbackPoster,alt:'知識島嶼站平面導覽。由站前廣場進入，左邊售票、右邊候車，經驗票口到大廳月台，站前東側可轉乘接駁車。'};
      if(place.kind==='urban')return place.fallbackPoster?{src:place.fallbackPoster,alt:place.id==='power-hall'?'虛構電力教學站：由原門走到燈具前看展示、沿原門回街':place.id==='wafer-hall'?'虛構晶圓館：原門和 1 至 8 號設備示意，走同一扇門回市政街':place.id==='aviation-terminal'?'航空區：由步道入口經等候點進公共等候室，再循原門返回':place.metro?'虛構捷運的市中心站、校園站與物理實驗樓路線示意':place.id==='cinema'?'電影院・2樓，放映區與座位的示意圖':place.name+'・示意圖'}:null;
      if(place.id==='hospital')return {src:'city/hospital-lobby.svg?v=care-doors-1',alt:'門診和衛教走正門。左邊報到，右邊候診，直走到衛教操作區再向右看人體模型。急診在正門左側，另有入口。'};
      // A direct space link shows a poster while the shared 3D engine starts.
      // Reuse the reader's small copy. Keep the original on the article.
      const moonPoster='city/orrery/plates/full-moon.webp';
      const sources={ecology:'assets/ecology-profile-art.svg',human:'assets/human/body-cover.webp',
        flight:moonPoster,space:moonPoster,agriculture:'city/pesticide-garden.webp'};
      return {src:sources[place.kind],alt:place.name+'・3D 無法載入時的圖文入口'};
    },
    openBodyCard(trigger){return reading.card(readingList[2][2],trigger,'體育館 · 1F 健身房');},
    // Shared search links and passport returns never imply consent to play media.
    openStarMeter(opener){if(location===twinkleSeal.place)return openTwinkle(opener);},
    openField(task){
      if(location===task.place)return openDuty('field',placeToggle,task.id);
    },
    openAtFixture(key,opener,desk){
      if(key==='studySale'){
        const desk=getEngine()?.saleDesk();
        if(desk)return openDuty('counter',opener,desk);
      }
      if(key==='studyCare'&&location==='hospital'){
        const desk=getEngine()?.careDesk();
        if(desk)return openDuty('clinic-shift',opener,desk);
      }
      if(key==='studyRain'&&location==='power-hall'){
        const desk=getEngine()?.rainDesk();
        if(desk)return openDuty('rain-shift',opener,desk);
      }
      if(key==='studyCampDuty'&&location==='camp-visitor'){
        const journal=getEngine()?.dutyDesk();
        if(journal)return openDuty('camp-round',opener,journal);
      }
      if(key==='studyField'&&fieldDesks.some(d=>d.place===location))return openDuty('field',opener);
      if(location==='police-station'&&key==='studyTraffic')return openDuty('traffic',opener);
      if(location==='fire-station'&&key==='studyIntake')return openDuty('intake',opener);
      if(location==='spaceport'&&key==='studyBoard')return activatePlace(opener);
      if(location==='spaceport'&&key==='studyFlight')return enter('flight',opener);
      if(location==='spaceport')return openPort(key,opener,desk);
      if(location===twinkleSeal.place&&key==='studyTwinkle')return openTwinkle(opener,undefined,true);
      if(location==='observatory'&&key==='studySolar')return enter('space',opener,'solar');
      if(location==='observatory'&&['studySky','studyNorth','studySouth'].includes(key))
        return enter('space',opener,'ground').then(study=>study?.open('ground',key==='studyNorth'?0:key==='studySouth'?180:undefined));
      if(location==='library'){
        const item=readingList.find(([code])=>'study'+code===key);
        if(item){
          const [code,,id,card]=item,source='圖書館 · '+code;
          return card?reading.card(id,opener,source):reading.article(id,opener,source);
        }
      }
      if(key==='studyBody'&&location==='hospital')return enter('human',opener);
      if(location==='wafer-hall'&&waferRun){
        if(key==='studyDress')return waferShift.resume(1);
        if(key==='studyYield')return waferRun.openChallenge(opener);
        if(key==='studyHandover')return waferRun.handover(opener);
      }
      if(key==='studyWafer'&&location==='wafer-hall'&&observedExhibit){
        return toggleMenu('place',opener,true);
      }
      if(key==='studyLine')return onLine(opener);
      if(key.startsWith('studyGrid')&&location==='power-hall'&&powerReady){
        return toggleMenu('place',opener,true);
      }
      if(location==='garden'&&Object.hasOwn(farmReadings,key)){
        const [,id,card]=farmReadings[key],name=districtById.get(location).name;
        return card?reading.card(id,opener,name):reading.article(id,opener,name);
      }
    },
    openAction(opener){if(!action.hidden)activatePlace(opener);}};
}
