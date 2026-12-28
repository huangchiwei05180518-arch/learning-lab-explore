import {drawPhaseDisk,illumination,normalizedAngle,phaseName} from '../phase-math.js';
import {state as radioState,contrast} from '../radio-model.js';
import {element} from './reading.js?v=estuary-pilot';

// Only the Moon, radio and Gaia views need the 3D models and comparison
// instruments. Keep them off the ground telescope and planet table paths.
export function createLesson({canvas,ctx,stage,disk,phaseText,studyAssets,initialPhase,onPhaseChange,
  clock,draw,spaceBackdrop,makeButton,control,status,setMode,read,readCard,exhibitButton,focusedMode}){
  let active=false,mode='',angle=initialPhase,yaw=0,flight=0,width=1,height=1,ratio=1;
  let artist=null,models=null,loading,assetKey='';
  const requests=new Set();
  const gaia=new Image();gaia.onload=draw;
  let side='near',day='day',radioAxis='';
  let phaseInput,phaseFeedback,radioOut,compare;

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
  const phaseIds=['earth','moon','sun'];
  let ids=[];
  function loadLesson(){
    if(!active)return;
    ids=mode==='phase'||mode==='radio'?phaseIds:[];
    if(!ids.length&&loading||[...requests].some(id=>!ids.includes(id))||mode!=='galaxy'&&gaia.hasAttribute('src'))freeModels();
    for(const id of ids)loadModel(id);
    if(mode==='galaxy'&&!gaia.hasAttribute('src'))gaia.src='assets/space/milky-way-gaia.webp';
  }
  function meter(){
    if(!studyAssets||mode==='ground'||mode==='solar')return;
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
    const before=angle;
    angle=value;drawPhase();draw();onPhaseChange?.(angle);compare?.();
    if(phaseFeedback&&normalizedAngle(before)!==normalizedAngle(angle)){
      const oldPercent=Math.round(illumination(before)*100),newPercent=Math.round(illumination(angle)*100);
      const oldPhase=phaseName(before),newPhase=phaseName(angle);
      const transition=oldPhase===newPhase?'仍是'+newPhase:'從'+oldPhase+'到'+newPhase;
      const result=newPercent>oldPercent?'亮面比例增加。':newPercent<oldPercent?'亮面比例減少。':'顯示的亮面比例相同。';
      phaseFeedback.textContent=transition+'（'+oldPercent+'% → '+newPercent+'%）。'+result+'月球相對太陽的位置不同，我們看見的受光面也可能不同。';
    }
  }
  function fit(){
    return Math.min(width*.43,height*.55);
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
  function paintBody(body){
    if(artist?.has(body.id))return;
    orb(body.x,body.y,body.radius,body.color);
  }
  function renderModels(bodiesToDraw){
    for(const item of [...bodiesToDraw].sort((a,b)=>a.d-b.d))paintBody(item);
    artist?.render(ctx,bodiesToDraw,{width,height,ratio,pitch:0,yaw:0});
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
  function size(w,h,dpr){width=w;height=h;ratio=dpr;}
  function paint(w,h,dpr){
    if(!active)return;
    size(w,h,dpr);
    meter();spaceBackdrop();
    const ready=String(mode==='galaxy'?!!gaia.naturalWidth:ids.every(id=>artist?.has(id)));
    if(stage.dataset.modelReady!==ready)stage.dataset.modelReady=ready;
    if(mode==='phase')drawEarthMoon();
    else if(mode==='radio')drawRadio();
    else if(mode==='galaxy'&&gaia.complete&&gaia.naturalWidth){
      const scale=Math.min(width/gaia.naturalWidth,height/gaia.naturalHeight);
      const w=gaia.naturalWidth*scale,h=gaia.naturalHeight*scale;
      ctx.drawImage(gaia,(width-w)/2,(height-h)/2,w,h);
    }
  }
  function travel(next,w,h,dpr){
    size(w,h,dpr);
    const start=performance.now();
    status.textContent=next==='phase'?'從地球升向地月軌道…':'飛回地面觀月台…';
    const skip=makeButton('跳過飛行',()=>setMode(next,true));
    control.replaceChildren(skip);skip.focus({preventScroll:true});
    function animate(now){
      if(clock.skip(now)){flight=requestAnimationFrame(animate);return;}
      const elapsed=Math.min(1,(now-start)/1100);
      if(elapsed===1){setMode(next,true);return;}
      const t=next==='phase'?elapsed:1-elapsed;
      ctx.setTransform(ratio,0,0,ratio,0,0);spaceBackdrop();
      const r=Math.max(38,height*(3.0-2.7*Math.sin(t*Math.PI/2)));
      const body={id:'earth',x:width/2,y:height*(2.9-2.38*t),d:0,radius:r,color:'#60a6c6',spin:t*.2};
      renderModels([body]);clock.paint();flight=requestAnimationFrame(animate);
    }
    flight=requestAnimationFrame(animate);
  }
  function addTrial(kind){
    const slot=element('div','準備比較工具…');
    slot.style.cssText='width:100%;min-height:44px';
    control.append(slot);
    import('./flight/fieldwork.min.js?v=island-flightdeck-2').then(m=>{
      if(slot.parentElement!==control)return;
      slot.replaceChildren();
      compare=m.addComparison(slot,kind,()=>({angle,side,day}));
    }).catch(()=>{slot.textContent='比較工具暫未載入。上方的模型仍可操作。';});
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
    phaseFeedback=element('p','先猜：從上弦月移到滿月，從地球看見的亮面會變多、變少，還是不變？',{role:'status'});
    control.append(phaseFeedback,row,slider);
    addTrial('phase');
    if(!focusedMode)control.append(extras);
  }
  function changeRadio(axis,value){
    if(value===(axis==='side'?side:day))return;
    if(axis==='side')side=value;else day=value;
    radioAxis=axis;
    renderRadio();compare?.();
  }
  function renderRadio(){
    for(const item of control.querySelectorAll('[data-radio]')){
      item.setAttribute('aria-pressed',String(item.dataset.value===(item.dataset.radio==='side'?side:day)));
    }
    const state=radioState(side,day);
    radioOut.textContent=(contrast(side,day,radioAxis)||state.text)
      + '　地球：'+(state.earthBlocked?'受遮蔽':'可直達')+'。太陽：'+(state.sunBlocked?'受遮蔽':'可直達')+'。';
    draw();
  }
  function radioControls(){
    control.append(element('p','先猜：同是白天，天線從月球正面移到背面，地球和太陽的直接電波哪一個會被擋住？先只換位置，再切換月夜，比較結果。'));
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
    renderRadio();addTrial('radio');
    if(!focusedMode)control.append(makeButton('回月相',()=>setMode('phase',true)),readCard('radio-telescope','讀知識卡：無線電望遠鏡'),
      read('讀月背觀測','moon-research.html#page=5'));
  }
  function pause(){cancelAnimationFrame(flight);}
  function leave(){
    pause();
    active=false;mode='';phaseInput=phaseFeedback=radioOut=compare=null;
    freeModels();
  }
  function enter(next,groundAngle){
    active=true;mode=next;
    if(Number.isFinite(groundAngle))angle=groundAngle;
    phaseInput=phaseFeedback=radioOut=compare=null;
    loadLesson();
    if(mode==='phase')phaseControls();
    else if(mode==='radio')radioControls();
    else control.append(element('p','銀河全景取自既有 Gaia 影像。地球與太陽都在銀河系中。'),makeButton('回太陽系',()=>setMode('solar',true)));
    drawPhase();
  }
  return {enter,leave,pause,paint,travel,pan(delta){yaw+=delta;draw();}};
}
