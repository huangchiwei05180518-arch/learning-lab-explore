(()=>{
  'use strict';
  const root=document.querySelector('#fresh-diagram');
  if(!root)return;
  root.querySelectorAll('.fw-photo').forEach(card=>{
    const frame=card.querySelector('.fw-photo-frame');
    const img=frame.querySelector('img');
    if(!img)return;
    const status=frame.querySelector('.fw-photo-status');
    const caption=card.querySelector('.fw-photo-caption');
    const original=caption.textContent;
    function sync(){
      // A deferred image can be complete before the reader sets its URL.
      const pending=!img.hasAttribute('src')||!img.complete;
      const state=pending?'loading':img.naturalWidth>0?'ready':'failed';
      frame.dataset.fwState=state;
      status.hidden=state==='ready';
      status.textContent=state==='failed'?'照片暫時無法載入，請查看原署名連結。':'照片載入中。';
      caption.textContent=state==='ready'?original:state==='failed'?'照片暫時無法載入，不能據此觀察。':'照片尚未載入。';
    }
    img.addEventListener('load',sync);
    img.addEventListener('error',sync);
    sync();
  });
})();
