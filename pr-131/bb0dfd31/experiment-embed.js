(()=>{
 if(window.parent===window||new URL(location.href).searchParams.get('embed')!=='lab')return;
 document.documentElement.classList.add('lab-embed');
 const close=()=>parent.postMessage({type:'lab-inline-close'},location.origin + '/huangchiwei05180518-arch/learning-lab-explore/pr-preview/pr-131/bb0dfd31/');
 window.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||e.defaultPrevented||document.querySelector('dialog[open]'))return;
  e.preventDefault();close();
 });
 document.addEventListener('click',e=>{
  const t=e.target.closest?.('[data-experiment-search-return],#focused-back,#lab-exit');
  if(!t)return;e.preventDefault();e.stopImmediatePropagation();close();
 },true);
})();