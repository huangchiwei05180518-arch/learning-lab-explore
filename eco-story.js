/* Shared behaviour for the ecology articles, taken from the alpine article:
   open the collapsed part a link points to, show inline word cards as
   pop-ups, and keep the "mark as read" button in the end-of-article row. */
(()=>{'use strict';
 const reveal=()=>{let id;try{id=decodeURIComponent(location.hash.slice(1))}catch{return}if(!id)return;const t=document.getElementById(id);if(!t)return;let p=t;while(p){if(p.tagName==='DETAILS'&&!p.hasAttribute('data-inline-knowledge'))p.open=true;p=p.parentElement;}};
 addEventListener('hashchange',reveal);addEventListener('DOMContentLoaded',reveal,{once:true});reveal();
 document.addEventListener('click',e=>{const a=e.target.closest?.('a[href^="#"]');if(!a)return;let id;try{id=decodeURIComponent(a.getAttribute('href').slice(1))}catch{return}if(id&&id===location.hash.slice(1))reveal();});
 const slot=()=>{const s=document.querySelector('[data-eco-done-slot]'),b=document.querySelector('.article-footer .article-reading-done');if(s&&b&&b.parentElement!==s){s.append(b);return true}return Boolean(s&&b)};
 if(!slot()){const f=document.querySelector('.article-footer');if(f&&typeof MutationObserver==='function'){const o=new MutationObserver(()=>{if(slot())o.disconnect()});o.observe(f,{childList:true,subtree:true});addEventListener('load',()=>setTimeout(()=>o.disconnect(),4000),{once:true});}}
})();
(()=>{'use strict';
 const bind=()=>{
  const host=document.getElementById('diagram');if(!host)return;
  const cards=[...host.querySelectorAll('details[data-inline-knowledge]')],states=[];let active=null,frame=0,observer=null,pendingOutside=null;
  const modalOpen=()=>Boolean(document.querySelector('dialog[open]'));
  const owns=(state,node)=>Boolean(node&&(state.card.contains(node)||state.body.contains(node)));
  const vw=()=>{const v=window.visualViewport;return {x:v?.offsetLeft||0,y:v?.offsetTop||0,w:v?.width||innerWidth,h:v?.height||innerHeight};};
  const apply=(state)=>{
   if(active!==state||state.body.hidden)return;const a=state.term.getBoundingClientRect(),v=vw(),pad=12;
   const width=Math.min(380,Math.max(1,v.w-2*pad)),heightBound=Math.min(460,Math.max(1,v.h-2*pad));
   const left=Math.max(v.x+pad,Math.min(a.left,v.x+v.w-width-pad));
   const body=state.body;body.style.setProperty('--r75-width',width+'px');body.style.setProperty('--r75-height',heightBound+'px');
   const height=Math.min(heightBound,body.getBoundingClientRect().height||heightBound);
   const below=v.y+v.h-pad-(a.bottom+8),above=a.top-8-(v.y+pad);
   let top=below>=height?(a.bottom+8):above>=height?(a.top-8-height):Math.max(v.y+pad,Math.min(a.bottom+8,v.y+v.h-pad-height));
   top=Math.max(v.y+pad,Math.min(top,v.y+v.h-pad-height));body.style.setProperty('--r75-left',left+'px');body.style.setProperty('--r75-top',top+'px');
  };
  const schedule=()=>{if(frame)return;frame=requestAnimationFrame(()=>{frame=0;if(active)apply(active);});};
  const restore=(state)=>{if(state?.term.isConnected)state.term.focus({preventScroll:true});};
  const close=(state,returnFocus=false)=>{
   if(!state)return;if(active===state)active=null;
   if(observer){observer.disconnect();observer=null;}
   if(state.topLayer){try{if(state.body.matches(':popover-open'))state.body.hidePopover()}catch{}}
   state.body.hidden=true;state.card.open=false;state.term.setAttribute('aria-expanded','false');
   if(returnFocus)restore(state);
  };
  const open=(state,focus=false)=>{
   if(active&&active!==state)close(active,false);active=state;
   state.card.open=false;state.term.setAttribute('aria-expanded','true');state.body.hidden=false;
   if(state.topLayer){try{if(!state.body.matches(':popover-open'))state.body.showPopover()}catch{state.body.removeAttribute('popover');state.topLayer=false;}}
   apply(state);schedule();
   if(observer)observer.disconnect();if(typeof ResizeObserver==='function'){observer=new ResizeObserver(schedule);observer.observe(state.body);}
   if(focus)state.close.focus({preventScroll:true});
  };
  for(const card of cards){
   const term=card.querySelector(':scope > summary'),body=card.querySelector(':scope > .r73-card-body'),button=body?.querySelector(':scope > .r73-close');
   if(!term||!body||!button)continue;
   const wasOpen=card.open;
   const state={card,term,body,close:button,topLayer:typeof body.showPopover==='function'&&typeof body.hidePopover==='function'};
   body.hidden=true;body.classList.add('r76-portal');
   if(!body.id)body.id='eco-card-'+card.dataset.inlineKnowledge;
   if(state.topLayer)body.setAttribute('popover','manual');
   host.append(body);card.open=false;button.hidden=false;term.setAttribute('aria-controls',body.id);term.setAttribute('aria-expanded','false');
   states.push(state);
   term.addEventListener('click',e=>{e.preventDefault();if(active===state)close(state,true);else open(state,true);});
   button.addEventListener('click',()=>close(state,true));
   card.addEventListener('toggle',()=>{if(card.open){card.open=false;if(active!==state)open(state,false);}});
   if(wasOpen)open(state,false);
  }
  const hashReveal=()=>{
   let id;try{id=decodeURIComponent(location.hash.slice(1))}catch{return}
   if(!id)return;const target=document.getElementById(id);if(!target)return;
   const state=states.find(s=>s.card===target||s.body===target||s.body.contains(target));if(!state)return;
   for(let p=state.card.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS'&&!p.hasAttribute('data-inline-knowledge'))p.open=true;
   open(state,false);state.term.scrollIntoView({block:'nearest'});schedule();
   if(target!==state.card&&target!==state.body&&state.body.contains(target))target.scrollIntoView({block:'nearest'});
  };
  document.addEventListener('pointerdown',e=>{
   pendingOutside=null;if(!active||modalOpen()||owns(active,e.target))return;
   const interactive=e.target?.closest?.('a,button,input,select,textarea,summary,[tabindex]');
   pendingOutside={state:active,restore:!interactive};
  },true);
  document.addEventListener('pointercancel',()=>{pendingOutside=null},true);
  document.addEventListener('click',e=>{
   if(modalOpen()){pendingOutside=null;return;}
   const pending=pendingOutside;pendingOutside=null;
   if(pending&&!owns(pending.state,e.target)){
    if(active===pending.state)close(pending.state,false);
    if(pending.restore&&!active)restore(pending.state);
    return;
   }
   if(active&&!owns(active,e.target)){
    const interactive=e.target?.closest?.('a,button,input,select,textarea,summary,[tabindex]');
    close(active,!interactive);
   }
  },true);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&active&&!modalOpen()){pendingOutside=null;e.preventDefault();e.stopPropagation();close(active,true);}},true);
  document.addEventListener('focusin',e=>{if(active&&!modalOpen()&&!owns(active,e.target))close(active,false);});
  addEventListener('hashchange',hashReveal);hashReveal();
  addEventListener('resize',schedule,{passive:true});addEventListener('scroll',schedule,{passive:true});
  if(window.visualViewport){visualViewport.addEventListener('resize',schedule,{passive:true});visualViewport.addEventListener('scroll',schedule,{passive:true});}
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bind,{once:true});else bind();
})();

