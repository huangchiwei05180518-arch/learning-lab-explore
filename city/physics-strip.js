import {walkKey} from './walk-keys.js';
import {controlLabel} from './architecture/guide-notes.js';
import {recallSeal} from './challenge-labels.js?v=1';

// Only mounted on request. Keep walking, prompts and in-room reading on
// the same canvas, and let the ordinary guide take over again on dismissal.
export function mountStrip(canvas,launch,act,choose,read,bind){
  const viewer=canvas.parentElement,scene=viewer.parentElement;
  const panel=document.createElement('section');
  panel.id='recall-panel';
  panel.setAttribute('aria-label',recallSeal.name);
  panel.innerHTML=`<style>${css}</style>
    <div class="rm-body">
      <div class="rm-status" role="status" aria-live="polite" aria-atomic="true">
        <strong><span></span><b></b></strong><p></p>
      </div>
      <button type="button" class="rm-open" aria-controls="recall-guide" aria-expanded="false">導讀</button>
      <div class="rm-choices" role="group" aria-label="選一個答案" hidden></div>
    </div>
    <div id="recall-guide" class="bench-guide" hidden></div>`;
  viewer.after(panel);
  const go=document.createElement('button');
  go.type='button';go.id='recall-go';go.className='action-button';
  go.setAttribute('aria-describedby','recall-panel');
  viewer.querySelector('#building-visit').before(go);
  const find=s=>panel.querySelector(s);
  const guide=find('#recall-guide'),body=find('.rm-body'),info=find('.rm-status p'),
    options=find('.rm-choices'),reading=find('.rm-open');
  reading.onclick=read;
  bind(go,act);
  const focus=()=>{
    const target=go.hidden?options.querySelector('button'):go;
    target?.focus({preventScroll:true});
  };
  function key(e){
    if(e.altKey||e.metaKey||e.ctrlKey||e.shiftKey||e.defaultPrevented||e.isComposing||panel.hidden)return;
    if(!guide.hidden&&e.key==='Escape'&&scene.contains(e.target)){
      guide.querySelector('.bg-close,button')?.click();
    }else if(e.target===canvas||e.target===go||panel.contains(e.target)){
      const shortcut=walkKey(e);
      if(!shortcut&&!(e.target===canvas&&e.key==='Enter'))return;
      if(!e.repeat&&guide.hidden){
        if(!shortcut&&go.hidden)focus();
        else if(!go.hidden&&(!shortcut||shortcut===go.getAttribute('aria-keyshortcuts')))go.click();
      }
    }else return;
    e.preventDefault();e.stopImmediatePropagation();
  }
  scene.addEventListener('keydown',key,true);
  scene.dataset.recall='';
  launch.setAttribute('aria-pressed','true');
  launch.textContent='自由逛';
  let choices=false;
  return {
    guide,focus,
    focusGuide(){reading.focus({preventScroll:true});},
    show({step,n,total,moving,arrived,walking,line,action,choices:buttons,quiz,wrong}){
      panel.dataset.station=step.id;
      panel.toggleAttribute('data-arrived',arrived);
      panel.toggleAttribute('data-wrong',!!wrong);
      panel.toggleAttribute('data-moving',moving);
      panel.style.setProperty('--ink',['#925315','#19635c','#445ca0','#6d407c','#92412b','#116057'][n-1]);
      find('strong span').textContent=(n===1?recallSeal.name+' ':'')+n+' / '+total;
      find('strong b').textContent=step.title+(quiz?'　'+quiz+' / 3':'');
      info.textContent=line;
      choices=!!buttons;
      go.hidden=choices;
      if(choices)go.removeAttribute('aria-keyshortcuts');
      else{
        const shortcut=walking?'F':'E';
        go.setAttribute('aria-keyshortcuts',shortcut);
        controlLabel(go,action,walking?'下一步':'互動',shortcut);
      }
      options.replaceChildren();
      options.hidden=!choices;
      for(const [index,label]of (buttons||[]).entries()){
        const b=document.createElement('button');
        b.type='button';
        b.textContent=label;
        b.onclick=()=>choose(index);
        options.append(b);
      }
      reading.hidden=!arrived;
    },
    hide(hide){panel.hidden=hide;go.hidden=hide||choices;},
    reading(open){
      guide.hidden=!open;
      body.hidden=open;go.hidden=open||choices;
      reading.setAttribute('aria-expanded',String(open));
      if(!open)guide.replaceChildren();
    },
    destroy(){
      scene.removeEventListener('keydown',key,true);
      go.remove();panel.remove();
      delete scene.dataset.recall;
      launch.setAttribute('aria-pressed','false');
      launch.textContent=recallSeal.name;
    }
  };
}

const css=`
  #city-scene[data-recall]{overflow-anchor:none}
  #city-scene[data-recall] :is(#campus-wayfinding,#lab-wall-note,#building-visit,#building-use,#near-action,.lesson-trail),
  #city-scene[data-recall] #city-lab :is(#lab-note,#lab-marker,.lab-group,.mb-back),
  #city-scene[data-recall] #city-lab[data-ready] #lab-compare,
  #city-scene[data-recall] #city-lab[data-station=labCompare]:not([data-pair]) .lab-simple-controls>:not(#lab-marker,#lab-exit),
  #city-scene[data-recall] #recall-go[hidden],#recall-panel[hidden],#recall-panel [hidden]{display:none!important}
  #city-scene[data-recall] #city-lab[data-station=labCompare]:not([data-pair]) #lab-marker:not([hidden]){display:inline-flex!important}
  #city-scene[data-recall]:has(#recall-guide:not([hidden])) #viewer :is(.pad,.thumbs){display:none!important}
  #viewer #recall-go{
    color:#fffdf1;background:#10574f;border:1px solid #e4ffef;min-height:46px;
    font-size:15px;font-weight:750;line-height:1.23;min-width:94px;letter-spacing:.01em;
    padding:6px 12px;box-shadow:0 2px 10px #152a313b;border-radius:11px;pointer-events:auto
  }
  @media(pointer:coarse){
    #viewer #recall-go::before{content:attr(data-verb);display:block;font-size:12px;color:#baffea}
  }
  #recall-panel{display:block;flex:none;padding:8px 14px;border-top:1px solid #97aca4;
    border-left:5px solid var(--ink);background:#fffbef;color:#173838;font-size:15px;line-height:1.42}
  #recall-panel .rm-body{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px 10px;align-items:center}
  #recall-panel .rm-open,#recall-panel .rm-choices button{
    background:#fefdf6;color:#184745;padding:5px 11px;line-height:1.18;font-size:15px;
    font-weight:700;border:1px solid #819a91;border-radius:9px;min-height:44px;min-width:48px}
  #recall-panel .rm-choices button{background:#e3f2e9;border-color:#5b8980}
  #recall-panel .rm-choices button:hover{background:#c5e9d8}
  #recall-panel .rm-choices{grid-column:1/-1;display:flex;gap:7px}
  #recall-panel .rm-choices button{flex:1}
  #recall-panel .rm-status strong{display:flex;align-items:center;gap:8px;color:var(--ink);font-size:15px}
  #recall-panel .rm-status strong span{font-size:13px;color:#fff;background:var(--ink);
    border-radius:5px;padding:1px 8px;letter-spacing:.05em;font-variant-numeric:tabular-nums}
  #recall-panel .rm-status p{margin:3px 0 0;line-height:1.4;text-wrap:pretty}
  #recall-panel[data-wrong] .rm-status p{color:#8c411b;font-weight:650}
  #recall-panel button:focus-visible,#viewer #recall-go:focus-visible{outline:3px solid #f3b544;outline-offset:2px}
  @media(max-width:700px),(max-height:505px){
    #recall-panel{font-size:14px;padding:6px 8px}
    #recall-panel .rm-body{gap:5px 7px}
    #recall-panel .rm-status strong{font-size:14px;line-height:1.3}
    #recall-panel .rm-open{font-size:14px;padding-inline:7px}
    #recall-panel .rm-status p{line-height:1.32}
    #viewer #recall-go{padding:6px 9px;min-width:85px;font-size:14px}
  }
  @media(orientation:portrait) and (max-width:700px){
    #city-scene[data-recall] .plaza-button span{display:none}
    #city-scene[data-recall]:not(:fullscreen,.scene-expanded) #viewer.walking:not(.lab-active){
      max-height:calc(100dvh - 145px)}
    #recall-panel{max-height:48dvh;overflow:auto}
    #city-scene[data-recall]:has(#recall-guide:not([hidden])) #viewer.walking:not(.lab-active){
      max-height:calc(100dvh - 172px)}
    #city-scene[data-recall]:has(#recall-guide .bg-sound:not([hidden])) #viewer.walking:not(.lab-active){
      max-height:calc(100dvh - 228px)}
  }
  @media(orientation:landscape) and (max-height:505px){
    #city-scene[data-recall] #viewer.walking:not(.lab-active){height:calc(100dvh - 68px);min-height:195px;max-height:none}
    #city-scene[data-recall]:has(.rm-choices:not([hidden])) #viewer.walking:not(.lab-active){height:calc(100dvh - 118px)}
    #viewer[data-thumb] #recall-go{margin-left:auto;max-width:150px;min-height:48px}
    #recall-panel:has(#recall-guide:not([hidden])){max-height:49dvh;overflow:auto}
    #city-scene[data-recall]:has(#recall-guide:not([hidden])) #viewer.walking:not(.lab-active){height:calc(100dvh - 130px);min-height:0}
    #city-scene[data-recall]:has(#recall-guide .bg-sound:not([hidden])) #viewer.walking:not(.lab-active){height:50dvh}
    #recall-panel .rm-status p{margin-top:2px}
  }
  @media(min-width:900px) and (min-height:506px){
    #recall-panel .rm-body:has(.rm-choices:not([hidden])){grid-template-columns:minmax(0,1.4fr) auto minmax(270px,1fr)}
    #recall-panel .rm-choices{grid-column:auto}
  }
`;
