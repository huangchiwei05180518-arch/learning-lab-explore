import {BODY_GUIDES,ORGANS,SYSTEMS} from '../human-body-data.js';
import {createBodyView} from '../human-body-view.js';
import {element} from './reading.js';

export function humanStudy({viewport,controls,reading,makeButton,focusStage}){
  const place='教學醫院';
  const stage=element('div',null,{class:'city-body-stage',tabindex:'0','aria-label':'人體模型，可拖曳旋轉'});
  const preview=element('img',null,{class:'city-body-preview',src:'assets/human/body-front.webp',alt:'人體全身解剖示意'});
  const marker=element('span',null,{class:'city-body-marker','aria-hidden':'true'});
  marker.hidden=true;
  stage.append(preview,marker);
  viewport.append(stage);
  const root=element('div',null,{class:'city-study-controls'});
  controls.append(root);
  let view, system='all', organ=null, step=null, request=0, frame=0, playing=false, progress=0;

  function previewImage(){
    preview.src='assets/human/body'+(system==='all'?'':'-'+system)+'-front.webp';
    preview.alt=SYSTEMS[system].name+'平面示意';
  }
  function stop(){
    playing=false;cancelAnimationFrame(frame);
  }
  function failure(){
    view=undefined;preview.hidden=false;previewImage();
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
    previewImage();
    if(!view)return;
    const id=++request, model=view;
    status.textContent='正在載入'+SYSTEMS[system].name+'…';
    try{
      await model.loadSystem(system);
      if(id!==request||view!==model)return;
      preview.hidden=true;status.textContent='拖曳旋轉，或選器官近看。箭頭顯示流向。';
      setView(focus);
      model.resize();
    }catch{
      if(id!==request||view!==model)return;
      view.dispose();failure();
    }
  }
  function chooseOrgan(id){
    if(!SYSTEMS[system].parts.includes(id))return;
    stop();step=null;organ=id;setView(true);render();
  }

  const intro=element('p','選一個器官，或跟著血液和食物走。');
  const systems=element('div',null,{class:'city-study-row city-system-buttons',role:'group','aria-label':'人體系統'});
  const organGroup=element('div',null,{class:'city-study-row city-organ-buttons',role:'group','aria-label':'選擇器官'});
  const details=element('div',null,{class:'city-study-detail'});
  const status=element('p','正在載入人體模型…',{role:'status'});
  root.append(intro,systems,organGroup,details,status);
  const systemChoices=new Map(Object.entries(SYSTEMS).map(([id,item])=>[id,makeButton(item.name,()=>{
    if(system===id)return;
    stop();system=id;organ=null;step=null;progress=0;render();loadSystem(true);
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
    const guide=BODY_GUIDES[system==='all'?'circulation':system];
    if(step===null){
      const start=buttonFor(guide.title,()=>{
        if(system==='all')system='circulation';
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
    stop();step=index;organ=BODY_GUIDES[system].steps[step].organ;progress=0;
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
      progress=Math.min((now-started)/3200,1);
      view?.follow(step,progress);
      if(progress<1)frame=requestAnimationFrame(tick);
      else{stop();button.textContent='重看血流方向';}
    }
    frame=requestAnimationFrame(tick);
  }
  stage.addEventListener('keydown',event=>{
    if(!view||!['+','-','='].includes(event.key))return;
    event.preventDefault();view.zoom(event.key==='-'?1.22:.82);
  });
  createBodyView(stage,marker,chooseOrgan,()=>{},failure)
    .then(model=>{view=model;loadSystem(false);}).catch(failure);
  render();
  return {activate(){stage.hidden=false;root.hidden=false;view?.resize();focusStage(stage);},
    deactivate(){stop();stage.hidden=true;root.hidden=true;render();}};
}
