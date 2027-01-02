// Engineering pilot: reuse the existing room sequence, equipment and notes.
// A route is a list of existing anchors, never a second floor plan.
import {labWalk,labPlan,tallies} from './architecture/quantum-layout.js';
import {learned,complete} from './learning-record.js';
import {recallSeal} from './challenge-labels.js?v=1';
import {mountStrip} from './physics-strip.js';

const course=[
  ['labPlate','狹縫準備室','看狹縫板'],
  ['labBench','發射桌','到發射桌'],
  ['labCompare','同量比較台','上樓比較'],
  ['labGraph','落點分布','看分布'],
  ['labCopy','實驗紀錄牆','去紀錄牆'],
  ['exit','出口回想','下樓回想']
];
export function anchors(plan=labPlan){
  const walk=labWalk(plan);
  return course.map(([id,title,go])=>{
    const stop=id==='exit'?walk.stops.length-1:plan.mounted.findIndex(b=>b.frame.id===id);
    if(stop<0)throw Error('No station for '+id);
    const [name,x,z,yaw,pitch,y=0]=walk.stops[stop];
    return {id,title,go,stop,x,z,yaw,pitch,y,note:walk.observations.get(name)};
  });
}
// One saved measurement and a second at the same N on the same sample bank.
export function matchedPair({current:b,previous:a,savedRound,round}){
  return a&&b&&a.size===b.size&&a.rate!==b.rate&&savedRound===round?[{...a},{...b}]:null;
}

export function questions({pair,guess,counts}){
  if(!pair||!guess||counts?.length!==3||Math.min(...counts)<400)return [];
  const [a,b]=pair;
  const rates=[a.rate,b.rate,[0,100,50,25,75].find(n=>n!==a.rate&&n!==b.rate)].sort((x,y)=>x-y);
  return [
    {ask:'哪裡調過下排的標記比例？',options:['發射桌','比較台','紀錄牆'],answer:1,
      hint:'想想上樓後第一站，兩排落點在哪裡？'},
    {ask:'你記下的第一個比例是多少？',options:rates.map(n=>n+'%'),answer:rates.indexOf(a.rate),
      hint:'你先記下 '+a.rate+'%，再調到 '+b.rate+'%。再試一次。'},
    {ask:'能分辨經過哪道縫，干涉條紋會怎樣？',options:['消失','更清楚'],answer:0,
      hint:'回想標記增加時，白框裡的暗帶有什麼變化？'}
  ];
}
export function answer(ledger,index){
  const quiz=questions(ledger),q=quiz[ledger.correct];
  if(!q)return false;
  if(q.answer!==index){
    ledger.hint=q.hint;
    return false;
  }
  ledger.hint='';
  ledger.correct++;
  if(ledger.correct===quiz.length)ledger.sealed=true;
  return true;
}

export function createRecall({engine,canvas,launch,session,guessPlate,openBench,read,stop,fit,previous}){
  const steps=anchors();
  const run=previous&&!previous.sealed?previous:{step:0,correct:0,trial:{}};
  const ui=mountStrip(canvas,launch,act,choose,openReading,engine.bindAction);
  let active=true,moving=false,arrived=false,operating=false,guideClose=null;
  let pending='',pair=null,notice='',renderKey='';
  const current=()=>steps[run.step];
  const room=()=>engine.snapshot();
  const nearby=()=>{
    const p=room(),target=current();
    const threshold=target.id==='exit';
    return p.room==='physics'&&Math.abs(p.elevation-target.y)<.03&&
      Math.hypot(p.x-target.x,p.z-target.z)<(threshold?.14:.38)&&
      Math.cos(p.yaw-target.yaw)>(threshold?.996:.82);
  };
  function text(){
    const {title,id,go}=current();
    if(moving)return {line:'前往'+title,action:'停下來'};
    if(!arrived)return {line:notice||'回到'+title+'繼續。',action:go};
    if(run.checked){
      return {line:run.checked,action:steps[run.step+1].go};
    }
    switch(id){
      case 'labPlate':return {line:'先猜，不留標記的雙縫會有明暗條紋嗎？',choices:['會','不會']};
      case 'labBench':return {line:notice||(Math.min(...tallies(session))>=400?
        '保留上一輪的落點，再看一次三排。':'發射、停止，再把三組補到 400 點。'),action:'操作雙縫'};
      case 'labCompare':return {line:notice||'記一筆，再換標記比例，點數保持相同。',action:'比較兩排'};
      case 'labGraph':return {line:'找出中排雙縫，切換成相同點數。',action:'同量看圖'};
      case 'labCopy':return {line:'把眼前的三組點數抄到左欄。',action:'抄下讀值'};
      case 'exit':{
        if(run.sealed)return {line:'三題答對，護照已蓋章。',action:'走出正門'};
        const q=questions(run)[run.correct];
        return {line:run.hint||q.ask,choices:q.options,quiz:run.correct+1,wrong:!!run.hint};
      }
    }
  }
  function render(focus=false){
    if(!active||operating||guideClose)return;
    const step=current(),view=text();
    const key=JSON.stringify([step.id,moving,view]);
    if(renderKey!==key){
      const walking=moving||!arrived||!!run.checked||step.id==='exit'&&run.sealed;
      ui.show({step,n:run.step+1,total:steps.length,moving,arrived,walking,...view});
      renderKey=key;
    }
    if(focus){fit();ui.focus();}
  }
  function trip(){
    pending='';notice='';arrived=false;moving=true;
    const step=current();
    const ok=engine.toStation('physics',step.stop,()=>{
      // The walk controller still has to publish the final location.
      queueMicrotask(()=>{
        if(!active||step!==current())return;
        moving=false;arrived=nearby();
        render(true);
      });
    },true);
    if(!ok){moving=false;notice='先回到實驗樓主走道，再按一次。';}
    canvas.focus({preventScroll:true});render();fit();
  }
  function select(line){
    run.checked=line;
    render(true);
  }
  function choose(i){
    if(!active||!arrived||moving||run.checked||guideClose||operating)return;
    if(!nearby()){trip();return;}
    if(current().id==='labPlate'){
      run.guess=i===0?'會':'不會';
      guessPlate('double');
      select('已裝雙縫。你猜「'+run.guess+'」。');
    }else if(current().id==='exit'){
      answer(run,i);
      if(run.sealed&&!learned(recallSeal.id))complete(recallSeal.id,true);
      render(true);
    }
  }
  function act(){
    if(!active||operating||guideClose)return;
    if(moving){engine.stopAtStation();moving=false;render(true);return;}
    if(!arrived||!nearby()){trip();return;}
    if(run.checked){
      run.checked='';run.step++;trip();return;
    }
    const {id}=current();
    if(id==='labBench'||id==='labCompare'){
      operating=true;
      pending=id;
      pair=null;
      ui.hide(true);
      if(id==='labBench')guessPlate('double');
      openBench(id);
    }else if(id==='labGraph'){
      const n=engine.compareColumns();
      if(n!=null)select('每組 '+n+' 點。中排通常有條紋，你猜「'+run.guess+'」。');
    }else if(id==='labCopy'){
      const saved=engine.recordSlits();
      if(!saved)return;
      run.counts=saved;
      const [a,b]=run.pair;
      select('已抄 '+saved.join('、')+'。先記 '+a.rate+'%，再調到 '+b.rate+'%。');
    }else if(id==='exit'&&run.sealed){
      const at=current();
      stop();
      engine.walkThroughLabDoor(at);
    }
  }
  function openReading(){
    if(!active||!arrived||operating||moving||guideClose)return;
    const step=current();
    // These are control hints, separate from the recorded lesson. The
    // ordinary free-walk prompts refer to different actions at these desks.
    const note={
      labCompare:'上排作對照。記一筆後，只調下排的標記比例，再看兩個白框。',
      labCopy:'按「抄下讀值」把右欄抄到左欄。記住剛才比較的兩個比例。',
      exit:'從門楣的五個圖形想起沿途的設備。答錯可再試，答對三題蓋章。'
    }[step.id]||step.note;
    ui.reading(true);
    guideClose=read(ui.guide,{id:step.id,heading:step.title,note,
      close(){
        guideClose?.();guideClose=null;
        ui.reading(false);fit();ui.focusGuide();
      }});
    requestAnimationFrame(()=>{if(active&&guideClose)fit();});
  }
  return {
    start(){trip();},
    sync(s){
      if(!active||operating)return;
      if(moving&&!s.guiding)moving=false;
      if(arrived&&!nearby()){
        arrived=false;
        if(guideClose){guideClose();guideClose=null;ui.reading(false);}
      }
      render();
    },
    // Additional instructions only appear during the optional trial.
    measured(trial){
      if(!operating||pending!=='labCompare')return;
      const previous=trial.savedRound===trial.round&&trial.previous;
      pair=matchedPair(trial);
      const hint=document.querySelector('#lab-pair .mb-test .mb-prompt');
      if(hint)hint.textContent=pair?'點數相同，比例不同。可以回比較台了。':
        !previous?'按「記一筆」留住這組讀值。':
        trial.size!==previous.size?'每排調回 '+previous.size+' 點，再改標記比例。':
        '已記 '+previous.rate+'%。拖動滑桿換個比例。';
    },
    // A new walk can't inherit a finished comparison from free exploration.
    get guess(){return run.guess;},
    get trial(){return run.trial;},
    get instrument(){return pending;},
    returned(){
      if(!active||!operating)return;
      operating=false;
      const which=pending;pending='';
      ui.hide(false);renderKey='';
      if(which==='labBench'){
        if(Math.min(...tallies(session))>=400)run.checked='三排已備妥，到二樓用同一批落點。';
        else notice=session.experiments.double.hits.length?
          '還要同量比較，再把三組補到 400 點。':'先開始發射，看到亮點再停下來。';
      }else if(pair){
        run.pair=pair;
        const [a,b]=pair;
        run.checked='下排白框內從 '+a.lower+' 點變成 '+b.lower+' 點。';
      }else notice='先記一筆，再只改下排的標記比例。';
      render(true);
    },
    destroy(){
      active=false;
      guideClose?.();
      ui.destroy();
      if(moving)engine.stopAtStation();
      return run.sealed?null:run;
    }
  };
}
