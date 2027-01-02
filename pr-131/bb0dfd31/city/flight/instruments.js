import {READY,ORBIT,DOCK,WINDOW,stations,clamp} from './journey.js';
import {element} from '../reading.js?v=estuary-pilot';
import {record,session,showLog} from './mission-log.js';
const sources=[
  ['NASA · 阿波羅 11 號任務','https://www.nasa.gov/mission/apollo-11/'],
  ['NASA 影像庫 · 第一節回收','https://images.nasa.gov/details/KSC-20240130-PH-KLS01_0111'],
  ['NASA · 天空為什麼是藍色？','https://spaceplace.nasa.gov/blue-sky/en/'],
  ['NASA · 大氣層與卡門線','https://science.nasa.gov/earth/earth-atmosphere/earths-atmosphere-a-multi-layered-cake/'],
  ['ESA · 太空站的高度','https://www.esa.int/Science_Exploration/Human_and_Robotic_Exploration/International_Space_Station/Where_is_the_International_Space_Station'],
  ['ESA · 太空站觀景窗','https://www.esa.int/Science_Exploration/Human_and_Robotic_Exploration/International_Space_Station/Cupola'],
  ['NASA · 衛星怎麼留在軌道？','https://spaceplace.nasa.gov/orbits/en/'],
  ['HYG 4.1 星表 · David Nash，CC BY-SA 4.0','https://github.com/astronexus/HYG-Database'],
  ['Astronomy Engine · Don Cross，MIT','https://github.com/cosinekitty/astronomy']
];
const div=(name,text)=>element('div',text,{class:'mission-'+name});
const text=(node,value)=>{if(node.textContent!==value)node.textContent=value;};
const opacity=(node,value)=>{
  if(node.opacity!==value){node.opacity=value;node.style.opacity=value.toFixed(3);}
};
const playback=v=>v.skip?'快轉中':v.speed+' 倍速';
const flatNotes={
  '登艙電梯':'這段示意前往乘員艙的步行與登艙時間。',
  '已登艙':'乘員已就位，可以開始倒數。',
  '發射倒數':'登艙結束後，棧橋收回，接著進入升空。',
  '離開發射場':'留意高度表開始增加，代表飛船已離開地面。',
  '穿過雲層':'水滴和冰晶會將陽光向各方散射，使雲層看起來亮白。',
  '第一節分離':'這段示意第一節分離後，乘員艙繼續上升。',
  '地球的弧線':'高度提高，能看到更遠的地平線；大氣集中在地球表面附近。',
  '尋找太空站':'高度逐漸接近 400 公里，準備進入停靠航段。',
  '已停靠':'可選「進入太空站參觀」開啟文字導覽與實驗，或選「到觀景窗」。',
  '走向觀景窗':'即將進入地球地平線的平面示意。',
  '太空站觀景窗':'比較示意中的水平參考線與彎曲地球邊緣。'
};
const svgName='http://www.w3.org/2000/svg';
// The guided window at the station is separate from the launch cockpit.
function windowFrame(){
  function add(parent,type,attrs){
    const e=document.createElementNS(svgName,type);
    for(const [key,value] of Object.entries(attrs))e.setAttribute(key,value);
    parent?.append(e);return e;
  }
  const id='station-rim';
  const svg=add(null,'svg',{class:'mission-port',viewBox:'-300 -300 600 600',
    preserveAspectRatio:'xMidYMid meet','aria-hidden':'true'});
  const metal=add(add(svg,'defs',{}),'linearGradient',{id,x1:0,y1:0,x2:.4,y2:1});
  for(const [offset,c] of [[0,'#bbd3de'],[.28,'#748ca2'],[.6,'#3c536b'],[.94,'#90acbc'],[1,'#cdd7d5']])
    add(metal,'stop',{offset,'stop-color':c});
  const rim='url(#'+id+')',navy='#0e2236',rubber='#040f20',cyan='#64efee',brass='#ffb656';
  for(let i=0;i<6;i++){
    const arm=add(svg,'g',{transform:'rotate('+(60*i)+')'});
    for(const [height,fill] of [[30,rubber],[25,'#3e526a'],[14,'#9cabb9'],[9,'#647d95']])
      add(arm,'rect',{x:202,y:-height/2,width:1600,height,fill});
    add(arm,'rect',{x:236,y:-6,width:36,height:12,fill:navy});
    add(arm,'rect',{x:242,y:-3,width:23,height:6,fill:cyan});
  }
  for(const [r,width,stroke] of [[210,44,rubber],[215,31,rim],[203,17,'#30465a'],[203,10,navy],[192,3,'#648296']])
    add(svg,'circle',{r,stroke,'stroke-width':width,fill:'none'});
  for(let i=0;i<24;i++){
    const g=add(svg,'g',{transform:'rotate('+(i*15)+')'});
    add(g,'circle',{cx:220,cy:0,r:3.4,fill:navy,stroke:'#95acbe'});
    if(i%4===0){
      add(g,'rect',{x:205,y:-17,width:24,height:34,rx:4,fill:navy});
      add(g,'rect',{x:214,y:-12,width:7,height:24,fill:i%12?brass:cyan});
    }
  }
  return svg;
}
function glossary(){
  const details=element('details',null,{id:'flight-glossary',class:'mission-words'});
  const list=element('dl');
  for(const [label,meaning] of [
    ['卡門線','升到離海平面 100 公里時，你會跨過這條約定的太空分界。那裡還有少量空氣。'],
    ['棧橋','從塔上走到艙門的那段通道。人員登艙後，通道會往塔的方向收回，讓出起飛的空間。'],
    ['乘員艙','太空人搭乘的空間。艙壁把空氣留在裡面，太空人才能在太空中呼吸。'],
    ['對接口','飛船和太空站連在一起的地方。兩邊扣緊、確認密封並調整氣壓後，乘員才打開艙門通行。'],
    ['返回艙','帶人穿過大氣層回到地面的艙體，底部的隔熱材料保護艙內。潮汐一號的乘員艙也兼作返回艙。'],
    ['回收支腳','火箭第一節落地前伸出的支架。支腳把著地的位置向外展開，讓細長的箭身站得更穩。']
  ])list.append(element('dt',label),element('dd',meaning));
  details.append(element('summary','飛行用語 · 卡門線、棧橋等六個詞'),list);
  return details;
}
function account(reference){
  const {name,latitude,longitude,epoch}=reference;
  const instant=new Date(epoch).toISOString().slice(0,16).replace('T',' ');
  return [
    ['看窗外','拖曳畫面或用方向鍵轉動視角。按「跟隨」回到預設視線。停靠後用觀景窗的直線，比對弧形的地球邊緣。'],
    ['從島上到太空','「潮汐一號」是島上原創的教學模型。分節和乘員艙的構想來自阿波羅任務，第一節另外回收的想法則參考獵鷹 9 號。'],
    ['真實高度、壓縮旅程','高度表以公里顯示離地高度。地球採用平均半徑 6,371 公里的球體，視線以真實高度計算地平線。卡門線是常用分界，太空站示意高度約 400 公里。',
      '為了方便觀察，時間已縮短，島嶼、飛船、太空站的大小、彼此間距和移動軌跡都採用示意比例。這裡省略了繞行和回收的部分過程。'],
    ['星空和觀月台','起點沿用觀月台最後一次觀測設定。'+name+'（緯度 '+latitude+'°，經度 '+longitude+'°），世界時 '+instant+' UTC。',
      '星星依星表和時間定位，日月方向隨觀測高度更新。用起點的經緯度垂直比較，方便辨認同一片天。星點加亮、白晝光照、雲況和地表示意都為了看清變化。'],
    ['座艙儀表','選「艙內第一人稱」，往下拖看舷窗上方、往上拖看儀表，也可以按方向鍵或「看儀表」。T 是相對升空的動畫秒數。爬升速度表示每一秒模擬時間增加的高度，只表示向上的分量。2 倍速時，一秒播完兩秒的過程，同一高度的讀值不變。停靠時高度不再增加，飛船仍和太空站一起繞地球飛行。'],
    ['站內參觀','停靠後可選「進入太空站參觀」，先看艙壓，沿主走廊檢查空氣與配電，右轉進微重力艙，直走到觀景艙。步行是教學示意。'],
    ['下一段到月球','抵達太空站後，進入觀景窗，選「飛向月球」換乘登月艇。也可以留在觀景窗比較地平線，再直接返航。'],
    ['操作','高度下方的細條顯示目前這段走了多少，剩餘秒數按目前的播放速度估算。空白鍵可暫停或繼續。用「跳站」前往下一個里程碑，用「返航」回島。按 Esc 可立即離開任務。']
  ];
}
export function instruments({viewport,controls,makeButton},actions,assets){
  const hud=element('div',null,{id:'mission',class:'mission flight-running',tabindex:'0',role:'group',
    'aria-label':'潮汐一號飛行視角，拖曳或使用方向鍵轉動，空白鍵暫停，Esc 離開'});
  const footer=div('controls');
  const launch=makeButton('登艙中',actions.primary,{id:'flight-go'});
  const speed=makeButton('1×',actions.speed,{id:'flight-speed'});
  const jumps=makeButton('跳站',()=>toggle('stops'),{id:'flight-jump','aria-expanded':'false','aria-controls':'flight-panel'});
  const moon=makeButton('飛向月球',actions.moon,{id:'flight-moon'});
  moon.hidden=true;
  const station=makeButton('進入太空站參觀',actions.station,{id:'flight-station'});station.hidden=true;
  const back=makeButton('返航',actions.back,{id:'flight-back'});
  const mode=makeButton('舷窗',actions.view,{id:'flight-mode'});
  const info=makeButton('說明',()=>toggle('info'),{id:'flight-info','aria-expanded':'false','aria-controls':'flight-panel'});
  const reset=makeButton('跟隨',()=>hud.dataset.camera==='first-person'&&!looked?actions.panel():actions.reset(),{id:'flight-reset'});reset.hidden=true;
  const corners=div('corners'),port=windowFrame();
  const rate=element('small',null,{class:'mission-rate'});
  const horizon=div('horizon');horizon.hidden=true;
  horizon.append(element('span','水平參考線'));
  const readout=div('reading'),dist=element('b'),caption=element('small','離地高度'),scale=element('span','時間已壓縮');
  const number=document.createTextNode('0');dist.append(number,element('i',' km'));
  const eta=element('time',null,{class:'mission-eta'});
  const line=div('interval'),fill=element('i');
  line.append(scale,eta);
  const progress=element('div',null,{class:'mission-progress',role:'progressbar','aria-label':'目前這段飛行進度'});
  progress.append(fill);
  readout.append(caption,dist,line,progress,rate);
  const rail=div('meter'),marker=element('u');
  const track=element('i');track.append(marker);
  rail.append(track,...['太空站 400','卡門線 100','島嶼 0'].map(v=>element('span',v)));
  const group=div('bar');group.append(mode,info);
  const feedback=div('text'),explain=div('caption'),count=div('count');
  const title=element('strong',null,{'aria-live':'polite'}),sentence=element('p'),hint=element('small');
  explain.append(title,sentence,hint);feedback.append(explain,count);
  const panel=div('drawer');panel.hidden=true;panel.id='flight-panel';
  const close=makeButton('關閉',()=>toggle(''),{id:'flight-close'});
  const section=element('header'),heading=element('strong');
  const notes=div('notes'),hops=div('stops');
  const stationButtons=stations.map(([t,name])=>{
    const button=makeButton(name,()=>{toggle('',false);actions.jump(t);hud.focus({preventScroll:true});},{'data-station':t});
    hops.append(button);
    return [t,button];
  });
  const exit=makeButton('離開任務，回到塔下',actions.exit,{id:'flight-exit'});
  section.append(heading,close);panel.append(section,hops,notes);
  const journal=element('details',null,{class:'mission-words',id:'flight-journal'});
  const readings=element('div'),last=element('p',null,{role:'status'});
  const log=session('studyFlight','太空中心 · 登艙電梯與乘員艙',{});
  journal.append(element('summary','任務紀錄 · 地面、飛行與太空站'),
    makeButton('記下此刻的儀表',()=>{
      const summary=state.altitude+' km，爬升 '+state.climb.toFixed(3)+' km/s';
      record(log,{setup:state.label+' · '+state.elapsed.toFixed(1)+' s',summary,verdict:playback(state)+'，爬升以每模擬秒計算。'});
      showLog(readings);last.textContent='已記下「'+state.label+'」'+summary;
    },{id:'flight-sample'}),last,readings);
  journal.ontoggle=()=>{if(journal.open)showLog(readings);};
  const terms=glossary();
  terms.ontoggle=()=>{
    if(!terms.open||panel.hidden)return;
    // On a short landscape screen the journal can push the first
    // definition below the fold. Move only the drawer, never the island.
    const bottom=terms.querySelector('dd').getBoundingClientRect().bottom;
    if(bottom>panel.getBoundingClientRect().bottom-4){
      panel.scrollTop+=terms.getBoundingClientRect().top-section.getBoundingClientRect().bottom;
    }
  };
  notes.append(journal,terms);
  for(const [h,...paragraphs] of account(assets.reference))notes.append(element('h3',h),...paragraphs.map(p=>element('p',p)));
  const links=element('ul');
  for(const [label,href] of sources){
    const item=element('li');item.append(element('a',label,{href,target:'_blank',rel:'noopener noreferrer'}));links.append(item);
  }
  notes.append(element('h3','參考資料'),links,exit);
  hud.append(port,horizon,corners,rail,readout,group,feedback,reset,panel);
  footer.append(launch,speed,jumps,station,moon,back);
  viewport.append(hud);controls.append(footer);
  let drawer='',state,flat=false,angle=false,looked=false;
  function toggle(key,focus=true){
    const previous=drawer;
    drawer=key===previous?'':key;
    panel.hidden=!drawer;
    const jumpsOpen=drawer==='stops';
    info.setAttribute('aria-expanded',String(drawer==='info'));
    jumps.setAttribute('aria-expanded',String(jumpsOpen));
    hops.hidden=!jumpsOpen;notes.hidden=jumpsOpen;
    heading.textContent=jumpsOpen?'快轉到下一站':'飛行手冊';
    if(drawer){
      journal.open=terms.open=false;last.textContent='';readings.replaceChildren();
      for(const [t,button] of stationButtons)button.disabled=state.t>=t;
      panel.scrollTop=0;
      close.focus({preventScroll:true});
    }else if(focus)(previous==='stops'?jumps:info).focus({preventScroll:true});
    actions.menu(!!drawer);
  }
  function update(v,pose,look){
    state=v;
    const {t,h,done,back:home,paused,held}=v;
    const atWindow=t===WINDOW&&!home;
    const pilot=!flat&&look.window;
    const label=flat?'平面備援':!assets.rows?'星表未載入':v.skip?'快轉中':'時間已壓縮';
    text(scale,label);
    const seconds=Math.ceil(v.remaining/(v.skip||v.speed));
    const portion=home?v.progress:clamp((t-v.start)/(v.goal-v.start));
    eta.hidden=progress.hidden=held;
    if(!held){
      text(eta,'約剩 '+seconds+' 秒');
      const duration='PT'+seconds+'S';
      if(eta.dateTime!==duration)eta.dateTime=duration;
      const percent=String(Math.min(99,Math.floor(portion*100)));
      if(progress.getAttribute('aria-valuenow')!==percent)progress.setAttribute('aria-valuenow',percent);
      fill.style.transform='scaleX('+portion.toFixed(4)+')';
    }
    const pilotHint=pilot&&({
      '已登艙':'往下看儀表，找出現在的高度。',
      '發射倒數':'T 到零時升空。注意舷窗外的屋頂與爬升速度。',
      '第一節分離':'第一節離開，乘員艙繼續爬升。切換外觀能看到分離。',
      '抵達太空站':'高度保持 400 公里，爬升速度歸零。飛船仍在繞地球飛行。',
      '已停靠':'對接口已扣合。進入站內，沿著主走廊去做實驗。'
    })[v.label];
    text(title,v.label);text(sentence,flat?(flatNotes[v.label]||v.note):pilotHint||v.note);
    text(hint,flat?'3D 暫時無法顯示，以下為平面示意。':
      atWindow?(looked?'按「對準地平線」回正':'可換乘登月艇飛向月球，或直接返航'):
      done?'任務結束':pilot?playback(v)+' · 拖曳或用方向鍵轉頭 · 爬升依模擬時間計算':
      t===READY?'切換「艙內第一人稱」看窗外':t>=0&&!home?'拖曳轉動視角 · 尺寸為示意':'');
    hint.hidden=!hint.textContent;
    text(number,v.altitude);
    rate.hidden=!pilot;
    if(pilot)text(rate,'爬升 '+v.climb.toFixed(3)+' km/s');
    marker.style.height=clamp(h/400)*100+'%';
    const countdown=t<0&&t>READY&&!home;
    count.hidden=!countdown;if(countdown)text(count,String(Math.ceil(-t)));
    const labelGo=done?'回到塔下':held?
      t===READY?'開始倒數':t===ORBIT?'停靠太空站':t===DOCK?'到觀景窗':atWindow?(looked?'對準地平線':angle?'顯示直線':'收起直線'):'繼續飛行':
      paused?'繼續':'暫停';
    text(launch,labelGo);
    text(speed,v.skip?'快轉中':'倍速 '+v.speed+'×');
    speed.setAttribute('aria-label','調整速度，目前 '+playback(v));
    text(back,done?'再飛一次':home?'回島':'返航');
    back.setAttribute('aria-label',done?'再飛一次':home?'立即回島':'返回島上');
    jumps.hidden=home||t===WINDOW;
    speed.hidden=done||atWindow;
    moon.hidden=!atWindow;
    station.hidden=home||t!==DOCK;
    mode.hidden=home||t>DOCK;
    mode.disabled=flat;
    text(mode,flat?'第一人稱暫不可用':look.window?'切換外觀':'艙內第一人稱');
    mode.setAttribute('aria-pressed',String(!flat&&look.window));
    reset.hidden=(!looked&&!pilot)||flat||home;
    text(reset,pilot?(looked?'看舷窗':'看儀表'):'跟隨');
    rail.hidden=pilot||t>=ORBIT&&(!home||v.progress<.17)||done;
    horizon.hidden=!atWindow||angle||looked;
    horizon.style.top='50%';
    opacity(port,pose?.cupola||0);
    hud.dataset.state=done?'landed':home?'return':t===READY?'ready':atWindow?'window':t===DOCK?'docked':t===ORBIT?'orbit':t<READY?'board':t<0?'countdown':'ascent';
    hud.dataset.altitude=h.toFixed(4);
    hud.dataset.time=t.toFixed(4);
    hud.dataset.paused=String(paused);
    hud.dataset.camera=flat?'flat':look.window?'first-person':'external';
  }
  return {hud,footer,update,
    waitStation(busy,error=false){
      station.disabled=busy; text(station,busy?'載入太空站…':error?'重試太空站參觀':'進入太空站參觀');
      if(error)text(sentence,'太空站參觀暫時無法載入，可重試或繼續到觀景窗。');
    },glass(value){opacity(port,value);},
    waitMoon(busy,error=false){
      moon.disabled=busy;
      text(moon,busy?'載入月面…':error?'重試月球':'飛向月球');
      if(error)text(sentence,'月球航段暫時無法載入。請重試或選擇返航。');
    },
    get menu(){return drawer;},
    close(){if(drawer)toggle('');},
    pan(on){looked=on;},
    toggleLine(){
      if(looked){angle=false;actions.reset();}
      else angle=!angle;
    },
    fallback(){looked=false;flat=true;hud.dataset.view='flat';},
    dispose(){hud.remove();footer.remove();}
  };
}
