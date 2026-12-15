import {drawPhaseDisk,illumination,phaseName} from '../phase-math.js';
import {state as radioState,contrast} from '../radio-model.js';
import {element} from './reading.js?v=estuary-pilot';
import {skyEntry} from './sky-frame.js';

export const planets = [
  ['sun','太陽',0,.115,'#e9b458'],['mercury','水星',.22,.034,'#a9a6a0'],
  ['venus','金星',.32,.045,'#d2af7f'],['earth','地球',.44,.052,'#85c4dc'],
  ['mars','火星',.54,.045,'#c88165'],['jupiter','木星',.68,.071,'#ddba93'],
  ['saturn','土星',.81,.064,'#d9c38d'],['uranus','天王星',.95,.049,'#9acae1'],
  ['neptune','海王星',1.08,.048,'#728cbc']
];
const plabels=Object.fromEntries(planets.map(([id,name])=>[id,name]));
const skyColor='#122239';

export function spaceStudy({viewport,controls,reading,makeButton,focusStage,topicResources,appendExperimentSearch,onMode,focusedMode,initialPhase=90,onPhaseChange,studyAssets,createIslandSky}){
  const stage=element('div',null,{class:'city-space-stage'});
  const canvas=element('canvas',null,{tabindex:'0','aria-label':'天體視野。可拖曳或使用左右方向鍵轉向。'});
  const status=element('div',null,{class:'city-space-mode'});
  const phase=element('div',null,{class:'city-phase-dial'});
  const disk=element('canvas',null,{width:180,height:180,'aria-hidden':'true'});
  const phaseText=element('p',null,{role:'status'});
  phase.append(disk,phaseText);stage.append(canvas,status,phase);viewport.append(stage);
  const root=element('div',null,{class:'city-study-controls'});controls.append(root);
  const tabs=element('div',null,{class:'city-study-row city-space-tabs',role:'group','aria-label':'觀月台視角'});
  const control=element('div',null,{class:'city-study-detail'});
  const note=element('p','教學模型。星體大小、距離與公轉速度經調整。',{class:'city-model-note'});
  tabs.hidden=Boolean(focusedMode);
  root.append(tabs,control,note);
  const ctx=canvas.getContext('2d'), reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let artist=null,models=null,loading,assetKey='';
  const requests=new Set();
  const gaia=new Image();gaia.onload=draw;
  let mode=focusedMode||'ground', selected='earth', angle=initialPhase, yaw=0, tilt=0, playing=false, orbitTime=0;
  let active=false, ratio=1,width=1,height=1, flight=0, timer=0, drag=null, didDrag=false, bodies=[];
  let side='near',day='day',radioAxis='';
  let phaseInput,radioOut;
  const entry=skyEntry();
  const telescope=focusedMode?null:createIslandSky({stage,redraw:draw,makeButton,studyAssets,
    description:entry.summary,openPhase:()=>setMode('phase',true)});

  function loadModel(id){
    if(!active||requests.has(id))return;
    requests.add(id);
    loading??=new AbortController();
    const {signal}=loading;
    models??=import('../galaxy-models.js?v=island-meridian-1');
    models.then(module=>{
      if(!active||signal.aborted)return;
      artist??=module.createSolarRenderer(draw,{study:!!studyAssets});
      const file=id==='moon'?'./assets/moon.glb':undefined;
      return artist.load(id,file,signal);
    }).catch(()=>{
      if(!signal.aborted){requests.delete(id);draw();}
    });
  }
  function freeModels(){
    loading?.abort();loading=null;
    requests.clear();artist?.dispose();artist=null;
    if(gaia.hasAttribute('src'))gaia.removeAttribute('src');
    if(assetKey)studyAssets?.(null,true,0,'sky');
    assetKey='';
  }
  const solarIds=planets.map(([id])=>id),phaseIds=['earth','moon','sun'];
  let ids=[];
  function loadLesson(){
    if(!active)return;
    ids=mode==='phase'||mode==='radio'?phaseIds:mode==='solar'?solarIds:mode==='planet'?[selected]:[];
    if(!ids.length&&loading||[...requests].some(id=>!ids.includes(id))||mode!=='galaxy'&&gaia.hasAttribute('src'))freeModels();
    for(const id of ids)loadModel(id);
    if(mode==='galaxy'&&!gaia.hasAttribute('src'))gaia.src='assets/space/milky-way-gaia.webp';
  }
  function meter(){
    if(!studyAssets||mode==='ground')return;
    // Scene children also include lights, which are never completed loads.
    const count=[...requests].filter(id=>artist?.has(id)).length;
    const pending=requests.size-count;
    const pixels=canvas.width*canvas.height;
    const image=mode==='galaxy'?1080*1080*4:0;
    const key=[mode,pixels,count,pending,artist?.cpuOnly].join('/');
    if(assetKey===key)return;
    assetKey=key;
    // In addition to the scene, reserve a decode workspace for every
    // pending material (encoded, decoded and texture staging), the visible
    // 2D canvas, phase disks and the software renderer's texture copies.
    const raster=artist?.cpuOnly?count*450000+Math.min(480000,pixels)*12:0;
    const scratch=pixels*4+image+180*180*4*3+Math.max(0,pending)*580000+raster;
    studyAssets(artist?.root,!!artist?.cpuOnly,scratch,'sky');
  }
  function measure(){
    if(!active||stage.hidden)return;
    width=canvas.clientWidth||1;height=canvas.clientHeight||1;
    ratio=Math.min(devicePixelRatio||1,1.6,Math.sqrt(1200000/(width*height)));
    if(canvas.width!==Math.round(width*ratio)||canvas.height!==Math.round(height*ratio)){
      canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
    }
    draw();
  }
  new ResizeObserver(measure).observe(canvas);
  function drawPhase(){
    const c=disk.getContext('2d');if(c)drawPhaseDisk(c,angle*Math.PI/180);
    phaseText.textContent=phaseName(angle)+' · '+Math.round(illumination(angle)*100)+'%亮面';
    if(phaseInput){
      phaseInput.value=angle;
      phaseInput.setAttribute('aria-valuetext',phaseText.textContent);
      for(const b of control.querySelectorAll('[data-angle]'))b.setAttribute('aria-pressed',String(Number(b.dataset.angle)===angle||(angle===360&&Number(b.dataset.angle)===0)));
    }
  }
  function selectAngle(value){
    angle=value;drawPhase();draw();onPhaseChange?.(angle);
  }
  function fit(){
    return Math.min(width*.43,height*(mode==='solar'?.76:.55));
  }
  function project(r,a){
    const d=a+yaw;
    return [width*.5+Math.cos(d)*r,height*(mode==='phase'?.454:.53)+Math.sin(d)*r*.56,Math.sin(d)];
  }
  function ring(r){
    ctx.beginPath();
    for(let i=0;i<=80;i++){
      const [x,y]=project(r,i/80*Math.PI*2);
      if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);
    }
    ctx.strokeStyle='#a1b8cc55';ctx.lineWidth=1;ctx.stroke();
  }
  function orb(x,y,r,color){
    if(r<=0)return;
    const gradient=ctx.createRadialGradient(x-r*.3,y-r*.34,r*.06,x,y,r);
    gradient.addColorStop(0,color);gradient.addColorStop(1,'#374256');
    ctx.fillStyle=gradient;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
  }
  function spaceBackdrop(){
    const gradient=ctx.createLinearGradient(0,0,0,height);
    gradient.addColorStop(0,'#091527');gradient.addColorStop(1,skyColor);
    ctx.fillStyle=gradient;ctx.fillRect(0,0,width,height);
    ctx.globalAlpha=1;
  }
  function paintBody(body){
    if(artist?.has(body.id))return;
    orb(body.x,body.y,body.radius,body.color);
    if(body.id==='saturn'){
      ctx.strokeStyle='#d8bd86';ctx.lineWidth=2;ctx.beginPath();
      ctx.ellipse(body.x,body.y,body.radius*1.8,body.radius*.37,-.17,0,Math.PI*2);ctx.stroke();
    }
  }
  function renderModels(bodiesToDraw){
    for(const item of [...bodiesToDraw].sort((a,b)=>a.d-b.d))paintBody(item);
    const pitch=mode==='planet'?tilt:mode==='solar'?.36:0;
    artist?.render(ctx,bodiesToDraw,{width,height,ratio,pitch,yaw:0});
  }
  function drawEarthMoon(){
    const r=fit(), a=-angle*Math.PI/180, cy=height*.454;
    ring(r*.67);
    const [x,y,d]=project(r*.67,a);
    const [sx,sy]=project(r*.93,0);
    ctx.strokeStyle='#e7bd7582';ctx.lineWidth=1.3;
    ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(width*.5,cy);ctx.stroke();
    renderModels([
      {id:'earth',x:width*.5,y:cy,d:0,radius:r*.204,color:'#78c4df',spin:yaw},
      {id:'moon',x,y,d,radius:r*.079,color:'#ddd8cb',spin:-a},
      {id:'sun',x:sx,y:sy,d:0,radius:r*.095,color:'#f7d180'}
    ]);
    ctx.fillStyle='#f3e0ac';ctx.font='13px system-ui';ctx.textAlign='center';
    ctx.textBaseline='middle';
    const besideSun=Math.hypot(sx-x,sy-y)<55;
    ctx.fillText('太陽方向',Math.max(31,Math.min(width-31,sx)),sy-r*.095-12);
    ctx.fillStyle='#dbeaf8';
    ctx.fillText('地球',width*.5,cy+(y>cy?-1:1)*(r*.204+12));
    // Keep the Moon label off the Earth and out of the phase inset.
    const flank=Math.abs(x-width*.5)<r*.32;
    const mx=flank?x+(x>width*.5?-1:1)*(r*.079+20):x;
    ctx.fillText('月球',mx,flank?y:y+(besideSun?1:-1)*(r*.079+11));
    ctx.textBaseline='alphabetic';
  }
  function drawSolar(){
    const r=fit();
    bodies=planets.map(([id,name,orbit,radius,color],i)=>{
      if (orbit)ring(orbit*r);
      const a=i*2.31+orbitTime*(.7-orbit*.46),[x,y,d]=project(orbit*r,a);
      return {id,name,x,y,d,radius:Math.max(8,radius*r),color,spin:orbitTime*.3};
    });
    renderModels(bodies);
    for(const body of bodies){
      if(body.id===selected){
        const {x,y,radius}=body;ctx.strokeStyle='#f4d69b';ctx.lineWidth=1.5;
        ctx.beginPath();ctx.arc(x,y,radius+5,0,Math.PI*2);ctx.stroke();
      }
    }
  }
  function drawRadio(){
    const r=Math.min(width,height)*.13, x=width*.5, y=height*.53;
    const sideSign=side==='near'?-1:1, sunSign=day==='day'?sideSign:-sideSign;
    const receiver={x:x+sideSign*r,y:y+.13*r};
    const state=radioState(side,day);
    const sources=[
      {id:'earth',name:'地球',x:width*.16,y:height*.65,d:0,radius:r*.48,color:'#85c4dc',blocked:state.earthBlocked},
      {id:'sun',name:'太陽方向',x:width*(.5+sunSign*.34),y:height*.29,d:0,radius:r*.43,color:'#f5c578',blocked:state.sunBlocked}
    ];
    for(const source of sources){
      const vector=[source.x-x,source.y-y], distance=Math.hypot(...vector);
      const destination=source.blocked?{x:x+r*vector[0]/distance,y:y+r*vector[1]/distance}:receiver;
      ctx.strokeStyle=source.blocked?'#c08a83':'#9bdbd4';ctx.lineWidth=2;
      ctx.setLineDash(source.blocked?[5,6]:[]);
      ctx.beginPath();ctx.moveTo(source.x,source.y);ctx.lineTo(destination.x,destination.y);ctx.stroke();
    }
    ctx.setLineDash([]);
    renderModels([...sources,{id:'moon',x,y,d:1,radius:r,color:'#b3b2aa'}]);
    ctx.fillStyle='#dbeaf8';ctx.font='13px system-ui';ctx.textAlign='center';
    for(const source of sources)ctx.fillText(source.name,source.x,source.y+source.radius+17);
    ctx.fillStyle='#f2c875';ctx.beginPath();ctx.arc(receiver.x,receiver.y,4,0,Math.PI*2);ctx.fill();
    ctx.fillText('望遠鏡',receiver.x,receiver.y+19);
  }
  function draw(){
    if(!active||!ctx)return;
    ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,width,height);
    bodies=[];
    if(mode==='ground'){
      telescope.draw(ctx,width,height);
      return;
    }
    meter();spaceBackdrop();
    const ready=String(mode==='galaxy'?!!gaia.naturalWidth:ids.every(id=>artist?.has(id)));
    if(stage.dataset.modelReady!==ready)stage.dataset.modelReady=ready;
    if(mode==='phase')drawEarthMoon();
    else if(mode==='radio')drawRadio();
    else if(mode==='solar')drawSolar();
    else if(mode==='planet'){
      const body=planets.find(item=>item[0]===selected);
      const radius=Math.min(width,height)*.26*(selected==='saturn'?.82:1);
      renderModels([{id:selected,x:width*.5,y:height*.52,d:0,radius,color:body[4],spin:yaw}]);
    }else if(mode==='galaxy'&&gaia.complete&&gaia.naturalWidth){
      const scale=Math.min(width/gaia.naturalWidth,height/gaia.naturalHeight);
      const w=gaia.naturalWidth*scale,h=gaia.naturalHeight*scale;
      ctx.drawImage(gaia,(width-w)/2,(height-h)/2,w,h);
    }
  }
  function travel(next){
    if(reduce.matches||!ctx){setMode(next,true);return;}
    stopOrbit();telescope?.deactivate();
    const start=performance.now();
    status.textContent=next==='phase'?'從地球升向地月軌道…':'飛回地面觀月台…';
    const skip=makeButton('跳過飛行',()=>setMode(next,true));
    control.replaceChildren(skip);skip.focus({preventScroll:true});
    function animate(now){
      if(!active)return;
      const elapsed=Math.min(1,(now-start)/1100);
      if(elapsed===1){setMode(next,true);return;}
      const t=next==='phase'?elapsed:1-elapsed;
      ctx.setTransform(ratio,0,0,ratio,0,0);spaceBackdrop();
      const r=Math.max(38,height*(3.0-2.7*Math.sin(t*Math.PI/2)));
      const body={id:'earth',x:width/2,y:height*(2.9-2.38*t),d:0,radius:r,color:'#60a6c6',spin:t*.2};
      renderModels([body]);flight=requestAnimationFrame(animate);
    }
    flight=requestAnimationFrame(animate);
  }
  function exhibitButton(id,label,handler){
    const original=document.querySelector('#city-space-experiment-entries')?.content.querySelector('[data-experiment-id="'+id+'"]');
    if(!original)return makeButton(label,handler);
    const button=original.cloneNode(true);button.onclick=handler;return button;
  }
  const nav={
    ground:makeButton('地面望遠鏡',()=>{if(mode!=='ground')travel('ground');}),
    phase:exhibitButton('moon-phase','飛到地月軌道',()=>mode==='ground'?travel('phase'):setMode('phase')),
    solar:makeButton('拉遠看太陽系',()=>setMode('solar')),
    galaxy:makeButton('看銀河全景',()=>setMode('galaxy'))
  };
  tabs.append(...Object.values(nav));
  tabs.setAttribute('aria-label','從地球到銀河');

  function read(label,href){
    const trigger=makeButton(label,()=>{stopOrbit();telescope?.pause();reading.article(href,trigger,'觀月台');});
    return trigger;
  }
  function readCard(id,label){
    const trigger=makeButton(label,()=>{stopOrbit();telescope?.pause();reading.card(id,trigger,'觀月台');});
    return trigger;
  }
  function phaseControls(){
    const row=element('div',null,{class:'city-study-row',role:'group','aria-label':'常見月相'});
    for(const [value,label] of [[0,'新月'],[90,'上弦'],[180,'滿月'],[270,'下弦']]){
      const button=makeButton(label,()=>selectAngle(value));
      button.dataset.angle=value;row.append(button);
    }
    phaseInput=element('input',null,{id:'city-phase-angle',type:'range',min:0,max:360,step:1,'aria-label':'月球在軌道上的位置'});
    phaseInput.oninput=()=>selectAngle(Number(phaseInput.value));
    const slider=element('label','月球在軌道上的位置',{for:'city-phase-angle',class:'city-phase-slider'});
    slider.append(phaseInput);
    const extras=element('div',null,{class:'city-study-row'});
    extras.append(readCard('moon-phase','讀知識卡：月相'),readCard('lunar-mare','讀知識卡：月海'),
      read('讀月相解說','moon.html#phases'),exhibitButton('radio','月背電波實驗',()=>setMode('radio',true)));
    control.append(element('p','比較上弦和滿月。月球相對於太陽的位置變了，從地球看到的亮面也會變。'),row,slider);
    if(!focusedMode)control.append(extras);
  }
  function changeRadio(axis,value){
    if(axis==='side')side=value;else day=value;
    radioAxis=axis;
    for(const item of control.querySelectorAll('[data-radio]')){
      item.setAttribute('aria-pressed',String(item.dataset.value===(item.dataset.radio==='side'?side:day)));
    }
    const state=radioState(side,day);
    radioOut.textContent=(contrast(side,day,radioAxis)||state.text)
      + '　地球：'+(state.earthBlocked?'受遮蔽':'可直達')+'。太陽：'+(state.sunBlocked?'受遮蔽':'可直達')+'。';
    draw();
  }
  function radioControls(){
    control.append(element('p',focusedMode==='radio'?'先把天線從月球正面移到背面，再切到月夜，看看地球和太陽的電波何時會被月球擋住。':'切換望遠鏡在月球的位置與時段，看看哪些射電訊號會被月球遮住。'));
    for(const [axis,name,items] of [
      ['side','月球位置',[['near','正面'],['far','背面']]],
      ['time','當地時段',[['day','白天'],['night','月夜']]]
    ]){
      const row=element('div',null,{role:'group','aria-label':name,class:'city-study-row'});
      for(const [value,label] of items){
        const button=makeButton(label,()=>changeRadio(axis,value));
        button.dataset.radio=axis;button.dataset.value=value;row.append(button);
      }
      control.append(row);
    }
    radioOut=element('p',null,{role:'status'});control.append(radioOut);
    const previous=radioAxis;changeRadio('side',side);radioAxis=previous;
    if(!focusedMode)control.append(makeButton('回月相',()=>setMode('phase',true)),readCard('radio-telescope','讀知識卡：無線電望遠鏡'),
      read('讀月背觀測','moon-research.html#page=5'));
  }
  function choosePlanet(id){
    selected=id;tilt=id==='saturn'?.39:0;setMode('planet',true);
  }
  function orbitFrame(now){
    if(!playing||!active||mode!=='solar')return;
    orbitTime+=Math.min(.05,(now-timer)/1000);timer=now;draw();flight=requestAnimationFrame(orbitFrame);
  }
  function stopOrbit(){
    cancelAnimationFrame(flight);playing=false;
    const play=control.querySelector('[data-solar-play]');
    if(play)play.textContent='播放公轉';
  }
  function solarControls(){
    const planetGroup=element('div',null,{class:'city-study-row',role:'group','aria-label':'選擇太陽或行星'});
    for(const [id,name] of planets)planetGroup.append(makeButton(name,()=>choosePlanet(id)));
    const play=makeButton('播放公轉',()=>{
      if(playing){stopOrbit();return;}
      playing=true;timer=performance.now();play.textContent='暫停公轉';flight=requestAnimationFrame(orbitFrame);
    });
    play.dataset.solarPlay='';
    if(reduce.matches)play.hidden=true;
    control.append(element('p','點天體或下方名稱，飛近觀察。'),planetGroup,play);
  }
  function planetControls(){
    const line=element('div',null,{class:'city-study-row'});
    line.append(makeButton('回太陽系',()=>setMode('solar',true)));
    if(selected==='earth')line.append(makeButton('看地球與月球',()=>setMode('phase',true)));
    if(selected==='mars')line.append(read('讀火星為什麼是紅色的','mars.html'));
    if(selected==='earth')line.append(read('讀地月觀察','moon.html#observe'));
    control.append(element('p',selected==='saturn'?'上下拖曳或按 ↑ ↓，側看土星環。':'拖曳轉動這個天體。'),line);
  }
  function setMode(next,focus=false){
    if(mode==='ground'&&next==='phase'&&Number.isFinite(telescope.phaseAngle))angle=telescope.phaseAngle;
    telescope?.deactivate();
    stopOrbit();mode=next;phaseInput=null;
    loadLesson();
    for(const [id,button] of Object.entries(nav))button.setAttribute('aria-pressed',String(next===id||(next==='planet'&&id==='solar')));
    phase.hidden=mode!=='phase';
    note.hidden=mode==='ground';
    control.replaceChildren();
    stage.classList.toggle('city-space-ground',mode==='ground');
    if(active)onMode?.(mode);
    if(!focusedMode&&next!=='ground'&&document.body.classList.contains('experiment-focus')){
      control.append(makeButton('回望遠鏡',()=>setMode('ground',true),{id:'sky-return'}));
    }
    status.hidden=mode==='ground';
    status.textContent={ground:entry.name,phase:'地球與月球',radio:'月背電波・教學模擬',
      solar:'太陽系總覽',planet:plabels[selected],galaxy:'銀河系・Gaia 影像'}[mode];
    canvas.setAttribute('aria-label',mode==='ground'?entry.name+'。拖曳或用方向鍵轉向，加減鍵縮放，N 朝北，S 朝南。':'天體視野。可拖曳或使用左右方向鍵轉向。');
    if(mode==='ground'){
      control.append(telescope.main);
      if(!document.body.classList.contains('experiment-focus'))
        appendExperimentSearch?.(entry.id,entry.name,control);
      if(active)telescope.activate();
    }else if(mode==='phase'){
      phaseControls();
    }else if(mode==='radio'){
      radioControls();
    }
    else if(mode==='solar'){
      solarControls();
    }else if(mode==='planet')planetControls();
    if(mode==='galaxy'){
      control.append(element('p','銀河全景取自既有 Gaia 影像。地球與太陽都在銀河系中。'),makeButton('回太陽系',()=>setMode('solar',true)));
    }
    const materials=makeButton('宇宙知識卡與文章',()=>{stopOrbit();telescope?.pause();topicResources('universe',materials);});
    if(!focusedMode){
      if(mode==='ground')control.append(readCard('moon-phase','讀月相知識卡'));
      control.append(materials);
    }
    drawPhase();measure();draw();
    if(focus)focusStage(canvas);
  }
  canvas.onpointerdown=event=>{drag=[event.clientX,event.clientY];didDrag=false;canvas.setPointerCapture(event.pointerId);};
  canvas.onpointermove=event=>{
    if(drag===null)return;
    const dx=event.clientX-drag[0], dy=event.clientY-drag[1];
    if(mode==='ground')telescope.pan(dx,dy,Math.min(width,height));
    else if(Math.abs(dx)>1||(mode==='planet'&&Math.abs(dy)>1)){
      yaw+=dx*.011;
      if(mode==='planet')tilt=clampTilt(tilt+dy*.009);
      didDrag=true;draw();
    }
    drag=[event.clientX,event.clientY];
  };
  canvas.onlostpointercapture=()=>{drag=null;};
  canvas.onclick=event=>{
    if(didDrag||mode!=='solar')return;
    const rect=canvas.getBoundingClientRect(),x=event.clientX-rect.left,y=event.clientY-rect.top;
    const body=bodies.map(item=>[Math.hypot(item.x-x,item.y-y),item]).filter(([d,item])=>d<item.radius+9).sort((a,b)=>a[0]-b[0])[0]?.[1];
    if(body)choosePlanet(body.id);
  };
  const clampTilt=value=>Math.max(-Math.PI/2,Math.min(Math.PI/2,value));
  canvas.onkeydown=event=>{
    if(mode==='ground'){telescope.key(event);return;}
    if(mode==='planet'&&['ArrowUp','ArrowDown'].includes(event.key)){
      event.preventDefault();tilt=clampTilt(tilt+(event.key==='ArrowUp'?-.12:.12));draw();return;
    }
    if(!['ArrowLeft','ArrowRight'].includes(event.key))return;
    event.preventDefault();yaw+=event.key==='ArrowLeft'?-.15:.15;draw();
  };
  setMode(mode);
  return {activate(next){
      if(next&&mode!==next)setMode(next);
      active=true;stage.hidden=false;root.hidden=false;
      onMode?.(mode);
      if(mode==='ground')telescope.activate();else loadLesson();
      measure();focusStage(canvas);},
    deactivate(){
      telescope?.deactivate();stopOrbit();freeModels();active=false;stage.hidden=true;root.hidden=true;
      canvas.width=canvas.height=1;
    },
    open(next,azimuth){
      if(next!==mode)setMode(next,true);
      if(next==='ground')telescope?.focusMeridian(azimuth);
    }};
}
