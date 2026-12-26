// The two panels of each spread share one illustration. A CSS background
// does not fire an error on its container, so watch the same cached image.
(()=>{
  const panels=[...document.querySelectorAll(document.currentScript.dataset.spread)];
  if(!panels.length)return;
  function start(){
    document.documentElement.classList.remove('fw-chapter');
    const layer=panels[0].querySelector('image');
    const file=layer?.getAttribute('href')||
      getComputedStyle(panels[0]).backgroundImage.match(/^url\(["']?([^"')]+)["']?\)$/)?.[1];
    if(!file)return;
    const image=new Image();
    const notices=[];
    function load(retry){
      for(const {button} of notices)button.disabled=true;
      const url=new URL(file,document.baseURI);
      if(retry)url.searchParams.set('retry',String(Date.now()));
      image.src=url.href;
    }
    image.onerror=()=>{
      if(notices.length){
        for(const {button} of notices)button.disabled=false;
        return;
      }
      for(const panel of panels){
        const note=document.createElement('p');
        note.setAttribute('role','status');
        note.textContent='圖解底圖暫時無法載入。下方的文字說明仍可閱讀。';
        const button=document.createElement('button');
        button.type='button';
        button.textContent='重新載入底圖';
        button.style.cssText='font:inherit;min-height:44px;padding:4px 9px';
        button.onclick=()=>load(true);
        note.append(button);
        panel.before(note);
        notices.push({note,button});
      }
    };
    image.onload=()=>{
      if(!notices.length)return;
      if(layer)layer.setAttribute('href',image.src);
      else for(const panel of panels)panel.style.backgroundImage='url("'+image.src+'")';
      for(const {note,button} of notices){
        const panel=note.nextElementSibling;
        if(document.activeElement===button){
          panel.tabIndex=-1;
          panel.focus({preventScroll:true});
        }
        note.remove();
      }
    };
    load(false);
  }
  if(!document.documentElement.classList.contains('fw-chapter'))return start();
  addEventListener('pageshow',()=>{
    const watch=new IntersectionObserver(entries=>{
      if(!entries.some(entry=>entry.isIntersecting))return;
      watch.disconnect();
      start();
    },{rootMargin:'240px'});
    for(const panel of panels)watch.observe(panel);
  },{once:true});
})();
