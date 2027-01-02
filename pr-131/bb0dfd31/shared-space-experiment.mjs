import {spaceStudy} from './city/space-study.js?v=island-twinkle-1';
import {phaseFrom,withPhase} from './phase-observation.js';
const shell=document.querySelector('[data-space-experiment]');
const mode=shell?.dataset.spaceExperiment;
if(mode==='phase'||mode==='radio'){
  const makeButton=(label,handler)=>{
    const button=document.createElement('button');button.type='button';button.textContent=label;
    button.addEventListener('click',handler);return button;
  };
  const reading={
    article(href){location.assign(href);},
    card(id){location.assign('articles.html?content=card&card='+encodeURIComponent(id));}
  };
  const legacy=shell.querySelector('[data-original-phase]');
  const applyPhase=angle=>{
    if(legacy)legacy.href='/huangchiwei05180518-arch/learning-lab-explore/pr-preview/pr-131/bb0dfd31/moon-phase.html?angle='+angle;
    const next=withPhase(new URL(location.href),angle);
    if(next)history.replaceState(history.state,'',next.href);
  };
  const initialPhase=phaseFrom(new URL(location.href));
  if(mode==='phase'&&legacy)legacy.href='/huangchiwei05180518-arch/learning-lab-explore/pr-preview/pr-131/bb0dfd31/moon-phase.html?angle='+initialPhase;
  const study=spaceStudy({
    viewport:shell.querySelector('.shared-space-viewport'),
    controls:shell.querySelector('.shared-space-controls'),
    reading,makeButton,focusedMode:mode,initialPhase,onPhaseChange:mode==='phase'?applyPhase:undefined,focusStage(){},topicResources(){}
  });
  addEventListener('pagehide',()=>study.deactivate());
  addEventListener('pageshow',()=>study.activate());
  study.activate();
}