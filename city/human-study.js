import {frameClock,light} from './display.js';
import {BODY_GUIDES,ORGANS,SYSTEMS} from '../human-body-data.js';
import {createBodyView} from '../human-body-view.js';
import {element} from './reading.js?v=estuary-pilot';

export function humanStudy({viewport,controls,reading,makeButton,focusStage,studyAssets}){
  const place='教學醫院';
  const stage=element('div',null,{class:'city-body-stage',tabindex:'0','aria-label':'人體模型，可拖曳旋轉'});
  const preview=element('img',null,{class:'city-body-preview',alt:'人體全身解剖示意'});
  const marker=element('span',null,{class:'city-body-marker','aria-hidden':'true'});
  const loading=element('span','正在載入人體模型…',{class:'city-body-loading'});
  preview.hidden=marker.hidden=true;
  stage.append(preview,marker,loading);
  viewport.append(stage);
  const root=element('div',null,{class:'city-study-controls'});
  controls.append(root);
  let view, system='all', organ=null, step=null, request=0, frame=0, playing=false, progress=0;

  let lifetime,camera,flat=false;
  preview.onload=()=>{
    if(lifetime&&flat)studyAssets?.(null,true,preview.naturalWidth*preview.naturalHeight*4);
  };
  function previewImage(){
    preview.src='assets/human/body'+(system==='all'?'':'-'+system)+'-front.webp';
    preview.alt=SYSTEMS[system].name+'平面示意';
  }
  function stop(){
    playing=false;cancelAnimationFrame(frame);
  }
  function failure(){
    if(!lifetime||flat)return;
    flat=true;request++;view?.dispose();view=undefined;
    lifetime.abort();loading.hidden=true;preview.hidden=false;previewImage();
    status.textContent='目前顯示平面圖。可用器官及路線按鈕繼續觀察。';
  }
  function setView(focus){
    if(!view)return;
    const bloodStep=system==='circulation'?step:null;
    view.select({system,organ,step:bloodStep});
    if(bloodStep!==null)view.follow(bloodStep,progress);
    if(!focus)return;
    if(bloodStep!==null&&BODY_GUIDES.circulation.steps[bloodStep].view==='chest')view.focusBloodChest();
    else if(bloodStep!==null||!organ)view.preset('full');
    else view.focusOrgan(organ);
  }
  async function loadSystem(focus){
    if(flat){previewImage();return;}
    if(!view)return;
    const id=++request, model=view;
    status.textContent='正在載入'+SYSTEMS[system].name+'…';
    try{
      await model.loadSystem(system);
      if(id!==request||view!==model)return;
      loading.hidden=true;status.textContent='拖曳旋轉，或選器官近看。箭頭顯示流向。';
      model.resize();
      setView(focus);
      if(camera){model.setCamera(camera);camera=null;}
    }catch{
      if(id!==request||view!==model)return;
      failure();
    }
  }
  function chooseOrgan(id){
    if(!SYSTEMS[system].parts.includes(id))return;
    stop();camera=null;step=null;organ=id;setView(true);render();
  }

  const intro=element('p','先猜器官在哪裡，再點選確認位置和用途；也可跟著血液或食物走。');
  const systems=element('div',null,{class:'city-study-row city-system-buttons',role:'group','aria-label':'人體系統'});
  const organGroup=element('div',null,{class:'city-study-row city-organ-buttons',role:'group','aria-label':'選擇器官'});
  const details=element('div',null,{class:'city-study-detail'});
  const status=element('p','正在載入人體模型…',{role:'status'});
  root.append(intro,systems,organGroup,details,status);
  const systemChoices=new Map(Object.entries(SYSTEMS).map(([id,item])=>[id,makeButton(item.name,()=>{
    if(system===id)return;
    stop();camera=null;system=id;organ=null;step=null;progress=0;render();loadSystem(true);
  })]));
  systems.append(...systemChoices.values());
  const buttonFor=(title,handler)=>makeButton(title,handler);
  let renderedSystem='';
  function render(focus){
    for(const [id,button] of systemChoices)button.setAttribute('aria-pressed',String(id===system));
    if(renderedSystem!==system){
      renderedSystem=system;
      organGroup.replaceChildren(...SYSTEMS[system].parts.map(id=>{
        const control=buttonFor(ORGANS[id].name,()=>chooseOrgan(id));
        control.dataset.organ=id;
        return control;
      }));
    }
    for(const control of organGroup.children)control.setAttribute('aria-pressed',String(control.dataset.organ===organ));
    const guideSystem=system==='all'?(SYSTEMS.digestion.parts.includes(organ)?'digestion':'circulation'):system;
    const guide=BODY_GUIDES[guideSystem];
    if(step===null){
      const start=buttonFor(guide.title,()=>{
        if(system==='all')system=guideSystem;
        setStep(0);loadSystem(true);
      });
      details.replaceChildren(start);
      if(organ){
        const record=ORGANS[organ];
        details.append(element('p',record.position+' '+record.summary));
        const row=element('div',null,{class:'city-study-row'});
        const card=buttonFor('讀知識卡',()=>reading.card(record.card,card,place));
        const article=buttonFor('讀文章',()=>reading.article(record.article,article,place));
        row.append(card,article);details.append(row);
      }
      return;
    }
    const entry=guide.steps[step];
    const title=element('h3',`第 ${step+1}／${guide.steps.length} 站 · ${entry.title}`,{tabindex:'-1'});
    const row=element('div',null,{class:'city-study-row'});
    const previous=buttonFor('上一站',()=>setStep(step-1));
    previous.disabled=step===0;
    const next=buttonFor(step+1===guide.steps.length?'完成並看全身':'下一站',()=>{
      if(step+1<guide.steps.length)setStep(step+1);
      else {stop();step=null;organ=null;setView(true);render();systems.firstElementChild.focus();}
    });
    const read=buttonFor('讀這一站的文章',()=>{
      stop();
      const playback=details.querySelector('[data-blood-play]');
      if(playback)playback.textContent='看血流方向';
      reading.article(ORGANS[entry.organ].article,read,place);
    });
    row.append(previous,next,read);
    if(system==='circulation'){
      const play=buttonFor(playing?'暫停血流':'看血流方向',()=>animate(play));
      play.dataset.bloodPlay='';
      row.append(play);
    }
    details.replaceChildren(title,element('p',entry.text),row);
    if(focus)title.focus({preventScroll:true});
  }
  function setStep(index){
    stop();camera=null;step=index;organ=BODY_GUIDES[system].steps[step].organ;progress=0;
    setView(true);render(true);
  }
  function animate(button){
    if(playing){stop();button.textContent='繼續看血流';return;}
    if(!view||matchMedia('(prefers-reduced-motion: reduce)').matches){
      progress=(progress+.25)%1;view?.follow(step,progress);return;
    }
    playing=true;button.textContent='暫停血流';
    if(progress>=1)progress=0;
    const started=performance.now()-progress*3200;
    function tick(now){
      if(!playing)return;
      // A frame timestamp can precede the click. Never rewind on resume.
      progress=Math.min(1,Math.max(progress,(now-started)/3200));
      view?.follow(step,progress);
      if(progress<1)frame=requestAnimationFrame(tick);
      else{stop();button.textContent='重看血流方向';}
    }
    frame=requestAnimationFrame(tick);
  }
  stage.addEventListener('keydown',event=>{
    if(view&&event.key==='='){event.preventDefault();view.zoom(.82);}
  });
  async function activate(){
    if(lifetime)return;
    const controller=lifetime=new AbortController();
    const {signal}=controller;
    flat=false;
    stage.hidden=root.hidden=loading.hidden=false;
    status.textContent=loading.textContent;
    focusStage(stage);
    try{
      const model=await createBodyView(stage,marker,chooseOrgan,()=>{},()=>{
        if(lifetime===controller)failure();
      },{signal,onResources:studyAssets,frames:frameClock('body'),light});
      if(lifetime!==controller||signal.aborted){model.dispose();return;}
      view=model;
      await loadSystem(!camera);
    }catch{if(lifetime===controller)failure();}
  }
  function deactivate(){
    if(!lifetime)return;
    stop();request++;
    if(view&&loading.hidden)camera=view.getCamera();
    const controller=lifetime;
    lifetime=null;controller.abort();view=undefined;
    if(flat)studyAssets?.(null);
    preview.hidden=marker.hidden=stage.hidden=root.hidden=true;
    preview.removeAttribute('src');
    render();
  }
  render();
  return {activate,deactivate};
}
