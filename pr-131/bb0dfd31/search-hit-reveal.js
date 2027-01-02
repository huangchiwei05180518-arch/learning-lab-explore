/* Search destinations carry an exact supplement summary within their article. */
(() => {
  const params=new URLSearchParams(location.search);
  const label=params.get('expand');
  if(!label)return;
  const normalize=s=>String(s||'').replace(/\s+/g,' ').trim();
  let anchor;
  try { anchor=decodeURIComponent(location.hash?.slice(1) || ''); } catch { return; }
  const section=anchor?document.getElementById(anchor):null;
  let landing=null;
  for(const detail of (section||document).querySelectorAll(section?'details':'article details, main details')) {
    const summary=detail.querySelector(':scope > summary');
    if(!summary)continue;
    const candidates=[summary.textContent,...String(detail.getAttribute('data-previous-summary') || '').split('|')];
    if(candidates.some(candidate=>normalize(candidate)===normalize(label))) {
      detail.open=true;
      landing??=summary;
      let parent=detail.parentElement;
      while(parent){if(parent.tagName==='DETAILS')parent.open=true;parent=parent.parentElement;}
    }
  }
  if(section&&landing&&params.get('resume')!=='1') {
    // Let native fragment positioning finish, then land on the opened supplement.
    addEventListener('load',()=>requestAnimationFrame(()=>{
      landing.focus({preventScroll:true});
      landing.scrollIntoView({block:'start',behavior:'instant'});
    }),{once:true});
  }
})();
