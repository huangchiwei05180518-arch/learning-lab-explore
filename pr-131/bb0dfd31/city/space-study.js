import {frameClock,light} from './display.js';
import {element} from './reading.js?v=estuary-pilot';
import {skyEntry} from './sky-frame.js';
import {instrument} from './sky-loader.js';

const skyColor='#122239';

export function spaceStudy({viewport,controls,reading,makeButton,focusStage,topicResources,appendExperimentSearch,onMode,focusedMode,initialPhase=90,onPhaseChange,studyAssets,createIslandSky,twinkleButton}){
  const clock=frameClock('sky');
  let pending=0;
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
  let mode=focusedMode||'ground';
  let active=false,ratio=1,width=1,height=1,drag=null;
  let table,visit=0,lesson,request=0,prompt;
  const entry=skyEntry();
  const telescope=focusedMode?null:createIslandSky({stage,redraw:draw,twinkleButton,makeButton,studyAssets,
    description:entry.summary,openPhase:()=>setMode('phase',true)});

  function measure(){
    if(!active||stage.hidden)return;
    width=canvas.clientWidth||1;height=canvas.clientHeight||1;
    ratio=Math.min(devicePixelRatio||1,1.6,Math.sqrt((mode==='solar'?570000:1200000)/(width*height)))*(light()?.72:1);
    if(canvas.width!==Math.round(width*ratio)||canvas.height!==Math.round(height*ratio)){
      canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
    }
    // Resizing clears a canvas immediately, including while throttled.
    paint();
  }
  new ResizeObserver(measure).observe(canvas);
  function spaceBackdrop(){
    const gradient=ctx.createLinearGradient(0,0,0,height);
    gradient.addColorStop(0,'#091527');gradient.addColorStop(1,skyColor);
    ctx.fillStyle=gradient;ctx.fillRect(0,0,width,height);
    ctx.globalAlpha=1;
  }
  function draw(){
    if(!active||!ctx||pending)return;
    if(clock.skip(performance.now())){
      // Coalesce rapid input, but always draw the final date / angle.
      pending=requestAnimationFrame(()=>{pending=0;draw();});
      return;
    }
    paint();
  }
  function paint(){
    if(!active||!ctx)return;
    clock.paint();
    ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,width,height);
    if(mode==='solar'){
      if(table)table.render(ctx,width,height,ratio);else spaceBackdrop();
      return;
    }
    if(mode==='ground'){
      telescope.draw(ctx,width,height);
      return;
    }
    lesson?.paint(width,height,ratio);
  }
  // Leave the live view in place until the next instrument is ready.
  // Cancelling or leaving also invalidates a pending button or retry.
  function cancel(){
    ++request;prompt?.remove();prompt=null;
  }
  async function prepare(done){
    cancel();
    const id=request;
    prompt=element('div','正在準備天體模型…',{role:'status'});
    control.prepend(prompt);
    try{
      const module=await instrument('./space-lesson.min.js?v=1');
      if(!active||id!==request)return;
      lesson=module.createLesson({canvas,ctx,stage,disk,phaseText,studyAssets,initialPhase,onPhaseChange,
        clock,draw,spaceBackdrop,makeButton,control,status,setMode,read,readCard,exhibitButton,focusedMode});
    }catch{
      if(active&&id===request){
        const retry=makeButton('重試模型',()=>prepare(done));
        prompt.replaceChildren('天體模型未載入。',retry);
        retry.scrollIntoView({block:'center',behavior:'instant'});
      }
      return;
    }
    cancel();done();
  }
  function travel(next){
    if(reduce.matches||!ctx||mode==='solar'){setMode(next,true);return;}
    if(!lesson)return prepare(()=>travel(next));
    cancel();stopOrbit();telescope?.deactivate();
    lesson.travel(next,width,height,ratio);
  }
  function exhibitButton(id,label,handler){
    const original=document.querySelector('#city-space-experiment-entries')?.content.querySelector('[data-experiment-id="'+id+'"]');
    if(!original)return makeButton(label,handler);
    const button=original.cloneNode(true);button.onclick=handler;return button;
  }
  const nav={
    ground:makeButton('地面望遠鏡',()=>{if(mode!=='ground')travel('ground');else cancel();}),
    phase:exhibitButton('moon-phase','飛到地月軌道',()=>mode==='ground'?travel('phase'):setMode('phase')),
    solar:makeButton('太陽系模型',()=>{if(mode!=='solar')setMode('solar',true);else cancel();}),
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
  function stopOrbit(){
    lesson?.pause();cancelAnimationFrame(pending);pending=0;table?.pause();
  }
  function closeTable(){
    visit++;table?.close();table=null;
    stage.classList.remove('or-stage','or-fail');
    delete stage.dataset.modelReady;
  }
  async function openTable(){
    const id=++visit;
    stage.dataset.modelReady='false';status.hidden=false;
    status.textContent='正在準備八大行星…';
    try{
      const module=await instrument('./orrery/table.min.js?v=island-planets-3');
      if(id!==visit)return;
      await module.styles();
      if(id!==visit)return;
      table=module.createTable({canvas,stage,control,tabs,root,makeButton,read,studyAssets,
        sync:epoch=>telescope?.setTime(epoch),redraw:draw});
      status.hidden=true;stage.classList.add('or-stage');
      if(!document.fullscreenElement)stage.closest('#city-scene')?.scrollIntoView({block:'start',behavior:'instant'});
      measure();
    }catch(error){
      if(id!==visit)return;
      closeTable();
      stage.classList.add('or-fail');
      status.hidden=false;status.textContent='太陽系模型 · 圖文備援';
      control.prepend(element('p','模型未載入。水星到海王星都繞太陽公轉，距離太陽越遠，公轉一圈的時間通常越長。',{role:'alert'}),
        makeButton('重試模型',()=>setMode('solar',true)),read('讀火星為什麼是紅色的','mars.html'));
    }
  }
  function setMode(next,focus=false){
    if(!lesson&&next!=='ground'&&next!=='solar')return prepare(()=>setMode(next,focus));
    cancel();
    const fromSky=mode==='ground'&&next==='phase'?telescope?.phaseAngle:undefined;
    telescope?.deactivate();
    stopOrbit();closeTable();mode=next;drag=null;
    if(mode==='ground'||mode==='solar')lesson?.leave();
    for(const [id,button] of Object.entries(nav))button.setAttribute('aria-pressed',String(next===id));
    phase.hidden=mode!=='phase';
    note.hidden=mode==='ground'||mode==='solar';
    control.replaceChildren();
    stage.classList.toggle('city-space-ground',mode==='ground');
    if(active)onMode?.(mode);
    if(!focusedMode&&next!=='ground'&&document.body.classList.contains('experiment-focus')){
      control.append(makeButton('回望遠鏡',()=>setMode('ground',true),{id:'sky-return'}));
    }
    status.hidden=mode==='ground';
    status.textContent={ground:entry.name,phase:'地球與月球',radio:'月背電波・教學模擬',
      solar:'太陽系模型',galaxy:'銀河系・Gaia 影像'}[mode];
    canvas.setAttribute('aria-label',mode==='ground'?entry.name+'。拖曳或用方向鍵轉向，加減鍵縮放，N 朝北，S 朝南。':'天體視野。可拖曳或使用左右方向鍵轉向。');
    if(mode==='ground'){
      control.append(telescope.main);
      if(!document.body.classList.contains('experiment-focus'))
        appendExperimentSearch?.(entry.id,entry.name,control);
      if(active)telescope.activate();
    }else if(mode!=='solar')lesson.enter(mode,fromSky);
    const materials=makeButton('宇宙知識卡與文章',()=>{stopOrbit();telescope?.pause();topicResources('universe',materials);});
    if(!focusedMode){
      if(mode==='ground')control.append(readCard('moon-phase','讀月相知識卡'));
      control.append(materials);
    }
    if(mode==='solar'&&active)openTable();
    measure();draw();
    if(focus)focusStage(canvas);
  }
  canvas.onpointerdown=event=>{
    if(mode==='solar')return;
    drag=[event.clientX,event.clientY];canvas.setPointerCapture(event.pointerId);
  };
  canvas.onpointermove=event=>{
    if(!drag)return;
    const dx=event.clientX-drag[0],dy=event.clientY-drag[1];
    if(mode==='ground')telescope.pan(dx,dy,Math.min(width,height));
    else if(Math.abs(dx)>1){lesson?.pan(dx*.011);}
    drag=[event.clientX,event.clientY];
  };
  canvas.onlostpointercapture=()=>{drag=null;};
  canvas.onkeydown=event=>{
    if(mode==='solar')return;
    if(mode==='ground'){telescope.key(event);return;}
    if(!['ArrowLeft','ArrowRight'].includes(event.key))return;
    event.preventDefault();lesson?.pan(event.key==='ArrowLeft'?-.15:.15);
  };
  return {async activate(next){
      window.addEventListener('island-display',measure);
      active=true;stage.hidden=false;root.hidden=false;
      await setMode(next||mode);
      if(active)focusStage(canvas);
    },
    deactivate(){
      window.removeEventListener('island-display',measure);
      cancel();telescope?.deactivate();stopOrbit();closeTable();lesson?.leave();
      active=false;stage.hidden=true;root.hidden=true;
      canvas.width=canvas.height=1;
    },
    open(next,azimuth){
      if(next!==mode)setMode(next,true);
      if(next==='ground')telescope?.focusMeridian(azimuth);
    }};
}
