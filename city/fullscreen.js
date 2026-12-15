export function setupFullscreen(scene,button,dialog,doc=document,onPointerEnter,onExit){
  let expanded=false,busy=false,restoreFocus=null,wasActive=false;
  const lockedBackground=new Set();
  function sync(){
    const active=expanded||doc.fullscreenElement===scene;
    button.textContent=active?'退出全螢幕':'全螢幕';
    button.setAttribute('aria-pressed',String(active));
    if(wasActive&&!active&&onExit){
      // The browser restores its own page offset after a native exit.
      doc.defaultView.requestAnimationFrame(()=>{if(!wasActive)onExit();});
    }
    wasActive=active;
  }
  function setExpanded(value){
    expanded=value;scene.classList.toggle('scene-expanded',value);
    if(value){
      const active=doc.activeElement;
      restoreFocus=active&&scene.contains(active)?active:button;
      // Leave the scene (including its own exhibit dialog) operable. Only lock
      // siblings along the ancestry path, never an ancestor of the scene.
      for(let branch=scene;branch.parentElement;branch=branch.parentElement){
        const parent=branch.parentElement;
        for(const sibling of parent.children){
          if(sibling!==branch&&!sibling.hasAttribute('inert')){
            sibling.setAttribute('inert','');
            lockedBackground.add(sibling);
          }
        }
        if(parent===doc.body)break;
      }
      sync();
      button.focus({preventScroll:true});
    }else{
      for(const element of lockedBackground)element.removeAttribute('inert');
      lockedBackground.clear();
      sync();
      const target=restoreFocus?.isConnected&&scene.contains(restoreFocus)?restoreFocus:button;
      restoreFocus=null;
      target.focus({preventScroll:true});
      if(target!==button&&doc.activeElement!==target)button.focus({preventScroll:true});
    }
  }
  async function toggle(){
    if(busy)return;
    busy=true;
    try{
      if(expanded)setExpanded(false);
      else if(doc.fullscreenElement===scene)await doc.exitFullscreen();
      else if(typeof scene.requestFullscreen==='function'&&doc.fullscreenEnabled!==false){
        try { await scene.requestFullscreen(); }
        catch { setExpanded(true); }
      }else setExpanded(true);
    }finally{busy=false;sync();}
  }
  button.addEventListener('click',async event=>{
    await toggle();
    if(event.detail>0&&(expanded||doc.fullscreenElement===scene))onPointerEnter?.();
  });
  doc.addEventListener('fullscreenchange',sync);
  doc.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&expanded&&!dialog.open&&!event.defaultPrevented){event.preventDefault();setExpanded(false);}
  });
  sync();
  return {toggle};
}
