(()=>{
 if(window.parent===window||new URL(location.href).searchParams.get('embed')!=='lab')return;
 document.documentElement.classList.add('lab-embed');
 const close=()=>parent.postMessage({type:'lab-inline-close'},location.origin + '/learning-lab-explore/');
 window.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||e.defaultPrevented||document.querySelector('dialog[open]'))return;
  e.preventDefault();close();
 });
 document.addEventListener('click',e=>{
  const t=e.target.closest?.('[data-experiment-search-return],#focused-back,#lab-exit');
  if(!t)return;e.preventDefault();e.stopImmediatePropagation();close();
 },true);

 // One apparatus fills the window, without the island around it.
 const exhibit=new URL(location.href).searchParams.get('exhibit');
 const find=s=>document.querySelector(s),shown=s=>Boolean(find(s)?.getClientRects().length);
 const stations={
  'double-slit':()=>shown('#city-lab')||shown('#exhibit[open]'),
  'museum-ribbon':()=>shown('#exhibit[open] .ribbon-trace-action')||shown('#exhibit[open] img'),
  'observatory-sky':()=>shown('.sky-active #sky-latitude')||shown('#sky-missing')
 };
 if(!document.querySelector('.city-page')||!Object.hasOwn(stations,exhibit))return;
 document.documentElement.dataset.labStation=exhibit;
 const tell=ready=>parent.postMessage({type:'lab-inline-station',ready},location.origin);
 let failed=false;
 const watch=setInterval(()=>{
  if(stations[exhibit]()){
   clearInterval(watch);
   // The sculpture is a dialog of its own. Leaving it leaves the window.
   if(exhibit==='museum-ribbon'){
    const room=find('#exhibit');
    room.addEventListener('cancel',e=>{if(!e.defaultPrevented){e.preventDefault();close();}});
    room.addEventListener('close',()=>{if(!room.open)close();});
   }
   // A lost picture would otherwise leave the overview of the island here.
   find('#world').addEventListener('webglcontextlost',()=>tell(false));
   requestAnimationFrame(()=>requestAnimationFrame(()=>tell(true)));
  }else if(!failed&&shown('#street-load.recover')){failed=true;tell(false);}
 },120);
})();
