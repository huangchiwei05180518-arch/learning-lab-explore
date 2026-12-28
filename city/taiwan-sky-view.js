import {drawPhaseDisk,phaseName} from '../phase-math.js';
import {element} from './reading.js?v=estuary-pilot';
import {calculateSky,DAY,decodeStars,equator,FIRST_TIME,HOUR,horizontal,LAST_TIME,locations,
  nakedEyePlanets,namedStars,nextMoonView,parseUTC,prepareStars,rowAt,utcInputValue} from './taiwan-sky.js';
import {skyReference,deckElevation,turn,direction,rememberSky} from './sky-frame.js';
import {figures,patternLabel} from './sky-figures.js';
import {brightness,paintSky} from './sky-painter.js';

const MIN=+parseUTC(FIRST_TIME),MAX=+parseUTC(LAST_TIME);
const fit=(n,min,max)=>Math.min(max,Math.max(min,n));
const number=n=>Math.abs(n).toFixed(2).replace(/\.?0+$/,'')||'0';
const latText=n=>n===0?'赤道 0°':(n>0?'北緯 ':'南緯 ')+number(n)+'°';
const lonText=n=>n===0?'經度 0°':(n>0?'東經 ':'西經 ')+number(n)+'°';
const degrees=n=>(n<0?'−':'')+(Math.abs(n)<.1?Math.abs(n).toFixed(2):Math.abs(n).toFixed(1))+'°';
const group=cls=>element('div',null,{class:cls});
const text=(e,t)=>{if(e.textContent!==t)e.textContent=t;};
const label=(s,id)=>element('label',s,{for:id});
const hue='天空位置由觀測地點和世界時決定。';
const external=(name,href)=>element('a',name,{href,target:'_blank',rel:'noopener noreferrer'});

function sources(){
  const root=element('details',null,{class:'sky-more sky-sources'});
  const chart=element('p');
  chart.append('子午線沿地面穿過正北與正南。仰望時，這條線延伸成通過頭頂的半圓。地面嵌線取材自',
    external('格林威治皇家天文台','https://www.rmg.co.uk/royal-observatory/attractions/stand-on-prime-meridian-line'),
    '。每個地點都有自己的子午線，只有經度 0° 的才是本初子午線。');
  const north=element('p');
  north.append('地球自轉軸向北延伸，在天球上指向北天極。它的高度角等於帶正負號的緯度。',
    external('北極星','https://science.nasa.gov/solar-system/skywatching/what-is-the-north-star-and-how-do-you-find-it/'),
    '略偏離北天極，所以在赤道有時會落到地平線下。南半球可以找南天極和南十字座。');
  const credits=element('p');
  credits.append(external('Astronomy Engine 2.1.19','https://github.com/cosinekitty/astronomy'),
    '（MIT）計算星曆與星座天區。恆星採 David Nash／Astronomy Nexus 的 ',
    external('HYG 4.1','https://github.com/astronexus/HYG-Database/tree/c7f7f883fe678cc7680169a50ccd7dcc49b060ce/hyg'),
    '，廣角先畫 1,839 顆亮星，放大時補到 5,070 顆（六等或更亮）。精簡星表依 ',
    external('CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/'),' 分享。');
  const angles=element('dl',null,{class:'sky-angles'});
  for(const [term,how] of [
    ['方位角 · 朝哪邊看？','沿地平線從正北往東量。北是 0°，東是 90°，南是 180°，西是 270°。'],
    ['高度角 · 要抬頭多高？','地平線是 0°，頭頂是 90°。仰角 45° 在兩者正中間，負值表示天體在地平線下。'],
    ['赤緯 · 星在天球的哪一側？','把地球赤道向外延伸到天空，就是天球赤道。從這條線往北量為正，往南量為負。換地點看同一顆恆星，高度角會改變，赤緯幾乎不變。']
  ])angles.append(element('dt',term),element('dd',how));
  root.append(element('summary','怎麼讀星圖與資料來源'),angles,chart,north,
    element('p','準星顯示所在的星座天區，共 88 區。24 組連線幫你認星，不代表天區邊界。'),
    element('p','各站採近似經緯度與海平面高度。經度改變會移動天體的方位，同一刻的月相幾乎不變。視野中月球的亮面朝向太陽，亮面比例旁的小圖統一以右亮表示月盈、左亮表示月虧。'),
    element('p','星圖白天也標星位，切到「看天色」可模擬日光。亮度、顏色與小光點大小經簡化，未計大氣折射、地形、光害和天氣。切勿用望遠鏡直視太陽。'),credits);
  // Keep the first term below the sticky controls, even when Chromium anchors
  // to the experiment tabs that follow the expanded bibliography.
  root.addEventListener('toggle',()=>{
    const panel=root.closest('#city-study-controls');
    if(!root.open||!panel)return;
    const head=panel.querySelector('.city-study-header');
    const top=panel.getBoundingClientRect().top+(head?.offsetHeight||0);
    panel.scrollTop+=root.getBoundingClientRect().top-top-5;
  });
  return root;
}

import {fieldOfView} from './star-field.js';
async function data(file,request){
  const response=await fetch(new URL('../assets/space/hyg-v41-'+file,import.meta.url),
    {signal:request.signal,cache:'force-cache'});
  if(!response.ok)throw new Error('HYG '+response.status);
  return file.endsWith('.bin')?decodeStars(await response.arrayBuffer(),file.startsWith('faint')):
    prepareStars(await response.json());
}

// The walk-up plate uses the same catalogue and UTC as the eyepiece.
export async function observeStar(signal){
  const site=skyReference(),stars=await data('bright.bin',{signal});
  if(!signal.aborted)return fieldOfView(calculateSky(new Date(site.epoch),stars,site,false),site,site.epoch);
}

export function createIslandSky({stage,redraw,makeButton,openPhase,studyAssets,description,twinkleButton}){
  const view={azimuth:0,altitude:deckElevation,fov:122};
  // The first scene is a reproducible evening at the equator. Selecting
  // another site never silently changes UTC, zoom or local sky orientation.
  let date=parseUTC(new Date().toISOString().slice(0,10)+'T21:00')||new Date(MAX);
  let site=equator,realTime=false,active=false,chart=true,lines=true;
  let records=[],computed,controller,fainter=false,playback=0,clock=0,paint=0,charge=0;
  const requestPaint=()=>{
    if(active&&!paint)paint=requestAnimationFrame(()=>{paint=0;if(active)redraw();});
  };
  let targetId='',target=null,pinned=null,failed=false,lastLit=null,phaseAngle;
  const phaseDisk=element('canvas',null,{width:180,height:180,'aria-hidden':'true'});
  const diskContext=phaseDisk.getContext('2d');
  const btn=(id,name,fn,attrs={})=>makeButton(name,fn,{id,...attrs});
  const tools=group('city-sky-tools');
  tools.setAttribute('role','group');tools.setAttribute('aria-label','望遠鏡倍率');
  const zoomOut=btn('sky-out','−',()=>zoom(1.62),{'aria-label':'縮小望遠鏡視野'});
  const zoomIn=btn('sky-in','＋',()=>zoom(1/1.62),{'aria-label':'放大望遠鏡視野'});
  tools.append(zoomOut,zoomIn);
  const bearing=group('city-sky-bearing');
  const aim=element('b'),region=element('span');
  bearing.append(aim,region);
  const daylight=element('span',null,{class:'sky-day'});
  stage.append(tools,bearing,daylight);

  const main=group('city-sky-control');
  const locationRow=group('sky-locations');
  const places=element('select',null,{id:'sky-site','aria-label':'觀測地點'});
  const custom=element('option','自訂緯度',{value:'custom',hidden:'',disabled:''});
  for(const {id,name} of locations)places.append(element('option',name,{value:id}));
  places.value=site.id;
  const coords=element('output',null,{id:'sky-coords',for:'sky-site sky-latitude'});
  const pin=btn('sky-pin','記下此地',()=>{
    pinned=pinned?null:{...site};
    refresh();
  });
  locationRow.append(places,coords,pin);
  const lat=element('input',null,{id:'sky-latitude',type:'range',min:-90,max:90,step:.01,value:0,
    dir:'rtl','aria-label':'觀測緯度，左為北極，右為南極'});
  const track=group('sky-latitude'),ticks=group('sky-ticks');
  ticks.setAttribute('aria-hidden','true');
  for(const s of ['北極','赤道','南極'])ticks.append(element('span',s));
  track.append(lat,ticks);
  const readout=group('sky-readout');
  const altitude=element('output',null,{id:'sky-polaris',for:'sky-latitude sky-site sky-date'});
  const pole=element('span',null,{id:'sky-pole'});
  readout.append(altitude,pole);
  const hint=element('p',null,{class:'sky-hint'});
  const comparison=element('p',null,{class:'sky-compare'});
  const moves=group('sky-moves');
  const north=btn('sky-north','朝北',()=>orient(0),{title:'沿子午線朝正北'});
  const south=btn('sky-south','朝南',()=>orient(180),{title:'沿子午線朝正南'});
  const moon=btn('sky-moon','找月亮',()=>locate('Moon'));
  const targets=element('select',null,{id:'sky-target','aria-label':'找亮星、行星或星座'});
  targets.append(element('option','找星星',{value:''}));
  function options(name,items){
    const g=element('optgroup',null,{label:name});
    for(const [id,title] of items)g.append(element('option',title,{value:id}));
    targets.append(g);
  }
  options('亮星',Object.entries(namedStars).map(([id,[,name]])=>[id,name]));
  options('行星',nakedEyePlanets);
  options('星座連線',figures.map(([code])=>[code,patternLabel(code)]));
  targets.onchange=()=>{if(targets.value)locate(targets.value);targets.value='';};
  moves.append(north,south,moon,targets);
  const response=element('p',null,{class:'city-sky-response',role:'status'});
  const unavailable=group('sky-unavailable');
  const retry=btn('sky-retry','重試載入星表',loadCatalogue);
  unavailable.append('星表未能載入，仍可觀察月亮與行星。',retry);unavailable.hidden=true;
  const phaseRow=group('sky-moon-info');
  const moonStatus=element('span',null,{class:'city-sky-moon-state'});
  const phaseView=btn('sky-phase','操作月相',openPhase);
  const faintNotice=group('sky-unavailable');
  const retryFaint=btn('sky-retry-faint','重試暗星',()=>{fainter=false;loadFaint();});
  faintNotice.append('暫時只能顯示較亮的星。',retryFaint);
  faintNotice.hidden=true;
  const nextView=btn('sky-next','找可觀月時段',()=>{
    const when=nextMoonView(date,site);
    if(!when){say('到七天後或日期上限前，沒有找到合適的夜間時段。可以改日期或操作月相。');return;}
    stop();realTime=false;targetId='Moon';date=when;refresh();locate('Moon');
  });
  phaseRow.append(phaseDisk,moonStatus,nextView,phaseView);
  const settings=group('sky-settings');
  const chartButton=btn('sky-chart','看天色',()=>{chart=!chart;refresh();});
  const lineButton=btn('sky-lines','星座連線',()=>{lines=!lines;refresh();});
  settings.append(chartButton,lineButton);
  if(twinkleButton)settings.append(twinkleButton('tw-scope',()=>{
    pause();
    return fieldOfView(computed,site,date,targetId);
  }));
  const timeTools=element('details',null,{class:'sky-more city-sky-time'});
  const summary=element('summary');
  const timeLabel=label('世界時 UTC（不隨地點改變）','sky-date');
  const input=element('input',null,{type:'datetime-local',id:'sky-date',min:FIRST_TIME,max:LAST_TIME});
  const timeSteps=group('sky-steps');
  const now=btn('sky-now','回到現在',()=>{stop();realTime=true;date=new Date();refresh(true);});
  const play=btn('sky-play','逐日播放',()=>{
    if(playback){stop();return;}
    realTime=false;
    play.textContent='暫停播放';
    playback=setInterval(()=>step(DAY,false),1050);
    step(DAY,false);
  });
  for(const [id,title,delta] of [['earlier','−1 小時',-HOUR],['later','＋1 小時',HOUR],
    ['yesterday','−1 天',-DAY],['tomorrow','＋1 天',DAY]])
    timeSteps.append(btn('sky-'+id,title,()=>step(delta)));
  timeSteps.append(now,play);
  timeTools.append(summary,timeLabel,input,timeSteps);
  // Reveal the chosen tools inside the panel. Keep the direction and
  // star field visible while the visitor changes UTC or starts playback.
  timeTools.ontoggle=()=>{
    if(timeTools.open)timeTools.scrollIntoView({block:'nearest',behavior:'instant'});
  };
  main.append(locationRow,track,readout,hint,comparison,moves,response,unavailable,faintNotice,phaseRow,timeTools,settings,
    element('p','拖曳或用方向鍵轉動視野，按 ＋ 或 − 縮放。',{class:'sky-help'}),sources());
  main.setAttribute('aria-label',description||hue);

  function selectPosition(next){
    stop();
    site=next;
    if(site.id==='custom'){
      if(!custom.isConnected)places.append(custom);
    }else custom.remove();
    places.value=site.id;
    lat.value=site.latitude;
    // Keep the compass still as the observer moves. Re-centering Polaris
    // on every change would hide precisely what the slider demonstrates.
    if(targetId||view.fov<34){view.azimuth=view.azimuth>90&&view.azimuth<270?180:0;targetId='';view.fov=122;view.altitude=deckElevation;}
    refresh();
  }
  places.onchange=()=>{
    const next=locations.find(p=>p.id===places.value);
    if(next)selectPosition(next);
  };
  function latitudeChanged(){
    const latitude=Number(lat.value);
    const preset=locations.find(p=>p.latitude===latitude&&p.longitude===site.longitude);
    selectPosition(preset||{id:'custom',latitude,longitude:site.longitude,name:latText(latitude)});
  }
  lat.oninput=latitudeChanged;
  lat.onkeydown=e=>{
    const change={ArrowUp:1,ArrowLeft:1,ArrowDown:-1,ArrowRight:-1}[e.key];
    if(!change)return;
    e.preventDefault();
    lat.value=fit(Number(lat.value)+(e.shiftKey?10:1)*change,-90,90);
    latitudeChanged();
  };
  input.onchange=()=>{
    const selected=parseUTC(input.value);
    if(!selected){say('請輸入 2000 至 2099 年間有效的 UTC 日期與時間。');return;}
    stop();realTime=false;date=selected;refresh(true);
  };
  function stop(){
    clearInterval(playback);playback=0;text(play,'逐日播放');
  }
  function step(delta,stopPlayback=true){
    if(stopPlayback)stop();
    realTime=false;
    const ms=+date+delta;
    if(ms>=MAX||ms<=MIN)stop();
    date=new Date(fit(ms,MIN,MAX));refresh(true);
  }
  function say(message){
    text(response,message);
    response.hidden=!message;
  }
  function find(id){
    if(id==='Moon')return computed.moon;
    if(namedStars[id])return rowAt(records,namedStars[id][0]);
    const figure=figures.find(([code])=>code===id);
    if(figure){
      const anchors=[...new Set(figure.slice(1).flat())].map(i=>rowAt(records,i)).filter(Boolean);
      if(!anchors.length)return;
      const visible=anchors.filter(s=>s.vector[2]>=0);
      const used=visible.length?visible:anchors;
      const vector=[0,1,2].map(i=>used.reduce((v,s)=>v+s.vector[i],0));
      const d=Math.hypot(...vector);
      // Point and reticle use an actual member, not a fictitious star
      // at the centroid of a group.
      const member=used.reduce((a,b)=>a.mag<=b.mag?a:b);
      return {id,code:id,label:patternLabel(id),...horizontal(member.vector),vector:member.vector,
        partial:used.length!==anchors.length,center:horizontal(vector.map(v=>v/d))};
    }
    return computed.planets.find(p=>p.id===id);
  }
  function aimAt(t,reset){
    const center=t.center||t;
    if(t.altitude<0)return;
    view.azimuth=center.azimuth;view.altitude=fit(center.altitude,-10,90);
    if(reset)view.fov=t.id==='Moon'?4:t.code?58:34;
  }
  function locate(id){
    const t=find(id);
    if(!t){say(failed?'請重試載入星表。':'正在讀取星表，請稍候。');return;}
    targetId=id;
    if(t.code)lines=true;
    if(t.altitude>=0)aimAt(t,true);
    else if(id==='Polaris'){view.azimuth=0;view.altitude=deckElevation;view.fov=122;}
    refresh();
  }
  function describe(t){
    if(!t)return '';
    if(t.altitude<0)return t.label+'在地平線下（'+degrees(t.altitude)+'），可換地點或時間。';
    if(t.id==='Moon'&&computed.nearSun)return '月亮靠近太陽，這個時段難以看見。';
    const position=direction(t.azimuth)+'方 '+turn(Math.round(t.azimuth))+'°，高度 '+degrees(t.altitude);
    const note=t.partial?'部分連線在地平線下。':t.id!=='Moon'&&!brightness(computed.sun,{mag:t.mag??1},chart)?
      '天色太亮，切至星圖看星位。':'';
    return t.label+(t.code?'的亮星在':'在')+position+'。'+note;
  }
  function orient(azimuth){
    targetId='';view.azimuth=azimuth;view.altitude=deckElevation;view.fov=122;refresh();
  }
  function focusMeridian(azimuth){
    if(azimuth===0||azimuth===180)orient(azimuth);
  }
  function refresh(follow=false){
    if(!active)return;
    const {latitude,longitude}=site;
    rememberSky(date,site);
    computed=calculateSky(date,records,site);phaseAngle=computed.phase;
    target=targetId?find(targetId):null;
    if(target&&follow)aimAt(target,false);
    const star=rowAt(records,namedStars.Polaris[0]),visible=star?.altitude>=0;
    const stamp=utcInputValue(date);
    const coordsText=latText(latitude)+' · '+lonText(longitude);
    if(coords.textContent!==coordsText){
      const latPair=element('span',latText(latitude)),lonPair=element('span',lonText(longitude));
      coords.replaceChildren(latPair,' · ',lonPair);
    }
    lat.setAttribute('aria-valuetext',latText(latitude));
    text(altitude,star?'北極星 '+degrees(star.altitude)+(visible?'':' · 地平線下'):
      failed?'北極星無讀值':'正在載入星表…');
    text(pole,'北天極 '+(latitude<0?'−':'')+number(latitude)+'°');
    const extreme=Math.abs(latitude)===90;
    const at=site.city?site.city+'。':'';
    text(hint,at+(computed.sun.altitude>=0&&chart?'白天顯示星位。':'')+(extreme?'極點沒有唯一的南北方向。方位沿所選經線取接近極點時的方向。':
      Math.abs(latitude)<1?'北極星不在北天極正中。拉動緯度，看看它離地平線多遠。':
      latitude<0?'北天極在地平線下。朝南看，南天極升到 '+degrees(-latitude)+'。':
      '朝北看金線。緯度愈高，北天極離地平線愈遠。'));
    text(pin,pinned?'清除對照':'記下此地');pin.setAttribute('aria-pressed',String(!!pinned));
    comparison.hidden=!(pinned&&star);
    if(pinned&&star){
      if(pinned.instant!==+date){
        const ref={...star,vector:[0,0,0]};
        calculateSky(date,[ref],pinned);
        pinned.instant=+date;pinned.altitude=ref.altitude;
      }
      text(comparison,'同一刻的北極星　'+pinned.name+' '+degrees(pinned.altitude)+' → '+site.name+' '+degrees(star.altitude));
    }
    say(describe(target));
    const lit=Math.round(computed.sunlit*100);
    text(moonStatus,phaseName(computed.phase)+' · '+lit+'% 亮面'+(computed.moon.altitude<0?' · 地平線下':''));
    nextView.hidden=computed.moon.altitude>=0&&!computed.nearSun&&computed.sun.altitude<0||+date+HOUR/2>MAX;
    text(summary,'UTC '+stamp.replace('T',' ')+(realTime?' · 即時':'')+'　調時間');
    if(document.activeElement!==input||follow)input.value=stamp;
    // This small diagram uses the usual waxing-right, waning-left
    // convention. The real view is rotated toward the local Sun.
    const illuminated=Math.acos(fit(1-2*computed.sunlit,-1,1));
    const diskAngle=phaseAngle>180?-illuminated:illuminated;
    if(diskContext&&Math.abs(diskAngle-(lastLit??10))>.0003){
      lastLit=diskAngle;drawPhaseDisk(diskContext,diskAngle);
    }
    const sun=computed.sun.altitude;
    daylight.hidden=false;
    text(daylight,(sun>=0?'白天':sun>=-12?'暮光':'夜間')+(chart?'星圖':'天色'));
    text(chartButton,chart?'看天色':'看星圖');
    lineButton.setAttribute('aria-pressed',String(lines));
    requestPaint();
  }

  async function loadFaint(){
    if(!active||fainter||records.length!==1839)return;
    const request=controller;
    fainter=true;faintNotice.hidden=true;
    try{
      const extra=await data('faint.bin',request);
      if(!active||request.signal.aborted)return;
      records=extra.concat(records);
      refresh();
    }catch{
      if(!request.signal.aborted)faintNotice.hidden=false;
    }
  }
  async function loadCatalogue(){
    controller?.abort();
    const request=new AbortController();
    controller=request;
    failed=fainter=false;unavailable.hidden=faintNotice.hidden=true;targets.disabled=true;
    let rows;
    try{
      try{rows=await data('bright.bin',request);}
      catch(e){if(request.signal.aborted)return;rows=await data('mag6.json',request);}
    }catch{
      if(request.signal.aborted)return;
      failed=true;unavailable.hidden=false;
    }
    if(!active||request.signal.aborted)return;
    records=rows||[];targets.disabled=false;
    for(const option of targets.querySelectorAll('optgroup'))option.disabled=failed&&option.label!=='行星';
    refresh(!!targetId);
  }
  function activate(){
    if(active)return;
    active=true;
    tools.hidden=bearing.hidden=daylight.hidden=false;
    if(realTime)date=new Date();
    refresh();
    clock=setInterval(()=>{if(realTime&&!document.hidden){date=new Date();refresh(true);}},20000);
    loadCatalogue();
  }
  function deactivate(){
    tools.hidden=bearing.hidden=daylight.hidden=true;
    if(!active)return;
    active=false;
    clearInterval(clock);cancelAnimationFrame(paint);paint=0;stop();
    controller?.abort();controller=null;
    records=[];computed=null;target=null;
    charge=0;studyAssets?.(null,true,0,'sky');
  }
  function pan(dx,dy,scale){
    targetId='';target=null;say('');
    view.azimuth=turn(view.azimuth-dx*view.fov/scale);
    view.altitude=fit(view.altitude+dy*view.fov/scale,-10,90);
    requestPaint();
  }
  function zoom(factor){view.fov=fit(view.fov*factor,1.35,150);requestPaint();}
  function key(e){
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    const delta={ArrowLeft:[1,0],ArrowRight:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];
    if(delta)pan(...delta,e.shiftKey?50:16);
    else if(['+','='].includes(e.key))zoom(1/1.62);
    else if(e.key==='-')zoom(1.62);
    else if(e.key.toLowerCase()==='n')orient(0);
    else if(e.key.toLowerCase()==='s')orient(180);
    else return;
    e.preventDefault();
  }
  function draw(ctx,width,height){
    if(!active||!computed)return;
    if(view.fov<90)loadFaint();
    // Include the current two-dimensional backing store, two lunar disks,
    // a temporary pixel buffer, the projected records and input storage.
    const size=ctx.canvas.width*ctx.canvas.height*4+180*180*4*3+
      (records.length?records.length*320+(records.length===1839?13115:34708):0);
    if(charge!==size){charge=size;studyAssets?.(null,true,size,'sky');}
    const result=paintSky(ctx,width,height,computed,{chart,lines,target,latitude:site.latitude},view,phaseDisk);
    text(aim,result.direction+' '+result.azimuth+'° · 仰角 '+result.altitude+'°');
    text(region,result.region?'準星　'+result.region:'地平線下');
    zoomIn.disabled=view.fov<=1.35;zoomOut.disabled=view.fov>=150;
    north.setAttribute('aria-pressed',String(result.azimuth===0));
    south.setAttribute('aria-pressed',String(result.azimuth===180));
  }
  deactivate();
  function pause(){
    if(playback||realTime){stop();realTime=false;refresh();}
  }
  function setTime(epoch){
    stop();realTime=false;date=new Date(fit(epoch,MIN,MAX));
    rememberSky(date,site);refresh(true);
  }
  return {main,activate,deactivate,pause,focusMeridian,draw,pan,key,setTime,get phaseAngle(){return phaseAngle;}};
}
