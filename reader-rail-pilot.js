/* The article stays mounted. Only a deliberately enlarged image can pan. */
(() => {
 const dialog=document.createElement('dialog');
 dialog.className='pilot-image-dialog';dialog.setAttribute('aria-label','圖片放大檢視');
 function control(label,action){
  const b=document.createElement('button');
  b.type='button';b.textContent=label;b.onclick=action;
  return b;
 }
 const close=control('關閉放大',()=>dialog.close());
 const fit=control('符合視窗',()=>resize(false));
 const detail=control('放大細節',()=>resize(true));
 const media=document.createElement('div');
 media.className='pilot-image-viewport';media.setAttribute('role','region');
 // Opt-in credit line: only shown when the page marks a trigger or image
 // with data-zoom-caption, so other articles keep the same viewer.
 const note=document.createElement('p');
 note.className='pilot-image-caption';note.hidden=true;
 dialog.append(close,fit,detail,media,note);document.body.append(dialog);
 function setCaption(...from){
  let text='';
  for(const node of from){
   text=node?.closest?.('[data-zoom-caption]')?.getAttribute('data-zoom-caption')||'';
   if(text)break;
  }
  note.textContent=text;note.hidden=!text;
  dialog.classList.toggle('has-caption',!!text);
 }
 let opener,returnPosition;
 function remember(trigger){
  opener=trigger;
  returnPosition={top:scrollY,width:innerWidth};
 }
 function resize(zoom){
  fit.setAttribute('aria-pressed',String(!zoom));
  detail.setAttribute('aria-pressed',String(zoom));
  media.setAttribute('aria-label',zoom?'放大圖片，可用方向鍵捲動查看細節':'圖片全貌');
  media.tabIndex=zoom?0:-1;
  media.classList.toggle('show-detail',zoom);
  // Keep the visible centre in view instead of jumping to the top-left sky.
  if(zoom){
   media.scrollTo((media.scrollWidth-media.clientWidth)/2,(media.scrollHeight-media.clientHeight)/2);
   media.focus({preventScroll:true});
  }else media.scrollTo(0,0);
 }
 function showPhoto(source,description){
  // Set the error handler before src, even when the thumbnail was cached.
  const photo=new Image();
  photo.alt=description;photo.decoding='async';
  fit.disabled=detail.disabled=true;
  media.setAttribute('aria-busy','true');
  photo.onload=()=>{
   if(!media.contains(photo))return;
   dialog.style.setProperty('--ratio',photo.naturalWidth/photo.naturalHeight);
   media.style.setProperty('--detail-width',Math.max(900,photo.naturalWidth)+'px');
   fit.disabled=detail.disabled=false;
   media.removeAttribute('aria-busy');
  };
  photo.onerror=()=>{
   if(!media.contains(photo))return;
   const message=document.createElement('div');
   message.className='pilot-photo-error';message.setAttribute('role','status');
   const title=document.createElement('strong'),caption=document.createElement('p');
   title.textContent='大圖暫時無法載入';
   caption.textContent=description||'可以關閉預覽，繼續閱讀原文。';
   const retry=control('重新載入',()=>{
    close.focus({preventScroll:true});
    showPhoto(source,description);
   });
   message.append(title,caption,retry);
   media.removeAttribute('aria-busy');media.replaceChildren(message);
  };
  media.replaceChildren(photo);photo.src=source;
 }
 function showDiagram(original){
  const copy=original.cloneNode(true);
  // A board can use CSS scoped to its own container. Keep the currently
  // selected state (e.g. tidal level) and labels when moving it to a dialog.
  if(original.closest('#diagram')){
   for(let host=original;host;host=host.parentElement){
    const bg=getComputedStyle(host).backgroundColor;
    if(bg!=='rgba(0, 0, 0, 0)'&&bg!=='transparent'){copy.style.backgroundColor=bg;break;}
   }
   const source=[original,...original.querySelectorAll('*')];
   const nodes=[copy,...copy.querySelectorAll('*')];
   const properties=['display','visibility','opacity','color','fill','fill-opacity','stroke','stroke-width','stroke-dasharray','stroke-linecap','stroke-linejoin','font','font-size','font-weight','text-anchor','dominant-baseline','paint-order'];
   source.forEach((node,i)=>{
    const computed=getComputedStyle(node);
    for(const key of properties){
     const value=computed.getPropertyValue(key);
     if(value)nodes[i].style.setProperty(key,value.replace(/url\(["']?[^#)]*#([^"')]+)["']?\)/g,'url(#$1)'));
    }
   });
  }
  for(const attr of ['id','tabindex','aria-labelledby','width','height'])copy.removeAttribute(attr);
  copy.style.removeProperty('width');copy.style.removeProperty('height');
  copy.setAttribute('preserveAspectRatio','xMidYMid meet');
  copy.setAttribute('aria-label',original.querySelector('title')?.textContent||'放大圖解');
  // Preserve gradients and arrowheads without duplicating the page's IDs.
  for(const node of copy.querySelectorAll('[id]')){
   const before=node.id;
   node.id='pilot-copy-'+before;
   for(const ref of copy.querySelectorAll('*')){
    for(const a of ref.attributes){
     if(a.value.includes('#'+before)){
      for(const quote of ['','"',"'"]){
       const start='url('+quote+'#',end=quote+')';
       a.value=a.value.replaceAll(start+before+end,start+node.id+end);
      }
     }
     if(a.localName==='href'&&a.value==='#'+before)a.value='#'+node.id;
    }
   }
  }
  fit.disabled=detail.disabled=false;
  media.style.setProperty('--detail-width',Math.max(original.viewBox.baseVal.width||900,900)+'px');
  media.replaceChildren(copy);
 }
 dialog.addEventListener('close',()=>{
  if(dialog.open)return;
  media.replaceChildren();media.removeAttribute('aria-busy');setCaption();
  if(opener?.isConnected){
   opener.focus({preventScroll:true});
   // A rotation can reset the document scroll even inside a modal.
   if(innerWidth===returnPosition.width)scrollTo({top:returnPosition.top,behavior:'instant'});
   else opener.scrollIntoView({block:'center',behavior:'instant'});
  }
  opener=null;returnPosition=null;
 });
 dialog.addEventListener('click',e=>{
  if(e.target!==dialog)return;
  const r=dialog.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
 });
 const icon='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6M7 10h6M10 7v6"/></svg>';
 const decorate=button=>{button.classList.add('pilot-zoom');const name=button.getAttribute('aria-label')||button.textContent.trim()||'放大圖片';button.setAttribute('aria-label',name);button.title=name;button.innerHTML=icon;};
 // Editorial panels often put captions and photo controls next to the
 // image. Bind the image itself without reparenting it or its controls.
 const board=document.getElementById('diagram');
 // Field sheets come after the main activity. Avoid the much wider
 // browser lazy-load margin, especially in a tall, embedded desktop view.
 // With JS disabled the original pictures and captions remain in place.
 for(const holder of board?.querySelectorAll('noscript[data-defer-vector],noscript[data-defer-photo]')||[]){
  const template=document.createElement('template');
  template.innerHTML=holder.textContent;
  const graphic=template.content.querySelector('svg,img');
  if(!graphic)continue;
  const photo=graphic.matches('img');
  const layers=[];
  function defer(node,attribute){
   if(!node.hasAttribute(attribute))return;
   layers.push([node,attribute,node.getAttribute(attribute)]);
   node.removeAttribute(attribute);
  }
  if(photo){
   // Width and height reserve the aspect ratio throughout. Restore the
   // preview before src to avoid requesting an original as well.
   defer(graphic,'srcset');defer(graphic,'src');
   graphic.style.opacity='0';
  }else{
   graphic.querySelectorAll('image[href],use[href]').forEach(node=>defer(node,'href'));
  }
  holder.replaceWith(graphic);
  let observer;
  function reveal(){
   observer?.disconnect();
   graphic.removeEventListener('focus',reveal);
   graphic.removeEventListener('click',reveal,true);
   removeEventListener('beforeprint',reveal);
   if(photo){graphic.loading='eager';graphic.style.removeProperty('opacity')}
   for(const [node,attr,value] of layers)node.setAttribute(attr,value);
  }
  if(typeof IntersectionObserver==='undefined')reveal();
  else{
   observer=new IntersectionObserver(entries=>{
    if(entries.some(e=>e.isIntersecting))reveal();
   },{rootMargin:photo?'160px':'320px'});
   observer.observe(graphic);
   graphic.addEventListener('focus',reveal);
   graphic.addEventListener('click',reveal,true);
   addEventListener('beforeprint',reveal);
  }
 }
 function recoverBoardImage(graphic,trigger){
  // A number of boards already provide a source and a status in a
  // fixed-aspect photo frame. Keep both, and place retry outside the frame.
  const box=trigger.parentElement;
  const status=box?.querySelector('[role="status"],[data-image-fallback],[data-ocean-image-status]');
  let recovery;
  function failed(){
   if(!graphic.getAttribute('src'))return;
   if(!recovery){
    recovery=document.createElement('div');recovery.className='pilot-photo-error';
    if(!status){
     recovery.setAttribute('role','status');
     recovery.append('圖片暫時無法載入');
    }
    const retry=control('重新載入',()=>{
     graphic.loading='eager';
     if(graphic.srcset)graphic.srcset=graphic.srcset;
     else graphic.src=graphic.src;
    });
    recovery.append(retry);
    (status?box:trigger).after(recovery);
   }
   recovery.hidden=false;
  }
  graphic.addEventListener('error',failed);
  graphic.addEventListener('load',()=>{
   if(trigger===graphic&&graphic.alt)trigger.setAttribute('aria-label','放大圖片 · '+graphic.alt);
   if(!recovery)return;
   const restore=recovery.contains(document.activeElement);
   recovery.hidden=true;
   if(restore)trigger.focus({preventScroll:true});
  });
  if(graphic.complete&&!graphic.naturalWidth)failed();
 }
 function boardZoom(trigger,graphic,asset){
  trigger.setAttribute('data-board-zoom','');
  trigger.setAttribute('aria-haspopup','dialog');
  const label=()=>graphic?.getAttribute('alt')||graphic?.querySelector('title')?.textContent||
    graphic?.getAttribute('aria-label')||trigger.getAttribute('aria-label')||'圖解';
  if(!trigger.matches('a')){
   trigger.setAttribute('role','button');trigger.setAttribute('tabindex','0');
   trigger.setAttribute('aria-label','放大圖片 · '+label());
  }
  const activate=event=>{
   if(event.defaultPrevented||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||dialog.open)return;
   event.preventDefault();
   remember(trigger);
   const bounds=graphic?.viewBox?.baseVal;
   const w=bounds?.width||graphic?.naturalWidth, h=bounds?.height||graphic?.naturalHeight;
   dialog.style.setProperty('--ratio',w&&h?w/h:1);
   resize(false);
   if(bounds)showDiagram(graphic);
   else showPhoto(asset?.href||graphic.dataset.fullSrc||graphic.src||graphic.currentSrc,label());
   setCaption(trigger,graphic);
   dialog.showModal();media.scrollTo(0,0);
  };
  trigger.addEventListener('click',activate);
  trigger.addEventListener('keydown',e=>{
   if(e.key===' '||e.key==='Enter'&&!trigger.matches('a'))activate(e);
  });
 }
 board?.querySelectorAll('a[data-diagram-asset]').forEach(a=>boardZoom(a,null,a));
 board?.querySelectorAll('img,svg[viewBox]').forEach(g=>{
   if(g.closest('.diagram-device,.article-footer,.diagram-sources,button,svg svg,[role="application"],[data-interactive]')||
      g.querySelector('button,a,[tabindex],input,[role="button"]'))return;
   const link=g.closest('a');
   if(link&&!/\.(?:png|jpe?g|webp|gif|svg)(?:[?#]|$)/i.test(link.href))return;
   if(g.matches('svg')&&(g.getAttribute('aria-hidden')==='true'||g.querySelectorAll('*').length<4))return;
   boardZoom(link||g,g,link);
   if(g.matches('img'))recoverBoardImage(g,link||g);
 });
 document.querySelectorAll('figure').forEach(figure=>{
  if(figure.querySelector('[data-board-zoom]'))return;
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
   remember(from);
   const w=isImage?graphic.naturalWidth:graphic.viewBox.baseVal.width;
   const h=isImage?graphic.naturalHeight:graphic.viewBox.baseVal.height;
   dialog.style.setProperty('--ratio',w&&h?w/h:1);
   resize(false);
   if(isImage)showPhoto(imageLink?.href||graphic.src||graphic.currentSrc,graphic.alt);
   else showDiagram(graphic);
   setCaption(from,graphic);
   dialog.showModal();media.scrollTo(0,0);
  };
  button.onclick=()=>open(button);decorate(button);host.append(button);
  const notice = figure.querySelector('[data-image-fallback]');
  // Keep page-specific recovery controls, including the microscope's
  // original-photo link, usable even if that image is already unavailable.
  const custom=graphic.matches('.human-story [data-article-cover="photo"],[onerror]')||
    figure.matches('[data-field-photo],#washFigure');
  if(isImage&&(notice||!custom)){
   let failure=notice;
   function showNotice(){
    if(!failure){
     failure=document.createElement('div');failure.className='pilot-photo-error';
     failure.setAttribute('role','status');
     const caption=document.createElement('p');
     caption.textContent=graphic.alt||'可先閱讀圖說與原文。';
     const retry=control('重新載入',()=>{
      graphic.loading='eager';
      graphic.src=graphic.src;
     });
     failure.append('圖片暫時無法載入',caption,retry);host.after(failure);
    }
    host.hidden=true;failure.hidden=false;
   }
   graphic.addEventListener('error',showNotice);
   graphic.addEventListener('load',()=>{
    if(!failure)return;
    const restore=failure.contains(document.activeElement);
    host.hidden=false;failure.hidden=true;
    if(restore)button.focus({preventScroll:true});
   });
   if(graphic.complete&&!graphic.naturalWidth)showNotice();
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
