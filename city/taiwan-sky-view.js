import {drawPhaseDisk,phaseName} from '../phase-math.js';
import {element} from './reading.js';
import {moonDeck} from './districts.js?v=island-streets-1';
import {
  calculateSky, DAY, FIRST_TIME, HOUR, LAST_TIME, moonSunwardAngle, nakedEyePlanets, namedStars,
  parseTaiwanTime, prepareStars, skyProjection, skyVector, taiwanInputValue
} from './taiwan-sky.js';

const MIN = +parseTaiwanTime(FIRST_TIME), MAX = +parseTaiwanTime(LAST_TIME);
const directions = ['北','東北','東','東南','南','西南','西','西北'];
const heading = az => directions[Math.round(az/45)%8];
const fit = (n,min,max) => Math.min(max,Math.max(min,n));
const timestamp = time => taiwanInputValue(time).replace('T',' ');
const starOpacity = (sun,body) => sun.altitude>=0&&!body.planet ? 0
  : fit((6-body.mag+.22-Math.max(0,sun.altitude+12)*.5)/2.5,0,1);

export function createTaiwanSky({stage, redraw, makeButton}) {
  const view = {azimuth:moonDeck.azimuth, altitude:moonDeck.elevation, fov:67};
  const phaseDisk = document.createElement('canvas');
  phaseDisk.width = phaseDisk.height = 180;
  const diskContext = phaseDisk.getContext('2d');
  let date = new Date(), realTime = true, active = false, targetId = '';
  let playback = 0, clock = 0, fetched, records = [], computed, starError = false;
  const tools = element('div',null,{class:'city-sky-tools',role:'group','aria-label':'望遠鏡倍率'});
  const zoomOut = makeButton('縮小',()=>zoom(1.7),{'aria-label':'縮小望遠鏡視野'});
  const zoomIn = makeButton('放大',()=>zoom(1/1.7),{'aria-label':'放大望遠鏡視野'});
  tools.append(zoomOut,zoomIn);
  const bearing = element('p',null,{class:'city-sky-bearing'});
  const moonStatus = element('span',null,{class:'city-sky-moon-state'});
  stage.append(tools,bearing);

  const main = element('div',null,{class:'city-sky-control'});
  const row = element('div',null,{class:'city-study-row city-sky-shortcuts'});
  const findMoon = makeButton('找月亮',()=>locate('Moon'));
  const targets = element('select',null,{'aria-label':'找亮星或行星'});
  targets.append(element('option','找亮星或行星',{value:''}));
  for(const [id,label] of Object.entries(namedStars))targets.append(element('option',label,{value:id}));
  for(const [id,label] of nakedEyePlanets)targets.append(element('option',label,{value:id}));
  targets.onchange = () => {if(targets.value)locate(targets.value);targets.value='';};
  row.append(findMoon,targets,moonStatus);
  const response = element('p',null,{class:'city-sky-response',role:'status'});
  response.hidden=true;
  const timeTools = element('details',null,{class:'city-sky-time'});
  const summary = element('summary');
  const timeLabel = element('label','選擇日期與時間（臺灣 UTC+8）');
  const input = element('input',null,{type:'datetime-local',min:FIRST_TIME,max:LAST_TIME});
  timeLabel.append(input);
  const timeSteps = element('div',null,{class:'city-study-row'});
  const now = makeButton('回到現在',()=>{stop();realTime=true;update(new Date());});
  const backHour = makeButton('−1 小時',()=>step(-HOUR));
  const nextHour = makeButton('＋1 小時',()=>step(HOUR));
  const nextDay = makeButton('＋1 天',()=>step(DAY));
  const play = makeButton('逐日播放',()=>{
    if(playback){stop();return;}
    realTime=false;
    play.textContent='暫停逐日播放';
    playback=setInterval(()=>step(DAY,false),850);
    step(DAY,false);
  });
  timeSteps.append(now,backHour,nextHour,nextDay,play);
  timeTools.append(summary,timeLabel,timeSteps);

  const sources = element('details',null,{class:'city-sky-time'});
  const credits = element('p','星空模擬以臺中（北緯 24.12°、東經 120.68°）為觀測點。白天與暮光採簡化亮度，雲量、光害和實際地形未納入。');
  const provenance = element('p');
  provenance.append('星曆 ',
    element('a','Astronomy Engine',{href:'https://github.com/cosinekitty/astronomy',target:'_blank',rel:'noopener noreferrer'}),
    '（MIT）。星表 ',
    element('a','David Nash／Astronomy Nexus 的 HYG 4.1',{href:'https://github.com/astronexus/HYG-Database/tree/c7f7f883fe678cc7680169a50ccd7dcc49b060ce/hyg',target:'_blank',rel:'noopener noreferrer'}),
    '，擷取 5,070 顆六等或更亮的恆星，資料依 ',
    element('a','CC BY-SA 4.0',{href:'https://creativecommons.org/licenses/by-sa/4.0/',target:'_blank',rel:'noopener noreferrer'}),' 分享。');
  sources.append(element('summary','觀測位置與資料來源'),credits,provenance);
  main.append(row,response,timeTools,sources);
  input.onchange = () => {
    const selected = parseTaiwanTime(input.value);
    if(!selected){say('請輸入 2000 到 2099 年間的有效臺灣時間。');return;}
    stop();realTime=false;update(selected);
  };

  function stop() {
    clearInterval(playback);playback=0;play.textContent='逐日播放';
  }
  function step(delta, stopPlayback=true) {
    if(stopPlayback)stop();
    realTime=false;
    const moved = +date+delta;
    if(moved>=MAX||moved<=MIN)stop();
    update(new Date(fit(moved,MIN,MAX)));
  }
  function say(message) {
    if(response.textContent!==message)response.textContent=message;
    response.hidden=!message;
  }
  function positionTarget(target, fov) {
    view.azimuth=target.azimuth;
    view.altitude=fit(target.altitude,-9,89.5);
    if(fov)view.fov=fov;
  }
  function bodyById(id) {
    if(id==='Moon')return computed.moon;
    return computed.planets.find(body => body.id===id) || computed.skyStars.find(star => star.id===id);
  }
  function locate(id) {
    const target = bodyById(id);
    if(!target){say(starError?'星表暫時無法載入。':'恆星星表載入中，稍後可再選。');return;}
    targetId=id;
    if(target.altitude>=0)positionTarget(target,id==='Moon'?7:32);
    describeTarget(target);redraw();
  }
  function describeTarget(target) {
    if(target.altitude<0){
      if(target.id==='Moon'&&response.querySelector('a'))return;
      say(target.label+'目前在地平線下。可換個時間再看。');
      if(target.id==='Moon')response.append(' ',element('a','操作月相模型',{href:'moon-phase-experiment.html',style:'white-space:nowrap'}));
      return;
    }
    if(target.id==='Moon'&&computed.nearSun){say('月亮離太陽太近，這個時段難以看見。');return;}
    const where = heading(target.azimuth)+'方，高度 '+Math.round(target.altitude)+'°';
    if(target.id!=='Moon'&&!starOpacity(computed.sun,target)){
      say(target.label+'在'+where+'。目前天色太亮，星光難以看見。');
    }else say(target.label+'在'+where+'。');
  }
  function update(next) {
    date=next;
    computed=calculateSky(date,records);
    if(targetId){
      const target=bodyById(targetId);
      if(target.altitude>=0)positionTarget(target);
      describeTarget(target);
    }
    const phase=phaseName(computed.phase)+'・亮面 '+Math.round(computed.sunlit*100)+'%';
    moonStatus.textContent=phase+(computed.moon.altitude<0?'・月亮未升或已落':'');
    if(document.activeElement!==input)input.value=taiwanInputValue(date);
    summary.textContent='臺灣時間 '+timestamp(date)+(realTime?'・即時':'');
    if(diskContext)drawPhaseDisk(diskContext,Math.acos(1-2*computed.sunlit));
    redraw();
  }
  function zoom(factor) {
    view.fov=fit(view.fov*factor,3,83);redraw();
  }
  function activate() {
    active=true;tools.hidden=bearing.hidden=false;
    update(realTime?new Date():date);
    clock=setInterval(()=>{if(realTime)update(new Date());},20_000);
    if(!fetched){
      fetched=fetch(new URL('../assets/space/hyg-v41-mag6.json',import.meta.url)).then(async result=>{
        if(!result.ok)throw Error('star catalogue unavailable');
        records=prepareStars(await result.json());starError=false;
        if(active)update(date);
      }).catch(()=>{
        fetched=null;starError=true;
        if(active)say('恆星星表暫時無法載入。月亮與行星仍可觀察。');
      });
    }
  }
  function deactivate() {
    active=false;tools.hidden=bearing.hidden=true;
    clearInterval(clock);stop();
  }
  function pan(dx,dy,scale) {
    targetId='';say('');
    view.azimuth=((view.azimuth-dx*view.fov/scale)%360+360)%360;
    view.altitude=fit(view.altitude+dy*view.fov/scale,-9,89.5);
    redraw();
  }
  function key(event) {
    const directions={ArrowLeft:[1,0],ArrowRight:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]};
    const step=directions[event.key];
    if(step)pan(...step,11);
    else if(['+','='].includes(event.key))zoom(1/1.7);
    else if(event.key==='-')zoom(1.7);
    else return;
    event.preventDefault();
  }
  function draw(ctx,width,height) {
    if(!computed)return;
    const {sun,moon,skyStars,planets,angularRadius}=computed;
    const twilight=fit((sun.altitude+18)/18,0,1);
    const project=skyProjection(view.azimuth,view.altitude,view.fov,width,height);
    const gradient=ctx.createLinearGradient(0,0,0,height);
    const glow=twilight*twilight*.72+fit(sun.altitude/12,0,1)*.28;
    gradient.addColorStop(0,'rgb('+[6+43*glow,17+102*glow,40+130*glow].map(Math.round).join(',')+')');
    gradient.addColorStop(1,'rgb('+[20+133*glow,41+142*glow,66+135*glow].map(Math.round).join(',')+')');
    ctx.fillStyle=gradient;ctx.fillRect(0,0,width,height);

    ctx.textAlign='left';ctx.font='12px system-ui';
    const labels=[];
    for(const body of [...skyStars,...planets]){
      if(body.altitude<0)continue;
      const opacity=starOpacity(sun,body);
      if(!opacity)continue;
      const spot=project.project(body.vector);
      if(!spot||spot.x<-8||spot.x>width+8||spot.y<-8||spot.y>height+8)continue;
      const size=fit(1.8-body.mag*.26,.55,3.1);
      ctx.fillStyle=body.planet?'#ffe2ab':'#e3eeff';ctx.globalAlpha=opacity;
      ctx.beginPath();ctx.arc(spot.x,spot.y,size,0,2*Math.PI);ctx.fill();
      if(body.label&&(body.mag<1||body.planet||body.id===targetId))labels.push({...spot,label:body.label});
    }
    ctx.globalAlpha=1;
    for(const {x,y,label} of labels){
      ctx.fillStyle='#dae9fa';ctx.fillText(label,x+6,y-5);
    }
    const moonPoint=moon.altitude>=0&&!computed.nearSun&&project.project(moon.vector);
    if(moonPoint&&moonPoint.x>=-70&&moonPoint.x<=width+70&&moonPoint.y>=-70&&moonPoint.y<=height+70){
      const radius=Math.max(1.4,project.radius(angularRadius,moonPoint.depth));
      ctx.save();ctx.translate(moonPoint.x,moonPoint.y);
      ctx.rotate(moonSunwardAngle(moon.vector,sun.vector,project,moonPoint));
      const diameter=radius*180/78;
      ctx.drawImage(phaseDisk,-diameter/2,-diameter/2,diameter,diameter);ctx.restore();
      ctx.fillStyle='#ffe7bc';ctx.fillText('月亮',moonPoint.x+radius+5,moonPoint.y-radius-3);
    }
    const horizon=project.horizon;
    if(horizon<height){
      ctx.fillStyle=glow>.6?'#425c65':'#101e31';
      ctx.fillRect(0,Math.max(0,horizon),width,height-Math.max(0,horizon));
      ctx.strokeStyle='#a6b9c577';ctx.beginPath();ctx.moveTo(0,horizon);ctx.lineTo(width,horizon);ctx.stroke();
    }
    ctx.textAlign='center';ctx.fillStyle='#e1e9f4';
    for(const [i,direction] of directions.entries()){
      const point=project.project(skyVector(i*45,0));
      if(point)ctx.fillText(direction,point.x,Math.min(height-5,point.y+18));
    }
    // Subtle reticle makes drag and target acquisition consistent in the eyepiece.
    ctx.strokeStyle='#d5eaf66b';ctx.lineWidth=1;
    ctx.beginPath();ctx.moveTo(width/2-14,height/2);ctx.lineTo(width/2-5,height/2);
    ctx.moveTo(width/2+5,height/2);ctx.lineTo(width/2+14,height/2);
    ctx.moveTo(width/2,height/2-14);ctx.lineTo(width/2,height/2-5);
    ctx.moveTo(width/2,height/2+5);ctx.lineTo(width/2,height/2+14);ctx.stroke();
    bearing.textContent=heading(view.azimuth)+' '+Math.round(view.azimuth)+'° · 仰角 '+Math.round(view.altitude)+'°';
    zoomIn.disabled=view.fov<=3;zoomOut.disabled=view.fov>=83;
  }
  deactivate();
  return {main,activate,deactivate,draw,pan,key,get phaseAngle(){return computed?.phase;}};
}
