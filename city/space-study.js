import {createSolarRenderer} from '../galaxy-models.js';
import {drawPhaseDisk,illumination,phaseName} from '../phase-math.js';
import {state as radioState,contrast} from '../radio-model.js';
import {element} from './reading.js';
import {createTaiwanSky} from './taiwan-sky-view.js?v=observatory-eyepiece-1';

export const planets = [
  ['sun','太陽',0,.115,'#e9b458'],['mercury','水星',.22,.034,'#a9a6a0'],
  ['venus','金星',.32,.045,'#d2af7f'],['earth','地球',.44,.052,'#85c4dc'],
  ['mars','火星',.54,.045,'#c88165'],['jupiter','木星',.68,.071,'#ddba93'],
  ['saturn','土星',.81,.064,'#d9c38d'],['uranus','天王星',.95,.049,'#9acae1'],
  ['neptune','海王星',1.08,.048,'#728cbc']
];
const plabels=Object.fromEntries(planets.map(([id,name])=>[id,name]));
const skyColor='#122239';

export function spaceStudy({viewport,controls,reading,makeButton,focusStage,topicResources,appendExperimentSearch,onMode,focusedMode,initialPhase=90,onPhaseChange}){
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
  const artist=createSolarRenderer(draw);
  const requests=new Set();
  const gaia=new Image();gaia.onload=draw;
  let mode=focusedMode||'ground', selected='earth', angle=initialPhase, yaw=0, playing=false, orbitTime=0;
  let active=false, ratio=1,width=1,height=1, flight=0, timer=0, drag=null, didDrag=false, bodies=[];
  let side='near',day='day',radioAxis='';
  let phaseInput,radioOut;
  const telescope=createTaiwanSky({stage,redraw:draw,makeButton});

  function loadModel(id){
    if(requests.has(id))return;
    requests.add(id);
    artist.load(id,id==='moon'?'./assets/moon.glb':undefined).catch(()=>{});
  }
  function measure(){
    if(!active||stage.hidden)return;
    width=canvas.clientWidth||1;height=canvas.clientHeight||1;
    ratio=Math.min(devicePixelRatio||1,1.6);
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
    return [width*.5+Math.cos(d)*r,height*.53+Math.sin(d)*r*.56,Math.sin(d)];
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
  function stars(){
    const gradient=ctx.createLinearGradient(0,0,0,height);
    gradient.addColorStop(0,'#091527');gradient.addColorStop(1,skyColor);
    ctx.fillStyle=gradient;ctx.fillRect(0,0,width,height);
    for(let i=0;i<130;i++){
      const x=((i*97+13)%241)/241*width,y=((i*89+22)%263)/263*height;
      ctx.globalAlpha=.32+(i%7)*.085;
      ctx.fillStyle=i%9?'#ccdef1':'#ffe0ad';ctx.fillRect(x,y,i%3?1:1.75,i%3?1:1.75);
    }
    ctx.globalAlpha=1;
  }
  function paintBody(body){
    if(artist.has(body.id))return;
    orb(body.x,body.y,body.radius,body.color);
    if(body.id==='saturn'){
      ctx.strokeStyle='#d8bd86';ctx.lineWidth=2;ctx.beginPath();
      ctx.ellipse(body.x,body.y,body.radius*1.8,body.radius*.37,-.17,0,Math.PI*2);ctx.stroke();
    }
  }
  function renderModels(bodiesToDraw){
    for(const item of [...bodiesToDraw].sort((a,b)=>a.d-b.d))paintBody(item);
    artist.render(ctx,bodiesToDraw,{width,height,ratio,pitch:0,yaw:0});
  }
  function drawEarthMoon(){
    const r=fit(), a=-angle*Math.PI/180;
    ring(r*.67);
    const [x,y,d]=project(r*.67,a);
    const [sx,sy]=project(r*.93,0);
    ctx.strokeStyle='#e7bd7582';ctx.lineWidth=1.3;
    ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(width*.5,height*.53);ctx.stroke();
    renderModels([
      {id:'earth',x:width*.5,y:height*.53,d:0,radius:r*.204,color:'#78c4df',spin:yaw},
      {id:'moon',x,y,d,radius:r*.079,color:'#ddd8cb',spin:-a},
      {id:'sun',x:sx,y:sy,d:0,radius:r*.095,color:'#f7d180'}
    ]);
    ctx.fillStyle='#f3e0ac';ctx.font='13px system-ui';ctx.textAlign='center';
    ctx.fillText('太陽方向',sx,sy-r*.13);
    ctx.fillStyle='#dbeaf8';ctx.fillText('地球',width*.5,height*.53+r*.27);
    ctx.fillText('月球',x,y-r*.11);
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
    stars();
    if(mode==='phase'||mode==='radio')stage.dataset.modelReady=String(['earth','moon','sun'].every(id=>artist.has(id)));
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
    stopOrbit();telescope.deactivate();
    const start=performance.now();
    status.textContent=next==='phase'?'從地球升向地月軌道…':'飛回地面觀月台…';
    const skip=makeButton('跳過飛行',()=>setMode(next,true));
    control.replaceChildren(skip);skip.focus({preventScroll:true});
    function animate(now){
      if(!active)return;
      const elapsed=Math.min(1,(now-start)/1100);
      if(elapsed===1){setMode(next,true);return;}
      const t=next==='phase'?elapsed:1-elapsed;
      ctx.setTransform(ratio,0,0,ratio,0,0);stars();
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
    const trigger=makeButton(label,()=>{stopOrbit();reading.article(href,trigger,'觀月台');});
    return trigger;
  }
  function readCard(id,label){
    const trigger=makeButton(label,()=>{stopOrbit();reading.card(id,trigger,'觀月台');});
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
    selected=id;setMode('planet',true);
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
    control.append(element('p',selected==='saturn'?'轉動視角看土星環。':'拖曳轉動這個天體。'),line);
  }
  function setMode(next,focus=false){
    if(mode==='ground'&&next==='phase'&&Number.isFinite(telescope.phaseAngle))angle=telescope.phaseAngle;
    telescope.deactivate();
    stopOrbit();mode=next;phaseInput=null;
    for(const [id,button] of Object.entries(nav))button.setAttribute('aria-pressed',String(next===id||(next==='planet'&&id==='solar')));
    phase.hidden=mode!=='phase';
    note.hidden=mode==='ground';
    control.replaceChildren();
    stage.classList.toggle('city-space-ground',mode==='ground');
    if(active)onMode?.(mode);
    status.textContent={ground:'臺中・望遠鏡',phase:'地球與月球',radio:'月背電波・教學模擬',
      solar:'太陽系總覽',planet:plabels[selected],galaxy:'銀河系・Gaia 影像'}[mode];
    canvas.setAttribute('aria-label',mode==='ground'?'臺中觀測星空。拖曳或用方向鍵轉向，加減鍵縮放。':'天體視野。可拖曳或使用左右方向鍵轉向。');
    if(mode==='ground'){
      control.append(telescope.main);
      appendExperimentSearch?.('city-observatory-sky','望遠鏡',control);
      if(active)telescope.activate();
    }else if(mode==='phase'){
      for(const id of ['earth','moon','sun'])loadModel(id);
      phaseControls();
    }else if(mode==='radio'){
      for(const id of ['earth','moon','sun'])loadModel(id);
      radioControls();
    }
    else if(mode==='solar'){
      for(const [id] of planets)loadModel(id);
      solarControls();
    }else if(mode==='planet'){loadModel(selected);planetControls();}
    else if(!gaia.src)gaia.src='assets/space/milky-way-gaia.webp';
    if(mode==='galaxy'){
      control.append(element('p','銀河全景取自既有 Gaia 影像。地球與太陽都在銀河系中。'),makeButton('回太陽系',()=>setMode('solar',true)));
    }
    const materials=makeButton('宇宙知識卡與文章',()=>{stopOrbit();topicResources('universe',materials);});
    if(!focusedMode)control.append(materials);
    drawPhase();measure();draw();
    if(focus)control.querySelector('button')?.focus({preventScroll:true});
  }
  canvas.onpointerdown=event=>{drag=[event.clientX,event.clientY];didDrag=false;canvas.setPointerCapture(event.pointerId);};
  canvas.onpointermove=event=>{
    if(drag===null)return;
    const dx=event.clientX-drag[0], dy=event.clientY-drag[1];
    if(mode==='ground')telescope.pan(dx,dy,Math.min(width,height));
    else if(Math.abs(dx)>1){yaw+=dx*.011;didDrag=true;draw();}
    drag=[event.clientX,event.clientY];
  };
  canvas.onlostpointercapture=()=>{drag=null;};
  canvas.onclick=event=>{
    if(didDrag||mode!=='solar')return;
    const rect=canvas.getBoundingClientRect(),x=event.clientX-rect.left,y=event.clientY-rect.top;
    const body=bodies.map(item=>[Math.hypot(item.x-x,item.y-y),item]).filter(([d,item])=>d<item.radius+9).sort((a,b)=>a[0]-b[0])[0]?.[1];
    if(body)choosePlanet(body.id);
  };
  canvas.onkeydown=event=>{
    if(mode==='ground'){telescope.key(event);return;}
    if(!['ArrowLeft','ArrowRight'].includes(event.key))return;
    event.preventDefault();yaw+=event.key==='ArrowLeft'?-.15:.15;draw();
  };
  setMode(mode);
  return {activate(){active=true;stage.hidden=false;root.hidden=false;
      onMode?.(mode);
      if(mode==='ground')telescope.activate();else loadModel('earth');
      measure();focusStage(canvas);},
    deactivate(){telescope.deactivate();stopOrbit();active=false;stage.hidden=true;root.hidden=true;},
    open(next){setMode(next,true);}};
}
