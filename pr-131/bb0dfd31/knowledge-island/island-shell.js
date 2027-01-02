(() => {
  const shell=document.getElementById('island-shell');
  const fullscreen=document.getElementById('island-fullscreen');
  const drawer=document.getElementById('map-drawer');
  const toggle=drawer?.querySelector(':scope > summary');
  const ecology=document.getElementById('island-ecology');
  const ecologyToggle=document.getElementById('island-estuary');
  if(location.hash==='#island-estuary')ecology.open=true;
  const ecologyEntry=location.hash.startsWith('#island-eco-')&&document.getElementById(location.hash.slice(1));
  if(ecologyEntry&&ecology.contains(ecologyEntry)){
    ecology.open=true;
    ecologyEntry.focus({preventScroll:true});
  }
  const searchReturn=new URLSearchParams(location.search).get('searchReturn');
  if(searchReturn){
    try{
      const origin=new URL(searchReturn,location.origin + '/huangchiwei05180518-arch/learning-lab-explore/pr-preview/pr-131/bb0dfd31/');
      if(origin.origin===location.origin&&['/huangchiwei05180518-arch/learning-lab-explore/pr-preview/pr-131/bb0dfd31/articles','/huangchiwei05180518-arch/learning-lab-explore/pr-preview/pr-131/bb0dfd31/articles.html'].includes(origin.pathname)){
        const back=document.getElementById('island-explore-return');
        back.href=origin.pathname+origin.search+origin.hash;back.textContent='回搜尋結果';
      }
    }catch{}
  }
  let fallback=false;
  function sync(){
    const active=fallback||document.fullscreenElement===shell;
    fullscreen.textContent=active?'退出全螢幕':'全螢幕';
    fullscreen.setAttribute('aria-pressed',String(active));
  }
  const focus=(target)=>target.focus({preventScroll:true});
  function fallbackExit(){fallback=false;shell.classList.remove('is-expanded');sync();focus(fullscreen);}
  fullscreen.hidden=false;
  fullscreen.addEventListener('click',async()=>{
    if(fallback){fallbackExit();return;}
    if(document.fullscreenElement===shell){await document.exitFullscreen();focus(fullscreen);return;}
    try{
      if(!shell.requestFullscreen)throw new Error('Fullscreen not available');
      await shell.requestFullscreen();
    }catch{
      fallback=true;shell.classList.add('is-expanded');
    }
    sync();focus(fullscreen);
  });
  document.addEventListener('fullscreenchange',sync);
  shell.addEventListener('keydown',e=>{
    if(e.key!=='Escape'||e.defaultPrevented)return;
    if(ecology.open&&(!drawer?.open||ecology.contains(e.target))){e.preventDefault();ecology.open=false;focus(ecologyToggle);}
    else if(drawer?.open){e.preventDefault();drawer.open=false;focus(toggle);}
    else if(fallback){e.preventDefault();fallbackExit();}
  });
})();