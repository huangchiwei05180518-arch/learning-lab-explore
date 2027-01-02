// On-demand controls for short hands-on tasks inside the active scene.
// Shadow styles keep a cabin's HUD, the city and the reading window independent.
import styles from './challenge-room.css';

export function button(action,text,options=''){
  return `<button type="button" data-do="${action}" ${options}>${text}</button>`;
}

export function group(field,label,options,value,format=String){
  return `<div class="choice" role="group" aria-label="${label}">${options.map((key,i)=>
    button(field,format(key,i),`data-value="${key}" aria-pressed="${key===value}"`)).join('')}</div>`;
}

export function room({id,theme='',title,mark,origin,closeLabel,act,stop}){
  const dialog=document.createElement('dialog');
  dialog.id=id;
  dialog.setAttribute('aria-label',title);
  dialog.setAttribute('style','position:fixed;inset:0;margin:auto;padding:0;width:min(954px,96vw);height:min(var(--challenge-height,698px),94dvh);max-width:98vw;max-height:96dvh;overflow:hidden;border:1px solid #8398b95e;border-radius:20px;background:#0a1629;box-shadow:0 26px 98px #010512b8');
  const veil=document.createElement('style');
  veil.textContent='@media(max-width:720px){#'+id+'{--challenge-height:840px}}#'+id+'::backdrop{background:#0409179e}body:has(#'+id+'[open]){overflow:hidden}';
  const host=document.createElement('div');
  host.style.height='100%';
  const root=host.attachShadow({mode:'open'});
  root.innerHTML=`<style>${styles}\n${theme}</style>
    <header><h2>${mark}${title}</h2><span></span>${button('close',closeLabel,'autofocus')}</header>
    <main tabindex="-1"></main><footer></footer>`;
  const q=s=>root.querySelector(s),main=q('main'),foot=q('footer');
  dialog.append(veil,host);
  const home=origin?.closest('#city-scene')||document.querySelector('#city-scene')||document.body;
  home.append(dialog);
  let shut=false;
  function dispose(){
    if(shut)return;
    shut=true;stop();
    dialog.close();dialog.remove();
    if(origin?.isConnected&&origin.getClientRects().length)origin.focus({preventScroll:true});
  }
  dialog.addEventListener('close',dispose);
  dialog.addEventListener('keydown',e=>{
    e.stopPropagation();
    if(e.key==='Escape'){e.preventDefault();dispose();}
  });
  dialog.addEventListener('keyup',e=>e.stopPropagation());
  root.addEventListener('click',e=>{
    const b=e.target.closest('button[data-do]');
    if(!b||b.disabled||shut)return;
    if(b.dataset.do==='close')return dispose();
    act(b.dataset.do,b.dataset.value,b);
  });
  let controls='';
  function draw({page,step,body,actions,keep=false,playing=false}){
    // A held pointer must keep its target between ticks, even on a slow GPU.
    if(playing&&controls===actions&&page===dialog.dataset.page){
      main.innerHTML=body;
      return;
    }
    controls=actions;
    const pos=main.scrollTop,prior=keep&&root.activeElement?.dataset;
    dialog.dataset.page=page;
    q('header span').textContent=step;
    main.innerHTML=body;
    foot.innerHTML=actions;
    if(!dialog.open)dialog.showModal();
    const replacement=prior?.do&&Array.from(root.querySelectorAll('button')).find(b=>
      b.dataset.do===prior.do&&b.dataset.value===prior.value);
    (replacement||main).focus({preventScroll:true});
    main.scrollTop=keep?pos:0;
  }
  return {draw,dispose,root,q,dialog};
}
