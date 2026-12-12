/* Allow article photos and diagrams to be viewed at their original size. */
(() => {
 const dialog=document.createElement('dialog');dialog.className='pilot-image-dialog';dialog.setAttribute('aria-label','圖片放大檢視');
 const close=document.createElement('button');close.type='button';close.textContent='關閉放大';
 const detail=document.createElement('button');detail.type='button';detail.textContent='放大細節';detail.setAttribute('aria-pressed','false');
 const media=document.createElement('div');media.className='pilot-image-viewport';media.tabIndex=0;media.setAttribute('aria-label','放大圖片，可用方向鍵捲動查看細節');dialog.append(close,detail,media);document.body.append(dialog);
 detail.onclick=()=>{const on=detail.getAttribute('aria-pressed')!=='true';detail.setAttribute('aria-pressed',String(on));detail.textContent=on?'符合視窗':'放大細節';media.classList.toggle('show-detail',on);};
 let opener=null;close.onclick=()=>dialog.close();dialog.addEventListener('close',()=>opener?.focus());
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
 const icon='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6M7 10h6M10 7v6"/></svg>';
 const decorate=button=>{button.classList.add('pilot-zoom');const name=button.getAttribute('aria-label')||button.textContent.trim()||'放大圖片';button.setAttribute('aria-label',name);button.title=name;button.innerHTML=icon;};
 document.querySelectorAll('figure').forEach(figure=>{
  const graphic=figure.querySelector('img,svg');if(!graphic||(document.body.classList.contains('section-rail-adapted')&&graphic.tagName.toLowerCase()==='svg')||figure.querySelector('.diagram-zoom,.pilot-zoom'))return;
  const isImage=graphic.tagName.toLowerCase()==='img';
  const link=graphic.closest('a');
  const imageLink=link&&/\.(?:png|jpe?g|webp|gif|svg)(?:[?#]|$)/i.test(link.getAttribute('href')||'')?link:null;
  // Non-image navigation links retain their existing behavior and markup.
  if(link&&!imageLink)return;
  const host=document.createElement('div');host.className='pilot-media-frame';
  const target=imageLink||graphic;target.before(host);host.append(target);
  imageLink?.querySelectorAll('.photo-zoom').forEach(n=>n.remove());
  const button=document.createElement('button');button.type='button';button.className='pilot-zoom';button.textContent='放大圖片';
  const open=from=>{
   opener=from;
   const copy=graphic.cloneNode(true);
   for(const attr of ['id','tabindex','role','aria-labelledby'])copy.removeAttribute(attr);
   copy.style.removeProperty('width');copy.style.removeProperty('height');
   if(isImage && imageLink){
    // Use the full image dimensions once the original file has loaded.
    copy.addEventListener('load',()=>{
     if(media.contains(copy)&&copy.naturalWidth)media.style.setProperty('--detail-width',Math.max(900,copy.naturalWidth)+'px');
    },{once:true});
    copy.removeAttribute('srcset');copy.removeAttribute('sizes');copy.loading='eager';copy.src=imageLink.href;
   }
   copy.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));
   if(!isImage)copy.setAttribute('aria-label',graphic.querySelector('title')?.textContent||'放大圖解');
   const initialWidth=isImage?graphic.naturalWidth:graphic.viewBox.baseVal.width;
   media.style.setProperty('--detail-width',Math.max(initialWidth||900,900)+'px');
   detail.setAttribute('aria-pressed','true');detail.textContent='符合視窗';media.classList.add('show-detail');
   media.replaceChildren(copy);dialog.showModal();media.scrollTo(0,0);
  };
  button.onclick=()=>open(button);decorate(button);host.append(button);
  const notice = figure.querySelector('[data-image-fallback]');
  if (isImage && notice) {
   const showNotice = () => { host.hidden = true; notice.hidden = false; };
   graphic.addEventListener('error', showNotice);
   if (graphic.complete && !graphic.naturalWidth) showNotice();
  }
  if(isImage&&!graphic.closest('[data-interactive],.interactive,[role="application"]')){
   const trigger=imageLink||graphic;trigger.classList.add('pilot-photo-trigger');trigger.setAttribute('aria-haspopup','dialog');trigger.setAttribute('aria-label','放大圖片：'+(graphic.alt||'照片'));
   if(!imageLink){trigger.tabIndex=0;trigger.setAttribute('role','button');}
   trigger.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();open(trigger);});
   trigger.addEventListener('keydown',e=>{if(e.key===' '||(!imageLink&&e.key==='Enter')){e.preventDefault();open(trigger);}});
  }
 });
 document.querySelectorAll('[data-zoom-diagram]').forEach(button=>{const visual=document.getElementById(button.dataset.zoomDiagram);if(!visual)return;decorate(button);visual.classList.add('pilot-media-frame');visual.append(button);});
})();
